import assert from "node:assert/strict";
import test from "node:test";
import { fresh, newCity } from "../src/game/engine";
import { rankingBreakdown, scoreRankingOrder } from "../src/game/ranking";
test("legacy saves start with no order points; quarter points never round per order", () => {
  const save = fresh(1);
  assert.deepEqual(rankingBreakdown(save, 1), { normal: 0, support: 0, levels: 0, towns: 0, total: 0 });
  save.rankingOrders = scoreRankingOrder(undefined, 13, false);
  save.rankingOrders = scoreRankingOrder(save.rankingOrders, 3, true);
  save.rankingOrders = scoreRankingOrder(save.rankingOrders, 3, true);
  save.cities.city2 = newCity("city2");
  assert.deepEqual(rankingBreakdown(save, 2), { normal: 13, support: 1.5, levels: 100, towns: 320, total: 434.5 });
});
