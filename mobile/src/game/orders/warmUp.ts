import type { Order, Producer, Product, Requirement, Tile } from "../engine";
import { standardOrderReward } from "./cityArc";

export const warmUpIntervalMs = 600_000;
export const lateWarmUpStage = 7;

export interface WarmUpRound {
  cityID: string;
  openedAt: number;
  cards: Order[];
}

type Source = { tier: number; energy: number };
type Group = {
  producer: Producer;
  sources: Source[];
  remaining: number;
};

export function warmUpCard(cityID: string, openedAt: number, product: Product, quantity: number): Order {
  return {
    id: `${cityID}-warm-up-${openedAt}-${product.id}`,
    warmUp: true,
    requirements: [{ item_id: product.id, quantity }],
    ...standardOrderReward([{ product, quantity }]),
    titles: [],
  };
}

export function planWarmUp({
  cityID, stage, now, serial, board, storage, energy, groups, main, gates, discovered,
}: {
  cityID: string;
  stage: number;
  now: number;
  serial: number;
  board: readonly (Tile | null)[];
  storage: readonly Tile[];
  energy: number;
  groups: readonly Group[];
  main: readonly Order[];
  gates: readonly Order[];
  discovered: readonly string[];
}): WarmUpRound | undefined {
  const onBoard = new Map<string, number>();
  const inStorage = new Map<string, number>();
  for (const tile of board) if (tile) onBoard.set(tile.item, (onBoard.get(tile.item) ?? 0) + 1);
  for (const tile of storage) inStorage.set(tile.item, (inStorage.get(tile.item) ?? 0) + 1);
  const space = board.reduce((count, tile) => count + Number(tile === null), 0);
  const byItem = new Map<string, Group>();
  for (const group of groups)
    for (const product of group.producer.products) byItem.set(product.id, group);
  const late = stage >= lateWarmUpStage;
  const maxMoves = late ? 24 : 6;
  const energyLimit = Math.min(late ? 48 : 6, energy);

  function cost(group: Group, lines: readonly Requirement[], source?: Source) {
    let carry = 0, merges = 0, moves = 0, pulls = 0;
    const chain = group.producer.products;
    for (let i = chain.length - 1; i >= 0; i--) {
      const item = chain[i]!;
      const ordered = lines.find((line) => line.item_id === item.id)?.quantity ?? 0;
      const stored = inStorage.get(item.id) ?? 0;
      const present = onBoard.get(item.id) ?? 0;
      // Deliver directly from storage first, leaving board pieces available to merge.
      const directFromStorage = Math.min(ordered, stored);
      const directFromBoard = Math.min(ordered - directFromStorage, present);
      const usableBoard = present - directFromBoard;
      const usableStorage = Math.min(Math.max(0, carry - usableBoard), stored - directFromStorage);
      moves += usableStorage;
      const missing = ordered - directFromStorage - directFromBoard + Math.max(0, carry - usableBoard - usableStorage);
      if (source?.tier === item.tier) {
        pulls = missing;
        carry = 0;
      } else {
        merges += missing;
        carry = missing * 2;
      }
      if (merges + moves > maxMoves) return;
    }
    // Reserve actual free slots for new tiles and storage withdrawals. This
    // conservative bound avoids promising routes that might need a discard.
    // A single chain can merge as it is built. Producing T5 from T1 takes 16 pulls
    // but at most five simultaneous cells. Keep the conservative bound for mixed orders.
    const placements = source && lines.length === 1 && lines[0]!.quantity === 1 && moves === 0 && pulls > 0
      ? Math.min(pulls, chain.find((item) => item.id === lines[0]!.item_id)!.tier - source.tier + 1)
      : pulls + moves;
    if (carry || pulls > group.remaining || placements > space) return;
    const spent = pulls * (source?.energy ?? 0);
    if (spent > energyLimit) return;
    return { energy: spent, moves: merges + moves, placements };
  }

  function effort(lines: readonly Requirement[]) {
    const used = new Set<Group>();
    let totalEnergy = 0, totalMoves = 0, placements = 0;
    for (const line of lines) {
      const group = byItem.get(line.item_id);
      if (!group) return;
      if (used.has(group)) continue;
      used.add(group);
      let best = cost(group, lines);
      for (const source of group.sources) {
        const estimate = cost(group, lines, source);
        if (estimate && (!best || estimate.energy < best.energy ||
            (estimate.energy === best.energy && estimate.moves < best.moves))) best = estimate;
      }
      if (!best) return;
      totalEnergy += best.energy;
      totalMoves += best.moves;
      placements += best.placements;
      if (totalEnergy > energyLimit || totalMoves > maxMoves || placements > space) return;
    }
    return { energy: totalEnergy, moves: totalMoves };
  }

  if (gates.some((order) => order.requirements.every((line) =>
      (onBoard.get(line.item_id) ?? 0) + (inStorage.get(line.item_id) ?? 0) >= line.quantity)) ||
      main.some((order) => effort(order.requirements))) return;
  const reserved = new Set(main.flatMap((order) => order.requirements.map((line) => line.item_id)));
  const known = new Set(discovered);
  // From an empty board, T5 takes 15 merges at 1×. T6 takes 31 and exceeds the 24-move budget.
  const minTier = late ? Math.min(5, Math.max(3, stage - 4)) : Math.max(3, stage - 1);
  const candidates: { order: Order; score: number; discovery: boolean; tie: number }[] = [];
  for (const [index, group] of groups.entries()) {
    let best: (typeof candidates)[number] | undefined;
    for (const item of group.producer.products.slice(minTier - 1, stage)) {
      if (reserved.has(item.id)) continue;
      const stock = (onBoard.get(item.id) ?? 0) + (inStorage.get(item.id) ?? 0);
      const quantity = stock > 0 ? 1 + ((now + serial + index + item.tier) % 3) : 1;
      for (let n = quantity; n >= 1; n--) {
        const estimate = effort([{ item_id: item.id, quantity: n }]);
        if (!estimate) continue;
        const chain = group.producer.products;
        const lower = chain[item.tier - 2]!;
        const discovery = !known.has(item.id) &&
          (onBoard.get(lower.id) ?? 0) + (inStorage.get(lower.id) ?? 0) >= 2 &&
          estimate.energy === 0 && n === 1;
        if (!known.has(item.id) && !discovery) continue;
        const candidate = {
          order: warmUpCard(cityID, now, item, n),
          score: estimate.energy + estimate.moves,
          discovery,
          tie: Math.imul((now + serial + index * 139 + item.tier) | 0, 0x9e3779b1) >>> 0,
        };
        if (!best || Number(discovery) > Number(best.discovery) ||
            (discovery === best.discovery && candidate.score < best.score)) best = candidate;
        break;
      }
    }
    if (best) candidates.push(best);
  }
  candidates.sort((a, b) => Number(b.discovery) - Number(a.discovery) || a.score - b.score || a.tie - b.tie);
  const cards = candidates.filter((candidate, index) => !candidate.discovery || index === 0)
    .slice(0, late ? 1 : 5).map(({ order }) => order);
  return cards.length ? { cityID, openedAt: now, cards } : undefined;
}
