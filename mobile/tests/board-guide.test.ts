import assert from "node:assert/strict";
import test from "node:test";
import { city, cityProducers, cityRules, fresh, type Order } from "../src/game/engine";
import { renderBoardGuide, resolveBoardGuide } from "../src/game/boardGuide";

function order(id: string, ...requirements: [string, number][]): Order {
  return { id, requirements: requirements.map(([item_id, quantity]) => ({ item_id, quantity })), xp: 20, gold: 12, titles: [] };
}

test("towns with custom guide copy provide localized and deterministic idle and producer messages", () => {
  for (const rule of cityRules.filter(({ id }) => ["city1", "city2", "city3", "city4", "city5", "city6"].includes(id))) {
    const save = fresh(0, rule.id);
    save.onboarding = "done";
    const current = city(save);
    const first = resolveBoardGuide(save, [], null, 0);
    assert.equal(first.key, `guide.${rule.id}.a`);
    assert.equal(resolveBoardGuide(save, [], null, 90_000).key, first.key);
    current.orderXp = 0;
    current.repeatIndex = 1;
    const second = resolveBoardGuide(save, [], null, 0);
    assert.equal(second.key, `guide.${rule.id}.b`);
    for (const [slot, producer] of cityProducers(save).entries()) {
      current.board[0] = { id: "selected", item: producer.products[0]!.id };
      const guide = resolveBoardGuide(save, [], 0, 0);
      assert.equal(guide.key, `guide.${rule.id}.producer${slot + 1}`);
      assert.notEqual(renderBoardGuide(guide, "tr"), renderBoardGuide(guide, "en"));
    }
  }
});

test("the guide distinguishes direct match, stored match, cooldown, and exact merge outcome", () => {
  const save = fresh(0);
  save.onboarding = "done";
  const current = city(save);
  const first = "frostpine-item-1-1";
  const next = "frostpine-item-1-2";
  current.board[0] = { id: "first", item: first };
  const target = order("target", [next, 1]);
  assert.equal(resolveBoardGuide(save, [target], 0, 0).key, "guide.merge.makeMatch");
  current.batches["frostpine-producer-1"] = { remaining: 0, readyAt: 1000 };
  assert.equal(resolveBoardGuide(save, [target], 0, 0).key, "guide.merge.producerCooling");
  current.storage = [{ id: "stored", item: first }];
  assert.equal(resolveBoardGuide(save, [target], 0, 0).key, "guide.merge.storageMatch");
  current.storage = [];
  current.board[1] = { id: "match", item: first };
  const guide = resolveBoardGuide(save, [target], 0, 0);
  assert.equal(guide.key, "guide.merge.finishesOrder");
  assert.equal(guide.orderID, target.id);
  assert.equal(resolveBoardGuide(save, [order("partial", [next, 2])], 0, 0).key, "guide.merge.helpsOrder");
  assert.equal(resolveBoardGuide(save, [order("cost", [first, 3], [next, 1])], 0, 0).key, "guide.merge.helpsOrder");
  const ready = resolveBoardGuide(save, [target, order("ready", [first, 1])], 0, 0);
  assert.equal(ready.key, "guide.order.selectedReady");
  assert.equal(ready.orderID, "ready");
});

test("selected quantities, maximum tier, and locked producer are described accurately", () => {
  const save = fresh(0);
  save.onboarding = "done";
  const current = city(save);
  current.orderXp = 24;
  current.board[0] = { id: "head", item: "frostpine-item-1-3" };
  const needs = resolveBoardGuide(save, [order("head-order", ["frostpine-item-1-3", 3])], 0, 0);
  assert.equal(needs.key, "guide.order.selectedNeedMore");
  assert.equal(needs.params?.qty, 2);
  assert.match(renderBoardGuide(needs, "en"), /2 more/);
  current.board[0] = { id: "max", item: "frostpine-item-1-7" };
  assert.equal(resolveBoardGuide(save, [], 0, 0).key, "guide.item.maxTier");
  assert.equal(resolveBoardGuide(save, [], null, 0).key, "guide.board.unlockNeedsGold");
  save.gold = 40;
  assert.equal(resolveBoardGuide(save, [], null, 0).key, "guide.board.unlockProducer");
});
