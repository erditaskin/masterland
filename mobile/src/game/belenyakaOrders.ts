import type { City, Order, Product, Requirement } from "./engine";

type Mix = [number, number, number];
export type BelenyakaOrderMix = { level: number; counts: Mix };

type Stage = {
  xp: number;
  tiers: readonly [number, number];
  mix: Mix;
  min: number;
  max: number;
  quantity: number;
};

// UYGULAMA - 10 Seviye. The tutorial uses fixed orders at City Level 1.
export const belenyakaStages: readonly Stage[] = [
  { xp: 0, tiers: [1, 2], mix: [100, 0, 0], min: 1, max: 1, quantity: 1 },
  { xp: 20, tiers: [1, 2], mix: [70, 30, 0], min: 1, max: 2, quantity: 2 },
  { xp: 140, tiers: [1, 2], mix: [45, 40, 15], min: 1, max: 2, quantity: 2 },
  { xp: 520, tiers: [2, 3], mix: [35, 45, 20], min: 1, max: 2, quantity: 2 },
  { xp: 1100, tiers: [2, 4], mix: [30, 45, 25], min: 1, max: 2, quantity: 3 },
  { xp: 2700, tiers: [3, 5], mix: [25, 45, 30], min: 1, max: 3, quantity: 3 },
  { xp: 4600, tiers: [4, 6], mix: [20, 45, 35], min: 1, max: 3, quantity: 3 },
  { xp: 7000, tiers: [5, 6], mix: [20, 40, 40], min: 2, max: 4, quantity: 3 },
  { xp: 9800, tiers: [6, 8], mix: [15, 40, 45], min: 2, max: 4, quantity: 4 },
  { xp: 12600, tiers: [8, 9], mix: [10, 35, 55], min: 2, max: 4, quantity: 4 },
];

const stageCaps = [3, 5, 7, 9, 10] as const;

export const belenyakaStageCap = (producerCount: number) =>
  stageCaps[Math.max(0, Math.min(stageCaps.length, producerCount) - 1)]!;

export const belenyakaLevel = (xp: number, producerCount: number) =>
  Math.min(belenyakaStageCap(producerCount),
    belenyakaStages.filter((stage) => xp >= stage.xp).length);

export function belenyakaProducerFloors(products: Product[]) {
  const producers = [...new Set(products.map(({ producer }) => producer))];
  return new Map(producers.map((producer, index) =>
    [producer, Math.min(5, Math.max(1, 2 * (producers.length - index - 1)))] as const));
}

export const deliverySignature = (order: Pick<Order, "requirements">) =>
  order.requirements.map(({ item_id, quantity }) => `${item_id}:${quantity}`).sort().join(",");

const productSet = (order: Pick<Order, "requirements">) =>
  order.requirements.map(({ item_id }) => item_id).sort().join(",");

type Candidate = {
  requirements: Requirement[];
  set: string;
  signature: string;
  producers: number[];
  effort: number;
  difficulty: 0 | 1 | 2;
  variant: boolean;
};

function candidateSets(products: Product[], stage: Stage, level: number): Candidate[] {
  const result: Candidate[] = [];
  const unit = 2 ** (stage.tiers[0] - 1);
  const easy = (level <= 3 ? 3 : 2) * unit;
  const visit = (items: Product[], from: number) => {
    if (items.length && items.some((item) => item.tier >= 2)) {
      const set = items.map((item) => item.id).sort().join(",");
      const producers = [...new Set(items.map((item) => item.producer))];
      const base = items.reduce((value, item) => value + 2 ** (item.tier - 1), 0);
      const add = (index: number, amount: number) => {
        const requirements = items.map((item, i) => ({
          item_id: item.id,
          quantity: i === index ? amount : 1,
        }));
        const effort = base + (index < 0 ? 0 : (amount - 1) * 2 ** (items[index]!.tier - 1));
        result.push({
          requirements, set, producers, effort, variant: index >= 0,
          signature: deliverySignature({ requirements }),
          difficulty: effort <= easy ? 0 : effort <= 4 * unit ? 1 : 2,
        });
      };
      add(-1, 1);
      // Increase at most one line. This keeps mixed orders within the low-quantity guideline.
      items.forEach((_, index) => {
        for (let quantity = 2; quantity <= stage.quantity; quantity++) add(index, quantity);
      });
    }
    if (items.length === stage.max) return;
    for (let index = from; index < products.length; index++) {
      const item = products[index]!;
      if (!items.some(({ producer }) => producer === item.producer))
        visit([...items, item], index + 1);
    }
  };
  visit([], 0);
  return result;
}

const catalogs = new Map<string, Candidate[]>();

export function belenyakaOrders(
  city: City,
  level: number,
  products: Product[],
  reserved: Order[],
  existing: Order[],
  goldRate: number,
): Order[] {
  if (level === 1) return existing;
  const stage = belenyakaStages[level - 1]!;
  const [low, high] = stage.tiers;
  const floors = belenyakaProducerFloors(products);
  const eligible = products.filter(({ producer, tier }) => {
    const floor = floors.get(producer)!;
    return tier >= Math.max(low, floor) && tier <= Math.max(high, floor);
  });
  const catalogKey = `${level}:${eligible.map(({ id }) => id).join(",")}`;
  let catalog = catalogs.get(catalogKey);
  if (!catalog) {
    catalog = candidateSets(eligible, stage, level);
    if (catalogs.size >= 16) catalogs.clear();
    catalogs.set(catalogKey, catalog);
  }
  const pool = existing.filter((order) => {
    const items = order.requirements.map(({ item_id }) => products.find(({ id }) => id === item_id));
    return items.every((item) => item && item.tier >= floors.get(item.producer)!) &&
      new Set(items.map((item) => item?.producer)).size === items.length;
  });
  const used = new Set([...reserved, ...pool].map(productSet));
  const counts: Mix = city.belenyakaOrderMix?.level === level
    ? [...city.belenyakaOrderMix.counts] : [0, 0, 0];
  const history = city.orderHistory ?? [];
  const capacity = Math.max(1, Math.min(5, new Set(catalog.map((entry) => entry.set)).size - 1));
  const rank = new Map(history.map((signature, index) => [signature, index]));
  while (pool.length < capacity) {
    let options = catalog.filter((item) => !used.has(item.set));
    const fullSize = options.filter((item) => item.requirements.length >= stage.min);
    if (fullSize.length) options = fullSize;
    if (!options.length) break;
    const total = counts[0] + counts[1] + counts[2] + 1;
    const available = new Set(options.map(({ difficulty }) => difficulty));
    const classes = ([0, 1, 2] as const).filter((i) => available.has(i) && stage.mix[i] > 0)
      .sort((a, b) => (stage.mix[b] - stage.mix[a]) * total - 100 * (counts[b] - counts[a]));
    // Find a history-safe card first. Use the quota among the safe classes.
    const windows = [8, 6, 4, 2];
    const outside = (items: Candidate[], window: number) => {
      const ignoreBefore = Math.max(0, history.length - window);
      return items.filter((item) => (rank.get(item.signature) ?? -1) < ignoreBefore);
    };
    const window = windows.find((size) => outside(options, size).length);
    let safe = window === undefined ? outside(options, 2) : outside(options, window);
    if (!safe.length) {
      // In an exhausted legal pool, reuse the least recently delivered signature.
      const oldest = Math.min(...options.map((item) => rank.get(item.signature) ?? -1));
      safe = options.filter((item) => (rank.get(item.signature) ?? -1) === oldest);
    }
    const difficulty = classes.find((value) => safe!.some((item) => item.difficulty === value));
    const preferred = difficulty === undefined ? safe : safe.filter((item) => item.difficulty === difficulty);
    const usage = new Map<number, number>();
    for (const order of pool) {
      for (const item of eligible)
        if (order.requirements.some(({ item_id }) => item.id === item_id))
          usage.set(item.producer, (usage.get(item.producer) ?? 0) + 1);
    }
    const slot = city.repeatIndex + pool.length;
    const size = level >= 8 && slot % 7 === 0 ? 4 : level >= 6 && slot % 3 === 0 ? 3 : 2;
    const weight = (item: Candidate) =>
      item.producers.reduce((sum, producer) => sum + (usage.get(producer) ?? 0), 0) / item.producers.length;
    const score = (item: Candidate) =>
      Number(item.variant) * 100 +
      Math.abs(item.requirements.length - size) * 20 +
      weight(item) - (level >= 7 ? (item.producers.length - 1) / 10 : 0);
    let best = Infinity;
    let tied: Candidate[] = [];
    for (const item of preferred) {
      const value = score(item);
      if (value < best) {
        best = value;
        tied = [];
      }
      if (value === best) tied.push(item);
    }
    const chosen = tied[slot % tied.length]!;
    pool.push({
      id: `city1-repeat-matrix-${level}-${chosen.difficulty}-${city.repeatIndex}-${chosen.signature}`,
      requirements: chosen.requirements.map((line) => ({ ...line })),
      gold: goldRate * chosen.effort + 4 * chosen.requirements.length,
      xp: 10 * chosen.effort + 4 * (chosen.requirements.length - 1),
      titles: [],
    });
    used.add(chosen.set);
    counts[chosen.difficulty]++;
  }
  return pool;
}

export function rememberBelenyakaOrders(city: City, orders: Order[], delivered?: string) {
  const known = new Set(city.activeOrders?.map(({ id }) => id));
  for (const order of orders) {
    if (known.has(order.id)) continue;
    const match = /^city1-repeat-matrix-(\d+)-([012])-/.exec(order.id);
    if (!match) continue;
    const level = Number(match[1]);
    const difficulty = Number(match[2]) as 0 | 1 | 2;
    const counts: Mix = city.belenyakaOrderMix?.level === level
      ? [...city.belenyakaOrderMix.counts] : [0, 0, 0];
    counts[difficulty]++;
    city.belenyakaOrderMix = { level, counts };
  }
  const order = delivered && orders.find(({ id }) => id === delivered);
  if (order) city.orderHistory = [...(city.orderHistory ?? []), deliverySignature(order)].slice(-8);
}
