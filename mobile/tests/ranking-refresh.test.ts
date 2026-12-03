import assert from "node:assert/strict";
import { test } from "node:test";
import { createRankingRefresh } from "../src/account/rankingRefresh";

test("confirmed score changes refresh rank once per window without polling", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let score = 100;
  const refresh = t.mock.fn(async () => { score = 130; });
  const saved = createRankingRefresh(() => "player", () => score, refresh);

  saved("player", 100);
  t.mock.timers.tick(15_000);
  assert.equal(refresh.mock.callCount(), 0);

  saved("player", 110);
  t.mock.timers.tick(10_000);
  saved("player", 130);
  t.mock.timers.tick(4_999);
  assert.equal(refresh.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(refresh.mock.callCount(), 1);

  saved("player", 130);
  t.mock.timers.tick(60_000);
  assert.equal(refresh.mock.callCount(), 1);
});

test("pending rank refresh skips a score already read by the list or a previous account", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let owner = "player";
  let score: number | undefined = 100;
  const refresh = t.mock.fn(async () => {});
  const saved = createRankingRefresh(() => owner, () => score, refresh);

  saved("player", 110);
  score = 110;
  t.mock.timers.tick(15_000);
  assert.equal(refresh.mock.callCount(), 0);

  saved("player", 120);
  owner = "other";
  t.mock.timers.tick(15_000);
  assert.equal(refresh.mock.callCount(), 0);

  score = undefined;
  saved("other", 0);
  t.mock.timers.tick(15_000);
  saved("other", 0);
  t.mock.timers.tick(15_000);
  assert.equal(refresh.mock.callCount(), 1);
});
