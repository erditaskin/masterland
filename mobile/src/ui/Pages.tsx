import { useGameAlert } from "./GameAlerts";
import { accountAvailability, accountConfig, rankingBackendEnabled } from "../account/client";
import { rankingPreviewEnabled } from "../game/testMode";
import { accountStore } from "../account/auth";
import { fetchCloudSave } from "../account/cloudRepository";
import { CityThemeProvider } from "./CityThemeProvider";
import { View } from "react-native";
import { CurrentCityPage } from "./CurrentCityPage";
import { CityNavigation } from "./GameChrome";
import { PurchaseHistory } from "./PurchaseHistory";
import { accountText as purchaseText, cityAchievementsTitle } from "../i18n/locale";
import { CloudSyncPanel } from "./CloudSyncPanel";
import { AccountDeletionPanel } from "./AccountDeletionPanel";
import { ItemDetails } from "./ItemDetails";
import { DeliveryStamp } from "./BoardMotion";
import { OrdersPage } from "./OrdersPage";
import { CollectionPage } from "./CollectionPage";
import { SeasonPage } from "./SeasonPage";
import { RankingPage } from "./RankingPage";
import { PageShell } from "./PageShell";
import { EnergyAdPanel } from "./EnergyAdPanel";
import { AccountPanel } from "./AccountPanel";
import { OrderGuide } from "./OrderGuide";
import { Market } from "./Market";
import { memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Label } from "./Controls";
import { HowToPlay } from "./PlayGuide";
import {
  city,
  name,
  orders,
  missingOrderProducer,
  needsEmergencyBoardSpace,
  producerCatalog as producers,
  product,
  type Action,
  type Save,
  type Result,
} from "../game/engine";
import { AchievementDetails } from "./Achievements";
import { ProducerDetails } from "./ProducerDetails";
import { CityAchievementsList, CityMap } from "./CityMap";
import { WorldAtlas } from "./WorldAtlas";
export type Page = {
  kind:
    | "ranking"
    | "cloud"
    | "account-deletion"
    | "collection"
    | "cities"
    | "town"
    | "season"
    | "market"
    | "profile"
    | "how-to-play"
    | "purchases"
    | "orders"
    | "order-guide"
    | "producer"
    | "info"
    | "energy"
    | "achievement"
    | "achievements";
  variant?: "producer" | "collection";
  index?: number;
  id?: string;
  itemID?: string;
  cityID?: string;
  accountDeleted?: boolean;
  purchaseSKU?: string;
  marketTab?: "energy" | "gems";
};
const titles = {
  ranking: ["Sıralama", "Leaderboard"],
  cloud: ["Bulut kaydı", "Cloud save"],
  "account-deletion": ["Hesabımı sil", "Delete my account"],
  collection: ["Koleksiyon", "Collection"],
  cities: ["Şehirler", "Cities"],
  town: ["Şehir", "Town"],
  market: ["Market", "Market"],
  profile: ["Hesap", "Account"],
  "how-to-play": ["Nasıl oynanır?", "How to play"],
  purchases: ["Satın Almalarım", "My purchases"],
  orders: ["Şehir İlanları", "Town orders"],
  "order-guide": ["Üretim Rehberi", "Production guide"],
  producer: ["Üretici", "Producer"],
  info: ["Eşya", "Item"],
  energy: ["Enerji al", "Get energy"],
  achievement: ["Başarı", "Achievement"],
  achievements: ["Başarılar", "Achievements"],
} as const;
export const Pages = memo(function Pages({
  language,
  page,
  save,
  width,
  height,
  close,
  dispatch,
  open,
  reduced,
  onInteract,
  presentationView,
  captureHeight,
  onBoard,
}: {
  language: string;
  page: Page;
  save: Save;
  width: number;
  height: number;
  close: () => void;
  dispatch: (a: Action) => Result | null;
  open: (p: Page) => void;
  reduced: boolean;
  onInteract: () => void;
  onBoard: () => void;
  presentationView?: string | null;
  captureHeight?: number;
}) {
  const showAlert = useGameAlert();
  const routeOffset = useRef(0);
  const cityView = useRef({ cityID: save.cityID, achievements: false });
  const [accountEditing, setAccountEditing] = useState(false);
  const [cityHeading, setCityHeading] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<{ id: string; tickets: number }>();
  useEffect(() => {
    if (!delivery) return;
    const timer = setTimeout(() => setDelivery(undefined), 750);
    return () => clearTimeout(timer);
  }, [delivery]);
  const [atlasOpen, setAtlasOpen] = useState(false);
  useEffect(() => {
    if (page.kind !== "cities") setAtlasOpen(false);
    if (page.kind !== "profile") setAccountEditing(false);
  }, [page.kind]);
  const showAtlas = atlasOpen || page.kind === "cities" && page.id === "atlas";
  const w = width - 16,
    c = city(save),
    p = producers[page.index ?? 0]!;
  const act = (a: Action) => dispatch(a);
  const backToAchievements = () =>
    open(
      page.cityID
        ? { kind: "achievements", cityID: page.cityID }
        : { kind: "cities" },
    );
  const erdapiSaveAvailable = useSyncExternalStore(accountAvailability.subscribe, accountAvailability.get);
  const isAchievements = page.kind === "achievements" ||
    (page.kind === "cities" && (cityHeading !== null || presentationView === "achievements"));
  const accountOwner = useSyncExternalStore(accountStore.subscribe, () => accountStore.get().user?.id);
  useEffect(() => {
    if (isAchievements && !presentationView && accountOwner && accountConfig.appHeader && accountAvailability.get() === null) {
      void fetchCloudSave(accountOwner).catch(() => {});
    }
  }, [isAchievements, presentationView, accountOwner]);
  const achievementSuffixColor = erdapiSaveAvailable === null ? "#ffffff" :
    erdapiSaveAvailable ? "#b7dda8" : "#efaaa5";
  if (page.kind === "season")
    return <CityThemeProvider cityID="city6"><SeasonPage season={save.season} language={language} reduced={reduced}
      dispatch={dispatch} close={close} width={width} height={height}
      footer={<CityNavigation language={language === "en" ? "en" : "tr"} active="season"
        onBoard={onBoard} open={open} />} /></CityThemeProvider>;
  return (
    <PageShell
      titleSuffixColor={isAchievements ? achievementSuffixColor : undefined}
      title={
        page.kind === "producer"
          ? page.variant === "collection"
            ? purchaseText("Ürün zinciri", "Item chain")
            : p.name
          : page.kind === "cities" &&
              (cityHeading || presentationView === "achievements")
            ? cityHeading ?? cityAchievementsTitle(name(save.cityID))
            : page.kind === "achievements"
              ? cityAchievementsTitle(name(page.cityID ?? save.cityID))
              : titles[page.kind][language === "en" ? 1 : 0]
      }
      width={width}
      height={height}
      reduced={reduced}
      onClose={() =>
        page.kind === "achievement" ? backToAchievements() : close()
      }
      routeKey={`${page.kind}:${page.variant ?? ""}:${page.id ?? page.index ?? ""}`}
      dimmed={page.kind === "achievement"}
      scroll={page.kind !== "cities" && page.kind !== "achievements" && page.kind !== "ranking"}
      footer={<>
        <CityNavigation language={language === "en" ? "en" : "tr"} active={page.kind} onBoard={onBoard} open={open} />
        {page.kind === "orders" && delivery && !reduced &&
          <DeliveryStamp key={delivery.id} tr={language === "tr"} tickets={delivery.tickets} top={-78} />}
      </>}
    >
      {page.kind === "ranking" && <RankingPage reduced={reduced} key={presentationView ?? page.id ?? "live"} save={save} language={language} preview={presentationView} initial={page.id} />}
      {page.kind === "town" && <CurrentCityPage save={save}
        onAchievements={() => open({ kind: "achievements", cityID: save.cityID })} />}
      {page.kind === "how-to-play" && <HowToPlay save={save} />}
      {page.kind === "cloud" && (
        <CloudSyncPanel onCancel={() => open({ kind: "profile" })} />
      )}
      {page.kind === "account-deletion" && (
        <AccountDeletionPanel
          onCancel={() => open({ kind: "profile" })}
          onDeleted={() => open({ kind: "profile", accountDeleted: true })}
        />
      )}
      {page.kind === "collection" && (
        <CollectionPage
          save={save}
          width={w - 32}
          onProducer={(index) =>
            open({ kind: "producer", index, variant: "collection" })
          }
        />
      )}
      {page.kind === "order-guide" && page.id && (
        <OrderGuide
          key={page.itemID ?? page.id}
          id={page.id}
          itemID={page.itemID}
          save={save}
          onBoard={close}
        />
      )}
      {page.kind === "producer" && (
        <ProducerDetails
          key={p.id}
          width={w - 32}
          variant={page.variant ?? "producer"}
          onProducer={() =>
            open({ kind: "producer", index: page.index, variant: "producer" })
          }
          producer={p}
          index={page.index ?? 0}
          save={save}
          dispatch={dispatch}
        />
      )}
      {page.kind === "orders" && (
        <OrdersPage
          save={save}
          onDeliver={(id) => {
            const result = act({ type: "deliver", id });
            if (result?.kind === "reward" && !reduced)
              setDelivery({ id, tickets: result.ticketsEarned ?? 0 });
          }}
          onGuide={(id, itemID) => {
            const order = orders(save).find((entry) => entry.id === id);
            const locked = order && missingOrderProducer(save, order);
            if (locked) open({ kind: "producer", index: producers.indexOf(locked) });
            else open({ kind: "order-guide", id, itemID });
          }}
        />
      )}
      {page.kind === "cities" && (
        <View testID="city-list-area" collapsable={false} style={{ flex: 1 }}>
          <CityMap
            onOpenAtlas={() => setAtlasOpen(true)}
            save={save}
            onAchievement={(id) => open({ kind: "achievement", id })}
            onClaim={(id) => act({ type: "claim-achievement", id })}
            initialView={() =>
              presentationView === "achievements"
                ? { cityID: save.cityID, achievements: true }
                : cityView.current
            }
            onViewChange={(cityID, achievements) => {
              cityView.current = { cityID, achievements };
              setCityHeading(
                achievements ? cityAchievementsTitle(name(cityID)) : null,
              );
            }}
            initialOffset={() => routeOffset.current}
            onOffsetChange={(y) => {
              routeOffset.current = y;
            }}
            onTravel={(id) => {
              const result = dispatch({ type: "travel", id });
              if (result?.kind === "tap") close();
            }}
            currentCity={save.cityID}
            onReturn={close}
            onInteract={onInteract}
          />
          {showAtlas && <WorldAtlas reduced={reduced} language={language === "en" ? "en" : "tr"} onClose={() => {
            setAtlasOpen(false);
            if (page.id === "atlas") open({ kind: "cities" });
          }} captureHeight={captureHeight} />}
        </View>
      )}
      {page.kind === "achievements" && (
        <CityAchievementsList
          onClaim={(id) => act({ type: "claim-achievement", id })}
          cityID={page.cityID ?? save.cityID}
          save={save}
          onAchievement={(id) =>
            open({
              kind: "achievement",
              id,
              cityID: page.cityID ?? save.cityID,
            })
          }
        />
      )}
      {page.kind === "achievement" && page.id && (
        <AchievementDetails
          id={page.id}
          save={save}
          dispatch={dispatch}
          onReturn={backToAchievements}
        />
      )}
      {page.kind === "profile" && (
        <AccountPanel
          accountDeleted={page.accountDeleted}
          purchaseSignIn={!!page.purchaseSKU}
          onClose={close}
          onEditRankingProfile={rankingBackendEnabled || rankingPreviewEnabled ? () => setAccountEditing(true) : undefined}
          save={save}
          dispatch={dispatch}
          onDeletion={() => open({ kind: "account-deletion" })}
          onPurchases={() => open({ kind: "purchases" })}
        />
      )}
      {page.kind === "profile" && (accountEditing || page.id === "account-edit") && (
        <RankingPage reduced={reduced} save={save} language={language} initial="edit"
          onCloseEditor={() => {
            setAccountEditing(false);
            if (page.id === "account-edit") open({ kind: "profile" });
          }} />
      )}
      {page.kind === "purchases" && (
        <PurchaseHistory
          language={language}
          onBack={() => open({ kind: "profile" })}
        />
      )}
      {page.kind === "info" &&
        (() => {
          const t = c.board[page.index ?? -1];
          return t ? (
            <ItemDetails
              itemID={t.item}
              onDiscard={needsEmergencyBoardSpace(save) ? () => {
                const itemName = product(t.item).name;
                showAlert(purchaseText("Tahtada yer aç", "Make space"), purchaseText(
                  `${itemName} kalıcı olarak kaldırılacak. Bir alan açılacak.`,
                  `${itemName} will be permanently removed to free one space.`,
                ), [
                  { text: purchaseText("Vazgeç", "Cancel"), style: "cancel" },
                  { text: purchaseText("Ürünü kaldır", "Remove item"), style: "destructive", onPress: () => {
                    const result = act({ type: "emergency-discard", index: page.index!, expectedID: t.id });
                    if (result?.kind === "tap") close();
                  } },
                ]);
              } : undefined}
              onProducer={() =>
                open({ kind: "producer", index: product(t.item).producer })
              }
            />
          ) : (
            <Label>
              Eşyayı seçmek için dokun. Birleştirmek için aynı eşyanın üzerine
              sürükle veya ona dokun.
            </Label>
          );
        })()}
      {page.kind === "energy" && (
        <EnergyAdPanel
          save={save}
          page
          onCancel={close}
          onBuy={(id) => {
            if (act({ type: "exchange", id })?.kind === "reward") close();
          }}
        />
      )}
      {page.kind === "market" && (
        <Market
          save={save}
          dispatch={dispatch}
          onEnergy={() => open({ kind: "energy" })}
          selectedSKU={page.purchaseSKU}
          initialTab={page.marketTab}
          onSignIn={(purchaseSKU) => open({ kind: "profile", purchaseSKU })}
        />
      )}
    </PageShell>
  );
});
