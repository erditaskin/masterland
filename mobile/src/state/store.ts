import { isAppleSandboxRelease } from "../game/appleRelease";
import { activeSeason } from "../game/season";
import * as Crypto from "expo-crypto";
import { presentationFixture } from "../game/presentationFixture";
import {
  cloudKeys,
  recoverMissingSave,
  recoverSignOutReset,
  recordCloudAdoption,
  resumeCloudAdoption,
} from "../account/cloudLocal";
import { resolveSaveNamespace } from "./saveNamespace";
import {
  eraseDeletedAccountProgress,
  resumeDeletionReset,
} from "./accountDeletion";
import { preservePreCloudSave } from "./localBackup";
import {
  cityTourTestEnabled,
  energyBoostTestEnabled,
  localRankingBackend,
  testModeEnabled,
  testFlightBeta,
  productionRelease,
} from "../game/testMode";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FS from "expo-file-system/legacy";
import {
  level,
  levelRange,
  advance,
  migrateCurrentSave,
  activateOrderModel,
  activateSeason,
  city,
  cityProducers,
  cityRules,
  newCity,
  playableBoard,
  fresh,
  transition,
  validateSave,
  visualFixture,
  type Action,
  type Result,
  type Save,
} from "../game/engine";
const namespace = resolveSaveNamespace({
  appleSandboxRelease: isAppleSandboxRelease(),
  rankingLocal: localRankingBackend,
  channel: process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
  testMode: process.env.EXPO_PUBLIC_TEST_MODE,
  controlled: process.env.EXPO_PUBLIC_CONTROLLED_ACCEPTANCE,
});
const isolatedTest = cityTourTestEnabled || energyBoostTestEnabled;
const KEY = cityTourTestEnabled ? "@masterland/save/city-tour-qa"
  : energyBoostTestEnabled ? "@masterland/save/energy-boost-qa" : namespace.key;
export interface Snapshot {
  save: Save;
  ready: boolean;
  error: string | null;
  result: Result | null;
  revision: number;
  review: boolean;
  tutorialPractice?: boolean;
}
let snapshot: Snapshot = {
  save: fresh(Date.now()),
  ready: false,
  error: null,
  result: null,
  revision: 0,
  review: false,
};
const listeners = new Set<() => void>();
let pending: string | null = null,
  writing = false,
  loadEpoch = 0;
type LocalMode =
  | "normal"
  | "review"
  | "qa"
  | "milestone"
  | "arc-qa"
  | "presentation"
  | "presentation-full";
let beforeTutorial: Snapshot | undefined;
let activeMode: LocalMode = "normal";
function publish(value: Snapshot) {
  snapshot = value;
  listeners.forEach((f) => f());
}
let activeWrite: Promise<void> | null = null;
function persist(): Promise<void> {
  if (activeWrite) return activeWrite;
  activeWrite = writePending().finally(() => {
    activeWrite = null;
  });
  return activeWrite;
}
async function writePending() {
  if (writing) return;
  writing = true;
  let inFlight: string | null = null;
  try {
    while (pending !== null) {
      inFlight = pending;
      pending = null;
      await AsyncStorage.setItem(KEY, inFlight);
      inFlight = null;
    }
    if (snapshot.error === "İlerlemen kaydedilemedi. Tekrar dene.")
      publish({ ...snapshot, error: null });
  } catch {
    // Keep the latest snapshot retryable; a newer queued save takes precedence.
    if (pending === null) pending = inFlight;
    publish({ ...snapshot, error: "İlerlemen kaydedilemedi. Tekrar dene." });
  } finally {
    writing = false;
  }
}
async function removeLegacyImports() {
  const cloudArtifacts = (await AsyncStorage.getAllKeys()).filter((key) =>
    key.startsWith("@masterland/cloud-"),
  );
  if (cloudArtifacts.length) await AsyncStorage.multiRemove(cloudArtifacts);
  for (const file of ["migration-v2.json", "legacy-save.json"]) {
    await FS.deleteAsync(FS.documentDirectory + file, { idempotent: true });
  }
}
const generationKey = "@masterland/progress-generation/v1";
type GenerationSource = {
  fetch: () => Promise<number | null>;
  confirm: (value: number) => void;
};
let generationSource: GenerationSource | undefined;
let generationCheck: Promise<boolean> | undefined;
let generationRefresh: Promise<void> | undefined;
function reconcileProgressGeneration() {
  if (!generationSource) return Promise.resolve(false);
  const source = generationSource;
  generationCheck ??= (async () => {
    const generation = await source.fetch().catch(() => null);
    if (generation === null) return false;
    const stored = Number(await AsyncStorage.getItem(generationKey) ?? "0");
    if (generation < stored) return false;
    if (generation > stored) {
      if (snapshot.ready) publish({ ...snapshot, ready: false, result: null });
      pending = null;
      await persist();
      await eraseDeletedAccountProgress(AsyncStorage, Crypto.randomUUID(), removeLegacyImports);
      await AsyncStorage.setItem(generationKey, String(generation));
    }
    source.confirm(generation);
    return generation > stored;
  })().finally(() => { generationCheck = undefined; });
  return generationCheck;
}
async function load(mode: LocalMode = "normal", presentationView?: string) {
  // TestFlight sessions always use the tester's persistent normal save.
  // Production likewise rejects transient QA/preview saves, including direct store calls.
  if (testFlightBeta || productionRelease) mode = "normal";
  if (
    mode.startsWith("presentation") &&
    (!testModeEnabled ||
      process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL !== "local")
  )
    mode = "normal";
  beforeTutorial = undefined;
  const token = ++loadEpoch;
  activeMode = mode;
  try {
    let save: Save;
    if (mode !== "normal") {
      if (mode === "milestone" && !testModeEnabled)
        throw Error("Test modu kapalı.");
      save = mode.startsWith("presentation")
        ? presentationFixture(
            Date.now(),
            mode === "presentation-full",
            presentationView,
          )
        : mode === "review" || mode === "milestone"
          ? visualFixture(Date.now())
          : fresh(Date.now());
      if (mode === "arc-qa") {
        const cityID = presentationView && /^city[1-6]$/.test(presentationView) ? presentationView : undefined;
        save = activateOrderModel(cityID ? { ...fresh(Date.now(), cityID), onboarding: "done" } : save, false);
        if (presentationView === "season" || presentationView === "season-low" || presentationView === "season-300") {
          // Stable QA opening includes a bonus so the full reveal is reproducible.
          save = activateSeason({ ...save, onboarding: "done" }, () => "0000002b-b27c-4a5a-809a-7736e79abb41");
          save.season!.balances[activeSeason.id] = presentationView === "season-low" ? 1
            : presentationView === "season-300" ? 300 : 100;
          save.season!.balances["harvest-fair"] = 12;
        }
        if (presentationView === "rescue") {
          save.onboarding = "done";
          save.gold = 0;
          save.gems = 0;
          const current = city(save);
          const terminal = cityProducers(save)[0]!.products.at(-1)!.id;
          for (const index of playableBoard(save).keys()) current.board[index] = { id: `rescue-board-${index}`, item: terminal };
          current.storage = Array.from({ length: current.storageCapacity }, (_, index) =>
            ({ id: `rescue-storage-${index}`, item: terminal }));
        }
      }
      if (mode === "milestone") {
        while (level(save) < 12) save.xp = levelRange(save)[1];
        save.gold = 8000;
        save.stamina = 90;
      }
    } else {
      if (!isolatedTest) {
        if (!localRankingBackend) {
          await resumeDeletionReset(AsyncStorage, removeLegacyImports);
          await reconcileProgressGeneration();
        }
        await resumeCloudAdoption(AsyncStorage, KEY, Crypto.randomUUID);
        await recoverSignOutReset(AsyncStorage, KEY);
      }
      let stored = await AsyncStorage.getItem(KEY);
      if (stored === null && !isolatedTest)
        stored = await recoverMissingSave(AsyncStorage, KEY, Crypto.randomUUID);
      if (stored !== null) {
        const parsed: unknown = JSON.parse(stored);
        if (!validateSave(parsed)) throw Error("Kayıt doğrulanamadı.");
        if (!isolatedTest && !localRankingBackend) await preservePreCloudSave(AsyncStorage, stored);
        // Retire old storage before moving the last board row so its tiles stay on the board.
        const current = activateSeason(parsed, () => Crypto.randomUUID());
        const now = Date.now();
        save = advance(activateOrderModel(migrateCurrentSave(current, now), true), now, true);
        if (!validateSave(save)) throw Error("Güncellenen kayıt doğrulanamadı.");
      } else {
        const initial = fresh(Date.now());
        if (cityTourTestEnabled) {
          initial.testOnly = true;
          initial.onboarding = "done";
          for (const rule of cityRules) {
            if (rule.enabled) initial.cities[rule.id] ??= newCity(rule.id);
          }
          initial.season = {
            seed: Crypto.randomUUID(),
            balances: { [activeSeason.id]: 200 },
            sequence: 0,
            guide: { [activeSeason.id]: { affordable: "seen", welcome: "seen" } },
          };
        } else if (energyBoostTestEnabled) {
          initial.onboarding = "done";
          initial.stamina = 50;
        }
        save = activateSeason(activateOrderModel(initial, false), () => Crypto.randomUUID());
      }
    }
    if (token !== loadEpoch) return;
    publish({
      save,
      ready: true,
      error: null,
      result: null,
      revision: 0,
      review: mode !== "normal",
      tutorialPractice: mode === "arc-qa" && !presentationView,
    });
    if (mode === "normal") {
      pending = JSON.stringify(save);
      void persist();
    }
  } catch {
    publish({
      ...snapshot,
      ready: false,
      error: "Önceki kayıt korunuyor. Kayıt okunamadı; tekrar dene.",
    });
  }
}
export const gameStore = {
  get: () => snapshot,
  subscribe: (f: () => void) => {
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  },
  load,
  configureGeneration: (source: GenerationSource) => { generationSource = source; },
  refreshGeneration: () => {
    if (localRankingBackend) return Promise.resolve();
    if (generationRefresh) return generationRefresh;
    if (!snapshot.ready || snapshot.review || snapshot.tutorialPractice || !generationSource)
      return Promise.resolve();
    generationRefresh = (async () => {
      try {
        if (await reconcileProgressGeneration()) await load("normal");
      } catch {
        publish({ ...snapshot, ready: false, error: "İlerleme sıfırlaması tamamlanamadı. Tekrar dene." });
      }
    })().finally(() => { generationRefresh = undefined; });
    return generationRefresh;
  },
  dispatch: (action: Action) => {
    if (!snapshot.ready) return null;
    const previous = snapshot.save;
    if (action.type === "onboarding-replay" && !beforeTutorial) {
      const result = transition(previous, action, Date.now());
      beforeTutorial = snapshot;
      publish({
        ...snapshot,
        save: { ...activateOrderModel(fresh(Date.now()), false), sound: previous.sound, haptics: previous.haptics ?? true, reducedMotion: previous.reducedMotion },
        result: null,
        revision: snapshot.revision + 1,
        review: true,
        tutorialPractice: true,
      });
      return result;
    }
    if (action.type === "onboarding-finish" && beforeTutorial) {
      const original = beforeTutorial;
      beforeTutorial = undefined;
      const result = transition(previous, action, Date.now());
      publish({ ...original, result: null, revision: snapshot.revision + 1 });
      return result;
    }
    const previewTravel =
      snapshot.review && activeMode === "presentation" &&
      testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local";
    const result = transition(previous, action, Date.now(), undefined, previewTravel);
    if (result.state === snapshot.save && result.kind === "none") return result;
    publish({
      ...snapshot,
      save: result.state,
      result,
      revision: snapshot.revision + 1,
    });
    if (!snapshot.review && result.state !== previous) {
      pending = JSON.stringify(result.state);
      void persist();
    }
    return result;
  },
  adoptCloudSave: async (ownerID: string, revision: number, payload: Save) => {
    if (!snapshot.ready || snapshot.review)
      throw Error("Local save is not ready");
    const previous = snapshot.save;
    publish({ ...snapshot, ready: false, result: null });
    try {
      await persist();
      await recordCloudAdoption(AsyncStorage, KEY, {
        ownerID,
        revision,
        payload,
        previous,
      });
      await load("normal");
      if (!snapshot.ready) throw Error("Cloud choice recovery pending");
    } catch {
      publish({
        ...snapshot,
        ready: false,
        error:
          "Seçtiğin kayıt hazırlanamadı. Önceki kayıt korunuyor; tekrar dene.",
      });
      throw Error("Cloud choice recovery pending");
    }
  },
  resetForSignOut: async (owner: string, confirmed: Save, revoke: () => Promise<boolean>) => {
    if (!snapshot.ready || snapshot.review || snapshot.save !== confirmed) return false;
    const previous = snapshot;
    const keys = cloudKeys(KEY);
    publish({ ...snapshot, ready: false });
    let revoked = false;
    try {
      await persist();
      if (pending !== null) throw Error("Local save pending");
      await AsyncStorage.setItem(keys.backup(owner), JSON.stringify(confirmed));
      await AsyncStorage.setItem(keys.signOut, owner);
      revoked = await revoke();
      if (!revoked) {
        await AsyncStorage.removeItem(keys.signOut);
        publish(previous);
        return false;
      }
      await load("normal");
      return snapshot.ready;
    } catch {
      if (!revoked) {
        await AsyncStorage.removeItem(keys.signOut).catch(() => {});
        publish(previous);
      } else {
        publish({ ...snapshot, ready: false, error: "Oturum kapatıldı. Yeni oyunu başlatmak için tekrar dene." });
      }
      return false;
    }
  },
  resetAfterAccountDeletion: async (requestID: string) => {
    ++loadEpoch;
    pending = null;
    publish({ ...snapshot, ready: false, result: null });
    try {
      await persist();
      await eraseDeletedAccountProgress(
        AsyncStorage,
        requestID,
        removeLegacyImports,
      );
      await load("normal");
    } catch {
      publish({
        ...snapshot,
        ready: false,
        error:
          "Hesabın silindi. Yerel sıfırlamayı tamamlamak için tekrar dene.",
      });
      throw Error("Local reset pending");
    }
  },
  flush: async () => {
    await persist();
    if (pending !== null) await persist();
    if (snapshot.error) throw Error(snapshot.error);
  },
  retry: () => {
    if (!snapshot.ready) void load(activeMode);
    else {
      publish({ ...snapshot, error: null });
      pending = JSON.stringify(snapshot.save);
      void persist();
    }
  },
};
