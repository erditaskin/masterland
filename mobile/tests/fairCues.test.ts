import assert from "node:assert/strict";
import test from "node:test";
import { transition } from "../src/game/engine";
import { presentationFixture } from "../src/game/presentationFixture";
import {
  bonusStart,
  fairBalances,
  fairEnd,
  fairPath,
  fireworkEnd,
  fireworkFrames,
  fireworkStart,
  flights,
  lidDuration,
  lidFrames,
  lidStart,
} from "../src/ui/fairCues";

test("main and bonus impacts expose the committed rewards in order, even on replay", () => {
  const now = Date.now();
  const before = presentationFixture(now, false, "reveal-workbench");
  const saved = transition(
    before,
    { type: "open-season-box", id: "star" },
    now,
  ).state;
  const receipt = saved.season!.pending!;
  assert.ok(receipt.bonus);
  for (const [kind, id] of [
    ["energy", "stamina"],
    ["gems", "gems"],
  ] as const) {
    const expected = [before[id], before[id] + receipt.reward[kind], saved[id]];
    assert.deepEqual(fairBalances(saved[id], receipt, kind), expected);
    assert.deepEqual(
      fairBalances(saved[id], JSON.parse(JSON.stringify(receipt)), kind),
      expected,
    );
  }
  const returned = transition(
    saved,
    { type: "dismiss-season-opening", sequence: receipt.sequence },
    now,
  ).state;
  assert.equal(saved.stamina, returned.stamina);
  assert.equal(saved.gems, returned.gems);
  const next = transition(
    returned,
    { type: "open-season-box", id: "pine" },
    now,
  ).state;
  const regular = next.season!.pending!;
  assert.equal(regular.bonus, undefined);
  assert.deepEqual(fairBalances(next.stamina, regular, "energy"), [
    returned.stamina,
    next.stamina,
  ]);
  assert.deepEqual(fairBalances(next.gems, regular, "gems"), [
    returned.gems,
    next.gems,
  ]);
});

test("the firework volley starts inside the opening lid and clears before the bonus", () => {
  assert.ok(lidStart < fireworkStart && fireworkStart < flights.energy.from);
  assert.equal(Math.round(((fireworkEnd - fireworkStart) * 60) / 1000) + 1, fireworkFrames);
  assert.ok(fireworkEnd > flights.gems.from + 650 && fireworkEnd < flights.energy.hit);
  assert.ok(fireworkFrames % 6 === 0);
});

test("each flight stays on its own arc and reaches the wallet before the next reveal", () => {
  assert.equal(Math.round((lidDuration * 60) / 1000) + 1, lidFrames);
  assert.ok(
    lidStart < flights.energy.from &&
      flights.energy.from < lidStart + lidDuration,
  );
  assert.ok(flights.energy.hit < flights.gems.hit);
  assert.ok(flights.gems.hit + 245 < fairEnd && fairEnd < bonusStart);
  for (const w of [320, 402, 430, 768]) {
    for (const kind of ["energy", "gems"] as const) {
      const dx = (flights[kind].iconX / 1206 - 0.5) * w;
      const path = fairPath(kind, dx, -w * 0.9, Math.min(422, w - 24));
      assert.equal(path.x[0], 0);
      assert.ok(path.y[0] === 0);
      assert.equal(path.x.at(-1), dx);
      assert.equal(path.y.at(-1), -w * 0.9);
      assert.ok(path.x.every((x) => Math.abs(x) < w / 2 - 20));
      assert.ok(path.y.every((y, i) => !i || y < path.y[i - 1]!));
      // Both prizes have a stable reading window before they split.
      assert.ok(Math.abs(path.x[8]! - path.x[21]!) < 1);
      assert.ok(Math.abs(path.y[8]! - path.y[21]!) < 3);
      assert.ok((flights[kind].hit - flights[kind].from) * 13 / 32 >= 500);
    }
  }
});
