import * as FS from "expo-file-system/legacy";
import { AppState, NativeModules } from "react-native";
import { gameStore } from "./store";

interface DeviceVitals {
  thermalState: string;
  batteryState: string;
  batteryLevel: number | null;
  brightness: number;
  lowPowerMode: boolean;
}

const device = NativeModules.MasterlandDeviceVitals as
  | { snapshot(): Promise<DeviceVitals | null> }
  | undefined;

export async function isDeviceVitalsQA() {
  return Boolean(await device?.snapshot().catch(() => null));
}

export function startDeviceVitals(onRecording: () => void) {
  if (!device || !FS.documentDirectory) return;

  const startedAt = Date.now();
  const file = FS.documentDirectory + "karbasan-device-vitals-" + startedAt + ".json";
  const samples: Array<DeviceVitals & {
    at: number;
    event: "start" | "sample" | "resume" | "pause" | "first-production" | "first-merge";
    produced: number;
    merged: number;
  }> = [];
  let foreground = AppState.currentState === "active";
  let produced = 0;
  let merged = 0;
  let revision = gameStore.get().revision;
  let queue = Promise.resolve();
  let stopped = false;
  let recording = false;

  const unsubscribe = gameStore.subscribe(() => {
    const state = gameStore.get();
    if (state.revision === revision) return;
    revision = state.revision;
    if (!foreground || !state.review || state.save.cityID !== "city6") return;
    if (state.result?.kind === "produce" && ++produced === 1) capture("first-production");
    if (state.result?.kind === "merge" && ++merged === 1) capture("first-merge");
  });

  function capture(event: (typeof samples)[number]["event"]) {
    const counts = { at: Date.now(), event, produced, merged };
    const reading = device?.snapshot().catch(() => null);
    queue = queue.then(async () => {
      const vitals = await reading;
      if (!vitals) return;
      samples.push({ ...counts, ...vitals });
      await FS.writeAsStringAsync(file, JSON.stringify({ startedAt, samples }));
      if (!recording && !stopped) {
        recording = true;
        onRecording();
      }
    }).catch(() => undefined);
  }

  if (foreground) capture("start");
  const timer = setInterval(() => {
    if (foreground) capture("sample");
  }, 30_000);
  const subscription = AppState.addEventListener("change", (state) => {
    const active = state === "active";
    if (foreground === active) return;
    foreground = active;
    capture(active ? "resume" : "pause");
  });
  return () => {
    if (foreground) capture("pause");
    stopped = true;
    clearInterval(timer);
    subscription.remove();
    unsubscribe();
  };
}
