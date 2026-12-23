import { recordDelivery } from "../src/game/deliveryProgress";
import { idleHint } from "../src/game/idleHint";
import { test } from "node:test";
import assert from "node:assert/strict";
import { presentationFixture } from "../src/game/presentationFixture";
import { generalFloor } from "../src/game/orders/cityArc";
import {
  achievementProgress,
  achievementState,
  city,
  cityAchievements,
  cityRules,
  cityProducers,
  cityRule,
  level,
  orders,
  transition,
  validateSave,
} from "../src/game/engine";

test("presentation data is a valid isolated save with 63 cells and unique storage identities", () => {
  const fixture = presentationFixture(1794996000000),
    c = city(fixture);
  assert(validateSave(fixture));
  assert.equal(level(fixture), 12);
  assert.equal(fixture.discoveries.length, 18);
  assert.equal(c.board.length, 63);
  assert.equal(c.board.filter(Boolean).length, 18);
  assert.equal(c.storage.length, 8);
  const identities = [...c.board.filter(Boolean), ...c.storage].map(
    (tile) => tile!.id,
  );
  assert.equal(new Set(identities).size, identities.length);
  const other = presentationFixture(1794996000000, true);
  assert.equal(city(other).board.filter(Boolean).length, 48);
  city(other).storage.pop();
  assert.equal(c.storage.length, 8);
});

test("a repeated restore cannot take the next item at a stale storage index", async () => {
  const { transition } = await import("../src/game/engine");
  const now = 1794996000000,
    fixture = presentationFixture(now);
  const selected = city(fixture).storage[1]!;
  const first = transition(
    fixture,
    { type: "restore", index: 1, expectedID: selected.id },
    now,
  );
  assert.equal(first.kind, "move");
  const before = structuredClone(city(first.state).storage);
  const repeated = transition(
    first.state,
    { type: "restore", index: 1, expectedID: selected.id },
    now,
  );
  assert.equal(repeated.kind, "blocked");
  assert.deepEqual(city(repeated.state).storage, before);
  assert.equal(
    city(repeated.state).board.filter((tile) => tile?.id === selected.id)
      .length,
    1,
  );
});

test("board comparison uses the original sample without changing the other page fixture", () => {
  const fixture = presentationFixture(1794996000000, false, "board");
  assert(validateSave(fixture));
  assert.equal(level(fixture), 1);
  assert.equal(fixture.stamina, 99);
  assert.equal(fixture.gold, 5);
  assert.equal(fixture.gems, 0);
  assert.equal(city(fixture).board.filter(Boolean).length, 15);
  assert.deepEqual(city(fixture).owned, ["producer1"]);
  assert.equal(city(fixture).board[46]?.item, "item1");
  assert.equal(city(fixture).board[47]?.item, "item50");
  assert.equal(level(presentationFixture(1794996000000)), 12);
});

test("Yalıkoru exercises the harbor board in a transient preview", () => {
  const now = 1794996000000;
  const fixture = presentationFixture(now, false, "yalikoru");
  assert.equal(fixture.cityID, "city3");
  assert.equal(cityRule("city3")?.enabled, true);
  assert.equal(validateSave(fixture), true);
  assert.equal(cityProducers(fixture).length, 5);
  assert(orders(fixture).length >= 3);
  const result = transition(fixture, { type: "move", from: 19, to: 20 }, now);
  assert.equal(result.kind, "merge");
  assert.equal(city(result.state).board[20]?.item, "item199");
});

test("standard city boards suggest a mergeable pair outside fulfilled orders", () => {
  const now = 1794996000000;
  for (const [view, from, to] of [
    ["board-mixed", 1, 7],
    ["badinca", 6, 7],
    ["yalikoru", 23, 40],
  ] as const) {
    const save = presentationFixture(now, false, view);
    const hint = idleHint(save, now);
    assert(hint && "from" in hint, view);
    assert.deepEqual([hint.from, hint.to], [from, to], view);
  }
});

test("every city has each profession rank and a combined rank at every level", () => {
  for (const rule of cityRules) {
    const entries = cityAchievements(rule.id);
    const professional = entries.filter(
      (a) => a.metric === "city_mastery_profession",
    );
    assert.ok(professional.length === 14 || professional.length === 21);
    const combined = entries.filter((a) => a.metric === "city_mastery_combo");
    assert.deepEqual(
      combined.map((a) => a.rank_id),
      ["rank0", "rank1", "rank2", "rank3", "rank4", "rank5", "rank6"],
    );
    for (const a of combined)
      assert.equal(a.requirements!.length, professional.length / 7);
  }
});

test("local profession and combined ranks count deliveries once per discipline and pay once", () => {
  const now = 1794996000000;
  const save = presentationFixture(now, false, "yalikoru");
  const order = orders(save)[0]!;
  const afterDelivery = transition(
    save,
    { type: "deliver", id: order.id },
    now,
  ).state;
  const entries = cityAchievements("city3");
  const novice = entries.find((a) => a.id === "city3-profession3-rank0")!;
  const combo = entries.find((a) => a.id === "city3-combo3-rank0")!;
  const other = cityAchievements("city2").find(
    (a) => a.id === "city2-profession5-rank0",
  )!;
  assert.equal(achievementState(afterDelivery, novice), "ready");
  assert.equal(achievementState(afterDelivery, other), "progress");
  assert.equal(achievementProgress(afterDelivery, combo), 1);
  assert.equal(achievementState(afterDelivery, combo), "progress");
  afterDelivery.deliveryProgress = recordDelivery(
    afterDelivery.deliveryProgress,
    "city3",
    [
      { itemID: "item15", producerID: "producer3", quantity: 1 },
      { itemID: "item167", producerID: "producer15", quantity: 1 },
      { itemID: "item23", producerID: "producer4", quantity: 1 },
      { itemID: "item169", producerID: "producer16", quantity: 1 },
    ],
  );
  assert.equal(
    achievementProgress(
      afterDelivery,
      entries.find((a) => a.id === "city3-profession3-rank1")!,
    ),
    2,
  );
  assert.equal(achievementProgress(afterDelivery, combo), 3);
  assert.equal(achievementState(afterDelivery, combo), "ready");
  const claim = transition(
    afterDelivery,
    { type: "claim-achievement", id: combo.id },
    now,
  );
  assert.equal(claim.kind, "reward");
  assert.equal(claim.state.gold - afterDelivery.gold, combo.reward.gold);
  assert.ok(claim.state.titles.includes(combo.id));
  assert.equal(achievementState(claim.state, combo), "claimed");
  const repeated = transition(
    claim.state,
    { type: "claim-achievement", id: combo.id },
    now,
  );
  assert.equal(repeated.kind, "blocked");
  assert.equal(repeated.state.gold, claim.state.gold);
});

test("new town review boards share five producer chains and retain their boards on preview travel", async () => {
  const { boardCapacity } = await import("../src/game/grid");
  for (const [view, cityID] of [
    ["demirdere", "city4"],
    ["ipekyolu", "city5"],
  ] as const) {
    const save = presentationFixture(1000, false, view);
    assert.equal(save.cityID, cityID);
    assert.equal(boardCapacity(cityID), 48);
    const groups = cityProducers(save);
    assert.equal(groups.length, 5);
    assert.ok(groups.every((group) => group.products.length >= 2));
    assert.equal(validateSave(save), true);
    const first = orders(save)[0]!;
    const delivery = transition(save, { type: "deliver", id: first.id }, 1010);
    assert.equal(delivery.kind, "reward");
    const profession = cityAchievements(cityID).find(
      (a) => a.metric === "city_mastery_profession" && a.rank_id === "rank0",
    )!;
    assert.equal(achievementState(delivery.state, profession), "ready");
    const award = transition(
      delivery.state,
      { type: "claim-achievement", id: profession.id },
      1011,
    );
    assert.equal(award.kind, "reward");
    assert.ok(award.state.titles.includes(profession.id));
    assert.equal(
      transition(
        award.state,
        { type: "claim-achievement", id: profession.id },
        1012,
      ).kind,
      "blocked",
    );
    const other = cityID === "city4" ? "city5" : "city4";
    assert.equal(
      transition(save, { type: "travel", id: other }, 1010).kind,
      "tap",
    );
    const travelled = transition(
      delivery.state,
      { type: "travel", id: other },
      1010,
      undefined,
      true,
    );
    assert.equal(travelled.state.cityID, other);
    assert.deepEqual(
      travelled.state.cities[cityID]?.board,
      delivery.state.cities[cityID]?.board,
    );
  }
});

test("Atlas cities ship all 113 product slots and every adjacent merge tier", async () => {
  const { readFileSync } = await import("node:fs");
  const { contentText } = await import("../src/i18n/locale");
  const scenarios = [
    ["yalikoru", [8, 8, 7, 8, 8]],
    ["demirdere", [7, 7, 7, 8, 8]],
    ["ipekyolu", [8, 7, 8, 7, 7]],
  ] as const;
  const productIDs = new Set<string>();
  const now = 1794996000000;
  for (const [view, tiers] of scenarios) {
    const save = presentationFixture(now, false, view);
    const groups = cityProducers(save);
    const artwork = JSON.parse(
      readFileSync(
        new URL(`../assets/art/${view}/item-bounds.json`, import.meta.url),
        "utf8",
      ),
    ) as Record<string, number[]>;
    assert.deepEqual(
      groups.map((group) => group.products.length),
      tiers,
    );
    for (const producer of groups) {
      assert.notEqual(
        contentText(producer.id + "_name", "tr"),
        producer.id + "_name",
      );
      assert.notEqual(
        contentText(producer.id + "_name", "en"),
        producer.id + "_name",
      );
      for (const [index, item] of producer.products.entries()) {
        assert(!productIDs.has(item.id), item.id);
        productIDs.add(item.id);
        const key = item.id + "_name";
        assert.notEqual(contentText(key, "tr"), key);
        assert.notEqual(contentText(key, "en"), key);
        assert(artwork[item.id]?.[2] && artwork[item.id]?.[3], item.id);
        const fresh = structuredClone(save);
        city(fresh).board.fill(null);
        city(fresh).board[0] = { id: "a", item: item.id };
        city(fresh).board[1] = { id: "b", item: item.id };
        const result = transition(fresh, { type: "move", from: 0, to: 1 }, now);
        const next = producer.products[index + 1];
        assert.equal(result.kind, next ? "merge" : "blocked", item.id);
        assert.equal(city(result.state).board[1]?.item, next?.id ?? item.id);
      }
    }
  }
  assert.equal(productIDs.size, 113);
});

test("Karbasan spark profiling changes only the local presentation switch", async () => {
  const { presentationReview } = await import("../src/ui/visualReview");
  const route = "masterland-reveal://presentation-review/reveal-create-sparks-off";
  assert.equal(presentationReview(route, true, "local"), "reveal-create-sparks-off");
  assert.equal(presentationReview(route, false, "local"), null);
  for (const channel of ["production", "testflight"])
    assert.equal(presentationReview(route, true, channel), null);

  const now = 1796558400000;
  assert.deepEqual(
    presentationFixture(now, false, "reveal-create-sparks-off"),
    presentationFixture(now, false, "reveal-create"),
  );
});

test("Karbasan effect profiling routes share one board and are local QA only", async () => {
  const { presentationReview } = await import("../src/ui/visualReview");
  const base = "masterland-reveal://presentation-review/";
  const now = 1796558400000;
  const reference = presentationFixture(now, false, "reveal-create-profile-animation");
  for (const effect of ["no-snow", "no-sparks", "no-grow"]) {
    const view = "reveal-create-profile-" + effect;
    assert.equal(presentationReview(base + view, true, "local"), view);
    assert.equal(presentationReview(base + view, false, "local"), null);
    assert.equal(presentationReview(base + view, true, "production"), null);
    assert.equal(presentationReview(base + view, true, "testflight"), null);
    assert.deepEqual(presentationFixture(now, false, view), reference);
  }
});


test("Undercity is playable and its fixture entry remains local", async () => {
  const { presentationReview } = await import("../src/ui/visualReview");
  const { boardCapacity } = await import("../src/game/grid");
  const route = "masterland-undercity://presentation-review/undercity";
  assert.equal(presentationReview(route, true, "production"), null);
  assert.equal(presentationReview(route, true, "testflight"), null);
  assert.equal(presentationReview(route, false, "local"), null);
  assert.equal(presentationReview(route, true, "local"), "undercity");
  assert.equal(cityRule("city8")?.enabled, true);

  const now = 1794996000000;
  const save = presentationFixture(now, false, "undercity");
  assert.equal(save.cityID, "city8");
  assert.equal(boardCapacity(save.cityID), 48);
  const groups = cityProducers(save);
  assert.deepEqual(groups.map(({ products }) => products.length), [8, 7, 8, 8, 8]);
  const shown = new Set(city(save).board.flatMap((tile) => tile ? [tile.item] : []));
  for (const index of [0, 1, 3, 4]) {
    assert(groups[index]!.products.every(({ id }) => shown.has(id)));
  }
  assert(validateSave(save));
  const produced = transition(save, { type: "produce", id: groups[0]!.id }, now);
  assert.equal(produced.kind, "produce");
  assert.equal(save.stamina - produced.state.stamina, 1);
  const merged = transition(produced.state, { type: "move", from: 0, to: 6 }, now);
  assert.equal(merged.kind, "merge");
  assert.equal(city(merged.state).board[6]?.item, groups[0]!.products[4]!.id);
});

test("Treasurebay is playable and delivers through the shared board", async () => {
  const { presentationReview } = await import("../src/ui/visualReview");
  const { boardCapacity } = await import("../src/game/grid");
  const route = "masterland-undercity://presentation-review/treasurebay";
  assert.equal(presentationReview(route, true, "production"), null);
  assert.equal(presentationReview(route, true, "testflight"), null);
  assert.equal(presentationReview(route, false, "local"), null);
  assert.equal(presentationReview(route + "?lang=en", true, "local"), "treasurebay");
  assert.equal(cityRule("city9")?.enabled, true);

  const now = 1794996000000;
  const save = presentationFixture(now, false, "treasurebay");
  assert.equal(save.cityID, "city9");
  const travel = { type: "travel", id: "city9" } as const;
  const previous = presentationFixture(now, false, "undercity");
  const rule = cityRule("city9", previous)!;
  assert.equal(rule.level, 60);
  assert.equal(transition({ ...previous, xp: generalFloor(60) - 1, gold: rule.gold }, travel, now).kind, "blocked");
  const funded = { ...previous, xp: generalFloor(60), gold: rule.gold };
  assert.equal(transition({ ...funded, gold: rule.gold - 1 }, travel, now).kind, "blocked");
  const arrived = transition(funded, travel, now).state;
  assert.equal(arrived.cityID, "city9");
  assert.equal(arrived.gold, 0);
  assert.equal(city(arrived).owned.length, 1);
  assert.equal(orders(arrived)[0]?.requirements[0]?.item_id, "city9-item-1-1");
  assert.equal(boardCapacity(save.cityID), 48);
  const groups = cityProducers(save);
  assert.deepEqual(groups.map(({ products }) => products.length), [8, 8, 8, 8, 8]);
  assert(validateSave(save));
  const produced = transition(save, { type: "produce", id: groups[0]!.id }, now);
  assert.equal(produced.kind, "produce");
  assert.equal(save.stamina - produced.state.stamina, 1);
  const merged = transition(produced.state, { type: "move", from: 0, to: 6 }, now);
  assert.equal(merged.kind, "merge");
  assert.equal(city(merged.state).board[6]?.item, groups[0]!.products[4]!.id);

  const order = orders(save).find(({ requirements }) => requirements.every(({ item_id, quantity }) =>
    city(save).board.filter((tile) => tile?.item === item_id).length >= quantity));
  assert(order);
  const delivered = transition(save, { type: "deliver", id: order.id }, now);
  assert.equal(delivered.kind, "reward");
  assert.equal(delivered.state.gold - save.gold, order.gold);
  assert.equal(delivered.state.xp - save.xp, order.xp);
});
