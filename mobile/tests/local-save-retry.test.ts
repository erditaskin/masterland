import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as engine from "../src/game/engine";
import { activeSeason, seasonBoxes } from "../src/game/season";
import { presentationFixture } from "../src/game/presentationFixture";
function setup(
  disk = new Map<string, string>(),
  beforeWrite?: (key: string, value: string) => Promise<void>,
  cityTourTestEnabled = false,
) {
  let fail = false;
  let resets = 0;
  const storage = {
    getItem: async (key: string) => disk.get(key) ?? null,
    removeItem: async (key: string) => { disk.delete(key); },
    setItem: async (key: string, value: string) => {
      if (fail) throw Error("disk full");
      await beforeWrite?.(key, value);
      disk.set(key, value);
    },
  };
  const modules: Record<string, unknown> = {
    "expo-crypto": { randomUUID: () => "788abf9b-b27c-4a5a-809a-7736e79abb41" },
    "../game/season": { activeSeason },
    "../account/cloudLocal": {
      resumeCloudAdoption: async () => {},
      recoverMissingSave: async () => null,
      cloudKeys: () => ({ signOut: "logout", backup: (owner: string) => `backup/${owner}` }),
      recoverSignOutReset: async () => {
        if (!disk.has("logout")) return false;
        disk.delete("logout");
        disk.delete("save");
        return true;
      },
      recordCloudAdoption: async () => {},
    },
    "./saveNamespace": {
      resolveSaveNamespace: () => ({ key: "save", controlled: true }),
    },
    "./accountDeletion": {
      resumeDeletionReset: async () => false,
      eraseDeletedAccountProgress: async () => {
        disk.delete("save");
        resets++;
      },
    },
    "./localBackup": { preservePreCloudSave: async () => {} },
    "../game/testMode": { testModeEnabled: cityTourTestEnabled, cityTourTestEnabled, testFlightBeta: false },
    "../game/appleRelease": { isAppleSandboxRelease: () => false },
    "@react-native-async-storage/async-storage": storage,
    "expo-file-system/legacy": {
      documentDirectory: "",
      getInfoAsync: async () => ({ exists: false }),
    },
    "../game/engine": engine,
    "../game/presentationFixture": { presentationFixture },
  };
  const code = ts.transpileModule(
    readFileSync(new URL("../src/state/store.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText;
  const exported: Record<string, any> = {};
  new Function("require", "exports", code)((id: string) => {
    assert(id in modules, id);
    return modules[id];
  }, exported);
  return {
    store: exported.gameStore,
    fail: (value: boolean) => {
      fail = value;
    },
    disk,
    saved: () => JSON.parse(disk.get("save") ?? "null"),
    resets: () => resets,
  };
}
test("a full 54-cell save keeps board overflow across season activation, actions and reloads", async () => {
  const save = engine.fresh(Date.now(), "city1");
  save.onboarding = "done";
  delete save.boardLayoutVersion;
  const town = engine.city(save);
  town.board = Array.from({ length: 54 }, (_, i) => ({ id: "old-" + i, item: "item1" }));
  town.storage = [{ id: "retired-storage", item: "item1" }];
  const { store } = setup(new Map([["save", JSON.stringify(save)]]));
  await store.load();
  const read = (): engine.Save => store.get().save;
  const first = read();
  assert(first.season && engine.validateSave(first));
  assert.deepEqual(engine.city(first).storage, []);
  assert.deepEqual(engine.city(first).board.filter(Boolean), town.board);
  assert.equal(engine.count(first, "item1"), 48);
  assert.equal(store.dispatch({ type: "move", from: 0, to: 1 }).kind, "merge");
  assert.equal(engine.city(read()).board[0]?.id, "old-48");
  assert.equal(engine.city(first).board[0]?.id, "old-0");
  const order = engine.orders(read()).find((o) => engine.canDeliver(read(), o))!;
  assert.equal(store.dispatch({ type: "deliver", id: order.id }).kind, "reward");
  assert(engine.playableBoard(read()).some((tile) => tile?.id === "old-49"));
  const after = engine.city(read()).board;
  assert.equal(after.filter(Boolean).length, 53 - order.requirements.reduce((n, r) => n + r.quantity, 0));
  await store.flush();
  await store.load();
  assert.deepEqual(engine.city(read()).board, after);
  assert(engine.validateSave(read()));
});

test("local city tour keeps every board playable and spends the initial 200 tickets only once", async () => {
  const regular = setup();
  await regular.store.load();
  await regular.store.flush();
  const original = regular.disk.get("save");
  assert.equal(Object.keys(regular.saved().cities).length, 1);
  const tour = setup(regular.disk, undefined, true).store;
  await tour.load();
  const first: engine.Save = tour.get().save;
  assert.equal(first.testOnly, true);
  assert.equal(first.season?.balances[activeSeason.id], 200);
  const cities = engine.cityRules.filter((rule) => rule.enabled);
  assert.equal(Object.keys(first.cities).length, cities.length);
  for (const { id } of cities) {
    if (tour.get().save.cityID !== id) tour.dispatch({ type: "travel", id });
    const save = tour.get().save;
    assert.equal(save.cityID, id);
    assert.ok(engine.orders(save).length > 0);
    assert.equal(tour.dispatch({ type: "produce", id: engine.cityProducers(save)[0]!.id }).kind, "produce");
  }
  let balance = 200;
  for (const box of seasonBoxes) {
    tour.dispatch({ type: "open-season-box", id: box.id });
    const opening = tour.get().save.season.pending;
    assert.equal(opening.boxID, box.id);
    balance -= box.cost;
    tour.dispatch({ type: "dismiss-season-opening", sequence: opening.sequence });
  }
  await tour.flush();
  const reopened = setup(regular.disk, undefined, true).store;
  await reopened.load();
  await reopened.flush();
  const restored: engine.Save = reopened.get().save;
  assert.equal(restored.season?.balances[activeSeason.id], balance);
  assert.equal(restored.cityID, cities.at(-1)!.id);
  for (const { id } of cities) assert.ok(restored.cities[id]!.board.some(Boolean));
  assert.equal(regular.disk.get("save"), original);
});
test("a failed local write keeps its snapshot for flush retry without another game action", async () => {
  const f = setup();
  await f.store.load();
  await f.store.flush();
  f.fail(true);
  f.store.dispatch({ type: "produce", id: engine.cityProducers(f.store.get().save)[0]!.id });
  await new Promise((resolve) => setImmediate(resolve));
  assert(f.store.get().error);
  const expected = JSON.stringify(f.store.get().save);
  f.fail(false);
  await f.store.flush();
  assert.equal(JSON.stringify(f.saved()), expected);
  assert.equal(f.store.get().error, null);
});
test("the newest local snapshot wins after multiple failed writes", async () => {
  const f = setup();
  await f.store.load();
  await f.store.flush();
  f.fail(true);
  f.store.dispatch({ type: "produce", id: engine.cityProducers(f.store.get().save)[0]!.id });
  f.store.dispatch({ type: "produce", id: engine.cityProducers(f.store.get().save)[0]!.id });
  await new Promise((resolve) => setImmediate(resolve));
  const expected = JSON.stringify(f.store.get().save);
  f.fail(false);
  await f.store.flush();
  assert.equal(JSON.stringify(f.saved()), expected);
  assert.equal(f.store.get().error, null);
});

test("disabled test mode rejects presentation fixtures at the store boundary", async () => {
  const f = setup();
  await f.store.load("presentation", "account-deletion");
  assert.equal(f.store.get().review, false);
  assert.equal(f.store.get().save.xp, 0);
  assert.equal(f.store.get().save.gold, 0);
});


test("a verified newer progress generation resets local play once and survives offline launch", async () => {
  const f = setup();
  let current: number | null = 0;
  const applied: number[] = [];
  f.store.configureGeneration({ fetch: async () => current, confirm: (n: number) => applied.push(n) });
  await f.store.load();
  f.store.dispatch({ type: "produce", id: engine.cityProducers(f.store.get().save)[0]!.id });
  await f.store.flush();
  const existing = f.saved();
  current = null;
  await f.store.load();
  assert.equal(f.store.get().save.stamina, existing.stamina);
  assert.equal(f.resets(), 0);
  current = 1;
  await Promise.all([f.store.refreshGeneration(), f.store.refreshGeneration()]);
  assert.equal(f.resets(), 1);
  assert.equal(f.store.get().save.stamina, 100);
  assert.equal(applied.at(-1), 1);
  f.store.dispatch({ type: "produce", id: engine.cityProducers(f.store.get().save)[0]!.id });
  await f.store.flush();
  await f.store.load();
  assert.equal(f.resets(), 1);
  assert.equal(f.store.get().save.stamina, 99);
});

test("registered sign-out resets only the acknowledged active save", async () => {
  const f = setup();
  await f.store.load();
  f.store.dispatch({ type: "sound" });
  await f.store.flush();
  const prior = f.store.get().save;
  assert.equal(prior.sound, false);
  assert.equal(await f.store.resetForSignOut("account", { ...prior }, async () => true), false);
  assert.equal(await f.store.resetForSignOut("account", prior, async () => false), false);
  assert.equal(f.store.get().save.sound, false);
  assert.equal(f.disk.has("logout"), false);

  assert.equal(await f.store.resetForSignOut("account", prior, async () => true), true);
  assert.equal(f.store.get().save.xp, 0);
  assert.equal(f.store.get().save.onboarding, "welcome");
  assert.equal(JSON.parse(f.disk.get("backup/account")!).sound, false);
});

test("serial production and merge survive a fresh store load after an in-flight write", async (context) => {
  const now = 1796558400000;
  context.mock.method(Date, "now", () => now);
  context.mock.method(Math, "random", () => 0);

  const disk = new Map<string, string>();
  const writes: string[] = [];
  let releaseWrite: (() => void) | undefined;
  let holdNextWrite = false;
  const live = setup(disk, async (key, value) => {
    assert.equal(key, "save");
    writes.push(value);
    if (holdNextWrite) {
      holdNextWrite = false;
      await new Promise<void>((resolve) => { releaseWrite = resolve; });
    }
  });

  await live.store.load();
  await live.store.flush();
  const initial = disk.get("save");
  const producer = engine.cityProducers(live.store.get().save)[0]!;
  holdNextWrite = true;
  const first = live.store.dispatch({ type: "produce", id: producer.id });
  assert.ok(releaseWrite, "First gameplay write must be in flight");
  const second = live.store.dispatch({ type: "produce", id: producer.id });
  const merged = live.store.dispatch({ type: "move", from: first.to, to: second.to });
  assert.equal(merged.kind, "merge");
  const expected: engine.Save = structuredClone(live.store.get().save);
  const flush = live.store.flush();
  assert.equal(disk.get("save"), initial);
  releaseWrite();
  await flush;

  assert.equal(writes.length, 3, "Initial save, in-flight save and latest queued save");
  assert.deepEqual(live.saved(), JSON.parse(JSON.stringify(expected)));

  // A separate control load captures existing startup normalization of order cards.
  const control = setup(new Map([["save", JSON.stringify(expected)]]));
  await control.store.load();
  assert.equal(control.store.get().ready, true);
  const reopened = setup(disk);
  await reopened.store.load();
  await reopened.store.flush();
  assert.equal(reopened.store.get().ready, true);
  const restored: engine.Save = reopened.store.get().save;
  assert.deepEqual(restored, control.store.get().save);
  assert.deepEqual(engine.city(restored).board, engine.city(expected).board);
  for (const field of ["stamina", "xp", "gold", "gems"] as const)
    assert.equal(restored[field], expected[field], field);
});
