import assert from "node:assert/strict";
import test from "node:test";
import { createMenuSelector, menuItems, menuNews } from "../src/game/menuNews";
import { city, transition } from "../src/game/engine";
import { presentationFixture } from "../src/game/presentationFixture";

test("menu badges only include local discoveries and ready achievements", () => {
  const save = presentationFixture(Date.now(), false, "board-mixed");
  const before = menuItems(save);
  assert.equal(before.achievements.length, 2);
  save.discoveries.push("frostpine-item-1-1");
  assert.deepEqual(menuItems(save), before);
  const justDiscovered = before.collection.slice(0, -1);
  assert.deepEqual(menuNews(before, { collection: justDiscovered, achievements: [] }), {
    collection: 1,
    achievements: 2,
  });
  assert.deepEqual(menuNews(before, { collection: before.collection, achievements: [] }), {
    collection: 0,
    achievements: 2,
  });
  assert.deepEqual(menuNews(before, before), { collection: 0, achievements: 0 });
  save.claimedAchievements = before.achievements;
  assert.equal(menuNews(menuItems(save), { collection: justDiscovered, achievements: [] }).achievements, 0);
});

test("replacing a ready achievement with a new one of equal count still notifies", () => {
  const seen = { collection: ["a"], achievements: ["first"] };
  assert.deepEqual(menuNews({ collection: ["a", "b"], achievements: ["second"] }, seen), {
    collection: 1,
    achievements: 1,
  });
});

test("board-only changes reuse menu counts and progression changes refresh them", () => {
  const now = Date.now();
  const save = presentationFixture(now, false, "reveal-workbench");
  const read = createMenuSelector();
  const first = read(save);
  const moved = transition(save, { type: "move", from: 1, to: 0 }, now).state;
  assert.notEqual(moved, save);
  assert.equal(read(moved), first);
  const delivered = transition(moved, { type: "deliver", id: "workbench-0" }, now).state;
  assert.notEqual(read(delivered), first);
  assert.deepEqual(read(delivered), menuItems(delivered));
  const other = presentationFixture(now, false, "board-mixed");
  const original = read(other);
  const claimed = { ...other, claimedAchievements: original.achievements };
  assert.deepEqual(read(claimed), menuItems(claimed));
  const replacement = { ...claimed, discoveries: claimed.discoveries.map(() => "item1") };
  assert.deepEqual(read(replacement), menuItems(replacement));
  const town = city(replacement);
  const bought = { ...replacement, cities: { ...replacement.cities,
    [replacement.cityID]: { ...town, owned: [...town.owned, "producer2"] },
  } };
  assert.deepEqual(read(bought), menuItems(bought));
  assert.deepEqual(read(save), first);
});
