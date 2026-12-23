import assert from "node:assert/strict";
import { test } from "node:test";
import { activateOrderModel, advance, city, cityProducers, cityRules, fresh, orders, product, transition, validateSave } from "../src/game/engine";
import { prioritizeOrderRail } from "../src/ui/orderRail";
import { planWarmUp, warmUpIntervalMs } from "../src/game/orders/warmUp";

const now = 1_800_000_000_000;
const fixture = () => {
  const save = activateOrderModel(fresh(now), false);
  const town = city(save);
  const [a, b] = cityProducers(save);
  assert.ok(a && b && town.arc);
  town.arc.stage = 4;
  town.arc.opening = 2;
  town.arc.entered = [a.id, b.id];
  town.owned = [a.id, b.id];
  town.arc.cards = [];
  town.orderXp = 1400;
  save.onboarding = "done";
  return { save, town, a, b };
};

test("energy-free discovery is offered only when the main order is far", () => {
  const { save, a, b } = fixture();
  const main = [{
    id: "main", gold: 1, xp: 1, titles: [],
    requirements: [
      { item_id: a.products[3]!.id, quantity: 2 },
      { item_id: a.products[4]!.id, quantity: 1 },
    ],
  }];
  const pair = Array.from({ length: 2 }, (_, i) => ({ id: String(i), item: b.products[1]!.id }));
  const input = {
    cityID: save.cityID, stage: 4, now, serial: 0, board: [...pair, null, null],
    storage: [], energy: 0, main, gates: [], discovered: [],
    groups: [a, b].map((producer) => ({ producer, remaining: 0, sources: [{ tier: 1, energy: 1 }] })),
  };
  const result = planWarmUp(input);
  assert.deepEqual(result?.cards.map((o) => o.requirements), [[{ item_id: b.products[2]!.id, quantity: 1 }]]);
  assert.equal(planWarmUp({ ...input, board: [null, null] }), undefined);
  const fourT4 = Array.from({ length: 4 }, (_, i) => ({ id: `a${i}`, item: a.products[3]!.id }));
  assert.equal(planWarmUp({ ...input, board: [...pair, ...fourT4, null] }), undefined);
  assert.ok(planWarmUp({ ...input, board: [...pair, ...fourT4.slice(0, 2), null] }));
});

test("on resume a completed town with an empty 1× board can reach T5 without resetting the account cooldown", () => {
  for (const { id } of cityRules) {
    let save = activateOrderModel(fresh(now, id), false);
    const town = city(save);
    const groups = cityProducers(save);
    town.owned = groups.map((p) => p.id);
    Object.assign(town.arc!, { stage: 10, opening: 2, entered: town.owned, cards: [] });
    town.orderXp = 21000;
    save.onboarding = "done";
    save.discoveries = groups.flatMap((p) => p.products.slice(0, 5).map((item) => item.id));
    save = activateOrderModel(save, true);
    const main = orders(save);
    assert.equal(advance({ ...save, stamina: 15 }, now, true).warmUp, undefined);
    const opened = advance({ ...save, stamina: 16 }, now, true);
    assert.equal(opened.warmUp?.cards.length, 1, id);
    assert.equal(product(opened.warmUp!.cards[0]!.requirements[0]!.item_id).tier, 5);
    assert.deepEqual(orders(opened).filter((o) => !o.warmUp), main);
    assert.deepEqual(advance(opened, now + 1, true).warmUp, opened.warmUp);
    const cooling = { ...opened, warmUp: { ...opened.warmUp!, cards: [] } };
    assert.equal(advance(cooling, now + warmUpIntervalMs - 1, true).warmUp?.cards.length, 0);
    assert.equal(advance(cooling, now + warmUpIntervalMs, true).warmUp?.cards.length, 1);
    assert.ok(validateSave(JSON.parse(JSON.stringify(opened))));
  }
});

test("production opens a saved round and warm-up pays boosted XP once without mastery or replacing orders", () => {
  const { save, town, a, b } = fixture();
  const main = {
    id: "main-stays", purpose: "normal" as const, stage: 4,
    requirements: [{ item_id: a.products[3]!.id, quantity: 2 }],
    gold: 100, xp: 200, titles: [],
  };
  town.arc!.cards.push(main);
  town.board[0] = { id: "ready", item: b.products[2]!.id };
  save.discoveries = [b.products[2]!.id, a.products[0]!.id];
  save.stamina = 1;
  const opened = transition(save, { type: "produce", id: a.id }, now).state;
  const order = orders(opened).find((o) => o.warmUp);
  assert.ok(order);
  assert.equal(order.xp, 380);
  assert.equal(validateSave(JSON.parse(JSON.stringify(opened))), true);
  const delivered = transition(opened, { type: "deliver", id: order.id }, now + 1);
  assert.equal(delivered.kind, "reward");
  assert.equal(delivered.state.xp - opened.xp, order.xp);
  assert.equal(city(delivered.state).orderXp! - city(opened).orderXp!, order.xp);
  assert.equal(delivered.state.gold - opened.gold, order.gold);
  assert.deepEqual(delivered.state.mastery, opened.mastery);
  assert.deepEqual(delivered.state.deliveryProgress, opened.deliveryProgress);
  assert.equal(city(delivered.state).arc?.mixed, false);
  assert.deepEqual(orders(delivered.state).find((o) => o.id === main.id), { ...main, xp: 400 });
  assert.equal(transition(delivered.state, { type: "deliver", id: order.id }, now + 2).kind, "blocked");
  assert.equal(transition(opened, { type: "deliver", id: order.id }, now + warmUpIntervalMs).kind, "blocked");
  const cooling = transition({ ...delivered.state, stamina: 1 }, { type: "produce", id: a.id }, now + 100);
  assert.equal(cooling.state.warmUp?.cards.length, 0);
});

test("ready gate wins, storage withdrawals need workspace, and lower tiers cannot substitute", () => {
  const { save, a, b } = fixture();
  const first = a.products[0]!.id;
  const lower = b.products[1]!.id;
  const tile = (item: string, id: string) => ({ item, id });
  const base = {
    cityID: save.cityID, stage: 4, now, serial: 0,
    board: [tile(lower, "pair1"), null],
    storage: [tile(lower, "pair2")], energy: 0,
    main: [], gates: [], discovered: [],
    groups: [{ producer: b, remaining: 0, sources: [] }],
  };
  assert.ok(planWarmUp(base));
  assert.equal(planWarmUp({ ...base, board: [tile(lower, "pair1")] }), undefined);
  assert.equal(planWarmUp({ ...base, stage: 5 }), undefined);
  assert.equal(planWarmUp({
    ...base, storage: [...base.storage, tile(first, "gate")],
    gates: [{ id: "gate", gold: 1, xp: 1, titles: [], requirements: [{ item_id: first, quantity: 1 }] }],
  }), undefined);
});

test("a T5 warm-up can merge incrementally with five spaces, never with four or an exhausted producer", () => {
  const { save, a } = fixture();
  const group = { producer: a, remaining: 16, sources: [{ tier: 1, energy: 1 }] };
  const input = {
    cityID: save.cityID, stage: 10, now, serial: 0, board: Array(5).fill(null),
    storage: [], energy: 16, main: [], gates: [], discovered: [a.products[4]!.id], groups: [group],
  };
  assert.equal(planWarmUp(input)?.cards.length, 1);
  assert.equal(planWarmUp({ ...input, board: input.board.slice(1) }), undefined);
  assert.equal(planWarmUp({ ...input, groups: [{ ...group, remaining: 15 }] }), undefined);
});

test("saved rounds keep their city, survive a clock rollback and hide queued cards", () => {
  const { save, town, a, b } = fixture();
  const third = cityProducers(save)[2]!;
  town.owned.push(third.id);
  town.arc!.entered.push(third.id);
  for (const [i, producer] of [a, b, third].entries()) {
    const item = producer.products[2]!.id;
    town.board[i] = { id: `stock-${i}`, item };
    save.discoveries.push(item);
  }
  const opened = transition(save, { type: "produce", id: a.id }, now).state;
  assert.equal(opened.warmUp?.cards.length, 3);
  assert.equal(orders(opened).filter((o) => o.warmUp).length, 2);
  const hidden = opened.warmUp!.cards[2]!;
  assert.equal(transition(opened, { type: "deliver", id: hidden.id }, now + 1).kind, "blocked");
  const other = activateOrderModel(fresh(now, "city1"), false);
  const away = { ...opened, cityID: "city1", cities: { ...opened.cities, city1: city(other) } };
  assert.ok(orders(away).every((o) => !o.warmUp));
  assert.equal(transition(away, { type: "tick" }, now - 100).state.warmUp?.cards.length, 3);
  assert.equal(transition(away, { type: "tick" }, now + warmUpIntervalMs).state.warmUp?.cards.length, 0);
});

test("late Şekerpınar warm-up offers one short XP route before expensive orders", () => {
  const save = activateOrderModel(fresh(now, "city2"), false);
  const town = city(save);
  const [a, b] = cityProducers(save);
  assert.ok(a && b && town.arc);
  const short = b.products[3]!;
  const main = {
    id: "long-order", purpose: "normal" as const, stage: 8,
    requirements: [{ item_id: a.products.at(-1)!.id, quantity: 3 }],
    gold: 460, xp: 1000, titles: [],
  };
  town.owned = cityProducers(save).map(({ id }) => id);
  Object.assign(town.arc, { stage: 8, opening: 2, entered: town.owned, cards: [main] });
  town.orderXp = 10500;
  save.onboarding = "done";
  save.discoveries = [short.id];
  save.stamina = 9;
  const opened = transition(save, { type: "produce", id: a.id }, now).state;
  const visible = prioritizeOrderRail(orders(opened), opened);
  const first = visible[0]!;
  assert.equal(first.warmUp, true);
  assert.ok(first.xp > 0 && first.xp < visible[1]!.xp);
  assert.deepEqual(first.requirements, [{ item_id: short.id, quantity: 1 }]);
  assert.equal(visible[1]!.id, main.id);
  assert.equal(opened.warmUp?.cards.length, 1);
  assert.equal(validateSave(JSON.parse(JSON.stringify(opened))), true);

  const low = { ...save, stamina: 2 };
  assert.equal(transition(low, { type: "produce", id: a.id }, now).state.warmUp, undefined);
  town.board[0] = { id: "half-a", item: b.products[2]!.id };
  town.board[1] = { id: "half-b", item: b.products[2]!.id };
  const merged = transition(low, { type: "move", from: 0, to: 1 }, now).state;
  const mergedWarmUp = prioritizeOrderRail(orders(merged), merged)[0]!;
  assert.equal(mergedWarmUp.warmUp, true);
  const paid = transition(merged, { type: "deliver", id: mergedWarmUp.id }, now);
  assert.equal(paid.kind, "reward");
  assert.equal(paid.state.xp - merged.xp, mergedWarmUp.xp);
  assert.equal(orders(paid.state)[0]!.id, main.id);
});
