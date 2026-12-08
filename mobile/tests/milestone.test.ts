import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advance,
  city,
  cityRule,
  cityOrderStage,
  cityOrderTierRange,
  level,
  newCity,
  producerCatalog,
  energyIntervalMs,
  product,
  cityProducers,
  fresh,
  migrateCurrentSave,
  producers,
  transition,
  validateSave,
  energyCountdown,
  orders,
  canDeliver,
  missingOrderProducer,
} from "../src/game/engine";
const now = 1700000000000;
const run = (
  s: ReturnType<typeof fresh>,
  a: Parameters<typeof transition>[1],
  time = now,
) => transition(s, a, time, () => false);
test("bonus energy never regenerates; crossing threshold resets refill clock", () => {
  let s = fresh(now, "city1");
  s.stamina = 125;
  s.energyAt = now - 1e9;
  assert.equal(advance(s, now).stamina, 125);
  for (let i = 0; i < 6; i++) {
    s = run(s, { type: "produce", id: "producer1" }).state;
  }
  assert.equal(s.stamina, 119);
  assert.equal(s.energyAt, now);
  assert.equal(advance(s, now + 59_999).stamina, 119);
  assert.equal(advance(s, now + 60_000).stamina, 120);
  assert.equal(advance(s, now + 99999999).stamina, 120);
});
test("old capacity saves preserve wallet energy items and never retroactively reward", () => {
  const s = fresh(now, "city1");
  s.staminaCapacity = 175;
  s.stamina = 162;
  s.gold = 3000;
  s.gems = 12;
  s.discoveries = ["item1"];
  const migrated = migrateCurrentSave(s, now);
  assert(validateSave(migrated));
  assert.equal(migrated.stamina, 162);
  assert.equal(migrated.gold, 3000);
  assert.equal(migrated.gems, 12);
  assert.equal(migrated.staminaCapacity, undefined);
  assert.deepEqual(migrated.discoveries, s.discoveries);
  assert.deepEqual(migrated.rewardQueue, []);
  assert.deepEqual(migrateCurrentSave(migrated, now), migrated);
});
test("all producers have seven to twelve distinct tiers and every open upper tier merges", () => {
  for (const p of producers) {
    assert(p.products.length >= 7 && p.products.length <= 12);
    assert.equal(new Set(p.products.map((v) => v.id)).size, p.products.length);
    for (let i = 0; i < p.products.length - 1; i++) {
      const s = fresh(now, "city1");
      s.xp = 100000;
      s.gold = 100000;
      if (p.cityID !== s.cityID) {
        const travelled = run(s, { type: "travel", id: p.cityID }).state;
        Object.assign(s, travelled);
      }
      city(s).owned = [p.id];
      city(s).opened = p.products.map((v) => v.id);
      city(s).board[0] = { id: "a", item: p.products[i]!.id };
      city(s).board[1] = { id: "b", item: p.products[i]!.id };
      const result = run(s, { type: "move", from: 0, to: 1 });
      assert.equal(result.kind, "merge", `${p.id} tier ${i + 1}`);
      assert.equal(city(result.state).board[1]?.item, p.products[i + 1]!.id);
      assert(validateSave(result.state));
    }
  }
});
test("city access charges once at the level and gold threshold; boards and storage survive round trip", () => {
  const s = fresh(now, "city1");
  const rule = cityRule("city2")!;
  s.gold = 99999;
  assert.equal(run(s, { type: "travel", id: "city2" }).kind, "blocked");
  s.xp = 2300;
  s.gold = 3999;
  assert.equal(rule.level, 8);
  assert.equal(rule.gold, 4000);
  assert.equal(run(s, { type: "travel", id: "city2" }).kind, "blocked");
  s.gold = 4100;
  s.stamina = 74;
  const invitation = advance(s, now);
  assert(!invitation.cities.city2);
  assert.equal(invitation.rewardQueue?.[0]?.cityID, "city2");
  assert.equal(advance(invitation, now).rewardQueue?.length, 1);
  city(s).board[0] = { id: "old", item: "item1" };
  city(s).storage.push({ id: "stored", item: "item2" });
  const there = run(s, { type: "travel", id: "city2" }).state;
  assert.equal(there.gold, 100);
  assert.equal(there.xp, s.xp);
  assert.equal(there.stamina, 74);
  assert.equal(there.gems, s.gems + 5);
  assert.deepEqual(
    there.rewardQueue?.map(({ id, gems, energy }) => ({ id, gems, energy })),
    [{ id: "city-visited-city2", gems: 5, energy: 0 }],
  );
  assert.equal(city(there).board[0], null);
  assert(cityProducers(there).every((p) => p.cityID === "city2"));
  const created = run(there, {
    type: "produce",
    id: cityProducers(there)[0]!.id,
  }).state;
  const back = run(created, { type: "travel", id: "city1" }).state;
  assert.equal(city(back).board[0]?.id, "old");
  assert.equal(city(back).storage[0]?.id, "stored");
  const again = run(back, { type: "travel", id: "city2" }).state;
  assert.equal(again.gold, back.gold);
  assert.equal(again.gems, back.gems);
  assert.equal(again.stamina, back.stamina);
  assert.deepEqual(again.rewardQueue, back.rewardQueue);
  assert.deepEqual(city(again).board, city(created).board);
  assert(validateSave(again));
  assert.equal(run(again, { type: "buy", id: "producer5" }).kind, "blocked");
});
test("a new town gift preserves energy above 100", () => {
  const save = fresh(now, "city1");
  save.xp = 2300;
  save.gold = 4000;
  save.stamina = 125;
  const result = run(save, { type: "travel", id: "city2" });
  assert.equal(result.state.stamina, 125);
  assert.equal(result.state.gems, save.gems + 5);
  assert.equal(result.state.rewardQueue?.[0]?.energy, 0);
});
test("discovery queues reward once and dismissing it never pays twice", () => {
  const s = fresh(now, "city1");
  const a = run(s, { type: "produce", id: "producer1" }).state;
  assert.equal(a.gold, 5);
  assert.equal(a.rewardQueue?.length, 1);
  const b = run(a, { type: "produce", id: "producer1" }).state;
  assert.equal(b.gold, 5);
  assert.equal(b.rewardQueue?.length, 1);
  const c = run(b, { type: "dismiss-reward", id: b.rewardQueue![0]!.id }).state;
  assert.equal(c.gold, 5);
  assert.equal(c.rewardQueue?.length, 0);
  assert.equal(
    run(c, { type: "dismiss-reward", id: "discovery-item1" }).kind,
    "blocked",
  );
});
test("locked city orders can be seen without being deliverable; energy countdown is capped", () => {
  const s = fresh(now, "city1");
  s.xp = 10000;
  s.gold = 100000;
  const a = run(s, { type: "travel", id: "city2" }).state;
  const locked = orders(a).find((order) => missingOrderProducer(a, order));
  assert(locked);
  assert.equal(canDeliver(a, locked), false);
  assert(orders(a).some((order) => !missingOrderProducer(a, order)));
  s.stamina = 120;
  assert.equal(energyCountdown(s, now), "");
  s.stamina = 125;
  assert.equal(energyCountdown(s, now), "");
  s.stamina = 110;
  assert.equal(energyCountdown(s, now), "10:00");
});
test("production builds block test refill and StoreKit credit at domain boundary", () => {
  const s = fresh(now, "city1");
  s.stamina = 4;
  assert.equal(run(s, { type: "test-energy-fill" }).kind, "blocked");
  for (const type of [
    "test-gold-add",
    "test-gems-add",
    "test-level-up",
  ] as const) {
    const result = run(s, { type });
    assert.equal(result.kind, "blocked");
    assert.equal(result.state.gold, s.gold);
    assert.equal(result.state.gems, s.gems);
    assert.equal(result.state.xp, s.xp);
  }
  assert.equal(
    run(s, {
      type: "storekit-credit",
      sku: "com.erditaskin.masterland.gems30",
      transaction: "fake",
    }).kind,
    "blocked",
  );
});

test("local XP drives each city independently and yields the agreed tier bands", () => {
  const s = fresh(now, "city1");
  s.xp = 55000;
  const expected = [[1, 2], [1, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 6], [5, 6]];
  for (const id of ["city1", "city2", "city3", "city4", "city5"]) {
    s.cities[id] = newCity(id);
    s.cityID = id;
    const c = city(s);
    c.introIndex = 50;
    c.orderXp = 0;
    c.owned = cityProducers(s).map((producer) => producer.id);
    for (let stage = 1, xp = 0; stage <= 8; stage++) {
      while (cityOrderStage(s) < stage) c.orderXp = xp += 10;
      const range = stage === 3 && id !== "city1" ? [2, 3] : expected[stage - 1]!;
      assert.deepEqual(cityOrderTierRange(s), range, id);
      if (id === "city1" && stage === 1) continue;
      const list = orders(s);
      assert(list.length > 0, id);
      if (id === "city1") continue; // Producer-specific tier bounds are checked in belenyaka-orders.test.ts.
      for (const order of list) for (const line of order.requirements) {
        const tier = product(line.item_id).tier;
        assert(tier >= range[0]! && tier <= range[1]!, id);
      }
    }
  }
});

test("city travel preserves active orders and starts the next city at stage one", () => {
  let s = fresh(now, "city1");
  s.xp = 2300;
  s.gold = 4000;
  city(s).orderXp = 1300;
  city(s).owned.push(cityProducers(s)[1]!.id);
  city(s).introIndex = 3;
  const before = orders(s);
  assert.equal(level(s), 8);
  assert.equal(cityOrderStage(s), 5);
  s = run(s, { type: "travel", id: "city2" }).state;
  assert.equal(s.cityID, "city2");
  assert.equal(cityOrderStage(s), 1);
  s.xp += 5000;
  s = run(s, { type: "travel", id: "city1" }).state;
  assert.equal(cityOrderStage(s), 5);
  assert.deepEqual(orders(s), before);
  assert(validateSave(JSON.parse(JSON.stringify(s))));
});

test("playing through all city gates reaches each gold price around its global unlock level", () => {
  let time = now;
  let s = fresh(time, "city1");
  const act = (action: Parameters<typeof transition>[1]) => {
    const result = run(s, action, time);
    assert.notEqual(result.kind, "blocked", result.message);
    s = result.state;
    return result;
  };
  const make = (id: string, tier: number): number => {
    if (tier > 1) return act({ type: "move", from: make(id, tier - 1), to: make(id, tier - 1) }).to!;
    if (s.welcomeEnergy === "pending") act({ type: "welcome-energy" });
    if (!s.stamina) s = advance(s, time += energyIntervalMs);
    const readyAt = city(s).batches[id]?.readyAt ?? 0;
    if (readyAt > time) s = advance(s, time = readyAt);
    return act({ type: "produce", id }).to!;
  };

  for (const id of ["city2", "city3", "city4", "city5"]) {
    const rule = cityRule(id)!;
    let deliveries = 0;
    while (level(s) < rule.level || s.gold < rule.gold) {
      assert(deliveries++ < 500, id);
      const available = orders(s).map((o) => missingOrderProducer(s, o))
        .find((p) => p && p.level <= level(s) && p.price <= s.gold);
      if (available) act({ type: "buy", id: available.id });
      const order = orders(s).find((o) => !missingOrderProducer(s, o));
      assert(order, id);
      for (const line of order.requirements) {
        const item = product(line.item_id);
        for (let i = 0; i < line.quantity; i++) make(producerCatalog[item.producer]!.id, item.tier);
      }
      act({ type: "deliver", id: order.id });
    }
    assert(level(s) <= rule.level + 1, id);
    assert([4, 5].includes(cityOrderStage(s)), id);
    act({ type: "travel", id });
    assert.equal(cityOrderStage(s), 1);
  }
});

test("legacy records derive city pace from local deliveries and keep their balance", () => {
  const s = fresh(now, "city1");
  assert.equal(s.gems, 25);
  s.gems = 0;
  s.xp = 720;
  city(s).repeatIndex = 6;
  const restored = migrateCurrentSave(JSON.parse(JSON.stringify(s)), now);
  assert.equal(restored.gems, 0);
  assert.equal(cityOrderStage(restored), 3);
  const purchase = run(s, { type: "exchange", id: "energy25" });
  assert.equal(purchase.kind, "blocked");
  s.gems = 5;
  const paid = run(s, { type: "exchange", id: "energy25" });
  assert.equal(paid.state.gems, 0);
  assert.equal(paid.state.stamina, s.stamina + 25);
});

test("welcome and Christmas energy each survive a save and can only be collected once", () => {
  const initial = fresh(now, "city1");
  assert.equal(initial.stamina, 100);
  assert.equal(initial.gems, 25);
  assert.equal(run(initial, { type: "welcome-energy" }).kind, "blocked");
  initial.stamina = 1;
  const empty = run(initial, { type: "produce", id: "producer1" }).state;
  assert.equal(empty.welcomeEnergy, "pending");
  const resumed = migrateCurrentSave(JSON.parse(JSON.stringify(empty)), now);
  const claimed = run(resumed, { type: "welcome-energy" }).state;
  assert.equal(claimed.stamina, 100);
  assert.equal(claimed.welcomeEnergy, "claimed");
  assert.equal(run(claimed, { type: "welcome-energy" }).kind, "blocked");
  claimed.stamina = 1;
  const secondEmpty = run(claimed, { type: "produce", id: "producer1" }).state;
  assert.equal(secondEmpty.welcomeEnergy, "claimed");
  assert.equal(secondEmpty.christmasEnergy, "pending");
  const savedGift = migrateCurrentSave(JSON.parse(JSON.stringify(secondEmpty)), now);
  assert.ok(validateSave(savedGift));
  const finalGift = run(savedGift, { type: "christmas-energy" }).state;
  assert.equal(finalGift.stamina, 100);
  assert.equal(finalGift.christmasEnergy, "claimed");
  assert.equal(run(finalGift, { type: "christmas-energy" }).kind, "blocked");
  finalGift.stamina = 1;
  assert.equal(run(finalGift, { type: "produce", id: "producer1" }).state.christmasEnergy, "claimed");
});

test("the real board advances onboarding and skip persists until explicit replay", () => {
  let s = fresh(now, "city1");
  s = run(s, { type: "onboarding-start" }).state;
  assert.equal(s.onboarding, "produce");
  s = run(s, { type: "produce", id: "producer1" }).state;
  assert.equal(s.onboarding, "merge");
  s = run(s, { type: "produce", id: "producer1" }).state;
  const occupied = city(s).board.flatMap((tile, index) => tile ? [index] : []);
  s = run(s, { type: "move", from: occupied[0]!, to: occupied[1]! }).state;
  assert.equal(s.onboarding, "deliver");
  s = run(s, { type: "onboarding-finish" }).state;
  assert.equal(migrateCurrentSave(s, now).onboarding, "done");
  assert.equal(run(s, { type: "onboarding-start" }).kind, "blocked");
  const replayed = run(s, { type: "onboarding-replay" }).state;
  assert.equal(replayed.onboarding, "welcome");
  assert.deepEqual(city(replayed).board, city(s).board);
  assert.deepEqual([replayed.gold, replayed.gems, replayed.stamina], [s.gold, s.gems, s.stamina]);
});

test("energy exchange allows four small packs then only large packs until UTC day rollover", () => {
  const day = Date.UTC(2026, 10, 21, 23, 59);
  let save = fresh(day, "city1");
  save.gems = 100;
  const buy = (id: string, at = day) => transition(save, { type: "exchange", id }, at);
  assert.equal(buy("energy100").kind, "blocked");
  for (let i = 0; i < 4; i++) save = buy("energy25").state;
  assert.equal(save.gems, 80);
  assert.equal(save.stamina, 200);
  save = migrateCurrentSave(JSON.parse(JSON.stringify(save)), day);
  assert.equal(buy("energy25").kind, "blocked");
  save = buy("energy100").state;
  assert.equal(save.gems, 60);
  assert.equal(save.stamina, 300);
  const tomorrow = Date.UTC(2026, 10, 22);
  assert.equal(buy("energy100", tomorrow).kind, "blocked");
  assert.equal(buy("energy25", tomorrow).state.energyPurchases?.smallUsed, 1);
});


test("Belenyaka stages four to six exclude new single-tier-one cards", () => {
  for (const xp of [520, 1100, 2700]) {
    const s = fresh(now, "city1");
    city(s).orderXp = xp;
    for (let introIndex = 1; introIndex < 8; introIndex++) {
      city(s).introIndex = introIndex;
      const list = orders(s);
      assert(list.length);
      assert(list.filter((entry) => entry.id.includes("-repeat-")).every((entry) =>
        entry.requirements.every(({ item_id }) => product(item_id).tier > 1)));
    }
  }
});
