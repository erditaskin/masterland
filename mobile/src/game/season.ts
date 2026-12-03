export const activeSeason = {
  id: "christmas-market",
  tr: "Yılbaşı Panayırı",
  en: "Christmas Market",
} as const;

export const seasonBoxes = [
  { id: "ribbon", tr: "Kurdele Kutusu", en: "Ribbon Box", cost: 4, energy: [4, 8], gems: [1, 2], surprise: 6, color: "#b54248" },
  { id: "pine", tr: "Çam Kutusu", en: "Pine Box", cost: 9, energy: [10, 19], gems: [1, 3], surprise: 11, color: "#267452" },
  { id: "frost", tr: "Buz Kutusu", en: "Frost Box", cost: 16, energy: [19, 33], gems: [2, 5], surprise: 17, color: "#347da6" },
  { id: "bell", tr: "Çan Kutusu", en: "Bell Box", cost: 26, energy: [30, 55], gems: [3, 7], surprise: 24, color: "#95621d" },
  { id: "star", tr: "Yıldız Sandığı", en: "Starlight Chest", cost: 40, energy: [47, 85], gems: [5, 11], surprise: 32, color: "#644c98" },
] as const;

type Box = (typeof seasonBoxes)[number];
export type SeasonReward = { energy: number; gems: number };
export type SeasonOpening = {
  sequence: number;
  seasonID: string;
  boxID: Box["id"];
  reward: SeasonReward;
  bonus?: SeasonReward;
};
export type SeasonGuideStep = "first-ticket" | "welcome" | "affordable";
export type SeasonProgress = {
  seed: string;
  balances: Record<string, number>;
  sequence: number;
  pending?: SeasonOpening;
  firstBoxGuidePending?: true;
  guide?: Record<string, Partial<Record<SeasonGuideStep, "pending" | "seen">>>;
};

export function earnSeasonTickets(season: SeasonProgress, amount: number): SeasonProgress {
  const id = activeSeason.id;
  const balance = season.balances[id] ?? 0;
  const current = season.guide?.[id];
  const first = amount > 0 && balance === 0 && !current?.["first-ticket"];
  const affordable = amount > 0 && balance + amount >= seasonBoxes[0].cost && !current?.affordable && !season.firstBoxGuidePending;
  return {
    ...season,
    balances: { ...season.balances, [id]: balance + amount },
    ...(first ? { guide: { ...season.guide, [id]: { ...current, "first-ticket": "pending" as const } } } : {}),
    ...(affordable ? { firstBoxGuidePending: true as const } : {}),
  };
}

export function nextSeasonGuide(season?: SeasonProgress): "first-ticket" | "affordable" | null {
  const steps = season?.guide?.[activeSeason.id];
  if (steps?.["first-ticket"] === "pending") return "first-ticket";
  if (steps?.affordable !== "seen" &&
      (season?.firstBoxGuidePending || (season?.balances[activeSeason.id] ?? 0) >= seasonBoxes[0].cost))
    return "affordable";
  return null;
}

// The sequence belongs to the persisted purchase. Replaying the same save cannot reroll the reveal.
function roll(seed: string) {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  return (min: number, max: number) => {
    state = (state + 0x9e3779b9) | 0;
    let value = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
    value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
    return min + Math.floor(((value ^ (value >>> 15)) >>> 0) / 4294967296 * (max - min + 1));
  };
}

export function openSeasonBox(season: SeasonProgress, id: string): SeasonProgress | undefined {
  const box = seasonBoxes.find((entry) => entry.id === id);
  const seasonID = activeSeason.id;
  const balance = season.balances[seasonID] ?? 0;
  if (!box || season.pending || balance < box.cost || season.sequence === Number.MAX_SAFE_INTEGER) return;
  const sequence = season.sequence + 1;
  const next = roll(`${season.seed}:${seasonID}:${sequence}`);
  const reward = { energy: next(box.energy[0], box.energy[1]), gems: next(box.gems[0], box.gems[1]) };
  const bonus = next(1, 100) <= box.surprise
    ? { energy: next(3, 5 + box.gems[1]), gems: next(1, Math.max(1, Math.floor(box.gems[1] / 2))) }
    : undefined;
  return {
    ...season,
    sequence,
    balances: { ...season.balances, [seasonID]: balance - box.cost },
    pending: { sequence, seasonID, boxID: box.id, reward, ...(bonus ? { bonus } : {}) },
  };
}

const natural = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
export function validSeason(season: SeasonProgress) {
  const rewardValid = (reward: SeasonReward) => reward && natural(reward.energy) && reward.energy > 0 &&
    natural(reward.gems) && reward.gems > 0;
  if (!season || typeof season.seed !== "string" || !/^[a-f\d-]{36}$/i.test(season.seed) ||
      !natural(season.sequence) || !season.balances || Array.isArray(season.balances) ||
      typeof season.balances !== "object" ||
      !Object.entries(season.balances).every(([id, n]) => /^[a-z][a-z0-9-]{1,60}$/.test(id) && natural(n))) return false;
  if (season.guide !== undefined && (!season.guide || typeof season.guide !== "object" || Array.isArray(season.guide) ||
    !Object.values(season.guide).every((steps) => steps && typeof steps === "object" && !Array.isArray(steps) &&
      Object.entries(steps).every(([step, value]) =>
        ["first-ticket", "welcome", "affordable"].includes(step) && (value === "seen" || (step === "first-ticket" && value === "pending")))))) return false;
  if (season.firstBoxGuidePending !== undefined && season.firstBoxGuidePending !== true) return false;
  const opening = season.pending;
  if (opening === undefined) return true;
  return !!opening && opening.sequence > 0 && opening.sequence === season.sequence &&
    /^[a-z][a-z0-9-]{1,60}$/.test(opening.seasonID) && seasonBoxes.some((box) => box.id === opening.boxID) &&
    rewardValid(opening.reward) && (opening.bonus === undefined || rewardValid(opening.bonus));
}
