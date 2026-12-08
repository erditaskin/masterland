import assert from "node:assert/strict";
import test from "node:test";
import {
  city, cityOrderProgress, cityOrderStage, cityProducers, cityRules, fresh, name, orders, transition, validateSave,
} from "../src/game/engine";
import { languageStore } from "../src/i18n/locale";

test("Frostpine starts new saves and preserves original city identifiers", () => {
  const save = fresh(0);
  assert.equal(save.cityID, "city6");
  assert.equal(cityRules[0]?.id, save.cityID);
  assert.deepEqual(cityRules.filter((rule) => rule.enabled).map((rule) => rule.id),
    ["city6", "city1", "city2", "city3", "city4", "city5", "city17", "city7", "city8", "city9"]);
  assert.deepEqual(cityProducers(save).map((p) => p.products.length), [7, 9, 8, 12, 10]);
  assert.deepEqual(city(save).owned, ["frostpine-producer-1"]);
  assert.equal(name("city1"), "Yeşildere");
  languageStore.set("en");
  assert.equal(name(save.cityID), "Frostpine");
  assert.equal(name("city4"), "Ironforge");
  languageStore.set("tr");
  assert.equal(validateSave(save), true);
});

test("Frostpine onboarding delivers the merged snowman body and unlocks the next producer", () => {
  let save = fresh(0);
  const step = (action: Parameters<typeof transition>[1]) => {
    const result = transition(save, action, 0);
    save = result.state;
  };
  step({ type: "onboarding-start" });
  step({ type: "produce", id: "frostpine-producer-1" });
  step({ type: "produce", id: "frostpine-producer-1" });
  const pair = city(save).board.flatMap((tile, index) => tile?.item === "frostpine-item-1-1" ? [index] : []);
  assert.equal(pair.length, 2);
  step({ type: "move", from: pair[0]!, to: pair[1]! });
  const order = orders(save).find((entry) => entry.id === "city6-opening")!;
  step({ type: "deliver", id: order.id });
  assert.equal(save.onboarding, "energy");
  assert.ok(orders(save).some((entry) => entry.requirements.some((line) => line.item_id === "frostpine-item-2-1")));
  assert.equal(validateSave(save), true);
});

test("Frostpine stores its orders independently of existing cities", () => {
  const oldSave = fresh(0, "city1");
  city(oldSave).board[0] = { id: "existing-wheat", item: "item1" };
  const visit = transition(oldSave, { type: "travel", id: "city6" }, 0);
  assert.notEqual(visit.kind, "blocked");
  const firstOrders = orders(visit.state);
  const back = transition(visit.state, { type: "travel", id: "city1" }, 0);
  assert.equal(city(back.state).board[0]?.id, "existing-wheat");
  const again = transition(back.state, { type: "travel", id: "city6" }, 0);
  assert.deepEqual(orders(again.state), firstOrders);
  assert.equal(validateSave(again.state), true);
});

test("town XP progress reports remaining XP, producer gates and the level cap", () => {
  const save = fresh(0);
  assert.equal(cityOrderProgress(save).remaining, 20);
  city(save).orderXp = 520;
  assert.equal(cityOrderProgress(save).stage, 3);
  assert.equal(cityOrderProgress(save).remaining, 0);
  assert.equal(cityOrderProgress(save).nextProducer?.id, "frostpine-producer-2");
  city(save).owned.push("frostpine-producer-2");
  assert.equal(cityOrderProgress(save).stage, 4);
  assert.equal(cityOrderProgress(save).remaining, 580);
  city(save).owned = cityProducers(save).map((producer) => producer.id);
  city(save).orderXp = 12600;
  assert.equal(cityOrderProgress(save).stage, 10);
  assert.equal(cityOrderProgress(save).remaining, null);
});

test("town progress thresholds match the scaled stage calculation for the other cities", () => {
  for (const id of ["city2", "city3", "city4", "city5"]) {
    const save = fresh(0, id);
    for (let stage = 1; stage < 13; stage++) {
      const progress = cityOrderProgress(save);
      assert.equal(progress.stage, stage);
      assert.ok(progress.remaining && progress.remaining > 0);
      city(save).orderXp = progress.xp + progress.remaining - 1;
      assert.equal(cityOrderStage(save), stage);
      city(save).orderXp = progress.xp + progress.remaining;
      assert.equal(cityOrderStage(save), stage + 1);
    }
  }
});
