import assert from "node:assert/strict";
import test from "node:test";
import { advance, energyBoostDurationMs, energyDeadline, fresh, nextEnergySeconds, validateSave } from "../src/game/engine";
import { planGameplayReminder } from "../src/notifications/plan";

const now = 1_800_000_000_000;
test("energy boost preserves partial refill, crosses expiry and drives the reminder", () => {
  const save = fresh(now - 60_000);
  save.stamina = 0;
  save.energyBoost = { startedAt: now, endsAt: now + energyBoostDurationMs, day: "2027-01-15", receipts: [] };
  assert.ok(validateSave(JSON.parse(JSON.stringify(save))));
  assert.equal(nextEnergySeconds(save, now), 20);
  assert.equal(advance(save, now + 19_999).stamina, 0);
  assert.equal(advance(save, now + 20_000).stamina, 1);
  assert.equal(energyDeadline(save, 100), now + 3_980_000);
  assert.equal(planGameplayReminder(save, now, 0)?.at, now + 3_980_000);

  save.energyBoost.endsAt = now + 40_000;
  const resumed = advance(save, now + 40_000);
  assert.equal(resumed.stamina, 1);
  assert.equal(nextEnergySeconds(resumed, now + 40_000), 60);
  assert.equal(advance(resumed, now + 100_000).stamina, 2);
});
