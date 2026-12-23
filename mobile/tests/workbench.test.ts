import assert from "node:assert/strict";
import test from "node:test";
import { mergeTargets } from "../src/game/boardInput";
import { city, fresh, orders, transition, validateSave } from "../src/game/engine";
import { ticketHighlights, orderProgress, sameOrderProgress } from "../src/game/orderProgress";
import { presentationFixture } from "../src/game/presentationFixture";
import { activeSeason } from "../src/game/season";
import { presentationReview } from "../src/ui/visualReview";
import { collectionSources } from "../src/ui/flightPath";
import { fitReferenceBoard, ticketItemAt, ticketSlot } from "../src/ui/layout";
import { prioritizeOrderProgress } from "../src/ui/orderRail";

test("producer feedback survives reload and remains independent of sound and motion in older saves", () => {
  const now = Date.now();
  const save = fresh(now);
  assert.equal(save.haptics, undefined);
  assert.equal(validateSave(save), true);
  const off = transition(save, { type: "haptics" }, now).state;
  assert.equal(off.haptics, false);
  const restored = JSON.parse(JSON.stringify(off));
  assert.ok(validateSave(restored));
  assert.equal(validateSave({ ...restored, haptics: "false" }), false);
  const muted = transition(restored, { type: "sound" }, now).state;
  assert.equal(muted.haptics, false);
  const on = transition(muted, { type: "haptics" }, now).state;
  assert.equal(on.haptics, true);
  assert.equal(on.sound, false);
  assert.equal(on.reducedMotion, save.reducedMotion);
  assert.equal(on.stamina, save.stamina);
  assert.deepEqual(city(on).board, city(save).board);
});

test("a tap outside a ticket icon targets the nearest product including at the edges", () => {
  for (const count of [1, 2, 3, 4]) {
    for (const width of [104, 144, 204]) {
      const centers = Array.from({ length: count }, (_, i) => ticketSlot(width, 70, i, count).x);
      for (let x = -2; x <= width + 2; x++) {
        const index = ticketItemAt(width, 70, count, x);
        assert.equal(Math.abs(x - centers[index]!), Math.min(...centers.map(center => Math.abs(x - center))));
      }
    }
  }
});

test("board cues match actual merge destinations, including spares and excluding final tiers", () => {
  const now = Date.now();
  const save = presentationFixture(now, false, "reveal-workbench");
  const board = city(save).board.slice(0, 48);
  assert.deepEqual(mergeTargets(board, null), []);
  assert.deepEqual(mergeTargets(board, 0), []);
  assert.deepEqual(mergeTargets(board, 1), [15, 17, 30, 39]);
  assert.equal(board[36]?.item, board[14]?.item);
  assert.deepEqual(mergeTargets(board, 36), []);
  for (const from of [1, 3, 36]) {
    const matches = mergeTargets(board, from);
    for (const to of board.keys()) {
      const result = transition(save, { type: "move", from, to }, now);
      assert.equal(matches.includes(to), result.kind === "merge", from + " to " + to);
    }
  }
});

test("approved ticket awards once, consumes exactly its two highlighted tiles and leaves the spare", () => {
  const now = Date.now();
  const save = presentationFixture(now, false, "reveal-workbench");
  const c = city(save);
  assert.equal(save.season?.balances[activeSeason.id], 300);
  assert.equal(c.board.filter(Boolean).length, 27);
  const top = prioritizeOrderProgress(orders(save), save)[0]!;
  assert.equal(top.order.id, "workbench-0");
  assert.equal(top.order.gold, 308);
  assert.equal(top.order.xp, 1336);
  const glow = ticketHighlights([top], c.board);
  assert.deepEqual([...glow.ready], ["workbench-14", "workbench-27"]);
  const action = { type: "deliver" as const, id: top.order.id };
  const result = transition(save, action, now);
  assert.equal(result.kind, "reward");
  assert.equal(result.state.season?.balances[activeSeason.id], 301);
  const actual = collectionSources(
    c.board,
    city(result.state).board,
    fitReferenceBoard(402, 874, 62, 34, 3, "city6"),
  );
  assert.deepEqual(
    actual.map((x) => x.tile.id),
    [...glow.ready],
  );
  assert.equal(city(result.state).board[36]?.id, "workbench-36");
  const replenished = [...city(result.state).board];
  replenished[14] = { id: "previous-row", item: c.board[14]!.item };
  assert.deepEqual(collectionSources(
    c.board, replenished, fitReferenceBoard(402, 874, 62, 34, 3, "city6"),
  ), actual);
  const replay = transition(result.state, action, now);
  assert.equal(replay.kind, "blocked");
  assert.equal(replay.state.gold, result.state.gold);
  assert.equal(replay.state.season?.balances[activeSeason.id], 301);
});

test("multi-quantity, partial and storage-backed requirements never invent board copies", () => {
  const s = presentationFixture(Date.now(), false, "reveal-workbench");
  const c = city(s),
    o = orders(s)[0]!;
  const one = c.board[14]!;
  c.board[14] = null;
  c.storage.push(one);
  const entry = orderProgress([{ ...o, requirements: [{ item_id: one.item, quantity: 2 }] }], s)[0]!;
  assert.equal(entry.ready, true);
  assert.deepEqual([...ticketHighlights([entry], c.board).ready], ["workbench-36"]);
  const partial = orderProgress([{ ...o, requirements: [{ item_id: one.item, quantity: 3 }] }], s)[0]!;
  assert.deepEqual([...ticketHighlights([partial], c.board).partial], ["workbench-36"]);
  const shared = ticketHighlights([partial, entry], c.board);
  assert.deepEqual([...shared.ready], ["workbench-36"]);
  assert.equal(shared.partial.size, 0);
});
test("ticket rendering follows rewards, inventory, order, and producer locks", () => {
  const save = presentationFixture(Date.now(), false, "reveal-workbench");
  const progress = () => orderProgress(orders(save), save)[0]!;
  const entry = progress();
  assert.equal(sameOrderProgress(entry, progress()), true);
  for (const order of [
    { ...entry.order, gold: entry.order.gold + 1 },
    { ...entry.order, xp: entry.order.xp + 1 },
    { ...entry.order, warmUp: entry.order.warmUp ? undefined : true as const },
    { ...entry.order, id: "next" },
  ]) assert.equal(sameOrderProgress(entry, { ...entry, order }), false);
  assert.equal(sameOrderProgress(entry, { ...entry, requirements: [...entry.requirements].reverse() }), false);
  const owned = city(save).owned;
  city(save).owned = [];
  assert.equal(sameOrderProgress(entry, progress()), false);
  city(save).owned = owned;
  city(save).board.fill(null);
  assert.equal(sameOrderProgress(entry, progress()), false);
});

test("frozen comparison and playable fixtures stay behind local QA", () => {
  for (const mode of ["reveal-workbench", "reveal-workbench-still", "reveal-workbench-input", "reveal-workbench-tour", "reveal-workbench-delivery", "reveal-workbench-series"]) {
    const url = "masterland-reveal://presentation-review/" + mode;
    assert.equal(presentationReview(url, true, "local"), mode);
    assert.equal(presentationReview(url, false, "local"), null);
    assert.equal(presentationReview(url, true, "production"), null);
    assert.equal(presentationReview(url, true, "testflight"), null);
  }
});

test("the device series delivers exactly three prepared tickets without replaying rewards", () => {
  const now = Date.now();
  let save = presentationFixture(now, false, "reveal-workbench-series");
  for (let i = 0; i < 3; i++) {
    const action = { type: "deliver", id: "workbench-" + i } as const;
    const before = save.gold;
    const order = orders(save).find((o) => o.id === action.id)!;
    const result = transition(save, action, now + i * 800);
    assert.equal(result.kind, "reward");
    assert.equal(result.state.gold, before + order.gold);
    save = result.state;
    assert.equal(transition(save, action, now + i * 800 + 1).kind, "blocked");
  }
});
