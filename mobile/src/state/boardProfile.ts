import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FS from "expo-file-system/legacy";
import { gameStore } from "./store";

const scratchKey = "@masterland/qa/board-profile/scratch";
const repeats = 10;
const delayMs = 260;

export type BoardProfileMode = "quiet" | "animation" | "disk" | "no-snow" | "no-sparks" | "no-grow";

export function startBoardProfile(mode: BoardProfileMode) {
  let stopped = false;
  let step = 0;
  let first = -1;
  let second = -1;
  let seed = 431;
  let startedAt = 0;
  let produced = 0;
  let merged = 0;
  let writes = 0;
  let bytes = 0;
  let serializationMs = 0;
  let writeWaitMs = 0;
  let writeFailed = false;
  let inFlight: Promise<void> | undefined;
  let pending: string | undefined;

  function drain() {
    if (inFlight || pending === undefined) return;
    const payload = pending;
    pending = undefined;
    const then = performance.now();
    inFlight = AsyncStorage.setItem(scratchKey, payload).then(() => {
      writes++;
      writeWaitMs += performance.now() - then;
    }, () => { writeFailed = true; }).finally(() => {
      inFlight = undefined;
      drain();
    });
  }

  function persistSample() {
    const then = performance.now();
    pending = JSON.stringify(gameStore.get().save);
    serializationMs += performance.now() - then;
    // Current QA save contains only keys/content with predictable UTF-8 length.
    bytes = pending.length;
    drain();
  }

  function produce() {
    // Only this synchronous QA transition sees seeded placement.
    const original = Math.random;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    try {
      return gameStore.dispatch({ type: "produce", id: "frostpine-producer-1" });
    } finally {
      Math.random = original;
    }
  }

  const start = setTimeout(() => {
    if (!gameStore.get().review || gameStore.get().save.cityID !== "city6") return;
    startedAt = Date.now();
    timer = setInterval(() => {
      if (stopped || !gameStore.get().review) {
        clearInterval(timer);
        return;
      }
      if (step % 3 === 2) {
        if (gameStore.dispatch({ type: "move", from: first, to: second })?.kind === "merge") merged++;
      } else {
        const result = produce();
        if (result?.kind === "produce" && result.to !== undefined) {
          if (step % 3 === 0) first = result.to;
          else second = result.to;
          produced++;
        }
      }
      if (mode === "disk") persistSample();
      step++;
      if (step < 3 * repeats) return;
      clearInterval(timer);
      const endedAt = Date.now();
      void (async () => {
        while (inFlight) await inFlight;
        if (mode === "disk") await AsyncStorage.removeItem(scratchKey).catch(() => {});
        if (!FS.documentDirectory) return;
        const path = FS.documentDirectory + "board-profile";
        await FS.makeDirectoryAsync(path, { intermediates: true }).catch(() => {});
        await FS.writeAsStringAsync(
          path + "/" + mode + "-" + startedAt + ".json",
          JSON.stringify({ mode, startedAt, endedAt, produced, merged, writes, payloadCharacters: bytes, serializationMs, writeWaitMs, writeFailed }),
        );
      })().catch(() => {});
    }, delayMs);
  }, 2500);
  let timer: ReturnType<typeof setInterval> | undefined;

  return () => {
    stopped = true;
    clearTimeout(start);
    if (timer) clearInterval(timer);
  };
}
