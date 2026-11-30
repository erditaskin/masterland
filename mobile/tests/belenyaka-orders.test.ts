import { test } from "node:test";
import assert from "node:assert/strict";
import { city, cityProducers, cityOrderStage, fresh, orders, product, transition, validateSave } from "../src/game/engine";
import { belenyakaOrders, belenyakaProducerFloors, belenyakaStages, deliverySignature, rememberBelenyakaOrders } from "../src/game/belenyakaOrders";

const now = 1700000000000;
const normal = (s: ReturnType<typeof fresh>) => orders(s).filter((o) => o.id.includes("-matrix-"));
const apply = (s: ReturnType<typeof fresh>, action: Parameters<typeof transition>[1]) =>
  transition(s, action, now, () => false);
function stocked(s: ReturnType<typeof fresh>, order: ReturnType<typeof orders>[number]) {
  city(s).board.fill(null);
  order.requirements.flatMap(({ item_id, quantity }) => Array<string>(quantity).fill(item_id))
    .forEach((item, i) => { city(s).board[i] = { id: "stock-" + i, item }; });
  return s;
}

test("only two wheat warmups grant zero XP, and their merge tutorial opens City Level 2", () => {
  let s = fresh(now, "city1");
  for (let i = 0; i < 2; i++) {
    const warmup = orders(s).find((o) => o.id.endsWith("-warmup"))!;
    assert.equal(deliverySignature(warmup), "item1:1");
    assert.equal(warmup.xp, 0);
    s = apply(stocked(s, warmup), { type: "deliver", id: warmup.id }).state;
    assert.equal(city(s).orderXp, 0);
    assert.equal(s.xp, 0);
  }
  assert(!orders(s).some((o) => o.id.endsWith("-warmup")));
  const first = orders(s).find((o) => o.id === "quest25")!;
  s = apply(stocked(s, first), { type: "deliver", id: first.id }).state;
  assert.equal(cityOrderStage(s), 2);
  const second = orders(s).find((o) => o.id === "quest26")!;
  s = apply(stocked(s, second), { type: "deliver", id: second.id }).state;
  assert(normal(s).length > 0);
  assert(validateSave(JSON.parse(JSON.stringify(s))));
});

test("matrix checks 1,000 deliveries per normal City Level and preserves strict eligibility", () => {
  const mixByLevel: number[][] = [];
  for (const [index, stage] of belenyakaStages.entries()) {
    const s = fresh(now, "city1");
    s.xp = 10000;
    city(s).owned = cityProducers(s).map((p) => p.id);
    city(s).orderXp = stage.xp;
    assert.equal(cityOrderStage(s), index + 1);
    if (index) {
      city(s).orderXp = stage.xp - 1;
      assert.equal(cityOrderStage(s), index);
      city(s).orderXp = stage.xp;
    } else {
      assert.equal(normal(s).length, 0);
      continue;
    }
    const products = cityProducers(s).flatMap((p) => p.products);
    const floors = belenyakaProducerFloors(products);
    const c = city(s);
    const counts = [0, 0, 0];
    for (let i = 0; i < 1000; i++) {
      const cards = belenyakaOrders(c, index + 1, products, [], c.activeOrders ?? [], 21);
      const sets = cards.map((o) => o.requirements.map((r) => r.item_id).sort().join(","));
      assert.equal(new Set(sets).size, sets.length);
      const order = cards[0]!;
      assert(order, "full producer pool always has an order");
      const items = order.requirements.map((r) => product(r.item_id));
      const tiers = items.map((item) => item.tier);
      assert(tiers.some((tier) => tier >= 2));
      assert.equal(new Set(items.map((item) => item.producer)).size, items.length);
      assert(items.every(({ tier, producer }) =>
        tier >= Math.max(stage.tiers[0], floors.get(producer)!) &&
        tier <= Math.max(stage.tiers[1], floors.get(producer)!)));
      if (index > 2) assert(!c.orderHistory?.includes(deliverySignature(order)));
      const effort = tiers.reduce((n, tier, j) => n + 2 ** (tier - 1) * order.requirements[j]!.quantity, 0);
      assert.equal(order.gold, 21 * effort + 4 * tiers.length);
      assert.equal(order.xp, 10 * effort + 4 * (tiers.length - 1));
      counts[Number(order.id.split("-")[4])]!++;
      rememberBelenyakaOrders(c, cards, order.id);
      c.activeOrders = cards.slice(1);
      c.repeatIndex++;
    }
    // Tier and producer eligibility take precedence when a target class cannot fill its quota.
    assert.equal(counts.reduce((sum, count) => sum + count, 0), 1000);
    mixByLevel.push(counts);
  }
  console.log("Belenyaka Easy/Mid/Hard per 1,000 (City Levels 2–10):", JSON.stringify(mixByLevel));
});

test("one producer continues producing orders independently of the wheat stockpile", () => {
  let s = fresh(now, "city1");
  city(s).orderXp = 20;
  city(s).introIndex = 50;
  for (let i = 0; i < 12; i++) {
    const before = normal(s);
    assert(before.length);
    city(s).board.fill({ id: "wheat", item: "item1" });
    assert.deepEqual(normal(s), before);
    const order = before[0]!;
    assert(order.requirements.some((r) => r.item_id === "item2"));
    assert(order.requirements.every((r) => product(r.item_id).producer === product("item2").producer));
    const r = apply(stocked(s, order), { type: "deliver", id: order.id });
    assert.equal(r.kind, "reward");
    s = r.state;
    city(s).orderXp = 20;
    city(s).activeOrders = city(s).activeOrders?.filter((o) => o.id.startsWith("city1-repeat-matrix-2-"));
  }
  assert.equal(city(s).orderHistory?.length, 8);
});

test("a Build 11 wheat-only repeat card cannot be farmed after migration", () => {
  const s = fresh(now, "city1");
  const c = city(s);
  c.introIndex = 6;
  c.orderXp = 520;
  const legacy = { id: "city1-repeat-20-single-item1",
    requirements: [{ item_id: "item1", quantity: 1 }], gold: 25, xp: 3, titles: [] };
  c.activeOrders = [legacy];
  stocked(s, legacy);
  const r = apply(s, { type: "deliver", id: legacy.id });
  assert.equal(r.kind, "blocked");
  assert.equal(r.state.xp, s.xp);
  assert(normal(r.state).length > 0);
  assert(normal(r.state).every((order) => order.requirements.every(({ item_id }) => item_id !== "item1")));
});

test("Global Level offers successive producer unlock orders while normal orders use only purchased producers", () => {
  let s = fresh(now, "city1");
  city(s).introIndex = 6;
  city(s).orderXp = 520;
  const [, windmill, oven] = cityProducers(s);
  assert(!orders(s).some((o) => o.id.includes("-producer-")));
  s.xp = 2300;
  s.gold = windmill!.price - 1;
  const unlock = orders(s).find((o) => o.id.endsWith(`-producer-${windmill!.id}`))!;
  assert(unlock);
  assert.equal(apply(stocked(s, unlock), { type: "deliver", id: unlock.id }).kind, "blocked");
  assert.equal(apply(s, { type: "buy", id: windmill!.id }).kind, "blocked");
  assert(normal(s).every((o) => o.requirements.every((r) => product(r.item_id).producer === 0)));

  s.gold = 1000;
  s = apply(s, { type: "buy", id: windmill!.id }).state;
  const windmillItems = new Set(windmill!.products.map((p) => p.id));
  assert(normal(s).some((o) => o.requirements.some((r) => windmillItems.has(r.item_id))));
  assert(orders(s).some((o) => o.id === unlock.id));
  assert(orders(s).some((o) => o.id.endsWith(`-producer-${oven!.id}`)));

  s = apply(s, { type: "buy", id: oven!.id }).state;
  const wheat = new Set(cityProducers(s)[0]!.products.map((p) => p.id));
  const cards = normal(s);
  const wheatLines = cards.flatMap((o) => o.requirements).filter((r) => wheat.has(r.item_id));
  assert(wheatLines.length > 0);
  assert(wheatLines.every((r) => product(r.item_id).tier >= 4));
  assert(cards.every((o) => new Set(o.requirements.map((r) => product(r.item_id).producer)).size === o.requirements.length));
  assert(validateSave(JSON.parse(JSON.stringify(s))));
});

test("producer count gates City Level while deliveries still bank XP and alternate eligible signatures", () => {
  let s = fresh(now, "city1");
  city(s).introIndex = 6;
  city(s).orderXp = 520;
  let previous: string | undefined;
  for (let i = 0; i < 12; i++) {
    const order = normal(s)[0]!;
    assert(order);
    assert.notEqual(deliverySignature(order), previous);
    previous = deliverySignature(order);
    assert.equal(order.requirements.length, 1);
    assert(product(order.requirements[0]!.item_id).tier >= 2);
    s = apply(stocked(s, order), { type: "deliver", id: order.id }).state;
    assert.equal(cityOrderStage(s), 3);
  }
  assert(city(s).orderXp! > 520);
  const producers = cityProducers(s);
  city(s).orderXp = 12600;
  for (const [index, cap] of [3, 5, 7, 9, 10].entries()) {
    city(s).owned = producers.slice(0, index + 1).map((p) => p.id);
    assert.equal(cityOrderStage(s), cap);
  }
});
