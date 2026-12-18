import { isAppleSandboxRelease } from "../game/appleRelease";
import { appConfig } from "../account/appConfig";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync, PermissionStatus } from "expo-tracking-transparency";
import { accountStore } from "../account/auth";
import {
  prepareVerifiedEnergyAd,
  cancelVerifiedEnergyAd,
  pendingVerifiedEnergyAds,
  acknowledgeVerifiedEnergyAd,
  verifiedIntentWasRedeemed,
  verifiedRewardUsage,
} from "./verifiedEnergyRepository";
import NetInfo from "@react-native-community/netinfo";
import * as Crypto from "expo-crypto";
import { AppState, Platform } from "react-native";
import { energyBoostDailyLimit, energyBoostUsed } from "../game/engine";
import { gameStore } from "../state/store";
import { energyBoostTestEnabled, testModeEnabled } from "../game/testMode";
import { resolveAdsConfig } from "./config";
import { EnergyAdController, type AdPhase } from "./controller";

export const adsConfig = resolveAdsConfig({
  enabled: isAppleSandboxRelease() ? "false" : process.env.EXPO_PUBLIC_ADS_ENABLED,
  channel: process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
  testMode: process.env.EXPO_PUBLIC_TEST_MODE,
  controlled: process.env.EXPO_PUBLIC_CONTROLLED_ACCEPTANCE,
  verifiedRewards: process.env.EXPO_PUBLIC_VERIFIED_REWARDS_ENABLED,
  testDeviceIDs: process.env.EXPO_PUBLIC_ADMOB_TEST_DEVICE_IDS,
  rewardedUnit: process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_AD_UNIT_ID,
  producerRewardedUnit:
    process.env.EXPO_PUBLIC_ADMOB_IOS_PRODUCER_REWARDED_AD_UNIT_ID,
});
export type RewardedAdFailure = "consent" | "offline" | "no-fill" | "ad" | "account" | "timeout" | "prepare" | "verification";
type Snapshot = {
  enabled: boolean;
  phase: AdPhase;
  consentBusy: boolean;
  requesting: boolean;
  canRequestAds: boolean;
  privacyRequired: boolean;
  dailyUsed: number;
  boostUsed: number;
  rewardPending: boolean;
  rewardOutcome: "preview" | "granted" | "verified" | null;
  needsAccount: boolean;
  error: RewardedAdFailure | null;
};
let snapshot: Snapshot = {
  enabled:
    adsConfig.enabled &&
    (adsConfig.testAds || adsConfig.productionRewardsEnabled) &&
    Platform.OS === "ios",
  dailyUsed: 0,
  boostUsed: 0,
  rewardPending: false,
  rewardOutcome: null,
  needsAccount: !adsConfig.testAds && !accountStore.get().user,
  phase: "idle",
  consentBusy: false,
  requesting: false,
  canRequestAds: false,
  privacyRequired: false,
  error: null,
};
const listeners = new Set<() => void>();
function publish(change: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...change };
  listeners.forEach((listener) => listener());
}
// Lazy import keeps the default-disabled path entirely outside the native SDK.
let sdkModule: Promise<typeof import("react-native-google-mobile-ads")> | null =
  null;
function sdk() {
  return (sdkModule ??= import("react-native-google-mobile-ads"));
}
let rewardTarget: { producerID: string; cityID: string } | undefined;
let boostReward = false;
let watchJob: Promise<boolean> | null = null;
let initialized = false;
let consentRevision = 0;
let consentJob: Promise<void> | null = null;
let loadJob: Promise<void> | null = null;
let liveIntent: {
  ownerID: string;
  intentID: string;
  preparedAt: number;
  boost: boolean;
  target?: { cityID: string; producerID: string };
} | null = null;
function cancelLiveIntent() {
  const intent = liveIntent;
  liveIntent = null;
  if (intent)
    void cancelVerifiedEnergyAd(intent.ownerID, intent.intentID).catch(() => {});
}
let recovering: Promise<void> | null = null;
let awaitingIntent: string | null = null;
let liveRecoveryStarted = false;
async function recoverVerifiedRewards(expectedIntent?: string) {
  expectedIntent ??= awaitingIntent ?? undefined;
  if (adsConfig.testAds || !adsConfig.productionRewardsEnabled || recovering)
    return recovering;
  const owner = accountStore.get().user?.id;
  if (!owner) return;
  recovering = (async () => {
    const pending = await pendingVerifiedEnergyAds(owner);
    let delivered = false;
    for (const { intentID, target, boostDay } of pending) {
      if (accountStore.get().user?.id !== owner) return;
      const local = gameStore.get();
      const result = local.ready && !local.review
        ? gameStore.dispatch({ type: "verified-ad-reward", receipt: intentID, boostDay, ...target })
        : null;
      if (!result || result.kind === "blocked") {
        continue;
      }
      await gameStore.flush();
      if (accountStore.get().user?.id !== owner) return;
      await acknowledgeVerifiedEnergyAd(owner, intentID);
      delivered = true;
    }
    const confirmed = expectedIntent
      ? await verifiedIntentWasRedeemed(owner, expectedIntent)
      : false;
    if (accountStore.get().user?.id !== owner) return;
    if (delivered || confirmed) {
      const usage = await verifiedRewardUsage(owner).catch(() => null);
      if (accountStore.get().user?.id !== owner) return;
      publish({
        rewardOutcome: "verified",
        ...(snapshot.error === "verification" ? { error: null } : {}),
        ...(usage ? { dailyUsed: usage.regular, boostUsed: usage.boost } : {}),
      });
    }
    publish({ rewardPending: Boolean(awaitingIntent) });
  })()
    .catch(() => {
      if (expectedIntent && awaitingIntent === expectedIntent && accountStore.get().user?.id === owner)
        publish({ rewardPending: true });
    })
    .finally(() => {
      recovering = null;
    });
  return recovering;
}
let observedOwner = accountStore.get().user?.id ?? null;
accountStore.subscribe(() => {
  if (adsConfig.testAds) return;
  const owner = accountStore.get().user?.id ?? null;
  if (owner !== observedOwner) {
    observedOwner = owner;
    liveIntent = null;
    awaitingIntent = null;
    consentRevision++;
    controller.reset();
    publish({ dailyUsed: 0, boostUsed: 0, rewardPending: false, rewardOutcome: null, error: null, needsAccount: !owner });
    if (owner && liveRecoveryStarted) void recoverVerifiedRewards();
  }
});
const controller = new EnergyAdController(
  (phase) => {
    const previous = snapshot.phase;
    if (
      !adsConfig.testAds &&
      liveIntent &&
      ((phase === "closed" && previous === "showing") || phase === "error")
    ) {
      // Best effort when offline; the server reservation also expires automatically.
      cancelLiveIntent();
    }
    publish({ phase, ...(phase === "error" ? { error: snapshot.error ?? "ad" } : {}) });
  },
  async (receipt) => {
    if (!snapshot.enabled) throw Error("Rewards disabled");
    if (!adsConfig.testAds) {
      const intent = liveIntent;
      if (
        !adsConfig.productionRewardsEnabled ||
        !intent ||
        accountStore.get().user?.id !== intent.ownerID
      )
        throw Error("Reward account changed");
      awaitingIntent = intent.intentID;
      publish({ rewardPending: true });
      // The server ledger survives app termination. A late callback is recovered on the next active session.
      for (let attempt = 0; attempt < 8; attempt++) {
        if (accountStore.get().user?.id !== intent.ownerID) return;
        await recoverVerifiedRewards(intent.intentID);
        if (
          (await verifiedIntentWasRedeemed(intent.ownerID, intent.intentID).catch(() => false)) &&
          accountStore.get().user?.id === intent.ownerID
        ) {
          if (awaitingIntent !== intent.intentID) return;
          awaitingIntent = null;
          publish({ rewardPending: false, rewardOutcome: "verified" });
          return;
        }
        publish({ rewardPending: true });
        if (attempt < 7) await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      if (awaitingIntent === intent.intentID && accountStore.get().user?.id === intent.ownerID) {
        awaitingIntent = null;
        if (liveIntent === intent) cancelLiveIntent();
        // A missing callback must not lock all ad buttons for the rest of the session.
        // Cancellation only releases the reservation; signed late receipts remain payable.
        publish({ rewardPending: false, error: "verification" });
      }
      return;
    }
    // Controlled acceptance can preview test creatives without modifying a live-account balance.
    if (!testModeEnabled) {
      publish({ rewardOutcome: "preview" });
      return;
    }
    const result = gameStore.dispatch({
      type: "test-ad-reward",
      ...rewardTarget,
      ...(boostReward ? { boost: true } : {}),
      receipt,
    });
    if (!result || result.kind === "blocked")
      throw Error("Test reward rejected");
    await gameStore.flush();
    publish({ rewardOutcome: "granted" });
  },
);
async function connected() {
  const network = await NetInfo.fetch();
  return network.isConnected === true && network.isInternetReachable !== false;
}
async function updateConsent(privacy = false) {
  if (!snapshot.enabled) return;
  if (consentJob) return consentJob;
  consentJob = (async () => {
    consentRevision++;
    controller.reset();
    publish({ consentBusy: true, canRequestAds: false, error: null });
    try {
      const { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus } =
        await sdk();
      if (privacy) {
        const refreshed = await AdsConsent.requestInfoUpdate();
        if (refreshed.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED)
          await AdsConsent.showPrivacyOptionsForm();
      } else {
        await AdsConsent.gatherConsent();
      }
      const info = await AdsConsent.getConsentInfo();
      // UMP decides whether an ad request is allowed. Without ATT authorization,
      // the request below remains non-personalized.
      const canRequestAds = info.canRequestAds;
      publish({
        privacyRequired:
          info.privacyOptionsRequirementStatus ===
          AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
      });
      if (canRequestAds && !initialized) {
        await (await sdk()).default().setRequestConfiguration({
          testDeviceIdentifiers: adsConfig.testDeviceIDs,
        });
        await (await sdk()).default().initialize();
        initialized = true;
      }
      publish({ canRequestAds });
    } catch {
      // No ad request on a failed update; retry remains available and gameplay continues.
      publish({ error: "consent", canRequestAds: false });
    } finally {
      publish({ consentBusy: false });
    }
  })().finally(() => {
    consentJob = null;
  });
  return consentJob;
}
export const energyAds = {
  get: () => snapshot,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  start: async () => {
    if (
      !adsConfig.testAds &&
      adsConfig.productionRewardsEnabled &&
      !liveRecoveryStarted
    ) {
      liveRecoveryStarted = true;
      AppState.addEventListener("change", (state) => {
        if (state === "active") {
          if (!snapshot.canRequestAds) void updateConsent();
          void recoverVerifiedRewards();
        }
        if (
          state === "background" &&
          liveIntent &&
          !snapshot.rewardPending &&
          ["loading", "ready", "showing"].includes(snapshot.phase)
        ) {
          // Keep the intent binding: a valid late earned callback must still be redeemable.
          void cancelVerifiedEnergyAd(
            liveIntent.ownerID,
            liveIntent.intentID,
          ).catch(() => {});
        }
      });
      NetInfo.addEventListener((network) => {
        if (network.isConnected && network.isInternetReachable !== false)
          void recoverVerifiedRewards();
      });
    }
    if (!snapshot.canRequestAds) await updateConsent();
    await recoverVerifiedRewards();
  },
  refreshUsage: async () => {
    const owner = accountStore.get().user?.id;
    if (!owner || adsConfig.testAds || !snapshot.enabled) return;
    await recoverVerifiedRewards();
    const usage = await verifiedRewardUsage(owner).catch(() => null);
    if (usage && accountStore.get().user?.id === owner)
      publish({ dailyUsed: usage.regular, boostUsed: usage.boost });
  },
  refreshConsent: () => updateConsent(),
  privacy: () => updateConsent(true),
  load: (target?: { cityID: string; producerID: string }, boost = false) => {
    if (loadJob) return loadJob;
    loadJob = (async () => {
      if (
        !snapshot.enabled ||
        (!adsConfig.testAds && snapshot.rewardPending) ||
        snapshot.consentBusy ||
        !snapshot.canRequestAds ||
        !initialized
      )
        return;
      if (["loading", "ready", "showing", "earned"].includes(snapshot.phase))
        return;
      const revision = consentRevision;
      if (!adsConfig.testAds) {
        const owner = accountStore.get().user?.id;
        if (!owner) {
          publish({ needsAccount: true, error: "account" });
          return;
        }
        if (target && !adsConfig.producerRewardedUnit) return;
        const intent = await prepareVerifiedEnergyAd(owner, target, boost).catch(() => {
          publish({ error: "prepare" });
          return null;
        });
        if (!intent) return;
        if (revision !== consentRevision || accountStore.get().user?.id !== owner) {
          if (intent.kind === "ready")
            void cancelVerifiedEnergyAd(owner, intent.intentID).catch(() => {});
          return;
        }
        publish(boost ? { boostUsed: intent.used } : { dailyUsed: intent.used });
        if (intent.kind !== "ready") return;
        liveIntent = {
          ownerID: owner,
          intentID: intent.intentID,
          preparedAt: Date.now(),
          boost,
          target,
        };
      }
      if (!(await connected())) {
        publish({ error: "offline" });
        return;
      }
      if (
        revision !== consentRevision ||
        snapshot.consentBusy ||
        !snapshot.canRequestAds
      )
        return;
      publish({ error: null });
      const { RewardedAd, RewardedAdEventType, AdEventType, TestIds } =
        await sdk();
      const trackingAllowed = !adsConfig.testAds &&
        await getTrackingPermissionsAsync().then((permission) => permission.granted, () => false);
      if (revision !== consentRevision || snapshot.consentBusy || !snapshot.canRequestAds) return;
      controller.load(Crypto.randomUUID(), (events) => {
        const ad = RewardedAd.createForAdRequest(
          adsConfig.testAds
            ? TestIds.REWARDED
            : target
              ? adsConfig.producerRewardedUnit!
              : adsConfig.rewardedUnit!,
          {
            requestNonPersonalizedAdsOnly: !trackingAllowed,
            ...(!adsConfig.testAds && liveIntent && {
              serverSideVerificationOptions: {
                userId: liveIntent.ownerID,
                customData: liveIntent.intentID,
              },
            }),
          },
        );
        const unsubscribe = [
          ad.addAdEventListener(RewardedAdEventType.LOADED, events.loaded),
          ad.addAdEventListener(
            RewardedAdEventType.EARNED_REWARD,
            events.earned,
          ),
          ad.addAdEventListener(AdEventType.CLOSED, events.closed),
          ad.addAdEventListener(AdEventType.ERROR, (error) => {
            const code = error?.reason ?? error?.code?.split("/").at(-1);
            if (code === "no-fill" || code === "mediation-no-fill")
              publish({ error: "no-fill" });
            else if (code === "network-error")
              publish({ error: "offline" });
            events.failed();
          }),
        ];
        return {
          load: () => ad.load(),
          show: () => ad.show(),
          destroy: () => {
            unsubscribe.forEach((remove) => remove());
            ad.destroy();
          },
        };
      });
    })()
      .catch(() => publish({ error: "ad" }))
      .finally(() => {
        loadJob = null;
      });
    return loadJob;
  },
  watch: (target?: { producerID: string; cityID: string }, boost = false) => {
    if (watchJob) return watchJob;
    if (!appConfig.get().rewardedAdsEnabled) return Promise.resolve(false);
    if (boost && (target || (adsConfig.testAds && !energyBoostTestEnabled))) return Promise.resolve(false);
    const allowanceUsed = () => boost ? snapshot.boostUsed : snapshot.dailyUsed;
    const limit = boost ? energyBoostDailyLimit : 4;
    let attempted = false;
    let shown = false;
    watchJob = (async () => {
      if (["showing", "earned"].includes(snapshot.phase) || !snapshot.enabled)
        return false;
      if (
        !adsConfig.testAds &&
        (snapshot.rewardPending || (target && !adsConfig.producerRewardedUnit))
      )
        return false;
      if (
        !adsConfig.testAds &&
        liveIntent &&
        (liveIntent.boost !== boost || liveIntent.target?.cityID !== target?.cityID ||
          liveIntent.target?.producerID !== target?.producerID)
      ) {
        cancelLiveIntent();
        controller.reset();
      }
      if (
        !adsConfig.testAds &&
        liveIntent &&
        Date.now() - liveIntent.preparedAt >= 14 * 60 * 1000
      ) {
        cancelLiveIntent();
        controller.reset();
      }
      attempted = true;
      publish({ requesting: true, error: null });
      if (!(await connected())) {
        publish({ error: "offline" });
        return false;
      }
      if (!snapshot.canRequestAds) await updateConsent();
      if (!snapshot.canRequestAds) {
        publish({ error: "consent" });
        return false;
      }
      if (!adsConfig.testAds && AppState.currentState === "active") {
        const permission = await getTrackingPermissionsAsync().catch(() => null);
        if (permission?.status === PermissionStatus.UNDETERMINED && permission.canAskAgain !== false)
          await requestTrackingPermissionsAsync().catch(() => {});
      }
      if (!adsConfig.testAds) {
        if (!accountStore.get().user && !(await accountStore.ensureGuest())) {
          publish({ error: "account" });
          return false;
        }
      }
      await energyAds.load(target, boost);
      if (!adsConfig.testAds && allowanceUsed() >= limit) return false;
      if (snapshot.phase !== "ready")
        await new Promise<void>((resolve, reject) => {
          const stop = () => {
            clearTimeout(timer);
            listeners.delete(check);
          };
          const check = () => {
            if (snapshot.phase === "ready") {
              stop();
              resolve();
            } else if (snapshot.error || snapshot.phase === "error") {
              stop();
              reject(Error("Ad unavailable"));
            }
          };
          const timer = setTimeout(() => {
            stop();
            publish({ error: "timeout" });
            reject(Error("Ad timeout"));
          }, 20000);
          listeners.add(check);
          check();
        });
      if (snapshot.phase !== "ready") return false;
      publish({ rewardOutcome: null });
      rewardTarget = target;
      boostReward = boost;
      shown = await energyAds.show(boost);
      return shown;
    })()
      .catch(() => {
        if (!snapshot.error) publish({ error: "ad" });
        return false;
      })
      .finally(() => {
        watchJob = null;
        if (attempted && !shown) {
          cancelLiveIntent();
          controller.reset();
          if (!snapshot.error && allowanceUsed() < limit) publish({ error: "ad" });
          else if (!adsConfig.testAds && allowanceUsed() >= limit) void energyAds.refreshUsage();
        }
        publish({ requesting: false });
      });
    return watchJob;
  },
  show: async (boost = false) => {
    if (!snapshot.canRequestAds || snapshot.consentBusy || !snapshot.enabled)
      return false;
    if (!(await connected())) {
      publish({ error: "offline" });
      return false;
    }
    if (
      !adsConfig.testAds &&
      (!liveIntent ||
        accountStore.get().user?.id !== liveIntent.ownerID ||
        liveIntent.boost !== boost ||
        (boost ? snapshot.boostUsed >= energyBoostDailyLimit : snapshot.dailyUsed >= 4))
    )
      return false;
    const day = new Date().toISOString().slice(0, 10);
    const save = gameStore.get().save;
    if (boost && adsConfig.testAds) return energyBoostTestEnabled &&
      energyBoostUsed(save, Date.now()) < energyBoostDailyLimit && controller.show();
    const rewards = save.testAdRewards;
    if (testModeEnabled && rewards?.day === day && rewards.receipts.length >= 4)
      return false;
    return controller.show();
  },
};
