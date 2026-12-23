import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import ts from "typescript";
import { canDeliver, city, orders, validateSave, type Save } from "../src/game/engine";
import { NORMAL_SAVE_KEY as key } from "../src/state/saveNamespace";
import { cloudKeys, readCloudBinding } from "../src/account/cloudLocal";
import { createCloudOutbox } from "../src/account/cloudOutbox";
import { createCloudSyncController } from "../src/account/cloudSyncController";
import { readCloudRow } from "../src/account/cloudProtocol";

// Synthetic save written by the 1.0.12 (37) store on iOS. Keep it independent of the current catalog.
const release: Save = JSON.parse(readFileSync(new URL("./fixtures/ios-1.0.12-37.json", import.meta.url), "utf8"));
const owner = "00000000-0000-4000-8000-000000000037";
const keys = cloudKeys(key);
const source = new URL("../src/state/store.ts", import.meta.url);
const load = createRequire(source);
const code = ts.transpileModule(readFileSync(source, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText;

function device(disk = new Map<string, string>()) {
  let interrupt = false;
  const storage = {
    getItem: async (k: string) => disk.get(k) ?? null,
    setItem: async (k: string, value: string) => {
      if (interrupt && k === keys.binding) throw Error("Interrupted adoption");
      disk.set(k, value);
    },
    removeItem: async (k: string) => { disk.delete(k); },
  };
  const exports = {} as typeof import("../src/state/store");
  new Function("require", "exports", "Date", code)((id: string) => {
    if (id === "@react-native-async-storage/async-storage") return storage;
    if (id === "expo-crypto") return { randomUUID };
    if (id === "expo-file-system/legacy") return {};
    return load(id);
  }, exports, { now: () => release.energyAt });
  const store = exports.gameStore;
  const local = () => store.get().save;
  const writes: Save[] = [];
  const queue = createCloudOutbox({
    storage, ownerID: owner, key: keys.outbox(owner), newID: randomUUID,
    write: async (_, task) => {
      writes.push(task.save);
      return { kind: "saved", revision: task.expectedRevision + 1 };
    },
  });
  const sync = createCloudSyncController({
    local, localReady: () => store.get().ready, flushLocal: store.flush,
    isRegistered: () => true,
    binding: async () => (await readCloudBinding(storage, key))?.ownerID ?? null,
    bind: async () => { throw Error("Unexpected account change"); },
    backup: async () => { throw Error("Unexpected device upload"); },
    queue: () => queue,
    fetch: async () => readCloudRow({
      user_id: owner, schema_version: 1, revision: 37, updated_at: new Date(release.energyAt).toISOString(),
      payload: structuredClone(release),
    }, owner),
    adopt: (remote) => store.adoptCloudSave(remote.user_id, remote.revision, remote.payload),
  });
  return {
    disk, store, local, writes, sync, queue,
    interrupt: () => { interrupt = true; },
  };
}

test("iOS build 37 keeps every tile, order and balance after upgrade, delivery and cold boot", async () => {
  assert.equal(key, "@masterland/save/v3");
  assert(validateSave(release));
  assert.equal(Object.keys(release.cities).length, 10);
  assert.equal(new Set(Object.values(release.cities).flatMap(c => c.board.flatMap(t => t ? [t.item] : []))).size, 395);
  const d = device(new Map([[key, JSON.stringify(release)]]));
  await d.store.load();
  assert.deepEqual(JSON.parse(JSON.stringify(d.local())), release);
  const order = orders(d.local()).find(o => canDeliver(d.local(), o))!;
  assert.equal(d.store.dispatch({ type: "deliver", id: order.id })?.kind, "reward");
  await d.store.flush();
  const reopened = device(d.disk);
  await reopened.store.load();
  assert.deepEqual(city(reopened.local()).board, city(d.local()).board);
  assert.equal(reopened.local().gold, d.local().gold);
  assert.equal(reopened.store.dispatch({ type: "deliver", id: order.id })?.kind, "blocked");
});

test("a returning account restores all 10 towns from the cloud without uploading the fresh board", async () => {
  const d = device();
  await d.store.load();
  await d.sync.connect(owner);
  await d.store.flush();
  assert.equal(d.sync.get().phase, "synced");
  assert.equal(d.writes.length, 0);
  assert.deepEqual(JSON.parse(d.disk.get(key)!), release);
  const offline = device(d.disk);
  await offline.store.load();
  assert.deepEqual(JSON.parse(JSON.stringify(offline.local())), release);
});

test("the last offline move survives an upgrade with the same acknowledged cloud revision", async () => {
  const local = structuredClone(release);
  const board = city(local).board;
  const from = board.findIndex(Boolean);
  const to = board.indexOf(null);
  const tile = board[from]!;
  board[to] = tile;
  board[from] = null;
  const d = device(new Map([[key, JSON.stringify(local)]]));
  d.disk.set(keys.binding, JSON.stringify({ ownerID: owner, uploadedHash: null }));
  await d.queue.resolve(37);
  await d.store.load();
  await d.sync.connect(owner);
  assert.equal(d.writes.length, 1);
  assert.deepEqual(city(d.writes[0]!).board, board);
  assert.deepEqual(city(d.local()).board[to], tile);
  assert.equal((await d.queue.read()).baseRevision, 38);
});

test("a build 37 cloud restore interrupted before binding replays the exact save and preserves its backup", async () => {
  const d = device();
  await d.store.load();
  await d.store.flush();
  const before = d.disk.get(key);
  d.interrupt();
  await d.sync.connect(owner);
  assert(!d.store.get().ready);
  assert(d.disk.has(keys.adoption));
  const retry = device(d.disk);
  await retry.store.load();
  await retry.store.flush();
  assert.equal(retry.disk.get(keys.backup(null)), before);
  assert.equal(retry.disk.has(keys.adoption), false);
  assert.deepEqual(JSON.parse(retry.disk.get(key)!), release);
  assert.equal((await retry.queue.read()).baseRevision, 37);
  assert.equal(d.writes.length, 0);
});

test("missing device data cannot overwrite a matching build 37 cloud revision with a new game", async () => {
  const d = device();
  d.disk.set(keys.binding, JSON.stringify({ ownerID: owner, uploadedHash: null }));
  await d.queue.resolve(37);
  await d.store.load();
  await d.sync.connect(owner);
  assert.equal(d.writes.length, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(d.local())), release);
});

test("missing local data recovers the newest unacknowledged board before sync", async () => {
  const d = device();
  d.disk.set(keys.binding, JSON.stringify({ ownerID: owner, uploadedHash: null }));
  await d.queue.resolve(37, release);
  const latest = structuredClone(release);
  const board = city(latest).board;
  [board[0], board[1]] = [board[1]!, board[0]!];
  assert.notDeepEqual(board, city(release).board);
  await d.queue.stage(latest);
  await d.store.load();
  assert.deepEqual(city(d.local()).board, board);
  await d.sync.connect(owner);
  assert.deepEqual(city(d.writes.at(-1)!).board, board);
});

test("an unreadable device save stays untouched and never reaches the upload queue", async () => {
  for (const raw of ["", "{", JSON.stringify({ ...release, cities: {} })]) {
    const d = device(new Map([[key, raw]]));
    await d.store.load();
    await d.sync.connect(owner);
    assert.equal(d.store.get().ready, false);
    assert.equal(d.disk.get(key), raw);
    assert.equal(d.writes.length, 0);
  }
});
