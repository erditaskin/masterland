import { isAppleSandboxRelease } from "../game/appleRelease";
import { redeemVerifiedEnergyAd } from "../ads/verifiedEnergyRepository";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { AppState } from "react-native";
import * as Crypto from "expo-crypto";
import { accountStore } from "./auth";
import { accountConfig, localRankingBackend, rankingBackendEnabled } from "./client";
import { deletionStore } from "./deletion";
import { createCloudOutbox } from "./cloudOutbox";
import { cloudKeys, readCloudBinding } from "./cloudLocal";
import { settleApplePurchase } from "./purchaseRepository";
import { fetchCloudSave, writeCloudSave } from "./cloudRepository";
import { createCloudSyncController } from "./cloudSyncController";
import { rankingCache, readRankings } from "./rankingRepository";
import { createRankingRefresh } from "./rankingRefresh";
import { level } from "../game/engine";
import { rankingBreakdown } from "../game/ranking";
import { gameStore } from "../state/store";
import { resolveSaveNamespace } from "../state/saveNamespace";
import { testModeEnabled } from "../game/testMode";
const namespace = resolveSaveNamespace({
  appleSandboxRelease: isAppleSandboxRelease(),
  rankingLocal: localRankingBackend,
  channel: process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
  controlled: process.env.EXPO_PUBLIC_CONTROLLED_ACCEPTANCE,
  testMode: process.env.EXPO_PUBLIC_TEST_MODE,
}).key;
export const cloudSyncEnabled = accountConfig.enabled && !testModeEnabled;
const queues = new Map<string, ReturnType<typeof createCloudOutbox>>();
const refreshRanking = createRankingRefresh(
  () => accountStore.get().user?.id,
  (owner) => {
    const cached = rankingCache.get();
    return cached?.owner === owner ? cached.value.me.score.total : undefined;
  },
  readRankings,
);
export const cloudSync = createCloudSyncController({
  local: () => gameStore.get().save,
  localReady: () =>
    cloudSyncEnabled &&
    gameStore.get().ready &&
    !gameStore.get().review &&
    !gameStore.get().save.testOnly &&
    !deletionStore.get(),
  isGuest: (owner) =>
    accountStore.get().user?.id === owner &&
    accountStore.get().user?.is_anonymous === true,
  canTransferGuest: accountStore.canTransferGuest,
  isRegistered: (owner) => accountStore.get().user?.id === owner && accountStore.get().user?.is_anonymous === false,
  fetch: fetchCloudSave,
  binding: async () =>
    (await readCloudBinding(AsyncStorage, namespace))?.ownerID ?? null,
  bind: (ownerID) =>
    AsyncStorage.setItem(
      cloudKeys(namespace).binding,
      JSON.stringify({ ownerID, uploadedHash: null }),
    ),
  backup: async () => {
    const previous = await readCloudBinding(AsyncStorage, namespace);
    await AsyncStorage.setItem(
      cloudKeys(namespace).backup(previous?.ownerID ?? null),
      JSON.stringify(gameStore.get().save),
    );
  },
  adopt: (remote) =>
    gameStore.adoptCloudSave(remote.user_id, remote.revision, remote.payload),
  queue: (owner) => {
    let queue = queues.get(owner);
    if (!queue) {
      queue = createCloudOutbox({
        storage: AsyncStorage,
        key: cloudKeys(namespace).outbox(owner),
        ownerID: owner,
        newID: Crypto.randomUUID,
        write: async (ownerID, task) => {
          const result = await writeCloudSave(
            ownerID,
            task.save,
            task.expectedRevision,
            task.requestID,
            "normal",
          );
          if (rankingBackendEnabled && result.kind === "saved" && result.revision === task.expectedRevision + 1)
            refreshRanking(ownerID, rankingBreakdown(task.save, level(task.save)).total);
          return result;
        },
      });
      queues.set(owner, queue);
    }
    return queue;
  },
  flushLocal: () => gameStore.flush(),
  redeem: redeemVerifiedEnergyAd,
  settlePurchase: settleApplePurchase,
});
export async function signOutWithSyncedProgress() {
  const user = accountStore.get().user;
  if (!user || user.is_anonymous) return false;
  await cloudSync.retry();
  if (!cloudSync.hasSynced(user.id, gameStore.get().save)) await cloudSync.sync();
  const confirmed = gameStore.get().save;
  if (!cloudSync.hasSynced(user.id, confirmed) || accountStore.get().user?.id !== user.id)
    return false;
  return gameStore.resetForSignOut(user.id, confirmed, accountStore.signOut);
}

/** One bounded upload timer per active session. Local play never waits for the network. */
export function startCloudSync() {
  if (!cloudSyncEnabled) return () => {};
  let owner: string | null = null;
  let lastUser: { id: string; is_anonymous: boolean } | null = null;
  let dirty = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let active = AppState.currentState === "active";
  const schedule = () => {
    if (!active || timer || !owner || !gameStore.get().ready) return;
    timer = setTimeout(() => {
      timer = null;
      dirty = false;
      void cloudSync.sync().finally(() => {
        if (dirty) schedule();
      });
    }, 5000);
  };
  const accountChanged = () => {
    const account = accountStore.get();
    const next =
      account.ready && !account.busy && !deletionStore.get()
        ? (account.user?.id ?? null)
        : null;
    const connectedUser = next ? account.user : null;
    const upgradedGuest = !!connectedUser && connectedUser.id === lastUser?.id &&
      lastUser.is_anonymous && !connectedUser.is_anonymous;
    if (connectedUser || (account.ready && !account.busy)) lastUser = connectedUser;
    if (next !== owner || upgradedGuest) {
      owner = next;
      void cloudSync.connect(owner, upgradedGuest);
    }
  };
  const unsubAccount = accountStore.subscribe(accountChanged);
  const unsubDeletion = deletionStore.subscribe(accountChanged);
  let observed = gameStore.get();
  const unsubGame = gameStore.subscribe(() => {
    const next = gameStore.get();
    const changed = next.save !== observed.save;
    const becameReady = next.ready && !observed.ready;
    observed = next;
    if (!changed && !becameReady) return;
    if (changed) dirty = true;
    if (
      gameStore.get().ready &&
      owner &&
      cloudSync.get().phase === "checking" &&
      !cloudSync.get().busy
    )
      void cloudSync.retry();
    else if (dirty) schedule();
  });
  const unsubNetwork = NetInfo.addEventListener((network) => {
    if (
      active &&
      owner &&
      network.isConnected &&
      network.isInternetReachable !== false
    )
      void gameStore.refreshGeneration().then(() => cloudSync.retry());
  });
  const app = AppState.addEventListener("change", (state) => {
    active = state === "active";
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (active && owner) void cloudSync.retry();
    else if (owner) void cloudSync.sync();
  });
  void accountStore.start().then(accountChanged);
  accountChanged();
  return () => {
    if (timer) clearTimeout(timer);
    unsubAccount();
    unsubDeletion();
    unsubGame();
    unsubNetwork();
    app.remove();
    void cloudSync.connect(null);
  };
}
