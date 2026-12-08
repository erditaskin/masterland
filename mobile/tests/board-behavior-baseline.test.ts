import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  activateOrderModel, city, cityProducers, cityRules, fresh, orders,
  playableBoard, productionCooldownMs, transition, validateSave,
  type Action, type Save,
} from "../src/game/engine";
import { orderProgressHighlights } from "../src/game/orderProgress";
import { languageStore } from "../src/i18n/locale";
import { prioritizeOrderProgress } from "../src/ui/orderRail";

const now = 1796558400000;
const rolls = [0.03, 0.73, 0.21, 0.91, 0.45, 0.59];
const expected = JSON.parse(readFileSync(
  new URL("./fixtures/board-behavior-baseline.json", import.meta.url), "utf8",
));

function digest(value: unknown) {
  // Ignore object insertion order while preserving every field and array position.
  const json = JSON.stringify(value, (_key, entry: unknown) =>
    entry && typeof entry === "object" && !Array.isArray(entry)
      ? Object.fromEntries(Object.entries(entry).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
      : entry,
  );
  return createHash("sha256").update(json).digest("hex");
}

function replay(initial: Save) {
  let save = initial;
  const checkpoints: {
    label: string;
    result: Omit<ReturnType<typeof transition>, "state">;
    balances: { energy: number; xp: number; gold: number; gems: number; cityXp: number | null };
    readyOrders: string[];
    save: string;
    orders: string;
  }[] = [];
  function step(label: string, action: Action, kind: ReturnType<typeof transition>["kind"], time = now) {
    const before = digest(save);
    const { state, ...result } = transition(save, action, time);
    assert.equal(result.kind, kind, label);
    assert.equal(digest(save), before, `${label}: input state mutated`);
    const restored = JSON.parse(JSON.stringify(state));
    assert.ok(validateSave(restored), `${label}: serialized save invalid`);
    const progress = prioritizeOrderProgress(orders(restored), restored);
    const { ready, partial } = orderProgressHighlights(progress);
    checkpoints.push({
      label,
      result: {
        kind: result.kind,
        message: result.message,
        ...(result.from === undefined ? {} : { from: result.from }),
        ...(result.to === undefined ? {} : { to: result.to }),
        ...(result.ticketsEarned === undefined ? {} : { ticketsEarned: result.ticketsEarned }),
      },
      balances: {
        energy: restored.stamina,
        xp: restored.xp,
        gold: restored.gold,
        gems: restored.gems,
        cityXp: city(restored).orderXp ?? null,
      },
      readyOrders: progress.filter((entry) => entry.ready).map(({ order }) => order.id),
      save: digest(restored),
      orders: digest({ progress, ready: [...ready].sort(), partial: [...partial].sort() }),
    });
    save = restored;
    return result;
  }
  return { step, checkpoints, get save() { return save; } };
}

function onboard() {
  const run = replay(fresh(now));
  run.step("Start tutorial", { type: "onboarding-start" }, "none");
  const producer = "frostpine-producer-1";
  const first = run.step("Produce first snow", { type: "produce", id: producer }, "produce");
  const second = run.step("Produce second snow", { type: "produce", id: producer }, "produce");
  run.step("Merge snow", { type: "move", from: first.to!, to: second.to! }, "merge");
  const opening = prioritizeOrderProgress(orders(run.save), run.save).find(({ ready }) => ready);
  assert.ok(opening, "The merged item must make the opening order ready");
  run.step("Deliver opening order", { type: "deliver", id: opening.order.id }, "reward");
  return run.checkpoints;
}

function burst(cityID: string) {
  const save = activateOrderModel(fresh(now, cityID), false);
  save.onboarding = "done";
  const run = replay(save);
  const producer = cityProducers(save)[0]!;
  for (let pair = 1; pair <= 4; pair++) {
    const left = run.step(`Pair ${pair}: first item`, { type: "produce", id: producer.id }, "produce");
    const right = run.step(`Pair ${pair}: second item`, { type: "produce", id: producer.id }, "produce");
    run.step(`Pair ${pair}: merge`, { type: "move", from: left.to!, to: right.to! }, "merge");
  }
  const from = playableBoard(run.save).findIndex(Boolean);
  const to = playableBoard(run.save).findIndex((tile) => tile === null);
  run.step("Move to empty cell", { type: "move", from, to }, "move");
  run.step("Drop on same cell", { type: "move", from: to, to }, "blocked");
  run.step("Store merged item", { type: "store", index: to }, "tap");
  run.step("Restore merged item", { type: "restore", index: 0 }, "move");
  return run.checkpoints;
}

function cooldown() {
  const save = activateOrderModel(fresh(now), false);
  save.onboarding = "done";
  const id = cityProducers(save)[0]!.id;
  city(save).batches[id] = { remaining: 1, readyAt: 0 };
  const run = replay(save);
  run.step("Use last batch slot", { type: "produce", id }, "produce");
  run.step("Reject during cooldown", { type: "produce", id }, "blocked", now + productionCooldownMs - 1);
  run.step("Produce at cooldown boundary", { type: "produce", id }, "produce", now + productionCooldownMs);
  return run.checkpoints;
}

for (const [id, scenario] of [
  ["frostpine-onboarding", onboard],
  ...cityRules.filter(({ enabled }) => enabled).map(({ id }) => [id, () => burst(id)] as const),
  ["frostpine-cooldown", cooldown],
] as const) {
  test(`board behavior baseline: ${id}`, (context) => {
    let draw = 0;
    context.mock.method(Math, "random", () => rolls[draw++ % rolls.length]!);
    languageStore.set("tr");
    const actual = scenario();
    const reference = expected[id];
    assert.ok(reference, `Missing baseline for ${id}`);
    assert.equal(actual.length, reference.length);
    actual.forEach((checkpoint, index) => {
      assert.deepEqual(checkpoint, reference[index], `${id}: ${checkpoint.label}`);
    });
  });
}

test("one empty cell fills once, then a full board and final-tier merge reject without changing progress", (context) => {
  context.mock.method(Math, "random", () => 0.99);
  const save = activateOrderModel(fresh(now, "city17"), false);
  save.onboarding = "done";
  const producer = cityProducers(save)[0]!;
  const finalItem = producer.products.at(-1)!.id;
  const last = playableBoard(save).length - 1;
  for (let index = 0; index < last; index++)
    city(save).board[index] = { id: `crowded-${index}`, item: finalItem };
  const production = transition(save, { type: "produce", id: producer.id }, now);
  assert.equal(production.kind, "produce");
  assert.equal(production.to, last);
  assert.equal(production.state.stamina, save.stamina - 1);
  assert.deepEqual(playableBoard(production.state).slice(0, last), playableBoard(save).slice(0, last));
  const full = production.state;
  for (const action of [
    { type: "produce", id: producer.id },
    { type: "move", from: 0, to: 1 },
    { type: "move", from: last, to: 0 },
  ] satisfies Action[]) {
    const rejected = transition(full, action, now);
    assert.equal(rejected.kind, "blocked");
    assert.deepEqual(rejected.state, full);
  }
});

test("Stargate producer gate becomes deliverable and pays exactly once", () => {
  const save = activateOrderModel(fresh(now, "city7"), false);
  save.onboarding = "done";
  const town = city(save);
  const producer = cityProducers(save)[3]!;
  town.owned = cityProducers(save).slice(0, 4).map(({ id }) => id);
  town.orderXp = 2463;
  const item = producer.products[0]!.id;
  const gate = {
    id: "city7-arc-16", stage: 4, purpose: "gate" as const, producerID: producer.id,
    requirements: [{ item_id: item, quantity: 1 }], xp: 100, gold: 46, titles: [],
  };
  Object.assign(town.arc!, { stage: 4, opening: 2, sequence: 16, entered: town.owned.slice(0, 3), cards: [gate] });
  function gateReady(state: Save) {
    return prioritizeOrderProgress(orders(state), state).find(({ order }) => order.id === gate.id)?.ready;
  }
  assert.equal(gateReady(save), false);
  const action = { type: "deliver", id: gate.id } as const;
  assert.equal(transition(save, action, now).kind, "blocked");
  town.board[0] = { id: "gate-product", item };
  assert.equal(gateReady(save), true);
  const result = transition(save, action, now);
  assert.equal(result.kind, "reward");
  assert.equal(result.state.gold - save.gold, 46);
  assert.equal(result.state.xp - save.xp, 100);
  assert.equal(city(result.state).board[0], null);
  assert.ok(city(result.state).arc!.entered.includes(producer.id));
  const repeated = transition(result.state, action, now);
  assert.equal(repeated.kind, "blocked");
  assert.deepEqual(repeated.state, result.state);
});
