import assert from "node:assert/strict";
import test from "node:test";
import { advance, energyBoostDurationMs, energyDeadline, fresh, nextEnergySeconds, transition, validateSave } from "../src/game/engine";
import { energyBoostTestEnabled, testModeEnabled } from "../src/game/testMode";
import { planGameplayReminder } from "../src/notifications/plan";

const now = 1_800_000_000_000;
test("energy boost preserves partial refill, crosses expiry and drives the reminder", () => {
  const save = fresh(now - 30_000);
  save.stamina = 0;
  save.energyBoost = { startedAt: now, endsAt: now + energyBoostDurationMs, day: "2027-01-15", receipts: [] };
  assert.ok(validateSave(JSON.parse(JSON.stringify(save))));
  assert.equal(nextEnergySeconds(save, now), 10);
  assert.equal(advance(save, now + 9_999).stamina, 0);
  assert.equal(advance(save, now + 10_000).stamina, 1);
  assert.equal(energyDeadline(save, 100), now + 1_990_000);
  assert.equal(planGameplayReminder(save, now, 0)?.at, now + 1_990_000);

  save.energyBoost.endsAt = now + 20_000;
  const resumed = advance(save, now + 20_000);
  assert.equal(resumed.stamina, 1);
  assert.equal(nextEnergySeconds(resumed, now + 20_000), 30);
  assert.equal(advance(resumed, now + 50_000).stamina, 2);
});

test("moving the clock backwards does not extend the next energy countdown", () => {
  const save = fresh(now);
  save.stamina = 50;
  assert.equal(nextEnergySeconds(save, now - 60_000), 60);
});

test("boost reminder rounds up to the first millisecond with full energy", () => {
  const save = fresh(now - 1);
  save.stamina = 99;
  save.energyBoost = { startedAt: now, endsAt: now + energyBoostDurationMs, day: "2027-01-15", receipts: [] };
  const pending = planGameplayReminder(save, now, 0)?.at;
  assert.equal(pending, now + 20_000);
  assert.equal(advance(save, pending! - 1).stamina, 99);
  assert.equal(advance(save, pending!).stamina, 100);
});

test("boost rewards require local QA and have a separate daily allowance", () => {
  const save = fresh(now);
  save.stamina = 50;
  const receipt = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  save.testAdRewards = {
    day: new Date(now).toISOString().slice(0, 10),
    receipts: [1, 2, 3, 4].map(receipt),
  };
  const redeem = (state: typeof save, n: number, at = now) =>
    transition(state, { type: "test-ad-reward", boost: true, receipt: receipt(n) }, at);
  const first = redeem(save, 5);
  if (!energyBoostTestEnabled) {
    assert.equal(first.kind, "blocked");
    assert.equal(first.state.energyBoost, undefined);
    return;
  }
  assert.equal(first.kind, "reward");
  assert.equal(first.state.energyBoost?.endsAt, now + energyBoostDurationMs);
  assert.equal(redeem(first.state, 5).kind, "none");
  const second = redeem(first.state, 6, now + 1_000);
  assert.equal(second.kind, "reward");
  assert.equal(second.state.energyBoost?.endsAt, now + 2 * energyBoostDurationMs);
  assert.deepEqual(second.state.testAdRewards, save.testAdRewards);
  assert.equal(redeem(second.state, 7).kind, "blocked");
  const tomorrow = Date.parse(new Date(now + 86_400_000).toISOString().slice(0, 10));
  const reset = redeem(second.state, 7, tomorrow);
  assert.equal(reset.kind, "reward");
  assert.deepEqual(reset.state.energyBoost?.receipts, [receipt(7)]);
});

test("verified boosts extend the same 3× window once per receipt without crediting energy", { skip: testModeEnabled }, () => {
  const save = fresh(now);
  save.stamina = 50;
  const day = new Date(now).toISOString().slice(0, 10);
  const firstAction = {
    type: "verified-ad-reward" as const,
    receipt: "00000000-0000-4000-8000-000000000001",
    boostDay: day,
  };
  const first = transition(save, firstAction, now).state;
  assert.equal(first.stamina, 50);
  assert.equal(first.energyBoost?.endsAt, now + energyBoostDurationMs);
  assert.equal(nextEnergySeconds(first, now), 20);
  const duplicate = transition(first, firstAction, now);
  assert.equal(duplicate.kind, "none");
  assert.deepEqual(duplicate.state.energyBoost, first.energyBoost);
  const second = transition(first, {
    ...firstAction, receipt: "00000000-0000-4000-8000-000000000002",
  }, now + 1_000).state;
  assert.equal(second.energyBoost?.endsAt, now + 2 * energyBoostDurationMs);
  const regular = transition(second, {
    type: "verified-ad-reward", receipt: "00000000-0000-4000-8000-000000000003",
  }, now + 1_000).state;
  assert.equal(regular.stamina, 75);
  assert.deepEqual(regular.energyBoost, second.energyBoost);
  assert.ok(validateSave(JSON.parse(JSON.stringify(regular))));
});
