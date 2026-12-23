import assert from "node:assert/strict";
import test from "node:test";
import {
  activateOrderModel, advance, city, cityOrderStage, cityProducers, cityRule, cityRules, energyCap, energyIntervalMs, fresh, level,
  meetsCityLevel, newCity, orders, productionBatchSize, producerRequiredLevel, producerUnlockCost, product, transition, validateSave, type Order, type Save,
} from "../src/game/engine";
import { cityThresholds, deliverArc, emptyArc, generalFloor, settleArc, tierRange } from "../src/game/orders/cityArc";
import { prioritizeOrderRail } from "../src/ui/orderRail";
import { warmUpCard } from "../src/game/orders/warmUp";

const now = 10;

test("returning to a city refreshes only finished batches before the first action", () => {
  const initial = fresh(now, "city1");
  initial.cities.city6 = newCity("city6");
  const save = activateOrderModel(initial, false);
  const id = save.cities.city6!.owned[0]!;
  const before = { remaining: 0, readyAt: now + 20 };
  save.cities.city6!.batches[id] = before;
  const travel = { type: "travel", id: "city6" } as const;
  assert.deepEqual(city(transition(save, travel, now + 19).state).batches[id], before);
  const arrived = transition(save, travel, now + 20).state;
  assert.deepEqual(city(arrived).batches[id], { remaining: productionBatchSize, readyAt: 0 });
  assert.deepEqual(save.cities.city6!.batches[id], { remaining: 0, readyAt: now + 20 });
  const produced = transition(arrived, { type: "produce", id }, now + 21);
  assert.equal(produced.kind, "produce");
  assert.equal(city(produced.state).batches[id]?.remaining, productionBatchSize - 1);
  assert.ok(validateSave(produced.state));
});
function deliver(save: Save, order: Order) {
  let index = 0;
  for (const line of order.requirements)
    for (let n = 0; n < line.quantity; n++)
      city(save).board[index++] = { id: "test-" + ++save.serial, item: line.item_id };
  const shownXp = orders(save).find((entry) => entry.id === order.id)!.xp;
  const result = transition(save, { type: "deliver", id: order.id }, now);
  assert.equal(result.kind, "reward", JSON.stringify({ city: save.cityID, order, owned: city(save).owned, stage: cityOrderStage(save), feedback: result.message }));
  assert.equal(result.state.xp - save.xp, shownXp);
  assert.equal(city(result.state).orderXp, Math.min(cityThresholds[9], (city(save).orderXp ?? 0) + shownXp));
  return result.state;
}

test("Frostpine starts with two protected cards and P2 keeps its order after purchase", () => {
  let save = activateOrderModel(fresh(now), false);
  assert.equal(transition(save, { type: "onboarding-finish" }, now).kind, "blocked");
  save = transition(save, { type: "onboarding-start" }, now).state;
  save = transition(save, { type: "produce", id: cityProducers(save)[0]!.id }, now).state;
  assert.equal(save.onboarding, "deliver");
  const [first] = orders(save);
  assert.equal(first!.xp, 100);
  assert.deepEqual(first!.requirements, [{ item_id: "frostpine-item-1-1", quantity: 1 }]);
  save = deliver(save, first!);
  const [second] = orders(save);
  assert.equal(second!.xp, 100);
  assert.equal(second!.requirements[0]!.quantity, 2);
  assert.equal(transition(save, { type: "deliver", id: first!.id }, now).kind, "blocked");
  save = deliver(save, second!);
  assert.equal(cityOrderStage(save), 2);
  const [gate] = city(save).arc!.cards;
  assert.equal(gate!.purpose, "gate");
  assert.equal(orders(save).length, 1);
  assert.equal(transition(save, { type: "onboarding-finish" }, now).kind, "blocked");
  const p2 = cityProducers(save)[1]!;
  const bought = transition(save, { type: "buy", id: p2.id }, now);
  assert.equal(bought.kind, "unlock");
  assert.deepEqual(orders(bought.state), orders(save));
  save = deliver(bought.state, gate!);
  assert.ok(orders(save).some((order) => order.requirements[0]!.item_id === "frostpine-item-1-2"));
  assert.ok(city(save).arc!.entered.includes(p2.id));
  assert.equal(save.onboarding, "merge");
  const snowball = cityProducers(save)[0]!.products[0]!.id;
  city(save).board[0] = { id: "tutorial-snowball-a", item: snowball };
  city(save).board[1] = { id: "tutorial-snowball-b", item: snowball };
  const merged = transition(save, { type: "move", from: 0, to: 1 }, now);
  assert.equal(merged.kind, "merge");
  const mergeOrder = orders(merged.state).find((order) =>
    order.requirements.length === 1 && order.requirements[0]!.item_id === "frostpine-item-1-2")!;
  const completed = deliver(merged.state, mergeOrder);
  assert.equal(completed.onboarding, "energy");
  assert.equal(transition(completed, { type: "onboarding-finish" }, now).state.onboarding, "done");
});

test("an older skipped Frostpine save receives the second producer without spending or duplicating progress", () => {
  let save = activateOrderModel(fresh(now), false);
  for (let i = 0; i < 2; i++) save = deliver(save, orders(save)[0]!);
  save.onboarding = "done";
  save.gold = 0;
  const gate = orders(save)[0]!;
  const p2 = cityProducers(save)[1]!;
  const loaded = activateOrderModel(JSON.parse(JSON.stringify(save)), true);
  assert.equal(loaded.onboarding, "done");
  assert.equal(loaded.gold, save.gold);
  assert.equal(loaded.xp, save.xp);
  assert.equal(city(loaded).orderXp, city(save).orderXp);
  assert.deepEqual(loaded.deliveryProgress, save.deliveryProgress);
  assert.deepEqual(city(loaded).board, city(save).board);
  assert.ok(!city(save).owned.includes(p2.id));
  assert.ok(city(loaded).owned.includes(p2.id));
  assert.ok(city(loaded).arc!.entered.includes(p2.id));
  assert.ok(city(loaded).opened.includes(p2.products[0]!.id));
  assert.ok(!orders(loaded).some((order) => order.id === gate.id));
  assert.equal(transition(loaded, { type: "produce", id: p2.id }, now).kind, "produce");
  assert.deepEqual(activateOrderModel(loaded, true), loaded);
  assert.ok(validateSave(JSON.parse(JSON.stringify(loaded))));
});

test("an older skipped Frostpine save below level two receives the second producer at the gate", () => {
  let save = activateOrderModel(fresh(now), false);
  save.onboarding = "done";
  const p2 = cityProducers(save)[1]!;
  save = deliver(save, orders(save)[0]!);
  assert.ok(!city(save).owned.includes(p2.id));
  save = deliver(save, orders(save)[0]!);
  assert.equal(cityOrderStage(save), 2);
  assert.ok(city(save).owned.includes(p2.id));
  assert.ok(city(save).arc!.entered.includes(p2.id));
});

test("available cities sustain 500 deliveries with mandatory gates and real catalogue tiers", () => {
  const openingRewards: Record<string, [number, number]> = {
    city4: [100, 46],
    city5: [100, 46],
    city17: [111, 51],
    city7: [112, 52],
    city8: [113, 52],
  };
  const ids = cityRules.filter((rule) => rule.enabled).map((rule) => rule.id);
  for (const id of ids) {
    let save = activateOrderModel(fresh(now, id), false);
    const opening = orders(save)[0]!;
    if (openingRewards[id]) assert.deepEqual([opening.xp, opening.gold], openingRewards[id], id);
    const producers = cityProducers(save);
    for (let i = 0; i < 500; i++) {
      const arc = city(save).arc!;
      const cards = arc.cards;
      assert.equal(cards.length, arc.stage === 1 || (id === "city6" && arc.stage === 2 && !arc.entered.includes(producers[1]!.id)) ? 1 : 5, `${id} at order ${i}, level ${arc.stage}`);
      assert.equal(new Set(cards.map((card) => card.requirements.map((line) => line.item_id).sort().join())).size, cards.length);
      const gate = cards.find((entry) => entry.purpose === "gate");
      const pending = producers.find((entry) => entry.id === gate?.producerID);
      const card = pending && producerUnlockCost(save, pending) <= save.gold
        ? gate! : cards.find((entry) => entry.purpose !== "gate")!;
      if (card.purpose === "gate") {
        const producer = producers.find((entry) => entry.id === card.producerID)!;
        assert.equal(producerRequiredLevel(save, producer), producers.indexOf(producer) + 1);
        assert.equal(product(card.requirements[0]!.item_id).tier, 1);
        save = transition(save, { type: "buy", id: producer.id }, now).state;
      } else if (card.purpose !== "starter" && card.purpose !== "support") {
        const [min, max] = tierRange(card.stage);
        const items = card.requirements.map((line) => product(line.item_id));
        assert(items.every((item) => item.tier >= min && item.tier <= max));
        assert.equal(new Set(items.map((item) => item.producer)).size, items.length);
      }
      save = deliver(save, card);
      assert(validateSave(JSON.parse(JSON.stringify(save))));
    }
    assert.equal(cityOrderStage(save), 10);
    assert.equal(city(save).orderXp, cityThresholds[9]);
    assert.equal(city(save).arc!.entered.length, 5);
  }
});

test("normal save migration retains earned level and town IDs; travel preserves frozen orders", () => {
  const legacy = fresh(now);
  legacy.xp = 2300;
  legacy.gold = 4000;
  const save = activateOrderModel(legacy, true);
  assert.equal(level(save), level(legacy));
  assert.equal(save.xp, legacy.xp);
  assert.equal(cityRule("city1", save)?.gold, 4000);
  const original = orders(save);
  const next = transition(save, { type: "travel", id: "city1" }, now).state;
  assert.equal(next.cityID, "city1");
  assert.equal(next.gold, 0);
  assert.equal(cityOrderStage(next), 1);
  const back = transition(next, { type: "travel", id: "city6" }, now).state;
  assert.deepEqual(orders(back), original);
  assert.equal(generalFloor(8), 10500);
});

test("using only the first box cannot fill an XP rail indefinitely", () => {
  let save = activateOrderModel(fresh(now, "city1"), false);
  for (let i = 0; i < 2; i++) save = deliver(save, orders(save)[0]!);
  const p1 = cityProducers(save)[0]!;
  const p2 = cityProducers(save)[1]!;
  const gate = orders(save)[0]!;
  assert.equal(transition(save, { type: "deliver", id: gate.id }, now).kind, "blocked");
  for (let i = 0; i < 100; i++) {
    const previous = save;
    save = transition(save, { type: "produce", id: p1.id }, now + i).state;
    assert.deepEqual(orders(save), orders(previous));
  }
  save = transition(save, { type: "buy", id: p2.id }, now).state;
  save = deliver(save, gate);
  for (let i = 0; i < 100; i++) {
    const firstOnly = orders(save).find((card) => card.requirements.every((line) =>
      p1.products.some((item) => item.id === line.item_id)));
    if (!firstOnly) break;
    save = deliver(save, firstOnly);
  }
  assert.equal(cityOrderStage(save), 2);
  assert.ok(level(save) < 8);
  assert.ok(orders(save).length > 0);
  assert.ok(orders(save).filter((card) => card.xp > 0).every((card) => card.requirements.some((line) =>
    p2.products.some((item) => item.id === line.item_id))));
});

test("Meadowbrook replaces legacy wheat side cards and keeps rotating a narrow order pool", () => {
  let save = activateOrderModel(fresh(now, "city1"), false);
  const wheat = cityProducers(save)[0]!.products[0]!.id;
  for (const quantity of [1, 2]) {
    const starter = orders(save)[0]!;
    assert.deepEqual(starter.requirements, [{ item_id: wheat, quantity }]);
    save = deliver(save, starter);
  }
  const arc = city(save).arc!;
  const gate = arc.cards.find(({ purpose }) => purpose === "gate")!;
  const isWheatOnly = (card: Order) => card.requirements.length === 1 && card.requirements[0]!.item_id === wheat;
  assert.ok(arc.cards.every((card) => !isWheatOnly(card)));
  const savedSide = arc.cards.find(({ purpose }) => purpose === "support")!;
  arc.cards = arc.cards.map((card) => card === savedSide
    ? { ...card, requirements: [{ item_id: wheat, quantity: 1 }], gold: 46 }
    : card);
  save = activateOrderModel(JSON.parse(JSON.stringify(save)), true);
  const gold = save.gold;
  for (let i = 0; i < 16; i++) {
    const cards = city(save).arc!.cards;
    assert.equal(cards.length, 5);
    assert.deepEqual(cards[0], gate);
    assert.ok(cards.every((card) => !isWheatOnly(card)));
    const side = cards.find(({ purpose }) => purpose === "support")!;
    assert.equal(side.xp, 0);
    save = deliver(save, side);
    assert.ok(city(save).arc!.cards.every((card) =>
      card.purpose !== "support" || JSON.stringify(card.requirements) !== JSON.stringify(side.requirements)));
  }
  assert.ok(save.gold > gold);
});

test("a clean save can afford all nine towns by 10/10 without purchases or repeated endgame orders", () => {
  let save = activateOrderModel(fresh(now), false);
  for (const { id: destination } of cityRules.slice(1)) {
    let rule = cityRule(destination, save)!;
    let completed = 0;
    while (!meetsCityLevel(save, rule) || save.gold < rule.gold) {
      assert.ok(cityOrderStage(save) < 10, destination + " still locked after 10/10");
      const producer = cityProducers(save).find(({ id }) =>
        city(save).arc!.cards.some((card) => card.purpose === "gate" && card.producerID === id));
      if (producer && producerUnlockCost(save, producer) <= save.gold && !city(save).owned.includes(producer.id)) {
        const purchase = transition(save, { type: "buy", id: producer.id }, now);
        assert.equal(purchase.kind, "unlock");
        save = purchase.state;
      }
      const card = city(save).arc!.cards.find((order) => !order.producerID || city(save).owned.includes(order.producerID));
      assert.ok(card, destination);
      save = deliver(save, card);
      rule = cityRule(destination, save)!;
      assert.ok(++completed < 500, destination);
    }
    const goldBefore = save.gold;
    const result = transition(save, { type: "travel", id: destination }, now);
    assert.equal(result.kind, "tap");
    assert.equal(result.state.gold, goldBefore - rule.gold);
    save = result.state;
  }
  assert.equal(Object.keys(save.cities).length, 10);
  assert.equal(cityOrderStage(save), 1);
});

test("a resumed level-four gate keeps five cards without awarding repeatable XP", () => {
  let save = activateOrderModel(fresh(now), false);
  const producers = cityProducers(save);
  const fourth = producers[3]!;
  city(save).owned = producers.slice(0, 4).map(({ id }) => id);
  city(save).orderXp = 2463;
  const arc = city(save).arc!;
  const gate = {
    id: "city6-arc-16", stage: 4, purpose: "gate" as const, producerID: fourth.id,
    requirements: [{ item_id: fourth.products[0]!.id, quantity: 1 }],
    xp: 100, gold: 46, titles: [],
  };
  Object.assign(arc, { stage: 4, opening: 2, sequence: 16, entered: city(save).owned.slice(0, 3), cards: [gate] });
  save = activateOrderModel(save, true);
  assert.deepEqual(orders(save)[0], gate);
  assert.equal(orders(save).length, 5);
  for (let i = 0; i < 100; i++) {
    const order = orders(save)[1]!;
    assert.ok(order.requirements.every(({ item_id }) => product(item_id).producer !== fourth.products[0]!.producer));
    assert.equal(order.xp, 0);
    save = deliver(save, order);
    assert.equal(orders(save).length, 5);
  }
  save = activateOrderModel(save, true);
  assert.deepEqual(orders(save)[0], gate);
  assert.equal(cityOrderStage(save), 4);
  save = deliver(save, gate);
  assert.ok(city(save).arc!.entered.includes(fourth.id));
  assert.ok(orders(save).length > 1);
});

test("Mavikoy completion works on an existing save, only for its neighbour and only charges once", () => {
  const save = activateOrderModel(fresh(now, "city3"), false);
  const travel = { type: "travel", id: "city4" } as const;
  save.xp = generalFloor(27);
  save.gold = 10898;
  const town = city(save);
  town.owned = cityProducers(save).map((p) => p.id);
  Object.assign(town.arc!, { stage: 9, entered: town.owned, opening: 2, cards: [] });
  assert.equal(cityRule("city4", save)?.level, 30);
  assert.equal(transition({ ...save, gold: 30000 }, travel, now).kind, "blocked");
  assert.equal(transition({ ...save, xp: generalFloor(30), gold: 30000 }, travel, now).kind, "tap");
  town.arc!.stage = 10;
  town.orderXp = 21000;
  const loaded = advance(activateOrderModel(JSON.parse(JSON.stringify(save)), true), now);
  assert.equal(cityRule("city4", loaded)?.gold, 7500);
  assert.equal(cityRule("city5", loaded)?.route?.completed, false);
  assert.ok(loaded.cityInvitations?.includes("city4"));
  assert.ok(!loaded.cityInvitations?.includes("city5"));
  assert.equal(advance(loaded, now + 1).rewardQueue?.filter((r) => r.cityID === "city4").length, 1);
  assert.equal(transition({ ...loaded, gold: 7499 }, travel, now).kind, "blocked");
  const arrived = transition(loaded, travel, now).state;
  assert.equal(arrived.gold, 3398);
  const back = transition(arrived, { type: "travel", id: "city3" }, now).state;
  assert.equal(transition(back, travel, now).state.gold, arrived.gold);
  assert.equal(loaded.xp, arrived.xp);
});

test("no town can loop T1/T2 orders for the first producer after the two starters and producer gate", () => {
  for (const { id } of cityRules) {
    let save = activateOrderModel(fresh(now, id), false);
    const [first, second] = cityProducers(save);
    for (let i = 0; i < 2; i++) save = deliver(save, orders(save)[0]!);
    const gate = orders(save)[0]!;
    save.gold = second!.price;
    const purchase = transition(save, { type: "buy", id: second!.id }, now);
    assert.equal(purchase.kind, "unlock");
    save = purchase.state;
    save = deliver(save, gate);
    const initial = save.xp;
    for (let attempt = 0; attempt < 100; attempt++) {
      save = activateOrderModel(JSON.parse(JSON.stringify(save)), true);
      const easy = orders(save).find((o) => o.requirements.every((r) =>
        first!.products.slice(0, 2).some((item) => item.id === r.item_id)));
      if (!easy) break;
      save = deliver(save, easy);
    }
    assert.equal(cityOrderStage(save), 2);
    assert.ok(save.xp - initial <= 280, id);
    assert.ok(orders(save).some((o) => o.requirements.length >= 2));
    assert.ok(!save.warmUp && !save.cityInvitations?.length);
  }
});

test("a resumed town with both starter rewards spent cannot strand the player or repay the intro", () => {
  for (const { id } of cityRules) {
    const save = activateOrderModel(fresh(now, id), false);
    Object.assign(city(save).arc!, { opening: 2, cards: [] });
    city(save).orderXp = 195;
    const resumed = activateOrderModel(save, true);
    assert.equal(cityOrderStage(resumed), 2);
    assert.ok(city(resumed).arc!.cards.some((c) => c.purpose === "gate"));
    assert.ok(city(resumed).arc!.cards.every((c) => c.purpose !== "starter"));
    assert.equal(resumed.xp, save.xp);
    assert.equal(resumed.gold, save.gold);
    assert.deepEqual(orders(activateOrderModel(resumed, true)), orders(resumed));
  }
});

test("completed towns keep a rotating T7 single-batch order while warm-ups cool down", () => {
  for (const { id } of cityRules) {
    let save = activateOrderModel(fresh(now, id), false);
    const town = city(save);
    town.owned = cityProducers(save).map((p) => p.id);
    Object.assign(town.arc!, { stage: 10, opening: 2, entered: town.owned, cards: [] });
    town.orderXp = 21000;
    save.warmUp = { cityID: id, openedAt: now, cards: [] };
    save = activateOrderModel(save, true);
    let previous: string | undefined;
    for (let i = 0; i < 20; i++) {
      const short = prioritizeOrderRail(orders(save), save).slice(0, 3).find((o) => o.requirements.length === 1 && o.requirements[0]!.quantity === 1 &&
        product(o.requirements[0]!.item_id).tier === 7);
      assert.ok(short, id);
      const warm = warmUpCard(id, now, cityProducers(save)[0]!.products[4]!, 1);
      const withWarm = prioritizeOrderRail([...orders(save), warm], save);
      assert.equal(withWarm[0]!.id, warm.id);
      assert.ok(withWarm.slice(0, 3).some((order) => order.id === short.id), id);
      assert.notEqual(short.requirements[0]!.item_id, previous);
      previous = short.requirements[0]!.item_id;
      save = deliver(save, short);
      assert.equal(orders(save).length, 5);
    }
  }
});

test("quantity-only legacy side cards are replaced with distinct products", () => {
  let save = activateOrderModel(fresh(now), false);
  for (let i = 0; i < 2; i++) save = deliver(save, orders(save)[0]!);
  save = activateOrderModel({ ...save, gold: 0 }, true);
  const arc = city(save).arc!;
  const gate = arc.cards[0]!;
  const side = arc.cards.find((card) => card.purpose === "support")!;
  const obsolete = [1, 2, 3, 4].map((quantity, index) => ({
    ...side, id: `city6-arc-old-${index}`,
    requirements: [{ item_id: "frostpine-item-1-2", quantity }],
  }));
  arc.cards = [gate, ...obsolete];
  const upgraded = activateOrderModel(save, true);
  assert.equal(orders(upgraded).length, 5);
  assert.deepEqual(orders(upgraded)[0], gate);
  assert.equal(new Set(orders(upgraded).map((card) => card.requirements.map((line) => line.item_id).sort().join())).size, 5);
  assert.equal(orders(upgraded).filter(({ xp }) => xp === 0).length, 4);
  assert.deepEqual(orders(activateOrderModel(upgraded, true)), orders(upgraded));
});

test("the level-four progression order does not require a high-effort recipe roll", () => {
  const save = activateOrderModel(fresh(now), false);
  const c = city(save);
  c.owned = cityProducers(save).slice(0, 4).map(({ id }) => id);
  c.orderXp = 1450;
  Object.assign(c.arc!, { stage: 4, opening: 2, entered: c.owned, cards: [] });
  const settled = activateOrderModel(save, true);
  const required = city(settled).arc!.cards.find(({ purpose }) => purpose === "variety");
  assert.ok(required);
  const effort = required.requirements.reduce((sum, { item_id, quantity }) =>
    sum + quantity * 2 ** (product(item_id).tier - 1), 0);
  assert.ok(effort <= 6);
  assert.equal(orders(settled).length, 5);
});

test("new-game boosts pay the displayed XP once and preserve established progress", () => {
  for (const [id, expected] of [["city6", 200], ["city1", 160], ["city2", 130], ["city3", 100]] as const) {
    let save = activateOrderModel(fresh(now, id), false);
    save.xp = 5000;
    const town = city(save);
    town.orderXp = 200;
    const card = { id: "verified-boost", purpose: "normal" as const, stage: 2, xp: 100, gold: 50, titles: [],
      requirements: [{ item_id: cityProducers(save)[0]!.products[1]!.id, quantity: 1 }] };
    Object.assign(town.arc!, { stage: 2, opening: 2, cards: [card] });
    save = JSON.parse(JSON.stringify(save));
    assert.equal(orders(save)[0]!.xp, expected);
    assert.equal(city(save).arc!.cards[0]!.xp, 100);
    const earned = deliver(save, card);
    assert.equal(earned.xp, 5000 + expected);
    assert.equal(city(earned).orderXp, 200 + expected);
    assert.equal(earned.gold, save.gold + 50);
    assert.equal(transition(earned, { type: "deliver", id: card.id }, now).kind, "blocked");
  }
});

test("all enabled towns rotate side orders without recycling their opening product", () => {
  for (const { id } of cityRules.filter((rule) => rule.enabled)) {
    const producers = cityProducers(fresh(now, id));
    const first = producers[0]!;
    const initialProduct = first.products[0]!.id;
    const arc = emptyArc(first.id);
    arc.opening = 2;
    settleArc(arc, id, producers, 225, 0);
    const gate = arc.cards[0]!;
    assert.equal(gate.purpose, "gate", id);
    for (let i = 0; i < 16; i++) {
      assert.deepEqual(arc.cards[0], gate, id);
      const side = arc.cards.find((card) => card.purpose === "support");
      assert.ok(side, id);
      assert.equal(side.xp, 0, id);
      assert.ok(!side.requirements.some((line) => line.item_id === initialProduct), id);
      deliverArc(arc, side.id, producers);
      settleArc(arc, id, producers, 225, 0);
      assert.ok(arc.cards.every((card) => card.purpose !== "support" ||
        JSON.stringify(card.requirements) !== JSON.stringify(side.requirements)), id);
    }
  }
});

test("shared energy grows per unlocked town without refilling, resetting, or losing overflow", () => {
  const started = activateOrderModel(fresh(now), false);
  assert.equal(energyCap(started), 100);
  started.xp = 1_000_000;
  started.gold = 1_000_000;
  const later = now + energyIntervalMs * 30;
  const second = transition(started, { type: "travel", id: "city1" }, later).state;
  assert.equal(energyCap(second), 120);
  assert.equal(second.stamina, 100);
  assert.equal(advance(second, later + energyIntervalMs - 1).stamina, 100);
  assert.equal(advance(second, later + energyIntervalMs).stamina, 101);
  const third = transition(second, { type: "travel", id: "city2" }, later).state;
  assert.equal(energyCap(third), 140);
  const previous = transition(third, { type: "travel", id: "city6" }, later).state;
  assert.equal(energyCap(previous), 140);
  assert.equal(advance(previous, later + energyIntervalMs * 100).stamina, 140);
  previous.stamina = 200;
  const newest = transition(previous, { type: "travel", id: "city9" }, later).state;
  assert.equal(energyCap(newest), 280);
  assert.equal(newest.stamina, 200);
  assert.equal(advance({ ...newest, stamina: 310 }, later + energyIntervalMs * 100).stamina, 310);
});
