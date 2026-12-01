import assert from "node:assert/strict";
import test from "node:test";
import { city, energyIntervalMs, fresh } from "../src/game/engine";
import { dayMs, planGameplayReminder } from "../src/notifications/plan";

const now = 3 * dayMs;

test("energy reminders use the passive refill deadline", () => {
  const save = fresh(now);
  assert.equal(planGameplayReminder(save, now, 0), null);
  save.stamina = 96;
  save.energyAt = now - 30_000;
  assert.deepEqual(planGameplayReminder(save, now, 0), {
    at: now - 30_000 + 4 * energyIntervalMs,
    energy: true,
    producer: false,
  });
  save.stamina = 110;
  assert.equal(planGameplayReminder(save, now, 0), null);
});

test("nearby producer and energy deadlines produce one reminder", () => {
  const save = fresh(now);
  const current = city(save);
  const [producer] = current.owned;
  assert.ok(producer);
  current.batches[producer] = { remaining: 0, readyAt: now + 60_000 };
  current.batches["frostpine-producer-2"] = { remaining: 0, readyAt: now + 1000 };
  save.stamina = 99;
  assert.deepEqual(planGameplayReminder(save, now, 0), {
    at: now + energyIntervalMs,
    energy: true,
    producer: true,
  });
  save.stamina = 20;
  assert.deepEqual(planGameplayReminder(save, now, 0), {
    at: now + 60_000,
    energy: false,
    producer: true,
  });
  assert.equal(planGameplayReminder(save, now, now - dayMs + 60_001), null);
  assert.ok(planGameplayReminder(save, now, now - dayMs + 60_000));
});

test("empty energy takes priority over a much earlier producer reminder", () => {
  const save = fresh(now);
  save.stamina = 0;
  city(save).batches[city(save).owned[0]!] = { remaining: 0, readyAt: now + 120_000 };
  assert.deepEqual(planGameplayReminder(save, now, 0), {
    at: now + 100 * energyIntervalMs,
    energy: true,
    producer: false,
  });
});
