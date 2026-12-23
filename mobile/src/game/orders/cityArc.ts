import type { Order, Producer, Product, Requirement } from "../engine";

export const cityThresholds = [0, 200, 650, 1400, 2600, 4400, 7000, 10500, 15000, 21000] as const;
const baseXp = [0, 100, 140, 190, 250, 330, 430, 560, 720, 900, 1100];
const generalAnchors = [[1, 0], [8, 10500], [15, 41000], [24, 95000], [33, 175000], [42, 290000]] as const;
const mix = [[100, 0], [55, 100], [40, 85], [35, 85], [30, 80], [25, 75], [25, 70], [20, 70], [20, 65], [20, 65]] as const;
const cityOrderRewardMultiplier: Readonly<Record<string, number>> = { city17: 1.11, city7: 1.12, city8: 1.13, city9: 1.14 };

export interface ArcOrder extends Order {
  stage: number;
  purpose: "starter" | "gate" | "variety" | "normal" | "support";
  producerID?: string;
}

export interface CityArc {
  stage: number;
  entered: string[];
  used: string[];
  mixed: boolean;
  opening: number;
  sequence: number;
  lowerCards: number;
  history: string[];
  cards: ArcOrder[];
  previousXp?: number;
  legacyPowers?: number[];
  legacyReady?: string[];
  masteryCredits?: number[];
}

export function generalFloor(level: number) {
  if (level >= 42) return 290000 + (level - 42) * 16000;
  for (let index = 1; index < generalAnchors.length; index++) {
    const [lastLevel, lastXp] = generalAnchors[index - 1]!;
    const [nextLevel, nextXp] = generalAnchors[index]!;
    if (level <= nextLevel)
      return Math.round(lastXp + (nextXp - lastXp) * ((level - lastLevel) / (nextLevel - lastLevel)) ** 1.25);
  }
  return 0;
}

export function emptyArc(first: string): CityArc {
  return { stage: 1, entered: [first], used: [], mixed: false, opening: 0,
    sequence: 0, lowerCards: 0, history: [], cards: [] };
}

export function tierRange(stage: number): readonly [number, number] {
  return [stage === 10 ? 7 : Math.max(1, stage - 2), stage];
}

export function varietyReady(arc: CityArc) {
  return arc.stage === 1 ? arc.opening >= 2
    : arc.stage <= 5 ? arc.mixed
    : arc.mixed && arc.used.length >= 3;
}

const itemSet = (lines: Requirement[]) => lines.map((line) => line.item_id).sort().join(",");
const signature = (lines: Requirement[]) => lines.map((line) => `${line.item_id}:${line.quantity}`).sort().join(",");

export function standardOrderReward(items: { product: Product; quantity: number }[]) {
  const highest = Math.max(...items.map(({ product }) => baseXp[product.tier]!));
  const total = items.reduce((sum, { product, quantity }) => sum + baseXp[product.tier]! * quantity, 0);
  const xp = Math.round(highest + (total - highest) / 4);
  return { xp, gold: Math.ceil(xp * 46 / 100) };
}

function makeOrder(arc: CityArc, cityID: string, items: { product: Product; quantity: number }[], purpose: ArcOrder["purpose"], producerID?: string, fixedXp?: number): ArcOrder {
  const reward = standardOrderReward(items);
  const multiplier = cityOrderRewardMultiplier[cityID] ?? 1;
  const xp = Math.round((fixedXp ?? reward.xp) * multiplier);
  const gold = fixedXp === undefined ? reward.gold : Math.ceil(fixedXp * 46 / 100);
  return {
    id: `${cityID}-arc-${++arc.sequence}`, stage: arc.stage, purpose, producerID,
    requirements: items.map(({ product, quantity }) => ({ item_id: product.id, quantity })),
    xp: purpose === "support" ? 0 : xp, gold: Math.round(gold * multiplier), titles: [],
  };
}

const distance = (tier: number, min: number, max: number) => Math.max(0, min - tier, tier - max);

export function settleArc(arc: CityArc, cityID: string, producers: readonly Producer[], xp: number, gold: number) {
  const openingItem = producers[0]?.products[0]?.id;
  // Repair the old quantity-only side cards without changing progression cards.
  const protectedSets = new Set(arc.cards.filter((card) => card.purpose !== "support").map((card) => itemSet(card.requirements)));
  arc.cards = arc.cards.filter((card) => {
    if (card.purpose !== "support") return true;
    const key = itemSet(card.requirements);
    if (key === openingItem || protectedSets.has(key)) return false;
    protectedSets.add(key);
    return true;
  });
  // An older save may already have consumed both starters with less than 200 XP.
  // Continue at the producer gate without paying the starter rewards a second time.
  while (arc.stage < 10 && varietyReady(arc) && (arc.stage === 1 || xp >= cityThresholds[arc.stage]!)) {
    arc.stage++;
    arc.lowerCards = 0;
    arc.used = [];
    arc.mixed = false;
  }
  if (arc.stage === 1) {
    const first = producers[0]?.products[0];
    if (first && arc.opening < 2 && !arc.cards.some((card) => itemSet(card.requirements) === first.id))
      arc.cards.push(makeOrder(arc, cityID, [{ product: first, quantity: arc.opening + 1 }],
        "starter", undefined, cityID === "city6" ? 100 : undefined));
    return;
  }
  const newest = arc.stage <= 5 ? producers[arc.stage - 1] : undefined;
  const pending = producers.slice(0, arc.stage).find((producer) => !arc.entered.includes(producer.id));
  if (pending) {
    const first = pending.products[0]!;
    if (arc.cards.length < 5 && !arc.cards.some((card) => itemSet(card.requirements) === first.id))
      arc.cards.unshift(makeOrder(arc, cityID, [{ product: first, quantity: 1 }], "gate", pending.id));
  }
  if (arc.cards.length >= 5 || (cityID === "city6" && arc.stage === 2 && pending && gold >= pending.price)) return;
  const [min, max] = tierRange(arc.stage);
  const groups = producers.filter((producer) => arc.entered.includes(producer.id)).flatMap((producer) => {
    const items = producer.products.filter((item) => item.tier >= min && item.tier <= max);
    return items.length ? [{ producer, items }] : [];
  });
  const active = new Set(arc.cards.map((card) => itemSet(card.requirements)));
  const bestTier = Math.max(...groups.map(({ items }) => items.at(-1)!.tier));
  const needVariety = !pending && arc.stage < 10 && !varietyReady(arc);
  const candidates: { items: { product: Product; quantity: number }[]; top: boolean; actual: boolean; effort: number; variety: boolean; set: string; signature: string }[] = [];
  function add(items: { product: Product; quantity: number }[], selected: typeof groups) {
    if (arc.stage <= 3 && items.every(({ product }) => product.tier === 1)) return;
    const requirements = items.map(({ product, quantity }) => ({ item_id: product.id, quantity }));
    const set = itemSet(requirements);
    if (active.has(set)) return;
    const top = items.some(({ product }, i) => product.tier === selected[i]!.items.at(-1)!.tier);
    const actual = items.some(({ product }) => product.tier === bestTier);
    const variety = items.length >= 2 && (newest
      ? items.some(({ product }, i) => selected[i]!.producer.id === newest.id && product.tier >= 2)
      : selected.some(({ producer }) => !arc.used.includes(producer.id)) || !arc.mixed);
    candidates.push({ items, top, actual, variety, set, signature: signature(requirements),
      effort: items.reduce((sum, { product, quantity }) => sum + quantity * 2 ** (product.tier - 1), 0) });
  }
  function combinations(start: number, selected: typeof groups) {
    if (selected.length) {
      for (const [index, first] of selected[0]!.items.entries()) {
        const items = selected.map(({ items }, i) => ({
          product: i === 0 ? first : items[(index + i + arc.sequence) % items.length]!,
          quantity: 1,
        }));
        add(items, selected);
      }
      const highest = selected.map(({ items }) => ({ product: items.at(-1)!, quantity: 1 }));
      add(highest, selected);
      for (let quantity = 2; quantity <= (arc.stage < 4 ? 2 : 3); quantity++)
        add([{ ...highest[0]!, quantity }, ...highest.slice(1)], selected);
    }
    if (selected.length >= Math.min(4, arc.stage)) return;
    for (let i = start; i < groups.length; i++) combinations(i + 1, [...selected, groups[i]!]);
  }
  combinations(0, []);
  const supportProducts = producers.filter((producer) => arc.entered.includes(producer.id))
    .flatMap((producer) => producer.products)
    .filter((product) => product.tier <= 10 && product.id !== openingItem)
    .sort((a, b) => distance(a.tier, min, max) - distance(b.tier, min, max) || a.tier - b.tier);
  const lastDelivery = new Map<string, number>();
  arc.history.forEach((entry, index) => {
    for (const part of entry.split(",")) lastDelivery.set(part.slice(0, part.lastIndexOf(":")), index);
  });

  const lastOrderItems = arc.history.at(-1)?.split(",")
    .map((part) => part.slice(0, part.lastIndexOf(":"))).sort().join(",");
  const diversityDue = needVariety && xp >= cityThresholds[arc.stage]!;
  const mergeItem = producers[0]?.products[1]?.id;
  // Keep a one-batch route beside the long chains. Only fill a vacant slot,
  // never exchange a player's active orders or bypass a producer/variety gate.
  if (arc.stage >= 6 && !pending && (!needVariety || arc.cards.some((c) => c.purpose === "variety" && c.stage === arc.stage))) {
    const short = candidates.filter(({ items, set }) =>
      items.length === 1 && items[0]!.quantity === 1 && items[0]!.product.tier === min && set !== lastOrderItems);
    const alreadyShort = arc.cards.some((card) => {
      const line = card.requirements[0]!;
      return card.requirements.length === 1 && line.quantity === 1 && groups.some(({ items }) =>
        items[0]?.id === line.item_id);
    });
    if (!alreadyShort && short.length) {
      const choice = short.reduce((oldest, item) =>
        (lastDelivery.get(item.set) ?? -1) < (lastDelivery.get(oldest.set) ?? -1) ? item : oldest);
      arc.cards.push(makeOrder(arc, cityID, choice.items, "normal"));
      active.add(choice.set);
    }
  }
  while (arc.cards.length < 5) {
    const isTutorialSlot = !pending && cityID === "city6" && arc.stage === 2 && !diversityDue &&
      !!mergeItem && !active.has(mergeItem) && !arc.history.some((entry) => entry === `${mergeItem}:1`);
    const wantsVariety = !isTutorialSlot && needVariety && (diversityDue ||
      !arc.cards.some((card) => card.purpose === "variety" && card.stage === arc.stage));
    const eligible = candidates.filter((candidate) =>
      !active.has(candidate.set) && (candidate.top || arc.lowerCards < 2) &&
      (!wantsVariety || candidate.variety) && (!pending || candidate.set !== lastOrderItems));
    if (!eligible.length) {
      // Side orders can use neighboring tiers when the progression pool
      // cannot offer five different products. They never grant XP.
      const support = supportProducts.filter((product) => !active.has(product.id) && product.id !== lastOrderItems);
      const nearest = support[0];
      if (!nearest) break;
      const nearby = distance(nearest.tier, min, max);
      // Keep the nearby tier preference. When it runs out, rotate by oldest
      // delivery so a short product pool can still refill the rail.
      const choice = support.find((product) =>
        distance(product.tier, min, max) <= nearby + 1 && !lastDelivery.has(product.id)) ??
        support.reduce((oldest, product) =>
          (lastDelivery.get(product.id) ?? -1) < (lastDelivery.get(oldest.id) ?? -1) ? product : oldest, nearest);
      arc.cards.push(makeOrder(arc, cityID, [{ product: choice, quantity: 1 }], "support"));
      active.add(choice.id);
      continue;
    }
    let pool = eligible;
    for (let old = 0; old <= arc.history.length; old++) {
      const recent = new Set(arc.history.slice(old));
      pool = eligible.filter((candidate) => !recent.has(candidate.signature));
      if (pool.length) break;
    }
    if (wantsVariety) {
      // The required route must stay approachable; harder optional cards fill
      // the remaining slots without raising the minimum cost of progression.
      const cheapest = Math.min(...pool.map((candidate) => candidate.effort));
      pool = pool.filter((candidate) => candidate.effort <= cheapest * 1.5);
    }
    if (!wantsVariety && arc.sequence % 3 !== 2 && pool.some((candidate) => candidate.actual))
      pool = pool.filter((candidate) => candidate.actual);
    // Give the first Frostpine merge order a stable tutorial target.
    const tutorial = isTutorialSlot
      ? pool.find((candidate) => candidate.items.length === 1 && candidate.items[0]?.product.id === mergeItem && candidate.items[0]?.quantity === 1)
      : undefined;
    const [easy, mid] = mix[arc.stage - 1]!;
    const pick = (arc.sequence * 37) % 100;
    const bucket = pick < easy ? 0 : pick < mid ? 1 : 2;
    pool.sort((left, right) => left.effort - right.effort);
    const index = Math.floor((bucket + ((arc.sequence * 17) % 100) / 100) * pool.length / 3);
    const supportTutorial = pending && cityID === "city6" && arc.stage === 2 && !active.has(mergeItem ?? "")
      ? eligible.find((candidate) => candidate.set === mergeItem && candidate.items[0]?.quantity === 1)
      : undefined;
    const chosen = tutorial ?? supportTutorial ?? pool[index]!;
    const card = makeOrder(arc, cityID, chosen.items, pending ? "support" : wantsVariety && !tutorial ? "variety" : "normal");
    arc.cards.push(card);
    active.add(chosen.set);
    if (!chosen.top) arc.lowerCards++;
  }
}

export function deliverArc(arc: CityArc, id: string, producers: readonly Producer[]) {
  const card = arc.cards.find((entry) => entry.id === id);
  if (!card) return;
  arc.cards = arc.cards.filter((entry) => entry.id !== id);
  arc.history = [...arc.history, signature(card.requirements)].slice(-8);
  if (card.purpose === "starter") arc.opening++;
  if (card.purpose === "gate" && card.producerID && !arc.entered.includes(card.producerID))
    arc.entered = [...arc.entered, card.producerID];
  if (card.stage !== arc.stage || card.purpose === "starter" || card.purpose === "gate" || card.purpose === "support") return;
  const participating = producers.filter((producer) => producer.products.some((item) =>
    card.requirements.some((line) => line.item_id === item.id)));
  arc.used = [...new Set([...arc.used, ...participating.map((producer) => producer.id)])];
  const newest = arc.stage <= 5 ? producers[arc.stage - 1] : undefined;
  arc.mixed ||= participating.length >= 2 && (!newest || card.requirements.some((line) =>
    newest.products.some((item) => item.id === line.item_id && item.tier >= 2)));
}
