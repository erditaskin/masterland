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
import { AppState, Platform } from "react-native";
import {
  ErrorCode,
  finishTransaction,
  getPendingTransactionsIOS,
  useIAP,
  type Purchase,
} from "expo-iap";
import { gemPacks } from "../game/engine";
import { productionRelease, testFlightBeta } from "../game/testMode";
import { accountStore } from "./auth";
import { accountClient, accountConfig } from "./client";
import { cloudSync, cloudSyncEnabled } from "./cloudSync";
import { verifyApplePurchase } from "./purchaseRepository";

const environment =
  productionRelease && accountConfig.environment === "production"
    ? "Production"
    : testFlightBeta &&
        process.env.EXPO_PUBLIC_CONTROLLED_ACCEPTANCE === "true" &&
        accountConfig.environment === "test"
      ? "Sandbox"
      : null;
const enabled =
  Platform.OS === "ios" &&
  cloudSyncEnabled &&
  environment !== null &&
  process.env.EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED === "true";
const skus: string[] = gemPacks.map(({ sku }) => sku);
type Status =
  | "idle"
  | "waiting"
  | "credited"
  | "cancelled"
  | "unavailable"
  | "pending"
  | "deferred";
type Store = {
  prices: ReadonlyMap<string, string>;
  owner: string | null;
  ready: boolean;
  status: Status;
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
  const owner = useSyncExternalStore(accountStore.subscribe, currentOwner);
  const cloud = useSyncExternalStore(cloudSync.subscribe, cloudSync.get);
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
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
    onPurchaseError: ({ code }) =>
      setStatus(
        code === ErrorCode.UserCancelled
          ? "cancelled"
          : code === ErrorCode.DeferredPayment
            ? "deferred"
            : "unavailable",
      ),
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
    setStatus("waiting");
    try {
      if (!(await serverEnabled())) {
        setAvailable(false);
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
        prices: available ? prices : new Map(),
        owner,
        ready,
        status,
        buy,
        recover,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function StorePurchases({ children }: PropsWithChildren) {
  return enabled ? (
    <StoreConnection>{children}</StoreConnection>
  ) : (
    <>{children}</>
  );
}
