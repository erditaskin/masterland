import { accountText, languageStore } from "../i18n/locale";
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { View } from "react-native";
import { useIAP, finishTransaction, type Purchase } from "expo-iap";
import {
  exchanges,
  gemPacks,
  type Save,
  type Action,
  type Result,
} from "../game/engine";
import { useStorePurchases } from "../account/StorePurchases";
import { storeKitTestEnabled } from "../game/testMode";
import { gameStore } from "../state/store";
import { PaperCard } from "./PagePrimitives";
import { DesignContent } from "./DesignContent";
import { DesignBox, DesignText } from "./DesignSpace";
import { ChromeSprite } from "./GameChrome";
import { useEnergyOffer } from "./useEnergyOffer";
import { ActionButton, Label } from "./Controls";
function TestStore() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const handling = useRef(new Set<string>());
  const completed = useRef(new Set<string>());
  const credit = useCallback(async (purchase: Purchase) => {
    const transactionId = purchase.transactionId;
    if (!transactionId || !("environmentIOS" in purchase)) return;
    if (
      handling.current.has(transactionId) ||
      completed.current.has(transactionId)
    )
      return;
    handling.current.add(transactionId);
    try {
      if (
        purchase.environmentIOS?.toLowerCase() !== "xcode" ||
        purchase.purchaseState !== "purchased"
      ) {
        setStatus("Yalnız Xcode StoreKit test işlemleri kabul edilir.");
        return;
      }
      const result = gameStore.dispatch({
        type: "storekit-credit",
        sku: purchase.productId,
        transaction: transactionId,
      });
      const credited = gameStore
        .get()
        .save.transactions?.includes(transactionId);
      if (!credited || !result) throw Error("Paket kaydedilemedi.");
      await gameStore.flush();
      await finishTransaction({ purchase, isConsumable: true });
      completed.current.add(transactionId);
      setStatus("Test paketi kaydedildi. Gerçek ödeme alınmadı.");
    } catch (e) {
      setStatus(
        e instanceof Error ? e.message : "İşlem tamamlanamadı. Tekrar dene.",
      );
    } finally {
      handling.current.delete(transactionId);
      setBusy(false);
    }
  }, []);
  const {
    connected,
    products,
    availablePurchases,
    fetchProducts,
    requestPurchase,
    getAvailablePurchases,
  } = useIAP({
    onPurchaseSuccess: (p) => {
      void credit(p);
    },
    onPurchaseError: (e) => {
      setBusy(false);
      setStatus(
        e.code === "user-cancelled" ? "Satın alma iptal edildi." : e.message,
      );
    },
    onError: (e) => {
      setBusy(false);
      setStatus(e.message);
    },
  });
  useEffect(() => {
    if (connected)
      void fetchProducts({
        skus: gemPacks.map((p) => p.sku),
        type: "in-app",
      });
  }, [connected, fetchProducts]);
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const purchase of availablePurchases) void credit(purchase);
    }, 0);
    return () => clearTimeout(timer);
  }, [availablePurchases, credit]);
  return (
    <View style={{ gap: 8 }}>
      <Label title size={20}>
        StoreKit · Test paketleri
      </Label>
      <Label size={12}>
        Gerçek para alınmaz. Test ürünleri Xcode StoreKit oturumunda açılır.
      </Label>
      {gemPacks.map((offer) => {
        const item = products.find((p) => p.id === offer.sku);
        return (
          <View
            key={offer.sku}
            style={{
              padding: 12,
              backgroundColor: "#f9dfac",
              borderRadius: 12,
            }}
          >
            <Label title size={18}>
              {accountText(`${offer.gems} elmas`, `${offer.gems} gems`)}
            </Label>
            <ActionButton
              text={
                busy
                  ? "İşlem bekleniyor…"
                  : item
                    ? `${item.displayPrice} · Test satın al`
                    : "Test mağazası bekleniyor"
              }
              testID={offer.sku}
              onPress={() => {
                if (!item || busy) {
                  setStatus(
                    "Bu test sürümünü Xcode StoreKit yapılandırmasıyla başlat.",
                  );
                  return;
                }
                setBusy(true);
                setStatus("");
                void requestPurchase({
                  request: { apple: { sku: offer.sku } },
                  type: "in-app",
                }).catch((e: Error) => {
                  setBusy(false);
                  setStatus(e.message);
                });
              }}
            />
          </View>
        );
      })}
      <ActionButton
        text="Bekleyen işlemleri kontrol et"
        onPress={() => {
          void getAvailablePurchases();
        }}
      />
      {!!status && <Label size={12}>{status}</Label>}
    </View>
  );
}
export function Market({
  save,
  dispatch,
  onEnergy,
  selectedSKU,
  onSignIn,
}: {
  save: Save;
  dispatch: (a: Action) => Result | null;
  onEnergy: () => void;
  selectedSKU?: string;
  onSignIn: (sku: string) => void;
}) {
  const language = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.get,
  );
  const format = new Intl.NumberFormat(language === "tr" ? "tr-TR" : "en-US");
  const [tab, setTab] = useState<"energy" | "gems">(
    selectedSKU ? "gems" : "energy",
  );
  const store = useStorePurchases();
  const messages = {
    idle: "",
    waiting: accountText("Apple işlemi bekleniyor…", "Waiting for Apple…"),
    credited: accountText(
      "Elmaslar hesabına yüklendi.",
      "Gems added to your account.",
    ),
    cancelled: accountText("Satın alma iptal edildi.", "Purchase cancelled."),
    unavailable: accountText(
      "Mağaza şu an kullanılamıyor.",
      "The store is currently unavailable.",
    ),
    deferred: accountText(
      "Apple onayı bekleniyor.",
      "Awaiting Apple approval.",
    ),
    pending: accountText("Elmas teslimi bekliyor.", "Gem delivery is pending."),
  };
  const { offer: energy, remaining } = useEnergyOffer(save);
  const gold = exchanges.find(({ id }) => id === "gold500")!;
  return (
    <DesignContent
      end={tab === "energy" ? 2080 : storeKitTestEnabled ? 3900 : 2250}
    >
      <DesignText rect={[90, 735, 1026, 96]} size={52} bold align="center">
        {accountText(
          `${format.format(save.gold)} altın · ${format.format(save.gems)} elmas`,
          `${format.format(save.gold)} gold · ${format.format(save.gems)} gems`,
        )}
      </DesignText>
      <ActionButton
        designRect={[90, 845, 503, 112]}
        tone={tab === "energy" ? "primary" : "secondary"}
        text={accountText("Enerji al", "Get energy")}
        testID="market-energy"
        onPress={() => setTab("energy")}
      />
      <ActionButton
        designRect={[613, 845, 503, 112]}
        tone={tab === "gems" ? "primary" : "secondary"}
        text={accountText("Elmas al", "Get gems")}
        testID="market-gems"
        onPress={() => setTab("gems")}
      />
      {tab === "energy" ? (
        <>
          {[energy, gold].map((offer, i) => {
            const y = 995 + i * 420;
            return (
              <Fragment key={offer.id}>
                <PaperCard designRect={[90, y, 1026, 380]} />
                <ChromeSprite
                  index={offer.energy ? 5 : 6}
                  rect={[125, y + 65, 250, 250]}
                />
                <DesignText rect={[410, y + 26, 660, 102]} size={58} bold>
                  {offer.energy
                    ? accountText(
                        `${offer.energy} enerji`,
                        `${offer.energy} energy`,
                      )
                    : accountText("500 altın", "500 gold")}
                </DesignText>
                {offer.energy > 0 && (
                  <DesignText rect={[410, y + 129, 660, 75]} size={32} fit>
                    {remaining > 0
                      ? accountText(
                          `Bugün ${remaining}/4 hak kaldı`,
                          `${remaining}/4 daily offers left`,
                        )
                      : accountText(
                          "Günlük küçük paket hakkı doldu",
                          "Daily small packs used",
                        )}
                  </DesignText>
                )}
                <ActionButton
                  designRect={[410, y + 218, 660, 130]}
                  testID={"exchange-" + offer.id}
                  tone="gem"
                  text={accountText(
                    `${offer.gems} elmasla satın al`,
                    `Buy for ${offer.gems} gems`,
                  )}
                  disabled={save.gems < offer.gems}
                  onPress={() => dispatch({ type: "exchange", id: offer.id })}
                />
                {save.gems >= offer.gems && <ChromeSprite index={7} rect={[447, y + 252, 58, 58]} />}
              </Fragment>
            );
          })}
          <ActionButton
            designRect={[90, 1850, 1026, 132]}
            text={accountText("Enerji hediyesi", "Energy gift")}
            tone="secondary"
            onPress={onEnergy}
          />
        </>
      ) : storeKitTestEnabled ? (
        <DesignBox rect={[90, 1020, 1026, 2500]}>
          <TestStore />
        </DesignBox>
      ) : (
        <>
          {gemPacks.map(({ sku, gems }, i) => {
            const y = 995 + i * 230;
            const price = store?.prices.get(sku);
            return (
              <Fragment key={sku}>
                <PaperCard designRect={[90, y, 1026, 205]} />
                <ChromeSprite index={7} rect={[128, y + 37, 132, 132]} />
                <DesignText
                  rect={[300, y + 32, price ? 385 : 760, 130]}
                  size={56}
                  bold
                >
                  {accountText(
                    `${format.format(gems)} elmas`,
                    `${format.format(gems)} gems`,
                  )}
                </DesignText>
                {store && price && (
                  <ActionButton
                    designRect={[680, y + 42, 395, 120]}
                    tone={sku === selectedSKU ? "primary" : "secondary"}
                    text={price}
                    disabled={
                      !!store.owner &&
                      (!store.ready ||
                        store.status === "waiting" ||
                        store.status === "pending")
                    }
                    onPress={() => {
                      if (store.owner) void store.buy(sku);
                      else onSignIn(sku);
                    }}
                  />
                )}
              </Fragment>
            );
          })}
          <DesignText rect={[114, 1925, 990, 100]} size={38} align="center">
            {store && messages[store.status]
              ? messages[store.status]
              : !store?.prices.size
                ? accountText(
                    "Elmas paketleri yakında.",
                    "Gem packs coming soon.",
                  )
                : !store.owner
                  ? accountText(
                      "Satın almak için oturum aç.",
                      "Sign in to buy.",
                    )
                  : store.owner && !store.ready
                    ? accountText(
                        "İlerlemen eşitleniyor…",
                        "Syncing your progress…",
                      )
                    : ""}
          </DesignText>
          {store?.status === "pending" && (
            <ActionButton
              designRect={[140, 2040, 926, 124]}
              text={accountText(
                "Bekleyen işlemleri kontrol et",
                "Check pending purchases",
              )}
              onPress={() => {
                void store.recover();
              }}
            />
          )}
        </>
      )}
    </DesignContent>
  );
}
