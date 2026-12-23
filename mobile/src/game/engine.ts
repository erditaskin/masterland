import { scoreRankingOrder, type RankingOrderTotals } from "./ranking";
import { activeSeason, earnSeasonTickets, openSeasonBox, validSeason, type SeasonProgress, type SeasonGuideStep } from "./season";
import { planWarmUp, warmUpCard, warmUpIntervalMs, type WarmUpRound } from "./orders/warmUp";
import { cityThresholds, deliverArc, emptyArc, generalFloor, settleArc, tierRange, varietyReady, type CityArc } from "./orders/cityArc";
import { belenyakaLevel, belenyakaStageCap, belenyakaStages, belenyakaOrders, deliverySignature, rememberBelenyakaOrders, type BelenyakaOrderMix } from "./belenyakaOrders";
import {
  BOARD_COLUMNS,
  BOARD_CAPACITY,
  SAVED_BOARD_ROWS,
  BELENYAKA_COLUMNS,
  BOARD_LAYOUT_VERSION,
  boardCapacity,
  boardColumns,
} from "./grid";
import {
  recordDelivery,
  deliveryProgress,
  validDeliveryProgress,
  type DeliveryProgress,
  type DeliveryRequirement,
} from "./deliveryProgress";
import { accountText as message, contentName } from "../i18n/locale";
import { energyBoostTestEnabled, rankingPreviewEnabled, storeKitTestEnabled, testModeEnabled } from "./testMode";
import reference from "../../../data/content-reference.json";
export interface Product {
  id: string;
  name: string;
  producer: number;
  tier: number;
  level: number;
  price: number;
}
export interface Producer {
  id: string;
  name: string;
  cityID: string;
  level: number;
  price: number;
  products: Product[];
}
export interface Requirement {
  item_id: string;
  quantity: number;
}
export interface Order {
  id: string;
  warmUp?: true;
  requirements: Requirement[];
  gold: number;
  xp: number;
  titles: string[];
}
interface PlanRow {
  producer_id: string;
  required_player_level: number;
  unlock_gold: number;
  product_unlocks: {
    item_id: string;
    tier: number;
    required_player_level: number;
    gold_cost: number;
  }[];
}
interface QuestRow {
  id: string;
  requirements: Requirement[];
  reward_gold: number;
  reward_xp: number;
  grants_title_ids: string[];
}
const data = reference as unknown as {
  locales: { tr: Record<string, string> };
  city1_opening_plan: { producers: PlanRow[]; intro_quests: QuestRow[] };
  city2_opening_plan: { producers: PlanRow[]; intro_quests: QuestRow[] };
};
export function name(id: string): string {
  const rank = rankedTitleNames.get(id);
  return rank
    ? `${contentName(rank.rankID)} ${contentName(rank.subjectID)}`
    : contentName(id);
}
export const startingCityID = "city6";
const frostpineOpening: Order = {
  id: "city6-opening", requirements: [{ item_id: "frostpine-item-1-2", quantity: 1 }],
  gold: 48, xp: 24, titles: [],
};
const plans = [data.city1_opening_plan, data.city2_opening_plan];
export const producers: Producer[] = plans
  .flatMap((plan, cityIndex) =>
    plan.producers.map((p) => ({ ...p, cityID: `city${cityIndex + 1}` })),
  )
  .map((p, i) => ({
    id: p.producer_id,
    get name() {
      return name(p.producer_id);
    },
    cityID: p.cityID,
    level: p.required_player_level,
    price: p.unlock_gold,
    products: p.product_unlocks.map((a) => ({
      id: a.item_id,
      get name() {
        return name(a.item_id);
      },
      producer: i,
      tier: a.tier,
      level: a.required_player_level,
      price: a.gold_cost,
    })),
  }));
// Atlas chains use the same city-local order and production engine.
const previewPlans = Object.entries(reference.city_preview_producers)
  .flatMap(
  ([cityID, chains]) => chains.map((chain, slot) => ({ cityID, chain, slot })),
);
const previewProducers: Producer[] = previewPlans.map(
  ({ cityID, chain: [id, ...items], slot }, index) => ({
    id: id!,
    get name() {
      return name(id!);
    },
    cityID,
    level: (reference.city_economy.find((rule) => rule.id === cityID)?.level ?? 1) + slot,
    price: cityID === startingCityID ? [0, 40, 60, 80, 120][slot]! : slot * 60,
    products: items.map((item, tier) => ({
      id: item,
      get name() {
        return name(item);
      },
      producer: producers.length + index,
      tier: tier + 1,
      level: 1,
      price: 0,
    })),
  }),
);
export const producerCatalog = [...producers, ...previewProducers];
export const products = producers.flatMap((p) => p.products);
const productCatalog = new Map(
  producerCatalog.flatMap((p) =>
    p.products.map((item) => [item.id, item] as const),
  ),
);
export const product = (id: string) => productCatalog.get(id)!;
const mapQuest = (q: QuestRow): Order => ({
  id: q.id,
  requirements: q.requirements,
  gold: q.reward_gold,
  xp: q.reward_xp,
  titles: q.grants_title_ids,
});
export const intro: Order[] =
  data.city1_opening_plan.intro_quests.map(mapQuest);
export const cityIntro = (s: Save) =>
  s.cityID === startingCityID ? [frostpineOpening]
    : plans[Number(s.cityID.slice(4)) - 1]?.intro_quests.map(mapQuest) ?? [];
export const cityRules = reference.city_economy;
const producersByCity = new Map(cityRules.map(({ id }) => [
  id, Object.freeze(producerCatalog.filter((producer) => producer.cityID === id)),
]));
const producersByID = new Map(producerCatalog.map((producer) => [producer.id, producer]));
export const cityProducers = (s: Save) => producersByCity.get(s.cityID) ?? [];
const newGameBoost = [100, 60, 30] as const;
export function newGameXpBoost(s: Save): number {
  if (s.orderModelVersion !== 1 || process.env.EXPO_PUBLIC_NEW_GAME_XP_BOOST === "false") return 0;
  return newGameBoost[cityRules.findIndex((rule) => rule.id === s.cityID)] ?? 0;
}
function boostedXp(xp: number, percent: number) {
  return xp + Math.round(xp * percent / 100);
}
// General-level route, regular fare, and fare after finishing the previous town.
// The latter fits the net order income of a single town, including early XP boosts.
const arcUnlocks = [
  [1, 0, 0], [8, 4000, 3500], [15, 10500, 5500], [24, 19000, 6500],
  [30, 30000, 7500], [36, 43000, 8000], [42, 58000, 8000],
  [48, 75000, 8000], [54, 95000, 8000], [60, 118000, 8000],
] as const;
type CityRule = (typeof cityRules)[number] & {
  route?: { from: string; fare: number; completed: boolean };
};
export const cityRule = (id: string, save?: Save): CityRule | undefined => {
  const index = cityRules.findIndex((rule) => rule.id === id);
  const rule = cityRules[index];
  const unlock = arcUnlocks[index];
  const previous = cityRules[index - 1];
  if (!rule || !unlock || !previous || save?.orderModelVersion !== 1) return rule;
  const [level, price, fare] = unlock;
  const completed = save.cities[previous.id]?.arc?.stage === 10;
  return { ...rule, level, gold: completed ? fare : price, route: { from: previous.id, fare, completed } };
};
export function meetsCityLevel(save: Save, rule: CityRule) {
  return rule.route?.completed || level(save) >= rule.level;
}
export interface RewardNotice {
  id: string;
  kind: "discovery" | "level" | "achievement" | "purchase";
  title: string;
  itemID?: string;
  cityID?: string;
  message?: string;
  ornament?: "gift" | "title" | "xp" | "energy";
  gold: number;
  gems: number;
  energy: number;
  xp: number;
  tickets?: number;
}
export function newCity(id: string): City {
  const first = producersByCity.get(id)![0]!;
  return {
    board: Array(BOARD_CAPACITY).fill(null),
    storage: [],
    storageCapacity: 12,
    owned: [first.id],
    opened: first.products.slice(0, 2).map((p) => p.id),
    batches: {},
    introIndex: 0,
    repeatIndex: 0,
  };
}
export interface Tile {
  id: string;
  item: string;
}
export interface City {
  board: (Tile | null)[];
  storage: Tile[];
  storageCapacity: number;
  owned: string[];
  opened: string[];
  batches: Record<string, { remaining: number; readyAt: number }>;
  powers?: Record<string, number>;
  introIndex: number;
  repeatIndex: number;
  orderXp?: number;
  arc?: CityArc;
  orderHistory?: string[];
  belenyakaOrderMix?: BelenyakaOrderMix;
  activeOrders?: Order[];
  producerOrder?: string;
  producerOrderItem?: string;
  fixedOrders?: Order[];
}
export interface Save {
  schema: 2;
  boardLayoutVersion?: 2;
  progressionVersion?: 2;
  orderModelVersion?: 1;
  warmUp?: WarmUpRound;
  season?: SeasonProgress;
  generalOrderOffset?: number;
  testOnly?: boolean;
  onboarding?: "welcome" | "produce" | "merge" | "deliver" | "energy" | "done";
  welcomeEnergy?: "available" | "pending" | "claimed";
  christmasEnergy?: "pending" | "claimed";
  powerHintSeen?: boolean;
  cityInvitations?: string[];
  xp: number;
  gold: number;
  gems: number;
  stamina: number;
  staminaCapacity?: number;
  claimedAchievements?: string[];
  deliveryProgress?: DeliveryProgress;
  energyAt: number;
  discoveries: string[];
  titles: string[];
  mastery: Record<string, number>;
  cityID: string;
  cities: Record<string, City>;
  sound: boolean;
  haptics?: boolean;
  reducedMotion: boolean;
  serial: number;
  rewardQueue?: RewardNotice[];
  energyPurchases?: { day: number; smallUsed: number };
  appStoreCreditTotal?: number;
  transactions?: string[];
  testAdRewards?: { day: string; receipts: string[] };
  rankingOrders?: RankingOrderTotals;
  energyBoost?: { startedAt: number; endsAt: number; day: string; receipts: string[] };
}
export const city = (s: Save) => s.cities[s.cityID]!;
const legacyThresholds = [0, 20, 60, 120, 200, 320, 480, 680, 920, 1200];
const thresholds = [0, 20, 60, 120, 320, 720, 1400, 2300, 3000, 3800];
function levelFloor(l: number, modern: boolean) {
  const values = modern ? thresholds : legacyThresholds;
  return l <= 10
    ? values[l - 1]!
    : values[9]! + (l - 10) * (modern ? 850 : 400);
}
export const level = (s: Save) => {
  if (s.orderModelVersion === 1) {
    const xp = s.xp + (s.generalOrderOffset ?? 0);
    let stage = 1;
    while (stage < 42 && xp >= generalFloor(stage + 1)) stage++;
    return stage === 42 ? 42 + Math.floor((xp - generalFloor(42)) / 16000) : stage;
  }
  const modern = s.progressionVersion === 2,
    values = modern ? thresholds : legacyThresholds;
  return s.xp >= values[9]!
    ? 10 + Math.floor((s.xp - values[9]!) / (modern ? 850 : 400))
    : values.filter((x) => s.xp >= x).length;
};
export const levelRange = (s: Save) => {
  const l = level(s),
    modern = s.progressionVersion === 2;
  if (s.orderModelVersion === 1) {
    const offset = s.generalOrderOffset ?? 0;
    return [generalFloor(l) - offset, generalFloor(l + 1) - offset] as const;
  }
  return [levelFloor(l, modern), levelFloor(l + 1, modern)] as const;
};
export function fresh(now: number, initialCityID = startingCityID): Save {
  return {
    schema: 2,
    boardLayoutVersion: BOARD_LAYOUT_VERSION,
    progressionVersion: 2,
    ...(testModeEnabled ? { testOnly: true } : {}),
    xp: 0,
    gold: 0,
    gems: 25,
    onboarding: "welcome",
    welcomeEnergy: "available",
    stamina: 100,
    staminaCapacity: 100,
    claimedAchievements: [],
    energyAt: now,
    discoveries: [],
    titles: [],
    mastery: {},
    cityID: initialCityID,
    cities: { [initialCityID]: newCity(initialCityID) },
    sound: true,
    reducedMotion: false,
    serial: 0,
  };
}
function tile(s: Save, item: string): Tile {
  return { id: "tile-" + ++s.serial, item };
}
// The serialized board keeps its existing width for compatibility with the save API.
export const playableBoard = (s: Save): City["board"] =>
  city(s).board.slice(0, boardCapacity(s.cityID));
export const count = (s: Save, id: string) => {
  const { board, storage } = city(s);
  const capacity = Math.min(board.length, boardCapacity(s.cityID));
  let total = 0;
  for (let index = 0; index < capacity; index++)
    if (board[index]?.item === id) total++;
  for (const tile of storage)
    if (tile?.item === id) total++;
  return total;
};
const cityOrderThresholds = [0, 20, 140, 520, 1100, 2700, 4600, 7000];
const cityOrderTiers = [[1, 2], [1, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 6], [5, 6]] as const;

function cityOrderXp(c: City) {
  return c.orderXp ?? c.introIndex * 22 + c.repeatIndex * 28;
}

function cityOrderArc(cityID: string) {
  const ruleIndex = cityRules.findIndex((rule) => rule.id === cityID);
  const start = levelFloor(cityRules[ruleIndex]!.level, true);
  // Legacy İpekyolu orders still use the previously shipped terminal-city curve.
  const nextRule = cityID === "city5" ? undefined : cityRules[ruleIndex + 1];
  const next = levelFloor(nextRule?.level ?? cityRules[ruleIndex]!.level + 9, true);
  return { xpSpan: next - start, nextGold: nextRule?.gold ?? 0 };
}

const cityOrderPace = (s: Save) => Math.max(1, cityOrderArc(s.cityID).xpSpan / 2300);

export function cityOrderStage(s: Save): number {
  if (city(s).arc) return city(s).arc!.stage;
  if (s.cityID === "city1") {
    const c = city(s);
    const producerCount = cityProducers(s).filter((p) => c.owned.includes(p.id)).length;
    return belenyakaLevel(cityOrderXp(c), producerCount);
  }
  if (s.cityID === startingCityID) {
    const local = city(s);
    return belenyakaLevel(cityOrderXp(local), local.owned.length);
  }
  const pace = cityOrderPace(s);
  const xp = cityOrderXp(city(s));
  const advanced = cityOrderThresholds.filter((threshold, index) =>
    xp >= threshold * (index < 3 ? 1 : pace)).length;
  return advanced + Math.max(0, Math.floor((xp / pace - cityOrderThresholds[7]!) / 2800));
}

export function cityOrderProgress(s: Save) {
  const stage = cityOrderStage(s);
  const xp = cityOrderXp(city(s));
  const arc = city(s).arc;
  if (arc) {
    const floor = cityThresholds[stage - 1]!;
    const next = cityThresholds[stage];
    const producer = cityProducers(s).slice(0, stage).find((entry) => !arc.entered.includes(entry.id));
    return { stage, xp, nextProducer: producer && !arc.entered.includes(producer.id) ? producer : undefined,
      remaining: next === undefined ? null : Math.max(0, next - xp),
      earned: next === undefined ? 0 : Math.min(next - floor, Math.max(0, xp - floor)),
      needed: next === undefined ? 0 : next - floor,
      needsVariety: stage < 10 && !varietyReady(arc),
    };
  }
  const matrix = s.cityID === "city1" || s.cityID === startingCityID;
  const producers = cityProducers(s);
  const owned = producers.filter((p) => city(s).owned.includes(p.id));
  const nextProducer = matrix && stage < belenyakaStages.length && stage >= belenyakaStageCap(owned.length)
    ? producers.find((p) => !city(s).owned.includes(p.id))
    : undefined;
  const threshold = (value: number) => {
    if (matrix) return belenyakaStages[value - 1]?.xp;
    const base = cityOrderThresholds[value - 1] ?? cityOrderThresholds[7]! + (value - 8) * 2800;
    return Math.ceil(base * (value <= 3 ? 1 : cityOrderPace(s)));
  };
  const floor = threshold(stage)!;
  const next = threshold(stage + 1);
  return {
    stage, xp, nextProducer,
    remaining: next === undefined ? null : Math.max(0, next - xp),
    earned: Math.max(0, xp - floor),
    needed: next === undefined ? 0 : next - floor,
  };
}

export const producerAccessLevel = (s: Save) =>
  s.orderModelVersion === 1 || s.cityID === startingCityID ? cityOrderStage(s) : level(s);

export const producerRequiredLevel = (s: Save, producer: Producer) =>
  s.orderModelVersion === 1 ? cityProducers(s).findIndex((entry) => entry.id === producer.id) + 1 : producer.level;

export function canFinishOnboarding(s: Save): boolean {
  const second = cityProducers(s)[1];
  return s.cityID !== startingCityID || s.orderModelVersion !== 1 ||
    Boolean(second && city(s).arc?.entered.includes(second.id));
}

export function producerUnlockCost(s: Save, producer: Producer) {
  const arc = city(s).arc;
  const hasGate = arc?.cards.some((card) => card.purpose === "gate" && card.producerID === producer.id);
  const canEarn = arc?.cards.some((card) => card.purpose !== "gate" && !missingOrderProducer(s, card));
  return hasGate && !canEarn ? Math.min(s.gold, producer.price) : producer.price;
}

export function cityOrderTierRange(s: Save): readonly [number, number] {
  const stage = cityOrderStage(s);
  if (city(s).arc) return tierRange(stage);
  if (s.cityID === "city1") return belenyakaStages[stage - 1]!.tiers;
  if (s.cityID === startingCityID) {
    const tier = Math.min(10, stage);
    return [Math.max(1, tier - 2), Math.max(2, tier)];
  }
  if (stage === 1) return [1, 2];
  if (stage === 3) return [2, 3];
  if (stage <= 8) return cityOrderTiers[stage - 1]!;
  return [Math.min(8, stage - 3), Math.min(9, stage - 2)];
}

export function missingOrderProducer(s: Save, order: Order) {
  const owned = city(s).owned;
  for (const line of order.requirements) {
    const producer = producerCatalog[product(line.item_id).producer]!;
    if (!owned.includes(producer.id)) return producer;
  }
}

const orderSignature = (order: Order) =>
  order.requirements.map(({ item_id }) => item_id).sort().join(",");

function repeatOrders(s: Save, reserved: Order[], existing: Order[]) {
  const c = city(s);
  const stage = cityOrderStage(s);
  const groups = cityProducers(s).filter((p) => c.owned.includes(p.id));
  const [tierFloor, tierMax] = cityOrderTierRange(s);
  const delivered = s.deliveryProgress?.[s.cityID]?.items ?? {};
  const signatures = new Set(reserved.map(orderSignature));
  const pool: Order[] = [];
  const ids = new Set<string>();
  const add = (order: Order) => {
    const key = orderSignature(order);
    if (ids.has(order.id) || signatures.has(key)) return;
    ids.add(order.id);
    signatures.add(key);
    pool.push(order);
  };
  existing.forEach(add);
  if (s.cityID === "city1" && c.introIndex === 0) {
    if (c.repeatIndex < 2) add({
      id: `city1-repeat-${c.repeatIndex}-warmup`,
      requirements: [{ item_id: "item1", quantity: 1 }],
      gold: 12, xp: 0, titles: [],
    });
    return pool;
  }
  const { xpSpan, nextGold } = cityOrderArc(s.cityID);
  const goldRate = Math.max(21, Math.ceil(nextGold * 11 / xpSpan));
  if (s.cityID === "city1") {
    const products = groups.sort((a, b) => c.owned.indexOf(a.id) - c.owned.indexOf(b.id))
      .flatMap((p) => p.products);
    return belenyakaOrders(c, stage, products, reserved, pool, goldRate);
  }
  const candidates = groups.flatMap((p) =>
    p.products.filter((item) => item.tier >= tierFloor && item.tier <= tierMax));
  const start = c.repeatIndex % Math.max(1, candidates.length);
  const rotated = [...candidates.slice(start), ...candidates.slice(0, start)];
  const make = (items: Product[], index: string) => {
    const requirements = items.map((item) => ({ item_id: item.id, quantity: 1 }));
    const effort = items.reduce((total, p) => total + 2 ** (p.tier - 1), 0);
    const simple = items.length === 1 && items[0]!.tier === 1;
    return {
      id: `${s.cityID}-repeat-${c.repeatIndex}-${index}`,
      requirements,
      gold: goldRate * effort + 4 * items.length,
      xp: simple ? 3 : 10 * effort + 4 * (items.length - 1),
      titles: [],
    };
  };
  const featured = rotated.filter((item) => item.tier >= tierFloor);
  const usage = new Map<string, number>();
  const countProducts = (order: Order) => {
    for (const { item_id } of order.requirements)
      usage.set(item_id, (usage.get(item_id) ?? 0) + 1);
  };
  [...reserved, ...pool].forEach(countProducts);
  const uses = (p: Product) => usage.get(p.id) ?? 0;
  const singles = new Set<string>();
  const mixes = new Set<string>();
  let preferMix = stage >= 2;
  while (pool.length < 5) {
    const choices = [...featured].sort((a, b) => uses(a) - uses(b));
    const minimumLeadTier = s.cityID === startingCityID ? Math.min(tierMax, Math.max(...candidates.map((item) => item.tier))) : tierFloor;
    const single = choices.find((p) => p.tier >= minimumLeadTier &&
      !singles.has(p.id) && (p.tier > 1 || (stage < 3 && (delivered[p.id] ?? 0) < 2)));
    const mixed = stage >= 2 && choices.find((p) => p.tier >= minimumLeadTier && !mixes.has(p.id));
    const lead = preferMix ? mixed || single : single || mixed;
    if (!lead) break;
    const mixing = lead === mixed && (preferMix || !single);
    (mixing ? mixes : singles).add(lead.id);
    const slot = c.repeatIndex + pool.length;
    const wanted = stage >= 8 && slot % 7 === 0 ? 4 : stage >= 6 && slot % 3 === 0 ? 3 : 2;
    const fillers = mixing ? rotated.filter((p) => p.id !== lead.id && (s.cityID !== startingCityID || p.producer !== lead.producer))
      .sort((a, b) => uses(a) - uses(b)).filter((p, index, candidates) => s.cityID !== startingCityID || candidates.findIndex((candidate) => candidate.producer === p.producer) === index)
      .slice(0, wanted - 1) : [];
    if (mixing && !fillers.length) continue;
    const order = make([lead, ...fillers], `${mixing ? "mix" : "single"}-${lead.id}`);
    const before = pool.length;
    add(order);
    if (pool.length > before) {
      countProducts(order);
      preferMix = stage >= 4 || (stage >= 2 && !mixing);
    }
  }
  return pool;
}

export function orders(s: Save): Order[] {
  const c = city(s);
  if (c.arc) {
    const round = s.warmUp;
    const cards = round?.cityID === s.cityID && round.cards.length
      ? [...c.arc.cards, ...round.cards.slice(0, 2)]
      : c.arc.cards;
    const percent = newGameXpBoost(s);
    return percent ? cards.map((card) =>
      card.warmUp || ("purpose" in card && (card.purpose === "normal" || card.purpose === "variety"))
        ? { ...card, xp: boostedXp(card.xp, percent) }
        : card,
    ) : cards;
  }
  const [tierFloor, tierMax] = cityOrderTierRange(s);
  const result = [...(c.fixedOrders ?? [])];
  const planned = cityIntro(s)[c.introIndex];
  let opening = planned && result.find((order) => order.id === planned.id);
  if (planned && !opening && (s.cityID === "city1" || s.cityID === startingCityID)) opening = planned;
  if (planned && !opening) {
    const quantities = new Map<string, number>();
    for (const line of planned.requirements) {
      const item = product(line.item_id);
      const chain = producerCatalog[item.producer]!.products;
      const tier = Math.min(chain.length, tierMax, Math.max(tierFloor, item.tier));
      const itemID = chain[tier - 1]!.id;
      quantities.set(itemID, (quantities.get(itemID) ?? 0) + line.quantity);
    }
    opening = {
      ...planned,
      requirements: [...quantities].map(([item_id, quantity]) => ({ item_id, quantity })),
    };
  }
  const cached = (c.activeOrders ?? []).filter((order) =>
    s.cityID !== "city1" || (c.introIndex === 0 && order.id.endsWith("-warmup")) ||
    order.requirements.some(({ item_id }) => product(item_id).tier >= 2));
  const cachedSignatures = new Set(cached.map(orderSignature));
  if (opening && !result.some((order) => order.id === opening.id) &&
      !cachedSignatures.has(orderSignature(opening))) result.unshift(opening);
  const producerPrefix = `${s.cityID}-producer-`;
  const belenyaka = s.cityID === "city1";
  if (!result.some((order) => order.id.startsWith(producerPrefix) &&
        (!belenyaka || missingOrderProducer(s, order))) &&
      (belenyaka || c.producerOrder || !opening || !missingOrderProducer(s, opening))) {
    const locked = (belenyaka ? undefined : cityProducers(s).find((p) => p.id === c.producerOrder)) ??
      cityProducers(s).find((p) => !c.owned.includes(p.id) && p.level <= producerAccessLevel(s));
    if (locked) {
      const primary = locked.products.find((p) => p.id === c.producerOrderItem) ??
        locked.products[Math.min(locked.products.length, (s.cityID === startingCityID ? 1 : Math.max(2, tierFloor))) - 1]!;
      const item = belenyaka
        ? [primary, ...locked.products.filter((p) => p.tier >= 2)].find((p) =>
            !result.some((order) => orderSignature(order) === p.id))
        : primary;
      if (item && (belenyaka || (!cachedSignatures.has(item.id) &&
          !result.some((order) => order.requirements.some((line) => line.item_id === item.id))))) result.push({
        id: `${s.cityID}-producer-${locked.id}`,
        requirements: [{ item_id: item.id, quantity: 1 }],
        gold: 24,
        xp: 12,
        titles: [],
      });
    }
  }
  const normal = repeatOrders(s, result, cached);
  if (s.cityID === "city1" && c.introIndex === 0) return [...result, ...normal];
  const nextMastery = productionMastery(s).find((rule) => rule.missing.length);
  const masteryItem = nextMastery?.missing.flatMap((tier) => cityProducers(s)
    .filter((p) => c.owned.includes(p.id))
    .flatMap((p) => p.products[tier - 1] ?? []))
    .find((item) => item.tier >= (belenyaka ? Math.max(2, tierFloor) : tierFloor) && item.tier <= tierMax);
  if (masteryItem && !result.some((order) => order.id.startsWith(`${s.cityID}-mastery-`)) &&
      ![...result, ...normal].some((order) =>
    order.requirements.some((r) => product(r.item_id).tier === masteryItem.tier))) {
    const mustMix = masteryItem.tier === 1;
    const pair = mustMix ? producerCatalog[masteryItem.producer]?.products[1] : undefined;
    const lines = [masteryItem, ...(pair ? [pair] : [])];
    if (mustMix && !pair) return [...result, ...normal];
    const signature = lines.map((item) => item.id).sort().join(",");
    if ([...result, ...normal].some((order) => orderSignature(order) === signature)) return [...result, ...normal];
    const requirements = lines.map((item) => ({ item_id: item.id, quantity: 1 }));
    if (s.cityID === "city1" && (c.orderHistory ?? []).includes(deliverySignature({ requirements })))
      return [...result, ...normal];
    const effort = lines.reduce((sum, item) => sum + 2 ** (item.tier - 1), 0);
    result.push({
      id: `${s.cityID}-mastery-${masteryItem.id}`,
      requirements,
      gold: 12 * effort,
      xp: 7 * effort,
      titles: [],
    });
  }
  return [...result, ...normal];
}

function retainOrders(c: City, cityID: string, list: Order[], delivered?: string) {
  if (c.arc) return;
  if (cityID === "city1") rememberBelenyakaOrders(c, list, delivered);
  c.activeOrders = list.filter((order) => order.id !== delivered && order.id.includes("-repeat-"));
  c.fixedOrders = list.filter((order) => order.id !== delivered && !order.id.includes("-repeat-"));
}

export const canDeliver = (s: Save, o: Order) =>
  !missingOrderProducer(s, o) &&
  o.requirements.every((r) => count(s, r.item_id) >= r.quantity);
export function needsEmergencyBoardSpace(s: Save): boolean {
  const c = city(s);
  const board = playableBoard(s);
  if (board.includes(null)) return false;
  if (!s.season) {
    const priceMultiplier = 1 + (c.storageCapacity - 12) / 4;
    if (c.storage.length < c.storageCapacity || s.gold >= 100 * priceMultiplier || s.gems >= 5 * priceMultiplier)
      return false;
  }
  if (orders(s).some((order) => canDeliver(s, order))) return false;
  const seen = new Set<string>();
  for (const tile of board) {
    if (!tile) continue;
    const item = product(tile.item);
    if (!producerCatalog[item.producer]?.products[item.tier]) continue;
    if (seen.has(tile.item)) return false;
    seen.add(tile.item);
  }
  return true;
}

export type Action =
  | { type: "onboarding-start" | "onboarding-replay" | "onboarding-finish" | "welcome-energy" | "christmas-energy" | "power-hint-seen" }
  | { type: "produce"; id: string }
  | { type: "power"; id: string; mode: number }
  | { type: "energy-capacity" }
  | { type: "producer-refill"; id: string }
  | ({ receipt: string; producerID?: string; cityID?: string } & (
      | { type: "test-ad-reward"; boost?: boolean }
      | { type: "verified-ad-reward"; boostDay?: string }
    ))
  | { type: "test-energy-fill" }
  | { type: "test-gold-add" }
  | { type: "test-gems-add" }
  | { type: "test-level-up" }
  | { type: "travel"; id: string }
  | { type: "dismiss-reward"; id: string }
  | { type: "exchange"; id: string }
  | { type: "storekit-credit"; sku: string; transaction: string }
  | { type: "claim-achievement"; id: string }
  | { type: "season-guide-seen"; step: SeasonGuideStep }
  | { type: "open-season-box"; id: string }
  | { type: "dismiss-season-opening"; sequence: number }
  | { type: "move"; from: number; to: number }
  | { type: "deliver"; id: string }
  | { type: "buy"; id: string }
  | { type: "unlock"; id: string }
  | { type: "store"; index: number }
  | { type: "emergency-discard"; index: number; expectedID: string }
  | { type: "restore"; index: number; expectedID?: string }
  | { type: "expand"; gems: boolean }
  | { type: "tick" }
  | { type: "sound" }
  | { type: "haptics" }
  | { type: "motion" };
export interface Result {
  state: Save;
  kind:
    | "none"
    | "produce"
    | "move"
    | "merge"
    | "reward"
    | "unlock"
    | "blocked"
    | "tap";
  message: string;
  from?: number;
  to?: number;
  ticketsEarned?: number;
}
/** Clone mutable containers once per domain action; tile identities remain immutable. */
function copySave(s: Save): Save {
  const c = city(s);
  return {
    ...s,
    discoveries: [...s.discoveries],
    rewardQueue: [...(s.rewardQueue ?? [])],
    transactions: [...(s.transactions ?? [])],
    titles: [...s.titles],
    mastery: { ...s.mastery },
    claimedAchievements: [...(s.claimedAchievements ?? [])],
    cities: {
      ...s.cities,
      [s.cityID]: {
        ...c,
        ...(c.arc ? { arc: { ...c.arc, cards: [...c.arc.cards] } } : {}),
        board: [...c.board],
        storage: [...c.storage],
        owned: [...c.owned],
        opened: [...c.opened],
        powers: { ...c.powers },
        batches: Object.fromEntries(
          Object.entries(c.batches).map(([id, b]) => [id, { ...b }]),
        ),
      },
    },
  };
}
export const energyCapacityStep = reference.energy_design.capacity_step;
export const energyIntervalMs =
  reference.energy_design.regeneration_seconds * 1000;
export const productionBatchSize = 80;
export const productionCooldownMs = 120000;
export const productionPowerCosts = reference.energy_design.power_costs;
// The highest unlocked town determines the shared passive refill limit.
export function energyCap(s: Save) {
  for (let index = cityRules.length - 1; index >= 0; index--) {
    const rule = cityRules[index]!;
    if (rule.enabled && Object.hasOwn(s.cities, rule.id)) return 100 + index * 20;
  }
  return 100;
}
export const energyUpgradeCost = (_s: Save) => 3;
export const energyBoostDurationMs = 2 * 60 * 60 * 1000;
export const energyBoostDailyLimit = 2;
export function energyBoostUsed(s: Save, now: number) {
  return s.energyBoost?.day === new Date(now).toISOString().slice(0, 10)
    ? s.energyBoost.receipts.length : 0;
}
function energyElapsed(s: Save, now: number) {
  const boost = s.energyBoost;
  const overlap = boost
    ? Math.max(0, Math.min(now, boost.endsAt) - Math.max(s.energyAt, boost.startedAt))
    : 0;
  return Math.max(0, now - s.energyAt) + 2 * overlap;
}
function grantEnergyBoost(s: Save, receipt: string, day: string, now: number) {
  const previous = s.energyBoost;
  const active = previous && previous.endsAt > now;
  // Keep the fraction already earned if a previous boost just ended.
  if (previous && !active) s.energyAt = now - energyElapsed(s, now);
  const newestDay = previous && previous.day > day ? previous.day : day;
  const receipts = previous?.day === newestDay ? previous.receipts : [];
  s.energyBoost = {
    startedAt: active ? previous.startedAt : now,
    endsAt: (active ? previous.endsAt : now) + energyBoostDurationMs,
    day: newestDay,
    receipts: day === newestDay && receipts.length < energyBoostDailyLimit ? [...receipts, receipt] : receipts,
  };
}
export function energyDeadline(s: Save, units: number) {
  let remaining = units * energyIntervalMs;
  const boost = s.energyBoost;
  if (!boost || boost.endsAt <= s.energyAt) return s.energyAt + remaining;
  const start = Math.max(s.energyAt, boost.startedAt);
  const before = start - s.energyAt;
  if (remaining <= before) return s.energyAt + remaining;
  remaining -= before;
  const boosted = (boost.endsAt - start) * 3;
  return remaining <= boosted ? start + remaining / 3 : boost.endsAt + remaining - boosted;
}
export function nextEnergySeconds(s: Save, now: number): number | null {
  if (s.stamina >= energyCap(s)) return null;
  const currentTime = Math.max(now, s.energyAt);
  const nextUnit = Math.floor(energyElapsed(s, currentTime) / energyIntervalMs) + 1;
  return Math.ceil((energyDeadline(s, nextUnit) - currentTime) / 1000);
}
export function energyCountdown(s: Save, now: number) {
  if (s.stamina >= energyCap(s)) return "";
  const seconds = Math.max(0, Math.ceil((energyDeadline(s, energyCap(s) - s.stamina) - now) / 1000));
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60),
    sec = seconds % 60;
  return `${h ? h + ":" : ""}${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
export const exchanges = [
  {
    id: "energy25",
    title: "25 enerji",
    gems: 5,
    gold: 0,
    energy: 25,
    grantGold: 0,
  },
  {
    id: "energy100",
    title: "100 enerji",
    gems: 20,
    gold: 0,
    energy: 100,
    grantGold: 0,
  },
  {
    id: "gold500",
    title: "500 altın",
    gems: 5,
    gold: 0,
    energy: 0,
    grantGold: 500,
  },
];
export const dailySmallEnergyLimit = 4;
export const energyPurchaseDay = (now: number) => Math.floor(now / 86_400_000);
export function energyPurchaseOffer(save: Save, now: number) {
  const day = energyPurchaseDay(now);
  const previous = save.energyPurchases;
  const used = previous && previous.day >= day ? previous.smallUsed : 0;
  const remaining = dailySmallEnergyLimit - used;
  return { remaining, offer: exchanges[remaining > 0 ? 0 : 1]! };
}
export const gemPacks = [
  { sku: "com.erditaskin.masterland.gems100", gems: 100, turkeyPrice: 100, globalBasePriceUsd: 2 },
  { sku: "com.erditaskin.masterland.gems250", gems: 250, turkeyPrice: 200, globalBasePriceUsd: 4 },
  { sku: "com.erditaskin.masterland.gems600", gems: 600, turkeyPrice: 500, globalBasePriceUsd: 10 },
  { sku: "com.erditaskin.masterland.gems1500", gems: 1500, turkeyPrice: 1200, globalBasePriceUsd: 24 },
] as const;
export const storeProducts = [
  ...gemPacks.map(({ sku, gems }) => ({ sku, gems, gold: 0, title: `${gems} elmas` })),
  {
    sku: "com.erditaskin.masterland.gems30",
    title: "30 elmas",
    gems: 30,
    gold: 0,
  },
  {
    sku: "com.erditaskin.masterland.gold2500",
    title: "2.500 altın",
    gems: 0,
    gold: 2500,
  },
];
export function productionMastery(s: Save) {
  const delivered = s.deliveryProgress?.[s.cityID]?.items ?? {};
  const tiers = new Set(
    Object.keys(delivered).filter((id) => delivered[id]! > 0).map((id) => product(id)?.tier),
  );
  const [tierFloor] = cityOrderTierRange(s);
  const supported = new Set(cityProducers(s).flatMap((p) => p.products.map((item) => item.tier)));
  return [2, 4, 8].map((power, index) => {
    const start = index * 3 + 1;
    const required = [start, start + 1, start + 2].filter((tier) => supported.has(tier));
    const arc = city(s).arc;
    const missing = arc?.legacyPowers?.includes(power) ? [] : required.filter((tier) => !tiers.has(tier) && !arc?.masteryCredits?.includes(tier) &&
      !(!arc && tier < tierFloor && [...tiers].some((deliveredTier) => deliveredTier >= tierFloor)));
    return { power, required, missing, unlocked: required.length > 0 && missing.length === 0 };
  });
}

export function productionLock(s: Save, p: Producer, mode: number) {
  const item = p.products[mode - 1];
  if (!item) return "unavailable";
  if (mode > 1 && !s.discoveries.includes(item.id)) return "discovery";
  if (mode > 1 && s.stamina <= energyCap(s) &&
      !productionMastery(s).slice(0, mode - 1).every((rule) => rule.unlocked)) return "mastery";
  if (mode > 1 && s.stamina < productionPowerCosts[mode - 1]!) return "energy";
  return null;
}

export function productionPlan(s: Save, p: Producer) {
  const selected = city(s).powers?.[p.id] ?? 1;
  const unlocked = selected > 1 && s.stamina <= energyCap(s) &&
    s.stamina >= productionPowerCosts[selected - 1]! &&
    productionMastery(s).slice(0, selected - 1).every((rule) => rule.unlocked);
  const effective = s.stamina > energyCap(s) || unlocked ? selected : 1;
  return {
    selected,
    effective,
    cost: productionPowerCosts[effective - 1]!,
    product: p.products[effective - 1]!,
  };
}
export interface Achievement {
  id: string;
  city_id: string;
  enabled: boolean;
  kind: string;
  metric: string;
  target: number;
  subject_id: string | null;
  requirements?: DeliveryRequirement[];
  profession_id?: string;
  rank_id?: string;
  badge_id?: string;
  celebration?: {
    message?: string;
    ornament?: "gift" | "title" | "xp" | "energy";
  };
  reward: {
    capacity?: number;
    energy?: number;
    xp?: number;
    gold?: number;
    gems?: number;
    title?: string;
  };
}
const producerProfession = new Map(
  reference.city_specialties.flatMap((city) =>
    city.professions.flatMap((profession) =>
      profession.producer_ids.map(
        (producer) => [producer, profession.id] as const,
      ),
    ),
  ),
);
const rankedTitleNames = new Map<
  string,
  { rankID: string; subjectID: string }
>();
const legacyCityRanks = cityRules.flatMap((city) =>
  reference.city_delivery_ranks.map((rank): Achievement => ({
    id: `${city.id}-delivery-${rank.id}`,
    city_id: city.id,
    enabled: false,
    kind: "title",
    metric: "retired",
    target: rank.target,
    subject_id: null,
    reward: rank.reward,
  })),
);
const specialtyAchievements = reference.city_specialties.flatMap((city) =>
  reference.city_delivery_ranks.flatMap((rank) => {
    const requirements: DeliveryRequirement[] = city.professions.map(
      (profession) => ({
        metric: "delivery_orders",
        producer_ids: profession.producer_ids,
        match: "any",
        target: rank.target,
      }),
    );
    return [
      ...city.professions.map((profession, index) => ({
        id: profession.id,
        requirements: [requirements[index]!],
        combined: false,
      })),
      { id: city.combo_id, requirements, combined: true },
    ].map((subject): Achievement => {
      const id = `${city.city_id}-${subject.id}-${rank.id}`;
      rankedTitleNames.set(id, { rankID: rank.id, subjectID: subject.id });
      return {
        id,
        city_id: city.city_id,
        enabled: true,
        kind: "title",
        metric: subject.combined
          ? "city_mastery_combo"
          : "city_mastery_profession",
        target: subject.combined ? requirements.length : rank.target,
        subject_id: subject.id,
        profession_id: subject.combined ? undefined : subject.id,
        rank_id: rank.id,
        requirements: subject.requirements,
        reward: { ...rank.reward, title: id },
      };
    });
  }),
);
export const achievements: Achievement[] = [
  ...(reference.achievements as Achievement[]),
  ...specialtyAchievements,
  ...legacyCityRanks,
];

export function achievementName(a: Achievement) {
  return name(a.id);
}

export function cityAchievements(cityID: string) {
  return achievements.filter(
    (entry) => entry.city_id === cityID && entry.enabled,
  );
}

export function achievementRequirementProgress(
  s: Save,
  a: Achievement,
  requirement: DeliveryRequirement,
) {
  const total = deliveryProgress(
    s.deliveryProgress,
    a.city_id,
    requirement,
    (id) => producerCatalog[product(id)?.producer]?.id,
  );
  if (!s.cities[a.city_id]?.arc || !a.rank_id || requirement.target < 5) return total;
  const progress = s.deliveryProgress?.[a.city_id];
  const mixed = Object.entries(progress?.ordersByProducerSet ?? {}).reduce((sum, [key, count]) => {
    const producers = JSON.parse(key) as string[];
    return sum + (producers.length > 1 && producers.some((id) => requirement.producer_ids.includes(id)) ? count : 0);
  }, 0);
  const mixedTarget = Math.ceil(requirement.target / 5);
  return Math.min(total, requirement.target - Math.max(0, mixedTarget - mixed));
}

export function achievementProfessionNames(a: Achievement): string[] {
  return (
    reference.city_specialties.find((city) => city.city_id === a.city_id)
      ?.professions ?? []
  ).map((profession) => name(profession.id));
}

export function achievementProgress(s: Save, a: Achievement): number {
  const c = s.cities[a.city_id];
  if (!c) return 0;
  if (c.arc?.legacyReady?.includes(a.id)) return a.target;
  if (a.requirements?.length) {
    if (a.metric === "city_mastery_combo")
      return a.requirements.filter(
        (requirement) =>
          achievementRequirementProgress(s, a, requirement) >=
          requirement.target,
      ).length;
    if (a.metric === "city_mastery_profession")
      return Math.min(
        a.target,
        achievementRequirementProgress(s, a, a.requirements[0]!),
      );
    const ratio = Math.min(
      ...a.requirements.map((requirement) =>
        requirement.target > 0
          ? achievementRequirementProgress(s, a, requirement) /
            requirement.target
          : 0,
      ),
    );
    return Math.min(a.target, Math.floor(a.target * ratio));
  }
  switch (a.metric) {
    case "intro":
      return c.arc ? c.arc.opening + Math.max(0, c.arc.entered.length - 1) : c.introIndex;
    case "owned":
      return c.owned.length;
    case "discoveries":
      return s.discoveries.filter(
        (id) =>
          producerCatalog[product(id).producer] &&
          c.owned.includes(producerCatalog[product(id).producer]!.id),
      ).length;
    case "producer_discoveries":
      return s.discoveries.filter(
        (id) => producerCatalog[product(id).producer]?.id === a.subject_id,
      ).length;
    case "item":
      return a.subject_id && s.discoveries.includes(a.subject_id) ? 1 : 0;
    default:
      return 0;
  }
}
export function earnedBadges(s: Save) {
  return achievements
    .filter((a) => a.badge_id && (s.claimedAchievements ?? []).includes(a.id))
    .map((a) => ({
      achievementID: a.id,
      badgeID: a.badge_id!,
      titleID: a.reward.title,
      professionID: a.profession_id,
      rankID: a.rank_id,
      cityID: a.city_id,
    }));
}
export function achievementState(s: Save, a: Achievement) {
  if ((s.claimedAchievements ?? []).includes(a.id)) return "claimed";
  if (!a.enabled || !s.cities[a.city_id]) return "locked";
  if (s.cities[a.city_id]?.arc?.legacyReady?.includes(a.id)) return "ready";
  if (
    a.requirements?.some(
      (r) =>
        !Number.isSafeInteger(r.target) ||
        r.target < 1 ||
        !r.producer_ids.length ||
        r.producer_ids.some(
          (id) =>
            producersByID.get(id)?.cityID !== a.city_id,
        ),
    )
  )
    return "locked";
  if (a.requirements?.length)
    return a.requirements.every(
      (requirement) =>
        achievementRequirementProgress(s, a, requirement) >= requirement.target,
    )
      ? "ready"
      : "progress";
  return achievementProgress(s, a) >= a.target ? "ready" : "progress";
}
function grantEnergy(s: Save, _capacity: number, energy: number, now: number) {
  s.stamina += energy;
  if (s.stamina >= energyCap(s)) s.energyAt = now;
}
// The saved board has spare cells. Keep old tiles there until a playable cell opens.
function restoreBoardTiles(board: City["board"], capacity: number, storage?: Tile[]) {
  for (let index = capacity; index < board.length; index++) {
    const item = board[index];
    if (!item) continue;
    const slot = board.indexOf(null);
    if (slot >= 0 && slot < capacity) board[slot] = item;
    else if (storage) storage.push(item);
    else break;
    board[index] = null;
  }
}

export function migrateCurrentSave(s: Save, now: number): Save {
  const out = copySave(s);
  if (out.boardLayoutVersion === undefined) {
    for (const [id, citySave] of Object.entries(out.cities)) {
      const board = [...citySave.board];
      while (board.length < BOARD_CAPACITY) board.push(null);
      out.cities[id] = { ...citySave, board };
    }
    out.boardLayoutVersion = BOARD_LAYOUT_VERSION;
  }
  for (const [id, citySave] of Object.entries(out.cities)) {
    const capacity = boardCapacity(id);
    if (!citySave.board.slice(capacity).some(Boolean)) continue;
    const board = [...citySave.board];
    const storage = [...citySave.storage];
    restoreBoardTiles(board, capacity, out.season ? undefined : storage);
    const storageCapacity = Math.max(citySave.storageCapacity, 12 + Math.ceil((storage.length - 12) / 4) * 4);
    out.cities[id] = { ...citySave, board, storage, storageCapacity };
  }
  if (s.progressionVersion !== 2) {
    const oldLevel = level(s),
      [start, end] = levelRange(s);
    const progress = (s.xp - start) / (end - start);
    out.progressionVersion = 2;
    out.xp =
      levelFloor(oldLevel, true) +
      Math.floor(
        progress *
          (levelFloor(oldLevel + 1, true) - levelFloor(oldLevel, true)),
      );
  }
  if (testModeEnabled) out.testOnly = true;
  delete out.staminaCapacity;
  if (out.stamina >= energyCap(out)) out.energyAt = now;
  return out;
}
/** Old saves retain their wire shape; active Season saves have no storage inventory. */
export function activateSeason(save: Save, seed: () => string): Save {
  const season = save.season ?? { seed: seed(), balances: {}, sequence: 0 };
  if (save.season && Object.values(save.cities).every((town) => !town.storage.length && town.storageCapacity === 12))
    return save;
  const cities = Object.fromEntries(Object.entries(save.cities).map(([id, town]) =>
    [id, town.storage.length || town.storageCapacity !== 12 ? { ...town, storage: [], storageCapacity: 12 } : town]));
  return { ...save, season, cities };
}

// Older clients allowed players to mark the Frostpine tour done before the first producer gate.
function repairSkippedFrostpineGate(save: Save) {
  const town = save.cities[startingCityID];
  const arc = town?.arc;
  if (save.onboarding !== "done" || !arc || arc.stage < 2) return;
  const producers = cityProducers({ ...save, cityID: startingCityID });
  const second = producers[1];
  if (!second || town.owned.includes(second.id) || arc.entered.includes(second.id)) return;
  const firstItem = second.products[0]!;
  const repairedArc = {
    ...arc,
    entered: [...arc.entered, second.id],
    cards: arc.cards.filter((card) => card.purpose !== "gate" || card.producerID !== second.id),
  };
  save.cities[startingCityID] = {
    ...town,
    owned: [...town.owned, second.id],
    opened: [...new Set([...town.opened, firstItem.id])],
    arc: repairedArc,
  };
  settleArc(repairedArc, startingCityID, producers, cityOrderXp(town), save.gold);
}

export function activateOrderModel(save: Save, preserve: boolean): Save {
  if (save.orderModelVersion === 1) {
    const current = city(save);
    if (!current.arc) return save;
    const next = copySave(save);
    const arc = city(next).arc!;
    settleArc(arc, next.cityID, cityProducers(next), cityOrderXp(current), next.gold);
    if (preserve) repairSkippedFrostpineGate(next);
    return next;
  }
  const upgraded = { ...save, orderModelVersion: 1 as const, cities: { ...save.cities } };
  if (preserve) {
    const oldLevel = level(save);
    const [start, end] = levelRange(save);
    const progress = (save.xp - start) / Math.max(1, end - start);
    upgraded.generalOrderOffset = generalFloor(oldLevel) +
      Math.floor(progress * (generalFloor(oldLevel + 1) - generalFloor(oldLevel))) - save.xp;
  }
  for (const [id, previous] of Object.entries(save.cities)) {
    const local = { ...save, cityID: id };
    const producers = cityProducers(local);
    const first = producers[0];
    if (!first) continue;
    const arc = emptyArc(first.id);
    let orderXp = 0;
    const hadProgress = preserve && (cityOrderXp(previous) > 0 || previous.owned.length > 1);
    if (hadProgress) {
      const progress = cityOrderProgress(local);
      arc.stage = Math.max(2, Math.min(10, progress.stage));
      arc.opening = 2;
      arc.entered = producers.filter((producer) => previous.owned.includes(producer.id)).map((producer) => producer.id);
      arc.previousXp = cityOrderXp(previous);
      arc.legacyReady = cityAchievements(id).filter((entry) => achievementState(local, entry) === "ready").map((entry) => entry.id);
      arc.legacyPowers = productionMastery(local).filter((entry) => entry.unlocked).map((entry) => entry.power);
      const start = cityThresholds[arc.stage - 1]!;
      const end = cityThresholds[arc.stage] ?? start;
      orderXp = start + Math.floor((end - start) * Math.min(1, progress.earned / Math.max(1, progress.needed)));
      const unique = new Set<string>();
      arc.cards = orders(local).filter((order) => {
        const signature = orderSignature(order);
        if (unique.has(signature) || missingOrderProducer(local, order)) return false;
        unique.add(signature);
        return true;
      }).slice(0, 4).map((order) => ({ ...order, stage: 0, purpose: "normal" }));
    }
    upgraded.cities[id] = { ...previous, arc, orderXp };
    settleArc(arc, id, producers, orderXp, upgraded.gold);
  }
  upgraded.cityInvitations = save.cityInvitations?.filter((id) => {
    const rule = cityRule(id, upgraded);
    return rule && meetsCityLevel(upgraded, rule) && upgraded.gold >= rule.gold;
  });
  upgraded.rewardQueue = save.rewardQueue?.filter((notice) =>
    !notice.cityID || upgraded.cityInvitations?.includes(notice.cityID));
  if (preserve && upgraded.cities[save.cityID]?.arc?.opening === 2) upgraded.onboarding = "done";
  if (preserve && save.onboarding === "done") repairSkippedFrostpineGate(upgraded);
  return upgraded;
}

function announceCityAccess(s: Save, mutable: () => Save) {
  for (const entry of cityRules) {
    if (entry.id === startingCityID || !entry.enabled || s.cities[entry.id] || s.cityInvitations?.includes(entry.id)) continue;
    const rule = cityRule(entry.id, s)!;
    if (s.gold < rule.gold || !meetsCityLevel(s, rule)) continue;
    const next = mutable();
    next.cityInvitations = [...(next.cityInvitations ?? []), rule.id];
    next.rewardQueue!.push({
      id: `city-available-${rule.id}`, kind: "achievement",
      title: name(rule.id), cityID: rule.id, gold: 0, gems: 0, energy: 0, xp: 0,
    });
  }
}

function nextWarmUp(s: Save, now: number) {
  const c = city(s);
  if (!c.arc || c.arc.stage < 3 || c.arc.opening < 2 || (s.onboarding && s.onboarding !== "done") ||
      (s.warmUp && now - s.warmUp.openedAt < warmUpIntervalMs)) return;
  const groups = cityProducers(s).filter((p) => c.owned.includes(p.id) && c.arc!.entered.includes(p.id))
    .map((producer) => {
      const plan = productionPlan(s, producer);
      const batch = c.batches[producer.id];
      return {
        producer,
        sources: plan.effective === 1 || !s.discoveries.includes(plan.product.id)
          ? [{ tier: 1, energy: productionPowerCosts[0]! }]
          : [{ tier: plan.product.tier, energy: plan.cost }, { tier: 1, energy: productionPowerCosts[0]! }],
        remaining: batch?.readyAt ? 0 : batch?.remaining ?? productionBatchSize,
      };
    });
  return planWarmUp({
    cityID: s.cityID, stage: c.arc.stage, now, serial: s.serial,
    board: playableBoard(s), storage: c.storage, energy: s.stamina, groups,
    main: c.arc.cards.filter((card) => card.purpose === "normal" || card.purpose === "variety"),
    gates: c.arc.cards.filter((card) => card.purpose === "gate" && !missingOrderProducer(s, card)),
    discovered: s.discoveries,
  });
}

function refreshedBatches(batches: City["batches"], now: number) {
  let next = batches;
  for (const id in batches) {
    const { readyAt } = batches[id]!;
    if (readyAt > 0 && readyAt <= now) {
      if (next === batches) next = { ...batches };
      next[id] = { remaining: productionBatchSize, readyAt: 0 };
    }
  }
  return next;
}

export function advance(s: Save, now: number, resumed = false): Save {
  let next: Save | undefined;
  const edit = () => next ?? (next = copySave(s));
  if (s.stamina < energyCap(s)) {
    const n = Math.floor(energyElapsed(s, now) / energyIntervalMs);
    if (n) {
      const a = edit();
      a.stamina = Math.min(energyCap(s), s.stamina + n);
      a.energyAt =
        a.stamina === energyCap(s) ? now : energyDeadline(s, n);
    }
  }
  const batches = refreshedBatches(city(s).batches, now);
  if (batches !== city(s).batches) city(edit()).batches = batches;
  if (s.warmUp?.cards.length && now - s.warmUp.openedAt >= warmUpIntervalMs)
    edit().warmUp = { ...s.warmUp, cards: [] };
  // Retry on a meaningful change, never poll the planner on every idle tick.
  if (resumed || next) {
    const round = nextWarmUp(next ?? s, now);
    if (round) edit().warmUp = round;
  }
  announceCityAccess(s, edit);
  return next ?? s;
}
/** Prefer scattered empty cells; a crowded board still accepts production. */
export function productionCell(
  board: City["board"],
  random = Math.random,
  columns = BOARD_COLUMNS,
): number {
  const empty: number[] = [], spaced: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i]) continue;
    empty.push(i);
    if (board[i - columns] || board[i + columns] ||
        (i % columns !== 0 && board[i - 1]) ||
        (i % columns !== columns - 1 && board[i + 1])) continue;
    spaced.push(i);
  }
  const candidates = spaced.length ? spaced : empty;
  return candidates.length
    ? candidates[Math.floor(random() * candidates.length)]!
    : -1;
}
export function transition(
  original: Save,
  action: Action,
  now: number,
  _diamond?: () => boolean,
  allowPreviewTravel = false,
): Result {
  const base = advance(original, now);
  if (action.type === "tick") return { state: base, kind: "none", message: "" };
  const s = copySave(base),
    c = city(s);
  const capacity = boardCapacity(s.cityID);
  const blocked = (message: string): Result => ({
    state: base,
    kind: "blocked",
    message,
  });
  const done = (
    kind: Result["kind"],
    message: string,
    from?: number,
    to?: number,
  ): Result => {
    for (let l = level(base) + 1; l <= level(s); l++) {
      const energy = l % 5 === 0 ? 20 : 10;
      grantEnergy(s, 0, energy, now);
      s.rewardQueue!.push({
        id: "level-" + l,
        kind: "level",
        title: `Seviye ${l}`,
        gold: 0,
        gems: 0,
        energy,
        xp: 0,
      });
    }
    if (s.season && (kind === "merge" || action.type === "deliver"))
      restoreBoardTiles(c.board, capacity);
    if (city(s).arc && (action.type === "deliver" || action.type === "travel" || action.type === "buy"))
      settleArc(city(s).arc!, s.cityID, cityProducers(s), cityOrderXp(city(s)), s.gold);
    if (action.type === "deliver" && s.cityID === startingCityID)
      repairSkippedFrostpineGate(s);
    if (kind === "produce" || kind === "merge" || action.type === "travel" ||
        action.type === "deliver" || action.type === "restore" || action.type === "emergency-discard" ||
        action.type === "producer-refill" || s.stamina > base.stamina) {
      const round = nextWarmUp(s, now);
      if (round) s.warmUp = round;
    }
    announceCityAccess(s, () => s);
    if (["reward", "unlock"].includes(kind)) retainOrders(c, s.cityID, orders(s));
    const ticketsEarned = action.type === "deliver" || action.type === "claim-achievement"
      ? (s.season?.balances[activeSeason.id] ?? 0) - (base.season?.balances[activeSeason.id] ?? 0)
      : 0;
    return { state: s, kind, message, from, to, ...(ticketsEarned > 0 ? { ticketsEarned } : {}) };
  };
  const discover = (id: string) => {
    if (!s.discoveries.includes(id)) {
      s.discoveries.push(id);
      s.xp++;
      const gold = product(id).tier * 5,
        gems = 1;
      s.gold += gold;
      s.gems += gems;
      s.rewardQueue!.push({
        id: "discovery-" + id,
        kind: "discovery",
        title: "Yeni keşif!",
        itemID: id,
        gold,
        gems,
        energy: 0,
        xp: 1,
      });
    }
  };
  switch (action.type) {
    case "season-guide-seen": {
      if (!s.season) return blocked("");
      const id = activeSeason.id;
      const steps = s.season.guide?.[id];
      if (steps?.[action.step] === "seen") return blocked("");
      s.season = { ...s.season, guide: { ...s.season.guide, [id]: { ...steps, [action.step]: "seen" } } };
      if (action.step === "affordable") delete s.season.firstBoxGuidePending;
      return done("none", "");
    }
    case "open-season-box": {
      const next = s.season && openSeasonBox(s.season, action.id);
      if (!next?.pending) return blocked(message("Kutu şu anda açılamıyor.", "This box cannot be opened right now."));
      s.season = next;
      const { reward, bonus } = next.pending;
      grantEnergy(s, 0, reward.energy + (bonus?.energy ?? 0), now);
      s.gems += reward.gems + (bonus?.gems ?? 0);
      return done("tap", "");
    }
    case "dismiss-season-opening":
      if (!s.season?.pending || s.season.pending.sequence !== action.sequence) return blocked("");
      s.season = { ...s.season, pending: undefined };
      return done("none", "");
    case "onboarding-replay":
      s.onboarding = "welcome";
      return done("none", "");
    case "onboarding-start":
      if (s.onboarding !== "welcome") return blocked("");
      s.onboarding = "produce";
      return done("none", "");
    case "onboarding-finish":
      if (!s.onboarding || s.onboarding === "done" || !canFinishOnboarding(s)) return blocked("");
      s.onboarding = "done";
      return done("none", "");
    case "welcome-energy":
      if (s.welcomeEnergy !== "pending") return blocked("");
      s.welcomeEnergy = "claimed";
      grantEnergy(s, 0, 100, now);
      return done("reward", message("+100 enerji", "+100 energy"));
    case "christmas-energy":
      if (s.welcomeEnergy !== "claimed" || s.christmasEnergy !== "pending") return blocked("");
      s.christmasEnergy = "claimed";
      grantEnergy(s, 0, 100, now);
      return done("reward", message("Yılbaşı hediyesi: +100 enerji", "Christmas gift: +100 energy"));
    case "power-hint-seen":
      if (s.powerHintSeen) return blocked("");
      s.powerHintSeen = true;
      return done("none", "");
    case "dismiss-reward": {
      if (s.rewardQueue?.[0]?.id !== action.id) return blocked("");
      s.rewardQueue.shift();
      return done("none", "");
    }
    case "travel": {
      const rule = cityRule(action.id, s);
      if (
        !rule ||
        (!rule.enabled && !(allowPreviewTravel && s.cities[action.id]))
      )
        return blocked(message("Bu şehir hazırlanıyor.", "This town is coming soon."));
      if (action.id === s.cityID) return blocked("");
      if (!s.cities[action.id]) {
        if (!meetsCityLevel(s, rule))
          return blocked(message(`Genel seviye ${rule.level} gerekiyor.`, `Requires general level ${rule.level}.`));
        if (s.gold < rule.gold) return blocked(message(`${rule.gold - s.gold} altın daha gerekiyor.`, `Requires ${rule.gold - s.gold} more gold.`));
        s.gold -= rule.gold;
        s.cities[action.id] = newCity(action.id);
        if (s.orderModelVersion === 1)
          s.cities[action.id]!.arc = emptyArc(s.cities[action.id]!.owned[0]!);
        if (base.stamina >= energyCap(base)) s.energyAt = now;
        s.gems += 5;
        s.rewardQueue = s.rewardQueue!.filter((notice) => notice.cityID !== rule.id);
        s.rewardQueue!.push({ id: `city-visited-${rule.id}`, kind: "achievement",
          title: name(rule.id), ornament: "gift", gold: 0, gems: 5, energy: 0, xp: 0 });
      }
      retainOrders(c, s.cityID, orders(base));
      const destination = s.cities[action.id]!;
      s.cities[action.id] = {
        ...destination,
        batches: refreshedBatches(destination.batches, now),
        ...(destination.arc && { arc: { ...destination.arc, cards: [...destination.arc.cards] } }),
      };
      s.cityID = action.id;
      return done("tap", message(name(action.id) + " şehrine hoş geldin.", `Welcome to ${name(action.id)}.`));
    }
    case "exchange": {
      const offer = exchanges.find((o) => o.id === action.id);
      if (!offer || s.gems < offer.gems || s.gold < offer.gold)
        return blocked(message("Yeterli bakiye yok.", "Insufficient balance."));
      if (offer.energy) {
        const energy = energyPurchaseOffer(s, now);
        if (energy.offer.id !== offer.id) return blocked(message("Enerji teklifi değişti.", "The energy offer has changed."));
        if (offer.id === "energy25") {
          s.energyPurchases = {
            day: Math.max(energyPurchaseDay(now), s.energyPurchases?.day ?? 0),
            smallUsed: dailySmallEnergyLimit - energy.remaining + 1,
          };
        }
      }
      s.gems -= offer.gems;
      s.gold += offer.grantGold - offer.gold;
      grantEnergy(s, 0, offer.energy, now);
      return done("reward", message(offer.title + " alındı.", "Exchange complete."));
    }
    case "storekit-credit": {
      if (!storeKitTestEnabled) return blocked(message("Bu sürümde satın alma kapalı.", "Purchases are disabled in this build."));
      const offer = storeProducts.find((p) => p.sku === action.sku);
      if (
        !offer ||
        !action.transaction ||
        s.transactions!.includes(action.transaction)
      )
        return blocked(message("İşlem daha önce işlendi veya geçersiz.", "This transaction was already processed or is invalid."));
      s.transactions!.push(action.transaction);
      s.gold += offer.gold;
      s.gems += offer.gems;
      s.rewardQueue!.push({
        id: "purchase-" + action.transaction,
        kind: "purchase",
        title: "Test paketin hazır",
        gold: offer.gold,
        gems: offer.gems,
        energy: 0,
        xp: 0,
      });
      return done("reward", message("StoreKit test paketi alındı.", "StoreKit test pack received."));
    }
    case "verified-ad-reward": {
      if (s.testOnly || !/^[0-9a-f-]{36}$/i.test(action.receipt))
        return blocked(message("Geçersiz reklam ödülü.", "Invalid ad reward."));
      const transaction = "ad:" + action.receipt;
      if (s.transactions!.includes(transaction)) return done("none", "");
      if (action.boostDay) {
        grantEnergyBoost(s, action.receipt, action.boostDay, now);
      } else if (action.producerID) {
        const target = action.cityID ? s.cities[action.cityID] : null;
        if (!target?.owned.includes(action.producerID))
          return blocked(message("Üretici bulunamadı.", "Producer not found."));
        target.batches[action.producerID] = { remaining: productionBatchSize, readyAt: 0 };
      } else {
        grantEnergy(s, 0, 25, now);
      }
      s.transactions!.push(transaction);
      return done("reward", "");
    }
    case "test-ad-reward": {
      if (!testModeEnabled) return blocked(message("Test modu kapalı.", "Test mode is disabled."));
      if (!/^[0-9a-f-]{36}$/i.test(action.receipt))
        return blocked(message("Geçersiz test ödülü.", "Invalid test reward."));
      const day = new Date(now).toISOString().slice(0, 10);
      if (action.boost) {
        if (!energyBoostTestEnabled) return blocked("");
        const receipts = s.energyBoost?.day === day ? s.energyBoost.receipts : [];
        if (s.energyBoost?.receipts.includes(action.receipt)) return done("none", "");
        if (receipts.length >= energyBoostDailyLimit) return blocked("");
        grantEnergyBoost(s, action.receipt, day, now);
        return done("reward", message("3× Enerji Boost etkin.", "3× Energy Boost activated."));
      }
      const receipts =
        s.testAdRewards?.day === day ? s.testAdRewards.receipts : [];
      if (receipts.includes(action.receipt)) return done("none", "");
      if (receipts.length >= 4)
        return blocked(message("Bugünkü reklam ödüllerin tamamlandı.", "You’ve claimed all of today’s ad rewards."));
      if (action.producerID) {
        const p = producerCatalog.find(
          (p) => p.id === action.producerID && p.cityID === action.cityID,
        );
        const target = action.cityID ? s.cities[action.cityID] : null;
        if (!p || !target?.owned.includes(p.id))
          return blocked(message("Üretici bulunamadı.", "Producer not found."));
        target.batches[p.id] = { remaining: productionBatchSize, readyAt: 0 };
        s.testAdRewards = { day, receipts: [...receipts, action.receipt] };
        return done("reward", message("Test reklamı: üretici hazır.", "Test ad: producer ready."));
      }
      s.testAdRewards = { day, receipts: [...receipts, action.receipt] };
      grantEnergy(s, 0, 25, now);
      return done("reward", message("Test reklamı: +25 enerji kazandın.", "Test ad: you earned 25 energy."));
    }
    case "test-energy-fill": {
      if (!testModeEnabled) return blocked(message("Test modu kapalı.", "Test mode is disabled."));
      s.stamina = Math.max(energyCap(s), s.stamina);
      s.energyAt = now;
      return done("tap", message("Test: enerji tavanına tamamlandı.", "Test: energy refilled to the cap."));
    }
    case "test-level-up": {
      if (!testModeEnabled) return blocked(message("Test modu kapalı.", "Test mode is disabled."));
      s.xp = levelRange(s)[1];
      return done("tap", message(`Test: seviye ${level(s)}.`, `Test: level ${level(s)}.`));
    }
    case "test-gold-add":
    case "test-gems-add": {
      if (!testModeEnabled) return blocked(message("Test modu kapalı.", "Test mode is disabled."));
      if (action.type === "test-gold-add") s.gold += 10000;
      else s.gems += 100;
      return done(
        "tap",
        action.type === "test-gold-add"
          ? message("Test: 10.000 altın eklendi.", "Test: added 10,000 gold.")
          : message("Test: 100 elmas eklendi.", "Test: added 100 gems."),
      );
    }
    case "produce": {
      const p = producersByID.get(action.id);
      if (!p || !c.owned.includes(p.id))
        return blocked(message("Önce bu üreticiyi aç.", "Unlock this producer first."));
      if ((c.batches[p.id]?.readyAt ?? 0) > now)
        return blocked(message("Üretici hazırlanıyor.", "The producer is recharging."));
      const i = productionCell(
        playableBoard(s),
        Math.random,
        boardColumns(s.cityID),
      );
      if (i < 0) return blocked(message("Tahta dolu. Birleştir veya yer aç.", "The board is full. Merge items or make space."));
      const plan = productionPlan(s, p);
      if (
        !plan.product ||
        (plan.product.tier > 1 && !s.discoveries.includes(plan.product.id))
      )
        return blocked(message("Güç modu için önce bu ürünü birleştirerek keşfet.", "Merge to discover this item before using this power mode."));
      if (s.stamina < plan.cost) return blocked(message("Dayanıklılık yenileniyor.", "Not enough energy. It’s recharging."));
      if (s.stamina >= energyCap(s)) s.energyAt = now;
      s.stamina -= plan.cost;
      if (s.stamina === 0) {
        if (s.welcomeEnergy === "available") s.welcomeEnergy = "pending";
        if (s.welcomeEnergy === "claimed" && !s.christmasEnergy)
          s.christmasEnergy = "pending";
      }
      if (s.onboarding === "produce" && (s.cityID === "city1" || s.cityID === startingCityID))
        s.onboarding = c.arc ? "deliver" : "merge";
      const item = plan.product.id;
      c.board[i] = tile(s, item);
      const b = c.batches[p.id] ?? {
        remaining: productionBatchSize,
        readyAt: 0,
      };
      b.remaining--;
      if (b.remaining === 0) {
        if (s.cityID === "city1" && (c.arc ? c.arc.stage : level(s)) < 9) b.remaining = productionBatchSize;
        else b.readyAt = now + productionCooldownMs;
      }
      c.batches[p.id] = b;
      discover(item);
      return done("produce", name(plan.product.id), undefined, i);
    }
    case "power": {
      const p = producersByID.get(action.id);
      if (
        !p ||
        !c.owned.includes(p.id) ||
        !Number.isInteger(action.mode) ||
        action.mode < 1 ||
        action.mode > 4 ||
        !p.products[action.mode - 1]
      )
        return blocked(message("Güç modu geçersiz.", "Invalid power mode."));
      if (
        action.mode > 1 &&
        !s.discoveries.includes(p.products[action.mode - 1]!.id)
      )
        return blocked(message("Önce bu ürünü birleştirerek keşfet.", "Merge to discover this item first."));
      if (productionLock(s, p, action.mode)) return blocked(message("Bu güç modu şu anda kullanılamıyor.", "This power mode is currently unavailable."));
      c.powers = { ...c.powers, [p.id]: action.mode };
      return done(
        "tap",
        message(`${productionPowerCosts[action.mode - 1]}x seçildi.`, `Selected ${productionPowerCosts[action.mode - 1]}×.`),
      );
    }
    case "producer-refill": {
      const p = producersByID.get(action.id);
      if (
        !p ||
        !c.owned.includes(p.id) ||
        !((c.batches[p.id]?.readyAt ?? 0) > now)
      )
        return blocked(message("Üretici zaten hazır.", "The producer is already ready."));
      if (s.gems < 3) return blocked(message("3 elmas gerekiyor.", "Requires 3 gems."));
      s.gems -= 3;
      c.batches[p.id] = { remaining: productionBatchSize, readyAt: 0 };
      return done("tap", message("Üretici hazır.", "Producer ready."));
    }
    case "energy-capacity": {
      const cost = energyUpgradeCost(s);
      if (s.gems < cost) return blocked(message(`${cost} elmas gerekiyor.`, `Requires ${cost} gems.`));
      s.gems -= cost;
      grantEnergy(s, 0, 25, now);
      return done("unlock", message("+25 enerji.", "+25 energy."));
    }
    case "claim-achievement": {
      const a = achievements.find((a) => a.id === action.id);
      if (!a || achievementState(s, a) !== "ready")
        return blocked(message("Bu başarı ödülü henüz alınamaz.", "This achievement reward is not ready yet."));
      s.claimedAchievements = [...(s.claimedAchievements ?? []), a.id];
      const tickets = s.season
        ? ["rank1", "rank2"].includes(a.rank_id ?? "") ? 1 : (a.reward.gems ?? 0) >= 2 ? 2 : 0
        : 0;
      if (s.season && tickets) s.season = earnSeasonTickets(s.season, tickets);
      s.gold += a.reward.gold ?? 0;
      s.gems += a.reward.gems ?? 0;
      s.xp += a.reward.xp ?? 0;
      if (a.reward.title)
        s.titles = Array.from(new Set([...s.titles, a.reward.title]));
      if (a.reward.capacity || a.reward.energy)
        grantEnergy(s, a.reward.capacity ?? 0, a.reward.energy ?? 0, now);
      s.rewardQueue!.push({
        id: "achievement-" + a.id,
        kind: "achievement",
        title: achievementName(a),
        message: a.celebration?.message,
        ornament: a.celebration?.ornament,
        gold: a.reward.gold ?? 0,
        gems: a.reward.gems ?? 0,
        energy: a.reward.energy ?? 0,
        xp: a.reward.xp ?? 0,
        ...(tickets ? { tickets } : {}),
      });
      return done("reward", message(`${achievementName(a)}: Ödüller alındı.${tickets ? ` +${tickets} bilet` : ""}`, `${achievementName(a)}: rewards claimed.${tickets ? ` +${tickets} tickets` : ""}`));
    }
    case "move": {
      const { from, to } = action;
      if (
        !Number.isInteger(from) ||
        !Number.isInteger(to) ||
        from === to ||
        from < 0 ||
        to < 0 ||
        from >= capacity ||
        to >= capacity ||
        !c.board[from]
      )
        return blocked("");
      const a = c.board[from]!,
        b = c.board[to];
      if (!b) {
        c.board[to] = a;
        c.board[from] = null;
        return done("move", "", from, to);
      }
      if (a.item !== b.item) return blocked(message("Yalnızca iki aynı ürün birleşir.", "Merge two matching items."));
      const p = product(a.item),
        next = producerCatalog[p.producer]!.products[p.tier];
      if (!next) return blocked(message("Bu zincirin son ürünü.", "This is the final item in the chain."));
      if (!c.opened.includes(next.id)) c.opened.push(next.id);
      c.board[from] = null;
      c.board[to] = tile(s, next.id);
      discover(next.id);
      if (s.onboarding === "merge" && (s.cityID === "city1" || s.cityID === startingCityID))
        s.onboarding = "deliver";
      return done("merge", "", from, to);
    }
    case "deliver": {
      const currentOrders = orders(base);
      const o = currentOrders.find((entry) => entry.id === action.id);
      if (!o || !canDeliver(base, o))
        return blocked(message("İlanın ürünleri henüz hazır değil.", "The order items are not ready yet."));
      for (const r of o.requirements) {
        let n = r.quantity;
        for (let i = 0; i < capacity && n; i++)
          if (c.board[i]?.item === r.item_id) {
            c.board[i] = null;
            n--;
          }
        while (n) {
          const i = c.storage.findIndex((t) => t.item === r.item_id);
          c.storage.splice(i, 1);
          n--;
        }
      }
      const warmUp = s.warmUp?.cityID === s.cityID && s.warmUp.cards.some((card) => card.id === o.id);
      const arcCard = c.arc?.cards.find((card) => card.id === o.id);
      if (!s.testOnly || rankingPreviewEnabled)
        s.rankingOrders = scoreRankingOrder(s.rankingOrders, o.gold, !!warmUp || arcCard?.purpose === "support");
      if (warmUp && s.warmUp) {
        s.warmUp = { ...s.warmUp, cards: s.warmUp.cards.filter((card) => card.id !== o.id) };
        c.orderXp = Math.min(cityThresholds[9], cityOrderXp(c) + o.xp);
        s.gold += o.gold;
        s.xp += o.xp;
        return done("reward", message(`+${o.gold} altın  ·  +${o.xp} XP`, `+${o.gold} gold  ·  +${o.xp} XP`));
      }
      let tickets = 0;
      if (c.arc) {
        const card = arcCard!;
        if (s.season && (card.purpose === "normal" || card.purpose === "variety") && o.xp > 0) {
          const items = o.requirements.map(({ item_id }) => product(item_id));
          const groups = new Set(items.map((item) => item.producer)).size;
          const highest = Math.max(...items.map((item) => item.tier));
          tickets = groups >= 3 && highest >= 6 ? 2 : groups >= 2 && highest >= 4 ? 1 : 0;
          if (tickets) s.season = earnSeasonTickets(s.season, tickets);
        }
        deliverArc(c.arc, o.id, cityProducers(s));
        if (card.purpose === "variety" && card.requirements.length >= 2) {
          const [floor] = tierRange(card.stage);
          const earlier = Array.from({ length: floor - 1 }, (_, i) => i + 1);
          c.arc.masteryCredits = [...new Set([...(c.arc.masteryCredits ?? []), ...earlier])];
        }
        if (card.purpose === "starter") c.introIndex++;
        if (s.cityID === startingCityID && s.onboarding && s.onboarding !== "done" && s.onboarding !== "welcome") {
          if (card.purpose === "gate" && card.stage === 2) s.onboarding = "merge";
          else if (card.purpose === "starter") s.onboarding = "deliver";
          else if (s.onboarding === "deliver" && card.requirements.some((line) => line.item_id === "frostpine-item-1-2"))
            s.onboarding = "energy";
        }
      } else if (cityIntro(s)[c.introIndex]?.id === o.id) c.introIndex++;
      else if (o.id.includes("-repeat-")) c.repeatIndex++;
      else if (o.id === `${s.cityID}-producer-${c.producerOrder}`) {
        delete c.producerOrder;
        delete c.producerOrderItem;
      }
      retainOrders(c, s.cityID, currentOrders, o.id);
      if (arcCard?.purpose !== "support") {
        s.deliveryProgress = recordDelivery(
          s.deliveryProgress,
          s.cityID,
          o.requirements.map((r) => ({
            itemID: r.item_id,
            producerID: producerCatalog[product(r.item_id).producer]!.id,
            quantity: r.quantity,
          })),
        );
      }
      if (s.onboarding === "deliver" && (o.id === intro[0]!.id || o.id === frostpineOpening.id))
        s.onboarding = "energy";
      c.orderXp = c.arc ? Math.min(cityThresholds[9], cityOrderXp(city(base)) + o.xp) : cityOrderXp(city(base)) + o.xp;
      s.gold += o.gold;
      s.xp += o.xp;
      s.titles = Array.from(new Set([...s.titles, ...o.titles]));
      for (const profession of new Set(
        o.requirements.map((r) =>
          producerProfession.get(
            producerCatalog[product(r.item_id).producer]!.id,
          ),
        ),
      )) {
        if (profession)
          s.mastery[profession] = (s.mastery[profession] ?? 0) + (arcCard?.xp ?? o.xp);
      }
      return done("reward", message(
        `+${o.gold} altın  ·  +${o.xp} XP${tickets ? `  ·  +${tickets} bilet` : ""}`,
        `+${o.gold} gold  ·  +${o.xp} XP${tickets ? `  ·  +${tickets} ${tickets === 1 ? "ticket" : "tickets"}` : ""}`,
      ));
    }
    case "buy": {
      const p = producersByID.get(action.id);
      if (!p || p.cityID !== s.cityID || c.owned.includes(p.id))
        return blocked("");
      const required = producerRequiredLevel(s, p);
      const price = producerUnlockCost(s, p);
      if (producerAccessLevel(s) < required) return blocked(message(`Şehir seviyesi ${required} gerekiyor.`, `Requires town level ${required}.`));
      if (s.gold < price) return blocked(message(`${price} altın gerekiyor.`, `Requires ${price} gold.`));
      const currentOrders = orders(base);
      retainOrders(c, s.cityID, currentOrders);
      const featured = currentOrders.find((order) => order.id === `${s.cityID}-producer-${p.id}`);
      if (featured) {
        c.producerOrder = p.id;
        c.producerOrderItem = featured.requirements[0]!.item_id;
      }
      s.gold -= price;
      c.owned.push(p.id);
      c.opened = Array.from(
        new Set([...c.opened, ...p.products.slice(0, 2).map((p) => p.id)]),
      );
      return done("unlock", message(`${p.name} açıldı.`, `${name(p.id)} unlocked.`));
    }
    case "unlock": {
      return blocked(
        message("Ürünleri satın alma; aynı iki ürünü birleştirerek keşfet.", "Merge two matching items to discover the next item."),
      );
    }
    case "emergency-discard": {
      const index = action.index;
      if (!Number.isInteger(index) || index < 0 || index >= capacity ||
          c.board[index]?.id !== action.expectedID || !needsEmergencyBoardSpace(base))
        return blocked(message("Tahtada yer açma koşulları değişti.", "The board has another way to make space now."));
      c.board[index] = null;
      return done("tap", message("Tahtada bir alan açıldı.", "One board space is free."));
    }
    case "store": {
      if (s.season) return blocked("");
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= capacity
      )
        return blocked("");
      const t = c.board[action.index];
      if (!t) return blocked("");
      if (c.storage.length >= c.storageCapacity) return blocked(message("Depo dolu.", "Storage is full."));
      c.storage.push(t);
      c.board[action.index] = null;
      return done("tap", message("Depoya gönderildi.", "Moved to storage."));
    }
    case "restore": {
      if (s.season) return blocked("");
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= c.storage.length
      )
        return blocked("");
      const t = c.storage[action.index],
        i = playableBoard(s).indexOf(null);
      if (action.expectedID !== undefined && t?.id !== action.expectedID)
        return blocked(message("Seçtiğin eşya artık depoda değil.", "This item is no longer in storage."));
      if (!t || i < 0) return blocked(message("Tahta dolu.", "The board is full."));
      c.storage.splice(action.index, 1);
      c.board[i] = t;
      return done("move", message("Tahtaya alındı.", "Moved to the board."), undefined, i);
    }
    case "expand": {
      if (s.season) return blocked("");
      const factor = 1 + (c.storageCapacity - 12) / 4,
        cost = action.gems ? 5 * factor : 100 * factor;
      if (action.gems ? s.gems < cost : s.gold < cost)
        return blocked(message("Yeterli bakiye yok.", "Insufficient balance."));
      if (action.gems) s.gems -= cost;
      else s.gold -= cost;
      c.storageCapacity += 4;
      return done("unlock", message("Depoya 4 alan eklendi.", "Added 4 storage slots."));
    }
    case "sound":
      s.sound = !s.sound;
      return done("tap", "");
    case "haptics":
      s.haptics = s.haptics === false;
      return done("tap", "");
    case "motion":
      s.reducedMotion = !s.reducedMotion;
      return done("tap", "");
  }
}
const nonNegative = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

function validOrder(order: Order, cityID: string) {
  return order && typeof order.id === "string" && nonNegative(order.gold) && nonNegative(order.xp) &&
    Array.isArray(order.titles) && order.titles.every((title) => typeof title === "string") &&
    Array.isArray(order.requirements) && order.requirements.length > 0 && order.requirements.length <= 4 &&
    order.requirements.every((line) => line && Number.isInteger(line.quantity) && line.quantity > 0 &&
      producerCatalog[product(line.item_id)?.producer]?.cityID === cityID);
}

function validCityArc(arc: CityArc, cityID: string, owned: string[]) {
  const validProducer = (id: string) => producerCatalog.some((entry) => entry.id === id && entry.cityID === cityID);
  const includesOnly = (items: unknown, predicate: (id: string) => boolean) =>
    Array.isArray(items) && items.every((id) => typeof id === "string" && predicate(id));
  return arc && Number.isInteger(arc.stage) && arc.stage >= 1 && arc.stage <= 10 &&
    Number.isInteger(arc.opening) && arc.opening >= 0 && arc.opening <= 2 &&
    Number.isSafeInteger(arc.sequence) && arc.sequence >= 0 &&
    Number.isInteger(arc.lowerCards) && arc.lowerCards >= 0 && arc.lowerCards <= 2 &&
    typeof arc.mixed === "boolean" &&
    includesOnly(arc.entered, (id) => validProducer(id) && owned.includes(id)) &&
    includesOnly(arc.used, validProducer) &&
    Array.isArray(arc.history) && arc.history.length <= 8 && includesOnly(arc.history, () => true) &&
    Array.isArray(arc.cards) && arc.cards.length <= 5 && arc.cards.every((card) =>
      validOrder(card, cityID) && Number.isInteger(card.stage) && card.stage >= 0 && card.stage <= arc.stage &&
      ["starter", "gate", "variety", "normal", "support"].includes(card.purpose) &&
      (card.purpose !== "gate" || (!!card.producerID && validProducer(card.producerID)))) &&
    new Set(arc.cards.map((card) => card.id)).size === arc.cards.length &&
    new Set(arc.cards.map(deliverySignature)).size === arc.cards.length &&
    new Set(arc.cards.filter((card) => card.purpose !== "support").map(orderSignature)).size ===
      arc.cards.filter((card) => card.purpose !== "support").length &&
    (arc.legacyReady === undefined || includesOnly(arc.legacyReady, (id) =>
      achievements.some((entry) => entry.id === id && entry.city_id === cityID))) &&
    (arc.legacyPowers === undefined || (Array.isArray(arc.legacyPowers) &&
      arc.legacyPowers.every((power) => [2, 4, 8].includes(power)))) &&
    (arc.masteryCredits === undefined || (Array.isArray(arc.masteryCredits) &&
      arc.masteryCredits.every((tier) => Number.isInteger(tier) && tier >= 1 && tier <= 9))) &&
    (arc.previousXp === undefined || nonNegative(arc.previousXp));
}

export function validateSave(value: unknown): value is Save {
  if (!value || typeof value !== "object") return false;
  const s = value as Save;
  const known = (id: unknown) =>
    typeof id === "string" && productCatalog.has(id);
  const tileValid = (t: unknown): t is Tile =>
    !!t &&
    typeof t === "object" &&
    typeof (t as Tile).id === "string" &&
    known((t as Tile).item);
  if (
    (s.energyBoost !== undefined && (!s.energyBoost ||
      !nonNegative(s.energyBoost.startedAt) || !nonNegative(s.energyBoost.endsAt) ||
      s.energyBoost.endsAt <= s.energyBoost.startedAt ||
      !/^\d{4}-\d{2}-\d{2}$/.test(s.energyBoost.day) ||
      !Array.isArray(s.energyBoost.receipts) || s.energyBoost.receipts.length > energyBoostDailyLimit ||
      !s.energyBoost.receipts.every((id) => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id)) ||
      new Set(s.energyBoost.receipts).size !== s.energyBoost.receipts.length)) ||
    (s.testAdRewards !== undefined &&
      (!s.testAdRewards ||
        !/^\d{4}-\d{2}-\d{2}$/.test(s.testAdRewards.day) ||
        !Array.isArray(s.testAdRewards.receipts) ||
        s.testAdRewards.receipts.length > 4 ||
        !s.testAdRewards.receipts.every(
          (id) => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id),
        ) ||
        new Set(s.testAdRewards.receipts).size !==
          s.testAdRewards.receipts.length)) ||
    (s.testOnly !== undefined && typeof s.testOnly !== "boolean") ||
    (s.deliveryProgress !== undefined &&
      !validDeliveryProgress(
        s.deliveryProgress,
        (id) => producersByID.get(id)?.cityID,
        (id) => producerCatalog[product(id)?.producer]?.cityID,
      )) ||
    (s.season !== undefined && !validSeason(s.season)) ||
    s.schema !== 2 ||
    (s.progressionVersion !== undefined && s.progressionVersion !== 2) ||
    (s.boardLayoutVersion !== undefined &&
      s.boardLayoutVersion !== BOARD_LAYOUT_VERSION) ||
    ![s.xp, s.gold, s.gems, s.stamina, s.serial].every(nonNegative) ||
    (s.staminaCapacity !== undefined &&
      (!nonNegative(s.staminaCapacity) || s.staminaCapacity < 100)) ||
    (s.claimedAchievements !== undefined &&
      (!Array.isArray(s.claimedAchievements) ||
        !s.claimedAchievements.every((id) =>
          achievements.some((a) => a.id === id),
        ) ||
        new Set(s.claimedAchievements).size !==
          s.claimedAchievements.length)) ||
    (s.orderModelVersion !== undefined && s.orderModelVersion !== 1) ||
    (s.generalOrderOffset !== undefined && !Number.isSafeInteger(s.generalOrderOffset)) ||
    (s.onboarding !== undefined && !["welcome", "produce", "merge", "deliver", "energy", "done"].includes(s.onboarding)) ||
    (s.christmasEnergy !== undefined && (s.welcomeEnergy !== "claimed" ||
      !["pending", "claimed"].includes(s.christmasEnergy))) ||
    (s.welcomeEnergy !== undefined && !["available", "pending", "claimed"].includes(s.welcomeEnergy)) ||
    (s.cityInvitations !== undefined && (!Array.isArray(s.cityInvitations) || !s.cityInvitations.every((id) => !!cityRule(id)))) ||
    (s.powerHintSeen !== undefined && typeof s.powerHintSeen !== "boolean") ||
    (s.rewardQueue !== undefined &&
      (!Array.isArray(s.rewardQueue) ||
        !s.rewardQueue.every(
          (q) =>
            q &&
            typeof q.id === "string" &&
            typeof q.title === "string" &&
            ["discovery", "level", "achievement", "purchase"].includes(
              q.kind,
            ) &&
            [q.gold, q.gems, q.energy, q.xp].every(nonNegative) &&
            (q.tickets === undefined || nonNegative(q.tickets)) &&
            (!q.itemID || known(q.itemID)),
        ))) ||
    (s.energyPurchases !== undefined &&
      (!s.energyPurchases ||
        !Number.isSafeInteger(s.energyPurchases.day) ||
        s.energyPurchases.day < 0 ||
        !Number.isInteger(s.energyPurchases.smallUsed) ||
        s.energyPurchases.smallUsed < 0 ||
        s.energyPurchases.smallUsed > dailySmallEnergyLimit)) ||
    (s.appStoreCreditTotal !== undefined && !nonNegative(s.appStoreCreditTotal)) ||
    (s.transactions !== undefined &&
      (!Array.isArray(s.transactions) ||
        !s.transactions.every((id) => typeof id === "string") ||
        new Set(s.transactions).size !== s.transactions.length)) ||
    !Number.isFinite(s.energyAt) ||
    !Array.isArray(s.discoveries) ||
    !s.discoveries.every(known) ||
    !Array.isArray(s.titles) ||
    !s.titles.every((t) => typeof t === "string") ||
    typeof s.sound !== "boolean" ||
    (s.haptics !== undefined && typeof s.haptics !== "boolean") ||
    typeof s.reducedMotion !== "boolean" ||
    !s.mastery ||
    !Object.values(s.mastery).every(nonNegative) ||
    !s.cities?.[s.cityID]
  )
    return false;
  if (s.warmUp !== undefined) {
    const round = s.warmUp;
    if (!round || typeof round.cityID !== "string" || !s.cities[round.cityID]?.arc ||
        !nonNegative(round.openedAt) || !Array.isArray(round.cards) || round.cards.length > 5) return false;
    const seen = new Set<number>();
    for (const order of round.cards) {
      if (!validOrder(order, round.cityID) || order.warmUp !== true || order.titles.length ||
          order.requirements.length !== 1) return false;
      const line = order.requirements[0]!;
      const item = product(line.item_id);
      if (line.quantity > 3 || item.tier < 3 || item.tier > 10 || seen.has(item.producer) ||
          !s.cities[round.cityID]!.owned.includes(producerCatalog[item.producer]!.id)) return false;
      const expected = warmUpCard(round.cityID, round.openedAt, item, line.quantity);
      if (order.id !== expected.id || order.gold !== expected.gold || order.xp !== expected.xp) return false;
      seen.add(item.producer);
    }
  }
  const identities: string[] = [];
  for (const [id, c] of Object.entries(s.cities)) {
    if (
      !c ||
      !Array.isArray(c.board) ||
      (c.board.length !== BOARD_CAPACITY &&
        !(s.boardLayoutVersion === undefined &&
          c.board.length === BELENYAKA_COLUMNS * SAVED_BOARD_ROWS)) ||
      !c.board.every((t) => t === null || tileValid(t)) ||
      !Array.isArray(c.storage) ||
      !c.storage.every(tileValid) ||
      !nonNegative(c.storageCapacity) ||
      c.storageCapacity < 12 ||
      c.storageCapacity < c.storage.length ||
      (c.powers !== undefined &&
        (!c.powers ||
          typeof c.powers !== "object" ||
          !Object.entries(c.powers).every(
            ([id, power]) =>
              producersByID.has(id) &&
              Number.isInteger(power) &&
              power >= 1 &&
              power <= 4,
          ))) ||
      !nonNegative(c.introIndex) ||
      !nonNegative(c.repeatIndex) ||
      (c.orderXp !== undefined && !nonNegative(c.orderXp)) ||
      (c.orderHistory !== undefined && (!Array.isArray(c.orderHistory) ||
        c.orderHistory.length > 8 || !c.orderHistory.every((signature) => typeof signature === "string"))) ||
      (c.belenyakaOrderMix !== undefined && (!c.belenyakaOrderMix ||
        !Number.isInteger(c.belenyakaOrderMix.level) || c.belenyakaOrderMix.level < 1 ||
        c.belenyakaOrderMix.level > 10 || !Array.isArray(c.belenyakaOrderMix.counts) ||
        c.belenyakaOrderMix.counts.length !== 3 || !c.belenyakaOrderMix.counts.every(nonNegative))) ||
      (c.activeOrders !== undefined && (!Array.isArray(c.activeOrders) || c.activeOrders.length > 5 ||
        !c.activeOrders.every((o) => validOrder(o, id) && o.id.startsWith(`${id}-repeat-`) && o.titles.length === 0))) ||
      (c.fixedOrders !== undefined && (!Array.isArray(c.fixedOrders) || c.fixedOrders.length > (id === "city1" ? 6 : 3) ||
        !c.fixedOrders.every((o) => validOrder(o, id) &&
          (o.id.startsWith(`${id}-producer-`) || o.id.startsWith(`${id}-mastery-`) ||
            (id === startingCityID && o.id === frostpineOpening.id) ||
            plans[Number(id.slice(4)) - 1]?.intro_quests.some((entry) => entry.id === o.id))))) ||
      !Array.isArray(c.owned) ||
      !c.owned.every((id) => producersByID.has(id)) ||
      (s.orderModelVersion === 1 && !validCityArc(c.arc!, id, c.owned)) ||
      !Array.isArray(c.opened) ||
      !c.opened.every(known) ||
      !c.batches ||
      !Object.values(c.batches).every(
        (b) =>
          b &&
          nonNegative(b.remaining) &&
          b.remaining <= productionBatchSize &&
          Number.isFinite(b.readyAt) &&
          b.readyAt >= 0,
      )
    )
      return false;
    identities.push(
      ...c.board.flatMap((t) => (t ? [t.id] : [])),
      ...c.storage.map((t) => t.id),
    );
  }
  return new Set(identities).size === identities.length;
}
export function visualFixture(now: number): Save {
  const s = fresh(now, "city1");
  s.xp = 172;
  s.gold = 750;
  s.gems = 12;
  s.stamina = 86;
  const c = city(s),
    p = producers;
  const a = p[0]!.products,
    b = p[1]!.products,
    d = p[2]!.products,
    e = p[3]!.products;
  const ids = [
    a[0]!,
    a[0]!,
    a[0]!,
    a[1]!,
    a[1]!,
    b[0]!,
    b[0]!,
    b[0]!,
    b[1]!,
    b[1]!,
    d[0]!,
    d[0]!,
    d[1]!,
    e[0]!,
    e[0]!,
    e[1]!,
    e[1]!,
    a[0]!,
  ];
  c.board = c.board.map((_, i) => (ids[i] ? tile(s, ids[i]!.id) : null));
  c.owned = p.slice(0, 4).map((p) => p.id);
  c.opened = p
    .slice(0, 4)
    .flatMap((p) => p.products.slice(0, 2).map((a) => a.id));
  s.discoveries = [...c.opened];
  c.introIndex = 1;
  c.repeatIndex = 1;
  c.batches[p[1]!.id] = { remaining: 0, readyAt: now + 135000 };
  return s;
}
