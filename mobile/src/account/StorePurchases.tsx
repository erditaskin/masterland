import { useGameAlert } from "../ui/GameAlerts";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react";
import { ActivityIndicator, AppState, Platform, StyleSheet, View } from "react-native";
import {
  ErrorCode,
  finishTransaction,
  getPendingTransactionsIOS,
  useIAP,
  type Purchase,
} from "expo-iap";
import { gemPacks } from "../game/engine";
import { contentText, languageStore } from "../i18n/locale";
import { Label } from "../ui/Controls";
import { pageInk, pageSurface } from "../ui/pageTheme";
import { appleReleaseEnvironment, isAppleSandboxRelease } from "../game/appleRelease";
import { productionRelease, testFlightBeta } from "../game/testMode";
import { appConfig, useAppConfig } from "./appConfig";
import { accountStore } from "./auth";
import { accountClient, accountConfig } from "./client";
import { cloudSync, cloudSyncEnabled } from "./cloudSync";
import { verifyApplePurchase } from "./purchaseRepository";
import { purchaseFeedback, type PurchaseFailure, type PurchaseStatus } from "./purchaseFeedback";

const environment =
  accountConfig.environment === "test" &&
  (isAppleSandboxRelease() ||
    (testFlightBeta && process.env.EXPO_PUBLIC_CONTROLLED_ACCEPTANCE === "true"))
    ? "Sandbox"
    : productionRelease && accountConfig.environment === "production" &&
      appleReleaseEnvironment() === "production"
      ? "Production"
      : null;
const enabled =
  Platform.OS === "ios" &&
  cloudSyncEnabled &&
  environment !== null &&
  process.env.EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED === "true";
const skus: string[] = gemPacks.map(({ sku }) => sku);
function purchaseFailure(code: unknown): PurchaseFailure {
  switch (code) {
    case ErrorCode.NetworkError:
    case ErrorCode.ConnectionClosed:
    case ErrorCode.ServiceDisconnected:
    case ErrorCode.ServiceTimeout:
      return "connection";
    case ErrorCode.ItemUnavailable:
    case ErrorCode.SkuNotFound:
      return "product";
    default:
      return "store";
  }
}

type Store = {
  prices: ReadonlyMap<string, string>;
  owner: string | null;
  ready: boolean;
  status: PurchaseStatus;
  failure: PurchaseFailure | null;
  buy: (sku: string) => Promise<void>;
  recover: () => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);
export const useStorePurchases = () => useContext(StoreContext);
const currentOwner = () => {
  const { user, busy, ready } = accountStore.get();
  return ready && !busy && user && !user.is_anonymous ? user.id : null;
};

async function serverEnabled() {
  const value = await accountClient?.request("/v1/purchases/status", {
    anonymous: true,
  });
  return (
    !!value &&
    typeof value === "object" &&
    "environment" in value &&
    value.environment === environment
  );
}

function StoreConnection({ children }: PropsWithChildren) {
  const showAlert = useGameAlert();
  const language = useSyncExternalStore(languageStore.subscribe, languageStore.get);
  const { gemStoreEnabled } = useAppConfig();
  const owner = useSyncExternalStore(accountStore.subscribe, currentOwner);
  const cloud = useSyncExternalStore(cloudSync.subscribe, cloudSync.get);
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState<PurchaseStatus>("idle");
  const [failure, setFailure] = useState<PurchaseFailure | null>(null);
  const purchaseBlocking = status === "waiting";
  const [appActive, setAppActive] = useState(AppState.currentState === "active");
  const noticeOwner = useRef<string | null>(null);
  useEffect(() => {
    if (!appActive || !owner || owner !== noticeOwner.current) return;
    const title = status === "credited" ? "gem_purchase_notice_success"
      : status === "cancelled" ? "gem_purchase_notice_cancelled"
      : status === "unavailable" && failure ? "gem_purchase_notice_failed"
      : null;
    if (!title) return;

    noticeOwner.current = null;
    const detail = status === "credited"
      ? contentText("gem_purchase_notice_gems_added", language)
      : status === "unavailable" ? purchaseFeedback(status, failure, language) : undefined;
    showAlert(contentText(title, language), detail, [
      { text: contentText("gem_purchase_notice_close", language) },
    ]);
  }, [appActive, failure, language, owner, status, showAlert]);
  useEffect(() => {
    if (!purchaseBlocking) return;
    const timeout = setTimeout(() => {
      setStatus((current) => current === "waiting" ? "pending" : current);
    }, 60_000);
    return () => clearTimeout(timeout);
  }, [purchaseBlocking]);
  const requestInFlight = useRef(false);
  const handler = useRef<string | null>(null);
  const ready =
    !!owner &&
    cloud.ownerID === owner &&
    cloud.phase === "synced" &&
    !cloud.busy;
  const credit = useCallback(async (purchase: Purchase) => {
    const ownerID = currentOwner();
    if (
      !ownerID ||
      handler.current !== null ||
      !("environmentIOS" in purchase) ||
      purchase.environmentIOS?.toLowerCase() !== environment?.toLowerCase() ||
      !("appAccountToken" in purchase) ||
      purchase.appAccountToken?.toLowerCase() !== ownerID.toLowerCase() ||
      purchase.purchaseState !== "purchased" ||
      !purchase.transactionId ||
      !purchase.purchaseToken ||
      !skus.includes(purchase.productId)
    )
      return;

    handler.current = purchase.transactionId;
    setStatus("waiting");
    try {
      await verifyApplePurchase(ownerID, purchase.purchaseToken);
      if (
        currentOwner() !== ownerID ||
        !(await cloudSync.settlePurchase(ownerID, purchase.transactionId))
      )
        throw Error("Purchase delivery pending");
      await finishTransaction({ purchase, isConsumable: true });
      if (currentOwner() === ownerID) setStatus("credited");
    } catch {
      if (currentOwner() === ownerID) setStatus("pending");
    } finally {
      handler.current = null;
    }
  }, []);
  const { connected, products, fetchProducts, requestPurchase } = useIAP({
    onPurchaseSuccess: (purchase) => {
      void credit(purchase);
    },
    onPurchaseError: ({ code }) => {
      if (code !== ErrorCode.UserCancelled && code !== ErrorCode.DeferredPayment)
        setFailure(purchaseFailure(code));
      setStatus(
        code === ErrorCode.UserCancelled
          ? "cancelled"
          : code === ErrorCode.DeferredPayment
            ? "deferred"
            : "unavailable",
      );
    },
    onError: () => setStatus("unavailable"),
  });
  const recover = useCallback(async () => {
    if (!connected || !currentOwner()) return;
    try {
      for (const purchase of await getPendingTransactionsIOS())
        await credit(purchase);
    } catch {
      setStatus("pending");
    }
  }, [connected, credit]);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      void serverEnabled().then(
        (value) => {
          if (active) setAvailable(value);
        },
        () => {
          if (active) setAvailable(false);
        },
      );
    };
    refresh();
    const listener = AppState.addEventListener("change", (state) => {
      setAppActive(state === "active");
      if (state !== "active") return;
      refresh();
      void recover();
    });
    return () => {
      active = false;
      listener.remove();
    };
  }, [recover]);
  useEffect(() => {
    if (available && connected)
      void fetchProducts({ skus, type: "in-app" }).catch(() =>
        setStatus("unavailable"),
      );
  }, [available, connected, fetchProducts]);
  const canRecover =
    !!owner && cloud.ownerID === owner && cloud.phase === "synced";
  useEffect(() => {
    if (!available || !canRecover) return;
    const timer = setTimeout(() => { void recover(); }, 0);
    return () => clearTimeout(timer);
  }, [available, canRecover, owner, recover]);

  const prices = new Map(
    products.map((product) => [product.id, product.displayPrice]),
  );
  const buy = async (sku: string) => {
    if (
      !appConfig.get().gemStoreEnabled ||
      !owner ||
      !ready ||
      !available ||
      !prices.has(sku) ||
      requestInFlight.current ||
      handler.current !== null ||
      status === "waiting" ||
      status === "pending"
    )
      return;
    requestInFlight.current = true;
    noticeOwner.current = owner;
    setFailure(null);
    setStatus("waiting");
    try {
      if (!(await serverEnabled())) {
        setAvailable(false);
        setFailure("store");
        setStatus("unavailable");
        return;
      }
      if (currentOwner() !== owner) {
        setStatus("idle");
        return;
      }
      await requestPurchase({
        type: "in-app",
        request: { apple: { sku, appAccountToken: owner } },
      });
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? error.code
          : null;
      if (code !== ErrorCode.UserCancelled && code !== ErrorCode.DeferredPayment)
        setFailure((current) => current ?? purchaseFailure(code));
      setStatus((previous) =>
        code === ErrorCode.UserCancelled
          ? "cancelled"
          : code === ErrorCode.DeferredPayment
            ? "deferred"
            : previous === "waiting"
              ? "unavailable"
              : previous,
      );
    } finally {
      requestInFlight.current = false;
    }
  };
  return (
    <StoreContext.Provider
      value={{
        prices: available && gemStoreEnabled ? prices : new Map(),
        owner,
        ready,
        status,
        failure,
        buy,
        recover,
      }}
    >
      <View
        style={styles.content}
        pointerEvents={purchaseBlocking ? "none" : "auto"}
        accessibilityElementsHidden={purchaseBlocking}
        importantForAccessibility={purchaseBlocking ? "no-hide-descendants" : "auto"}
      >
        {children}
      </View>
      {purchaseBlocking && (
        <View
          style={styles.overlay}
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
          testID="purchase-blocking-overlay"
        >
          <View style={styles.message} accessible accessibilityRole="progressbar"
            accessibilityLabel={contentText("gem_purchase_progress_title")}>
            <ActivityIndicator color={pageInk.gold} size="large" />
            <Label title size={21} style={styles.centered}>
              {contentText("gem_purchase_progress_title")}
            </Label>
            <Label size={15} style={styles.centered}>
              {contentText("gem_purchase_progress_detail")}
            </Label>
          </View>
        </View>
      )}
    </StoreContext.Provider>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#04132bcc",
    padding: 24,
    zIndex: 1000,
  },
  message: {
    ...pageSurface.navy,
    borderRadius: 18,
    paddingHorizontal: 22,
    paddingVertical: 26,
    alignItems: "center",
    gap: 12,
    maxWidth: 360,
  },
  centered: { textAlign: "center" },
});

export function StorePurchases({ children }: PropsWithChildren) {
  return enabled ? (
    <StoreConnection>{children}</StoreConnection>
  ) : (
    <>{children}</>
  );
}
