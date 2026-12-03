import AsyncStorage from "@react-native-async-storage/async-storage";
import { IosAuthorizationStatus, getPermissionsAsync, requestPermissionsAsync,
  cancelScheduledNotificationAsync, scheduleNotificationAsync, SchedulableTriggerInputTypes } from "expo-notifications";
import { AppState } from "react-native";
import { languageStore } from "../i18n/locale";
import { gameStore } from "../state/store";
import { dayMs, planGameplayReminder } from "./plan";

const preferenceKey = "@masterland/reminders/v1";
const deliveryKey = "@masterland/reminder-delivery/v1";
const gameplayID = "masterland-gameplay-reminder";
const returnID = "masterland-return-reminder";
type Preferences = { enabled: boolean; returnEnabled: boolean };
type Delivery = { last: number; pending?: number };
type Settings = Preferences & { permission: "unknown" | "allowed" | "requestable" | "blocked"; busy: boolean; error: boolean; hasPreference: boolean };

let settings: Settings = { enabled: true, returnEnabled: false, permission: "unknown", busy: false, error: false, hasPreference: false };
const listeners = new Set<() => void>();
let queue = Promise.resolve();

function update(next: Partial<Settings>) {
  settings = { ...settings, ...next };
  listeners.forEach((listener) => listener());
}

function run(work: () => Promise<void>) {
  queue = queue.then(work).catch(() => update({ busy: false, error: true }));
  return queue;
}

async function readPermission() {
  const permission = await getPermissionsAsync();
  update({
    permission: permission.granted ||
      permission.ios?.status === IosAuthorizationStatus.PROVISIONAL
      ? "allowed"
      : permission.canAskAgain ? "requestable" : "blocked",
  });
}

async function clearSchedule(now: number): Promise<Delivery> {
  const raw = await AsyncStorage.getItem(deliveryKey);
  const { last = 0, pending } = raw ? JSON.parse(raw) as Delivery : {};
  await Promise.all([
    cancelScheduledNotificationAsync(gameplayID),
    cancelScheduledNotificationAsync(returnID),
  ]);
  const delivery = { last: pending && pending <= now ? Math.max(last, pending) : last };
  await AsyncStorage.setItem(deliveryKey, JSON.stringify(delivery));
  return delivery;
}

async function schedule(identifier: string, body: string, at: number) {
  await scheduleNotificationAsync({
    identifier,
    content: { title: "Masterland", body },
    trigger: { type: SchedulableTriggerInputTypes.DATE, date: at },
  });
}

async function reschedule(now: number) {
  const delivery = await clearSchedule(now);
  const { ready, save, review, tutorialPractice } = gameStore.get();
  if (!ready || review || tutorialPractice || !settings.enabled || settings.permission !== "allowed") return;
  const tr = languageStore.get() === "tr";
  const gameplay = planGameplayReminder(save, now, delivery.last);
  if (gameplay) {
    const body = gameplay.energy && gameplay.producer
      ? tr ? "Enerjin 100 oldu, üretim kutun da hazır." : "Your energy is full and a producer is ready."
      : gameplay.energy
        ? tr ? "Enerjin 100 oldu. Tahtan seni bekliyor." : "Your energy is full. Your board is ready."
        : tr ? "Üretim kutun yeniden hazır." : "A producer is ready again.";
    const pending = Math.max(gameplay.at, Date.now() + 1000);
    await schedule(gameplayID, body, pending);
    await AsyncStorage.setItem(deliveryKey, JSON.stringify({ ...delivery, pending }));
  }
  if (settings.returnEnabled) {
    await schedule(returnID,
      tr ? "Tahtana kaldığın yerden devam edebilirsin." : "Pick up where you left off on your board.",
      now + 2 * dayMs);
  }
}

async function savePreferences(next: Partial<Preferences>) {
  const { enabled, returnEnabled } = { ...settings, ...next };
  await AsyncStorage.setItem(preferenceKey, JSON.stringify({ enabled, returnEnabled }));
  update({ enabled, returnEnabled, hasPreference: true, error: false });
  await clearSchedule(Date.now());
}

async function requestPermission() {
  update({ busy: true, error: false });
  await requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: false } });
  await readPermission();
  update({ busy: false });
}

export const reminders = {
  get: () => settings,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  start() {
    void run(async () => {
      const raw = await AsyncStorage.getItem(preferenceKey);
      if (raw) update({ ...(JSON.parse(raw) as Preferences), hasPreference: true });
      await clearSchedule(Date.now());
      await readPermission();
    });
    const subscription = AppState.addEventListener("change", (state) => {
      const now = Date.now();
      if (state === "active") void run(async () => {
        await clearSchedule(now);
        await readPermission();
      });
      if (state === "background") void run(async () => {
        if (AppState.currentState === "background") await reschedule(Date.now());
      });
    });
    return () => subscription.remove();
  },
  setEnabled: (enabled: boolean) => run(() => savePreferences({ enabled })),
  setReturnEnabled: (returnEnabled: boolean) => run(() => savePreferences({ returnEnabled })),
  completeIntro: (enabled: boolean) => run(async () => {
    if (settings.hasPreference) return;
    await savePreferences({ enabled });
    if (enabled) await requestPermission();
  }),
  requestPermission: () => run(requestPermission),
};
