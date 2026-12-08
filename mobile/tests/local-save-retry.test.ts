import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as engine from "../src/game/engine";
import { activeSeason } from "../src/game/season";
import { presentationFixture } from "../src/game/presentationFixture";
function setup(
  disk = new Map<string, string>(),
  beforeWrite?: (key: string, value: string) => Promise<void>,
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
    "../game/testMode": { testModeEnabled: false, testFlightBeta: false },
    "../game/appleRelease": { isAppleSandboxRelease: () => false },
    "@react-native-async-storage/async-storage": storage,
    "expo-file-system/legacy": {
      documentDirectory: "",
      getInfoAsync: async () => ({ exists: false }),
    },
    "../game/engine": engine,
    "../game/presentationFixture": { presentationFixture },
    "../game/migrate": {},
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
