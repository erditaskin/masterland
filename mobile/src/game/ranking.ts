import type { Save } from "./engine";

export type RankingOrderTotals = { normal: number; support: number };

// Quarter points are stored as integers so repeated fractional awards stay exact.
export function scoreRankingOrder(totals: RankingOrderTotals | undefined, gold: number, support: boolean): RankingOrderTotals {
  const previous = totals ?? { normal: 0, support: 0 };
  return support
    ? { ...previous, support: previous.support + gold }
    : { ...previous, normal: previous.normal + gold * 4 };
}

export function rankingBreakdown(save: Save, generalLevel: number) {
  const normal = (save.rankingOrders?.normal ?? 0) / 4;
  const support = (save.rankingOrders?.support ?? 0) / 4;
  const levels = Math.max(0, generalLevel - 1) * 100;
  const towns = Math.max(0, Object.keys(save.cities).length - 1) * 320;
  return { normal, support, levels, towns, total: normal + support + levels + towns };
}
