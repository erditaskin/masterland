import { isDeviceVitalsQA, startDeviceVitals } from "./state/deviceVitals";
import { startBoardProfile } from "./state/boardProfile";
import NetInfo from "@react-native-community/netinfo";
import { GameAlerts } from "./ui/GameAlerts";
import { useMenuNews } from "./ui/useMenuNews";
import { FairPlayback } from "./ui/FairMotion";
import { SeasonGuideCard } from "./ui/SeasonPage";
import { nextSeasonGuide } from "./game/season";
import { TicketRewardIcon } from "./ui/RewardAmounts";
import { warmUpIntervalMs } from "./game/orders/warmUp";
import { FrostpineSnowfall } from "./ui/FrostpineSnowfall";
import { FirstRunGuide } from "./ui/FirstRunGuide";
import { NotificationIntro } from "./ui/NotificationIntro";
import { boardCapacity, boardColumns } from "./game/grid";
import { PresentationPage } from "./ui/PresentationPage";
import { presentationRailOrders } from "./game/presentationFixture";
import { guideForProgress, type BoardGuide } from "./game/boardGuide";
import { BoardChrome } from "./ui/BoardChrome";
import { CityBackdrop, WalletHUD, GameNavigation, CityNavigation } from "./ui/GameChrome";
import { presentationReview, visualReviewCity } from "./ui/visualReview";
import { CityThemeProvider } from "./ui/CityThemeProvider";
import { useCloudSyncPrompt } from "./ui/useCloudSyncPrompt";
import { LaunchMessageModal, type LaunchTarget } from "./ui/LaunchMessageModal";
import { appConfig } from "./account/appConfig";
import { StorePurchases, useStorePurchases } from "./account/StorePurchases";
import { startCloudSync } from "./account/cloudSync";
import { mergeTargets } from "./game/boardInput";
import { createBoardActivity, IdleHint, WhileIdle } from "./ui/IdleHint";
import { cuts } from "./ui/workbenchArt";
import { localRankingBackend, accountConfig, fetchProgressGeneration, setProgressGeneration } from "./account/client";
import { accountStore } from "./account/auth";
import { adsConfig, energyAds } from "./ads/service";
import { I18nText as Text } from "./ui/I18nText";
import { languageStore } from "./i18n/locale";
import { loadLanguage, setLanguage } from "./i18n/preferences";
import { RewardCelebration } from "./ui/RewardCelebration";
import {
  testModeEnabled,
  testFlightBeta,
  productionRelease,
} from "./game/testMode";
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AccessibilityInfo,
  AppState,
  BackHandler,
  PixelRatio,
  Linking,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { Asset } from "expo-asset";
import { LaunchScreen } from "./ui/LaunchScreen";
import * as SplashScreen from "expo-splash-screen";
import { useGameAudio } from "./ui/useGameAudio";
import { reminders } from "./notifications/reminders";
import { Board } from "./ui/Board";
import { prioritizeOrderProgress } from "./ui/orderRail";
import { orderProgress, ticketHighlights } from "./game/orderProgress";
import { useReadyPulse } from "./ui/ReadyGlow";
import { cellCenter, orderStrip, orderSlot, producerSlot, fitReferenceBoard } from "./ui/layout";
import type { Arrival } from "./ui/flightPath";
import type { FocusRect } from "./ui/GuideSpotlight";
import { BoardFrameSample, WorkbenchTour } from "./ui/BoardFrameSample";
import { PrepareAppleButton } from "./ui/ProviderButton";
import { PowerMenu, type PowerAnchor } from "./ui/PowerMenu";
import { Label, ActionButton } from "./ui/Controls";
import { Pages, type Page } from "./ui/Pages";
import { art, fonts } from "./ui/theme";
import { pageInk, pageSurface } from "./ui/pageTheme";
import { gameStore } from "./state/store";
import {
  energyCap,
  energyDeadline,
  city,
  cityProducers,
  canFinishOnboarding,
  count,
  name,
  orders,
  missingOrderProducer,
  producerCatalog,
  producerCatalog as producers,
  product,
  type Action,
  type Result,
} from "./game/engine";
function boardPresentation(view: string | null): string | null {
  if (!view) return null;
  if (view.startsWith("reveal-")) return view;
  return ["board-two", "board-mixed", "badinca", "yalikoru", "demirdere", "ipekyolu", "manespring", "stargate", "undercity", "treasurebay"].includes(view)
    ? view
    : "board";
}
function presentationPage(view: string): Page | null {
  if (view.startsWith("reveal-")) return null;
  if (view === "ranking-board") return null;
  if (view.startsWith("ranking")) return { kind: "ranking" };
  if (
    view === "board" ||
    view === "board-two" ||
    view === "board-mixed" ||
    view === "badinca" ||
    view === "yalikoru" ||
    view === "demirdere" ||
    view === "ipekyolu" ||
    view === "manespring" ||
    view === "stargate" ||
    view === "undercity" ||
    view === "treasurebay"
  )
    return null;
  if (view === "item") return { kind: "info", index: 7 };

  if (view.startsWith("account-")) return { kind: "profile" };
  if (view === "cloud-choice") return { kind: "cloud" };
  if (view === "collection-chain")
    return { kind: "producer", index: 0, variant: "collection" };
  if (view === "producer-cooldown") return { kind: "producer", index: 0 };
  if (view === "achievements") return { kind: "cities" };
  if (view === "order-guide")
    return { kind: "order-guide", id: "presentation-order" };
  if (view === "achievement")
    return { kind: "achievement", id: "achievement3" };
  return {
    kind: view as "collection" | "market" | "cities" | "energy" | "orders",
  };
}
void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: true, duration: 180 });
const startupAssets = [
  require("../assets/art/masterland-castle-splash.png"),
  cuts.board[0],
  cuts.hud[0],
  cuts.ticket[0],
  cuts.base3[0],
  art.icons,
];
function Game({
  themeCityID,
  onPreviewTheme,
}: {
  themeCityID: string;
  onPreviewTheme: (id: string | null) => void;
}) {
  useEffect(() => startCloudSync(), []);
  useCloudSyncPrompt();
  const [presentation, setPresentation] = useState<string | null>(null);
  const [vitalsRecording, setVitalsRecording] = useState(false);
  const language = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.get,
  );
  useEffect(() => {
    void loadLanguage().catch(() => undefined);
  }, []);
  const snapshot = useSyncExternalStore(gameStore.subscribe, gameStore.get),
    { save, ready, error, result, revision, review, tutorialPractice } = snapshot;
  useEffect(() => {
    if (!testModeEnabled || process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL !== "local" || !ready || !review) return;
    if (presentation === "reveal-create-profile-quiet") return startBoardProfile("quiet");
    if (presentation === "reveal-create-profile-animation") return startBoardProfile("animation");
    if (presentation === "reveal-create-profile-disk") return startBoardProfile("disk");
    if (presentation === "reveal-create-profile-no-snow") return startBoardProfile("no-snow");
    if (presentation === "reveal-create-profile-no-sparks") return startBoardProfile("no-sparks");
    if (presentation === "reveal-create-profile-no-grow") return startBoardProfile("no-grow");
  }, [presentation, ready, review, save.cityID]);
  useEffect(() => {
    if (
      testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" &&
      ready && review && presentation === "reveal-create" && save.cityID === "city6"
    ) {
      const stop = startDeviceVitals(() => setVitalsRecording(true));
      return () => {
        stop?.();
        setVitalsRecording(false);
      };
    }
  }, [presentation, ready, review, save.cityID]);
  const notificationSettings = useSyncExternalStore(reminders.subscribe, reminders.get);
  useEffect(() => reminders.start(), []);
  useEffect(() => {
    if (!ready) return;
    if (!review || (testModeEnabled && adsConfig.testAds))
      void energyAds.start();
  }, [ready, review]);
  useEffect(() => {
    if (!ready || review || !accountConfig.enabled) return;
    let disposed = false;
    const ensureOnlineGuest = () => {
      void accountStore.start().then(async () => {
        if (!disposed && !accountStore.get().user) await accountStore.ensureGuest();
      });
    };
    const unsubscribe = NetInfo.addEventListener((network) => {
      if (network.isConnected && network.isInternetReachable !== false) ensureOnlineGuest();
    });
    if (localRankingBackend) ensureOnlineGuest();
    return () => { disposed = true; unsubscribe(); };
  }, [ready, review]);
  const { width, height: windowHeight } = useWindowDimensions();
  const safeInsets = useSafeAreaInsets();
  const reelsCapture = testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local"
    && process.env.EXPO_PUBLIC_REELS_CAPTURE === "true" && presentation?.startsWith("reveal-") === true;
  const height = reelsCapture ? Math.min(windowHeight, width * 16 / 9) : windowHeight;
  const captureTop = reelsCapture ? (windowHeight - height) / 2 : 0;
  const insets = reelsCapture ? { ...safeInsets, top: 20, bottom: 12 } : safeInsets;
  const [page, setPage] = useState<Page | null>(null),
    [selected, setSelected] = useState<number | null>(null),
    [guideTarget, setGuideTarget] = useState<{ id: string }>(),
    [powerMenu, setPowerMenu] = useState<PowerAnchor | null>(null),
    [reduced, setReduced] = useState(false),
    [hiddenToastRevision, setHiddenToastRevision] = useState(-1),
    [assetsReady, setAssetsReady] = useState(false),
    [assetError, setAssetError] = useState(false),
    [assetAttempt, setAssetAttempt] = useState(0),
    [launchPreview, setLaunchPreview] = useState(false);
  const news = useMenuNews(save, page, ready, review);
  const [boardInput] = useState(createBoardActivity);
  const lastOrderDeliveryAt = useRef(0);
  const playAudio = useGameAudio(save.sound);
  const uiSound = useCallback(() => playAudio("tap"), [playAudio]);
  const open = useCallback(
      (p: Page) => {
        if (gameStore.get().tutorialPractice && p.kind !== "producer") return;
        uiSound();
        setPowerMenu(null);
        startTransition(() => {
          setPage(p);
          setPresentation(boardPresentation);
        });
      },
      [uiSound],
    ),
    close = useCallback(() => {
      uiSound();
      setPage(null);
      setPresentation(boardPresentation);
    }, [uiSound]),
    boardTab = useCallback(() => {
      uiSound();
      setPage(null);
      setSelected(null);
      setPresentation(boardPresentation);
    }, [uiSound]);
  const navigateLaunchMessage = useCallback((target: LaunchTarget) => {
    if (target === "ranking-profile") open({ kind: "profile", id: "account-edit" });
    else if (target === "atlas") open({ kind: "cities", id: "atlas" });
    else open({ kind: target });
  }, [open]);
  const store = useStorePurchases();
  const resumeSKU = page?.kind === "profile" ? page.purchaseSKU : undefined;
  const purchaseReady = store?.ready;
  useEffect(() => {
    if (!resumeSKU || !purchaseReady) return;
    const timer = setTimeout(() => {
      setPage((current) => current?.kind === "profile" && current.purchaseSKU === resumeSKU
        ? { kind: "market", purchaseSKU: resumeSKU }
        : current);
    }, 0);
    return () => clearTimeout(timer);
  }, [resumeSKU, purchaseReady]);
  const dismissReward = useCallback(() => {
    const notice = gameStore.get().save.rewardQueue?.[0];
    if (notice) gameStore.dispatch({ type: "dismiss-reward", id: notice.id });
  }, []);
  const dispatch = useCallback((action: Action) => {
    return gameStore.dispatch(action);
  }, []);
  const showPowerMenu = useCallback(
    (anchor: PowerAnchor) => {
      uiSound();
      setPowerMenu({ ...anchor, y: anchor.y - captureTop });
      if (!gameStore.get().save.powerHintSeen) gameStore.dispatch({ type: "power-hint-seen" });
    },
    [uiSound, captureTop],
  );
  useEffect(() => {
    let mounted = true;
    void Asset.loadAsync(startupAssets).then(
      () => { if (mounted) setAssetsReady(true); },
      () => { if (mounted) setAssetError(true); },
    );
    return () => {
      mounted = false;
    };
  }, [assetAttempt]);
  useEffect(() => {
    if (accountConfig.enabled && !localRankingBackend)
      gameStore.configureGeneration({ fetch: fetchProgressGeneration, confirm: setProgressGeneration });
    let receivedURL = false;
    void Linking.getInitialURL().then(async (incoming) => {
      if (
        !incoming && testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" &&
        await isDeviceVitalsQA()
      ) incoming = "masterland-reveal://presentation-review/reveal-create";
      if (receivedURL) return;
      const url = incoming ? incoming.split(/[?#]/)[0] : null;
      onPreviewTheme(
        visualReviewCity(
          incoming,
          testModeEnabled,
          process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
        ),
      );
      const presentation = presentationReview(
        incoming,
        testModeEnabled,
        process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
      );
      setPresentation(presentation);
      if (presentation) {
        if (presentation.startsWith("reveal-") || presentation === "undercity" || presentation === "treasurebay") void setLanguage(incoming?.endsWith("?lang=en") ? "en" : "tr").catch(() => undefined);
        setSelected(null);
        setPage(presentationPage(presentation));
        return gameStore.load(
          presentation === "storage-board-full"
            ? "presentation-full"
            : "presentation",
          presentation,
        );
      }
      const rankingRoute = localRankingBackend ? /^masterland:\/\/ranking-local(?:\/(mine|profile|edit|edit-keyboard|account|account-edit))?$/.exec(url ?? "") : null;
      if (rankingRoute) {
        const target = rankingRoute[1];
        setPage(target?.startsWith("account") ? { kind: "profile", id: target } : { kind: "ranking", id: target });
      }
      const arcCity = /^masterland:\/\/arc-qa(?:\/(city[1-6]|rescue|season(?:-low|-300)?))?$/.exec(url ?? "");
      const mode =
        testFlightBeta || productionRelease
          ? "normal"
          : testModeEnabled && arcCity ? "arc-qa"
          : testModeEnabled && url?.includes("milestone-review")
            ? "milestone"
            : url?.includes("review")
              ? "review"
              : url?.includes("qa-reset")
                ? "qa"
                : "normal";
      setLaunchPreview(
        !testFlightBeta &&
          !productionRelease &&
          Boolean(url?.includes("loading-review")),
      );
      setSelected(mode === "review" ? 0 : null);
      if (mode === "arc-qa" && arcCity?.[1] === "season-300") setPage({ kind: "season" });
      return gameStore.load(mode, arcCity?.[1]);
    });
    const sub = Linking.addEventListener("url", ({ url: incoming }) => {
      receivedURL = true;
      const url = incoming.split(/[?#]/)[0]!;
      const rankingRoute = localRankingBackend ? /^masterland:\/\/ranking-local(?:\/(mine|profile|edit|edit-keyboard|account|account-edit))?$/.exec(url) : null;
      if (rankingRoute) {
        const target = rankingRoute[1];
        setPage(target?.startsWith("account") ? { kind: "profile", id: target } : { kind: "ranking", id: target });
        return;
      }

      if (
        testFlightBeta ||
        productionRelease ||
        url.startsWith("masterland://auth/")
      )
        return;
      const presentation = presentationReview(
        incoming,
        testModeEnabled,
        process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
      );
      setPresentation(presentation);
      if (presentation) {
        if (presentation.startsWith("reveal-") || presentation === "undercity" || presentation === "treasurebay") void setLanguage(incoming?.endsWith("?lang=en") ? "en" : "tr").catch(() => undefined);
        onPreviewTheme(null);
        setSelected(null);
        setPage(presentationPage(presentation));
        void gameStore.load(
          presentation === "storage-board-full"
            ? "presentation-full"
            : "presentation",
          presentation,
        );
        return;
      }
      onPreviewTheme(
        visualReviewCity(
          incoming,
          testModeEnabled,
          process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL,
        ),
      );
      const arcCity = /^masterland:\/\/arc-qa(?:\/(city[1-6]|rescue|season(?:-low|-300)?))?$/.exec(url);
      if (testModeEnabled && arcCity) {
        setPage(arcCity[1] === "season-300" ? { kind: "season" } : null);
        setSelected(null);
        void gameStore.load("arc-qa", arcCity[1]);
      } else if (testModeEnabled && url.includes("milestone-review")) {
        setPage(null);
        setSelected(null);
        void gameStore.load("milestone");
      } else if (url.includes("review")) {
        setLaunchPreview(url.includes("loading-review"));
        setPage(null);
        setSelected(0);
        void gameStore.load("review");
      } else if (url.includes("qa-reset")) {
        setPage(null);
        setSelected(null);
        void gameStore.load("qa");
      }
    });
    return () => sub.remove();
  }, [onPreviewTheme]);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void gameStore.refreshGeneration().then(() => gameStore.dispatch({ type: "tick" }));
      }
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (store?.status === "waiting") return true;
      if (page) {
        close();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [page, close, store?.status]);
  useEffect(() => {
    if (!ready) return;
    const c = city(save),
      next = [
        save.warmUp?.cards.length ? save.warmUp.openedAt + warmUpIntervalMs : Infinity,
        save.stamina < energyCap(save)
          ? energyDeadline(save, 1)
          : Infinity,
        ...Object.values(c.batches).map((b) =>
          b.readyAt > 0 ? b.readyAt : Infinity,
        ),
      ].reduce((a, b) => Math.min(a, b), Infinity);
    if (!Number.isFinite(next)) return;
    const timer = setTimeout(
      () => gameStore.dispatch({ type: "tick" }),
      Math.max(25, next - Date.now() + 10),
    );
    return () => clearTimeout(timer);
  }, [ready, save]);
  useEffect(() => {
    if (!result?.message && result?.kind !== "merge") return;
    const timer = setTimeout(
      () => setHiddenToastRevision(revision),
      result.kind === "blocked" ? 2400 : result.kind === "reward" ? 1400 : 850,
    );
    return () => clearTimeout(timer);
  }, [result, revision]);
  const lastGold = useRef(save.gold);
  const celebration = save.rewardQueue?.[0];
  const celebrationID = celebration?.kind === "achievement" || celebration?.kind === "level" ? celebration.id : undefined;
  const lastCelebration = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (celebrationID === lastCelebration.current) return;
    lastCelebration.current = celebrationID;
    if (celebrationID) playAudio("achievement");
  }, [celebrationID, playAudio]);
  useEffect(() => {
    const goldChanged = lastGold.current !== save.gold;
    lastGold.current = save.gold;
    if (!result) return;
    if (goldChanged && result.kind !== "blocked") playAudio("gold");
    if (!goldChanged || result.kind === "produce" || result.kind === "merge") playAudio(result.kind);
  }, [result, revision, playAudio, save.gold]);
  useEffect(() => {
    if (error) SplashScreen.hide();
  }, [error]);
  const toast = revision !== hiddenToastRevision ? (result?.message ?? "") : "";
  const select = useCallback(
    (i: number) => {
      const s = gameStore.get().save;
      if (i >= 0 && city(s).board[i]) uiSound();
      setSelected(i >= 0 && city(s).board[i] ? i : null);
    },
    [uiSound],
  );
  const info = useCallback(
    (i: number) => {
      setSelected(i);
      open({ kind: "info", index: i });
    },
    [open],
  );
  const move = useCallback(
    (from: number, to: number, expected: string): Result | null => {
      const current = gameStore.get().save;
      if (city(current).board[from]?.id !== expected) return null;
      const r = gameStore.dispatch({ type: "move", from, to });
      if (r?.kind === "merge" || r?.kind === "move") setSelected(to);
      const a = city(current).board[from],
        b = city(current).board[to];
      if (r?.kind === "blocked" && a && b && a.item === b.item && from !== to) {
        const p = product(a.item),
          producer = producers[p.producer]!;
        const next = producer.products[p.tier];
        if (next && !city(current).opened.includes(next.id)) {
          open({ kind: "producer", index: p.producer });
        } else if (!next) {
          open({ kind: "info", index: from });
        }
      }
      return r;
    },
    [open],
  );
  const tapCell = useCallback(
    (i: number) => {
      const board = city(gameStore.get().save).board;
      const source = selected === null ? null : board[selected];
      if (source && selected !== i && board[i]?.item === source.item) {
        move(selected!, i, source.id);
      } else {
        select(i);
      }
    },
    [selected, move, select],
  );
  const deliverOrder = useCallback(
    (id: string) => {
      const current = gameStore.get().save;
      const order = orders(current).find((o) => o.id === id);
      if (!order) return;
      const locked = missingOrderProducer(current, order);
      if (locked) {
        open({ kind: "producer", index: producerCatalog.indexOf(locked) });
        return;
      }
      if (
        order.requirements.every(
          (r) => count(current, r.item_id) >= r.quantity,
        )
      ) {
        const outcome = dispatch({ type: "deliver", id });
        if (outcome?.kind === "reward")
          lastOrderDeliveryAt.current = Date.now();
        return outcome;
      } else if (Date.now() - lastOrderDeliveryAt.current > 400)
        open({ kind: "order-guide", id });
    },
    [dispatch, open],
  );
  const top = Math.max(insets.top, 20);
  const pixelRatio = PixelRatio.get();
  const columns = boardColumns(save.cityID);
  const layout = useMemo(
    () => fitReferenceBoard(width, height, top, insets.bottom, pixelRatio, themeCityID, columns),
    [width, height, top, insets.bottom, pixelRatio, themeCityID, columns],
  );
  const { frameInset, boardTop } = layout,
    cellWidth = layout.cellWidth,
    cellHeight = layout.cellHeight,
    bw = layout.boardWidth;
  const rawBoard = city(save).board;
  const capacity = boardCapacity(save.cityID);
  const activeBoard = useMemo(
    () => rawBoard.slice(0, capacity),
    [rawBoard, capacity],
  );
  const activeProgress = useMemo(
    () =>
      presentation === "board-mixed"
        ? orderProgress(presentationRailOrders(3, true), save)
        : presentation === "board" || presentation === "board-two"
          ? orderProgress(presentationRailOrders(presentation === "board-two" ? 2 : 3), save)
          : prioritizeOrderProgress(orders(save), save),
    [save, presentation],
  );
  const [ticketPage, setTicketPage] = useState(0);
  const strip = useMemo(
    () => orderStrip(layout, activeProgress.map((entry) => entry.requirements.length)),
    [layout, activeProgress],
  );
  const highlights = useMemo(() => {
    const left = strip.offsets[ticketPage] ?? 0;
    const visible = activeProgress.filter((_, i) => {
      const slot = strip.slots[i]!;
      const center = slot.left + slot.width / 2;
      return center >= left && center <= left + layout.rail.width;
    });
    return ticketHighlights(visible, activeBoard);
  }, [layout, strip, ticketPage, activeProgress, activeBoard]);
  const activeOrders = useMemo(
    () => activeProgress.map(({ order }) => order),
    [activeProgress],
  );
  const isPresentationPage = presentation !== null && [
    "account-guest", "account-error", "account-registered", "cloud-choice",
    "account-deletion", "energy", "orders", "order-guide", "producer-cooldown",
    "achievement",
  ].includes(presentation);
  const guideStep = save.onboarding;
  const showNotificationIntro = ready && !review && guideStep === "welcome" &&
    !notificationSettings.hasPreference && notificationSettings.permission === "requestable";
  const seasonGuide = nextSeasonGuide(save.season);
  const guide = useMemo(() => guideForProgress(
    review && !tutorialPractice ? { ...save, onboarding: "done" } : save,
    activeProgress, selected, language,
  ), [save, activeProgress, selected, language, review, tutorialPractice]);
  const mergedItem = result?.kind === "merge" && revision !== hiddenToastRevision &&
    result.to === selected && selected !== null ? activeBoard[selected]?.item : undefined;
  const showGuideFeedback = !page && (!guideStep || guideStep === "done") &&
    (!!mergedItem || (!!toast && (result?.kind === "reward" || result?.kind === "unlock")));
  const boardGuide: BoardGuide = showGuideFeedback
    ? mergedItem
      ? {
          key: mergedItem === "frostpine-item-1-2" ? "guide.frostpine.snowmanBody.merged" : "guide.action.merged",
          itemID: mergedItem, params: { item: product(mergedItem).name },
        }
      : { ...guide, key: "guide.action.feedback", params: { message: toast, ticketsEarned: result?.ticketsEarned ?? 0 }, orderID: undefined }
    : guide;
  const guideProducts = cityProducers(save)[0]?.products;
  const firstGuideItem = guideProducts?.[0]?.id;
  const showPowerHint = ["city1", "city6"].includes(save.cityID) && (guideStep === undefined || guideStep === "done") && !save.powerHintSeen && !!guideProducts?.[1] && save.discoveries.includes(guideProducts[1].id);
  const matchingWheat = guideStep === "merge"
    ? activeBoard.flatMap((tile, i) => tile?.item === firstGuideItem ? [i] : []).slice(0, 2)
    : [];
  const waitingForPair = guideStep === "merge" && matchingWheat.length < 2;
  const tutorialArc = guideStep === "deliver" && save.cityID === "city6" ? city(save).arc : undefined;
  const tutorialGate = tutorialArc?.cards.find((card) => card.purpose === "gate");
  const tutorialOrder = tutorialGate ?? (tutorialArc?.stage === 2 && tutorialArc.entered.length > 1
    ? tutorialArc.cards.find((card) => card.requirements.length === 1 && card.requirements.some(({ item_id, quantity }) => item_id === guideProducts?.[1]?.id && quantity === 1))
    : tutorialArc?.cards[0]);
  const tutorialProducerIndex = tutorialGate ? cityProducers(save).findIndex((producer) => producer.id === tutorialGate.producerID) : 0;
  const lockedTutorialGate = !!tutorialGate && !city(save).owned.includes(tutorialGate.producerID!);
  const waitingForOrder = guideStep === "deliver" && (tutorialOrder
    ? !tutorialOrder.requirements.every(({ item_id, quantity }) => count(save, item_id) >= quantity)
    : !activeProgress.some((entry) => entry.ready));
  const guideOrderNeedsWheat = waitingForOrder && activeOrders.some((order) =>
    order.requirements.every((requirement) =>
      count(save, requirement.item_id) + (requirement.item_id === firstGuideItem ? 1 : 0) >= requirement.quantity,
    ),
  );
  const groups = cityProducers(save);
  const focus = producerSlot(layout, Math.max(0, tutorialProducerIndex), groups.length);
  const producerFocus: FocusRect = [focus.left, focus.top, focus.width, focus.height];
  let arrival: (Arrival & { tileID: string }) | undefined;
  if (result?.to !== undefined && (result.kind === "produce" || result.kind === "merge")) {
    const tile = activeBoard[result.to];
    if (tile && !reduced && !save.reducedMotion) {
      const producer = producerCatalog[product(tile.item).producer];
      const index = producer ? groups.indexOf(producer) : -1;
      if (index >= 0) {
        const slot = producerSlot(layout, index, groups.length);
        const target = cellCenter(layout, result.to);
        arrival = {
          kind: result.kind,
          tileID: tile.id,
          x: slot.left + slot.width / 2 - target.x,
          y: slot.top + slot.height * 0.48 - target.y,
        };
      }
    }
  }
  let guideFocus: FocusRect[] = [];
  if (guideStep === "produce" || waitingForPair || guideOrderNeedsWheat || showPowerHint || lockedTutorialGate || (waitingForOrder && (tutorialGate || tutorialArc?.stage === 1))) {
    guideFocus = [producerFocus];
  } else if (guideStep === "deliver" && !waitingForOrder) {
    const { rail } = layout;
    const slot = strip.slots[0] ?? orderSlot(layout, 0, activeOrders.length);
    guideFocus = [[rail.left + slot.left, rail.top, slot.width, rail.height]];
  } else if (matchingWheat.length === 2) {
    const columns = boardColumns(save.cityID);
    guideFocus = matchingWheat.map((i) => [
      layout.boardLeft + frameInset + (i % columns) * cellWidth,
      boardTop + frameInset + Math.floor(i / columns) * cellHeight,
      cellWidth,
      cellHeight,
    ]);
  }
  const selectedMatches = useMemo(() => mergeTargets(activeBoard, selected), [activeBoard, selected]);
  const boardPulseTrigger = useMemo(
    () => JSON.stringify([...highlights.ready].sort()),
    [highlights],
  );
  const readyPulse = useReadyPulse(
    !page && highlights.ready.size > 0,
    reduced || save.reducedMotion,
    boardPulseTrigger,
    3,
    true,
  );
  if (
    (!ready && (store?.status !== "waiting" || !!error)) ||
    !assetsReady ||
    assetError ||
    launchPreview
  )
    return (
      <LaunchScreen
        cityID={ready ? save.cityID : undefined}
        progress={(Number(assetsReady) + Number(ready)) / 2}
        error={
          error ??
          (assetError ? "Görseller yüklenemedi. Uygulamayı yeniden aç." : null)
        }
        reduced={reduced || save.reducedMotion}
        preview={launchPreview}
        onContinue={() => setLaunchPreview(false)}
        onRetry={() => {
          if (assetError) {
            setAssetError(false);
            setAssetAttempt((n) => n + 1);
          } else gameStore.retry();
        }}
      />
    );
  const pageSample = page?.kind === "season" && save.season?.pending
    ? "page-chest" : page && presentation === "reveal-workbench" ? "page-" + page.kind : null;
  return (
    <View
      style={reelsCapture ? { position: "absolute", top: captureTop, width, height, overflow: "hidden" } : { flex: 1 }}
      onLayout={() => requestAnimationFrame(() => SplashScreen.hide())}
    >
      {presentation === "reveal-workbench-tour" && testModeEnabled &&
        process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" && review && (
          <WorkbenchTour open={open} back={boardTab} move={move} />
        )}
      {pageSample && testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" && review &&
        <BoardFrameSample key={pageSample} view={pageSample} input={boardInput} />}
      {!page && testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" && review &&
        (presentation === "reveal-create-profile-animation" || presentation === "reveal-create" || presentation === "reveal-workbench" ||
          presentation === "reveal-workbench-input" || presentation === "reveal-merge" ||
          presentation === "reveal-orders" || presentation === "stargate") &&
        <BoardFrameSample key={presentation} view={presentation} input={boardInput} />}
      {vitalsRecording && (
        <View pointerEvents="none" style={{ position: "absolute", zIndex: 20, top: insets.top + 2, alignSelf: "center", borderRadius: 8, paddingHorizontal: 7, backgroundColor: "#163c35" }}>
          <Text style={{ color: "#fff5d9", fontSize: 11 }}>{language === "tr" ? "QA · Kayıt aktif" : "QA · Recording"}</Text>
        </View>
      )}
      {page?.kind === "season" && themeCityID !== "city6"
        ? <CityThemeProvider cityID="city6"><CityBackdrop layout={layout} /></CityThemeProvider>
        : <CityBackdrop layout={layout} />}
      {themeCityID === "city6" && !isPresentationPage &&
        presentation !== "reveal-create-profile-no-snow" &&
        !reduced && !save.reducedMotion && (
        <FrostpineSnowfall width={width} height={height} paused={!!page} />
      )}
      <FairPlayback layout={layout} sequence={page?.kind === "season" ? save.season?.pending?.sequence : undefined}>
      <View
        pointerEvents="auto"
        style={StyleSheet.absoluteFill}
        onTouchStart={boardInput.start}
        onTouchEnd={boardInput.end}
        onTouchCancel={boardInput.end}
      >
        <WalletHUD
          save={save}
          layout={layout}
          showTools={!page}
          open={open}
        />
        {/* Keep the board mounted across menus. A hidden layer has no input or running clocks. */}
        <View
          pointerEvents={page ? "none" : "box-none"}
          accessibilityElementsHidden={!!page}
          importantForAccessibility={page ? "no-hide-descendants" : "auto"}
          style={[StyleSheet.absoluteFill, page && { opacity: 0 }]}
        >
          <View
            style={{
              position: "absolute",
              top: boardTop,
              left: layout.boardLeft,
            }}
          >
            <Board
              key={themeCityID}
              readyOrderItems={highlights.ready}
              partialOrderItems={highlights.partial}
              readyPulse={readyPulse}
              animateReadyIcons={presentation !== "reveal-create-profile-no-grow"}
              board={activeBoard}
              arrival={arrival}
              columns={boardColumns(save.cityID)}
              language={language}
              cellWidth={cellWidth}
              cellHeight={cellHeight}
              frameInset={frameInset}
              selected={page ? null : selected}
              selectedMatches={selectedMatches}
              paused={!!page}
              reduced={reduced || save.reducedMotion}
              onSelect={select}
              onTap={tapCell}
              onMove={move}
              onInfo={info}
            />
            <IdleHint
              key={save.cityID}
              save={save}
              orders={activeOrders}
              reduced={reduced || save.reducedMotion}
              enabled={
                !page && selectedMatches.length === 0 && presentation !== "reveal-workbench-still" &&
                (review && !tutorialPractice || !guideStep || guideStep === "done") &&
                !powerMenu &&
                !save.rewardQueue?.length
              }
              input={boardInput}
              cell={cellWidth}
              cellHeight={cellHeight}
              inset={frameInset}
              width={bw}
            />
          </View>
          <BoardChrome
            key={save.cityID + String(presentation)}
            language={language}
            layout={layout}
            save={save}
            progress={activeProgress}
            strip={strip}
            paused={!!page}
            pageIndex={ticketPage}
            onPage={setTicketPage}
            guideTarget={guideTarget}
            dispatch={dispatch}
            open={open}
            onPowerOpen={showPowerMenu}
            onDeliver={deliverOrder}
            profileDelivery={testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" && review
              ? presentation === "reveal-workbench-series" ? "series"
                : presentation === "reveal-workbench-delivery" ? "single" : undefined
              : undefined}
            hideProducerSparks={presentation === "reveal-create-sparks-off" || presentation === "reveal-create-profile-no-sparks"}
            reduced={reduced || !!save.reducedMotion}
          />
        </View>
      </View>
      {presentation && isPresentationPage ? (
        <PresentationPage
          key={presentation}
          view={presentation}
          save={save}
          width={width}
          height={height}
          close={close}
          dispatch={dispatch}
          footer={<CityNavigation language={language} active={presentation} open={open} onBoard={boardTab} />}
        />
      ) : (
        page && (
          <Pages
            language={language}
            page={page}
            save={save}
            width={width}
            height={height}
            close={close}
            dispatch={dispatch}
            open={open}
            reduced={reduced || save.reducedMotion}
            onInteract={uiSound}
            presentationView={presentation}
            captureHeight={reelsCapture ? height : undefined}
            onBoard={boardTab}
          />
        )
      )}
      </FairPlayback>
      {!page && !isPresentationPage && (
        <GameNavigation key={save.cityID}
          news={news}
          save={save}
          layout={layout}
          showHint={showGuideFeedback || selected !== null}
          open={open}
          language={language}
          guide={boardGuide}
          onGuide={(id) => setGuideTarget({ id })}
        />
      )}
      {powerMenu && !page && (
        <PowerMenu
          anchor={powerMenu}
          width={width}
          height={height}
          save={save}
          dispatch={dispatch}
          close={() => setPowerMenu(null)}
          details={() => open({ kind: "producer", index: powerMenu.index })}
        />
      )}
      {!!toast && !showGuideFeedback && (page || result?.kind !== "produce") && (
        <View
          pointerEvents="none"
          testID="actionFeedback"
          accessible
          accessibilityRole="alert"
          accessibilityLabel={toast}
          style={{
            position: "absolute",
            top: page ? top + 80 : top + 39,
            left: 50,
            right: 50,
            alignItems: "center",
          }}
        >
          <View
            style={{
              ...pageSurface.navy,
              flexDirection: "row", alignItems: "center", gap: 4,
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            {!!result?.ticketsEarned && <TicketRewardIcon size={19} />}
            <Label size={11} style={{ textAlign: "center", flexShrink: 1 }}>
              {toast}
            </Label>
          </View>
        </View>
      )}
      {!!error && (
        <View
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: insets.bottom + 62,
            ...pageSurface.danger,
            padding: 8,
            borderRadius: 8,
          }}
        >
          <Label>{error}</Label>
          <ActionButton text="Tekrar dene" onPress={gameStore.retry} />
        </View>
      )}
      {showNotificationIntro && (
        <NotificationIntro
          reduced={reduced || save.reducedMotion}
          error={notificationSettings.error}
          onChoose={reminders.completeIntro}
        />
      )}
      {!showNotificationIntro && (!review || tutorialPractice) && !page && (!save.rewardQueue?.[0] || save.rewardQueue[0].kind === "discovery") && !powerMenu && (
        <FirstRunGuide
          cityID={save.cityID}
          step={guideStep}
          canFinish={canFinishOnboarding(save) || Boolean(tutorialPractice)}
          practice={Boolean(tutorialPractice)}
          focus={guideFocus}
          waitingForPair={waitingForPair}
          waitingForOrder={waitingForOrder}
          orderNeedsWheat={guideOrderNeedsWheat}
          frostpineLesson={tutorialArc ? lockedTutorialGate ? "unlock" : tutorialGate ? waitingForOrder ? "spice" : "deliver" : tutorialArc.opening === 1 && waitingForOrder ? "pair" : undefined : undefined}
          gift={save.welcomeEnergy === "pending" ? "welcome" : save.christmasEnergy === "pending" ? "christmas" : undefined}
          powerHint={showPowerHint}
          top={top + 4}
          reduced={reduced || save.reducedMotion}
          dispatch={dispatch}
          openEnergy={() => open({ kind: "energy" })}
          openAccount={() => open({ kind: "profile" })}
        />
      )}
      {!review && !page && !powerMenu && !save.rewardQueue?.length &&
        (!guideStep || guideStep === "done") && seasonGuide && (
        <WhileIdle input={boardInput}>
          <View style={{ position: "absolute", left: 12, right: 12, bottom: insets.bottom + 70 }}>
            <SeasonGuideCard tr={language === "tr"} step={seasonGuide}
              dismiss={() => dispatch({ type: "season-guide-seen", step: seasonGuide })}
              visit={() => {
                dispatch({ type: "season-guide-seen", step: seasonGuide });
                open({ kind: "season" });
              }} />
          </View>
        </WhileIdle>
      )}
      {!!save.rewardQueue?.[0] && (
        <RewardCelebration
          notice={save.rewardQueue[0]}
          hideDiscovery={(!review || Boolean(tutorialPractice)) && !!guideStep && guideStep !== "done"}
          dismiss={dismissReward}
          gold={save.gold}
          save={save}
          onCityTravel={(id) => {
            if (dispatch({ type: "travel", id })?.kind === "tap") {
              close();
              setSelected(null);
            }
          }}
          reduced={reduced || save.reducedMotion}
        />
      )}
      <LaunchMessageModal enabled={ready && !review && !page && !save.rewardQueue?.length &&
        (!guideStep || guideStep === "done") && (!store || !["waiting", "pending"].includes(store.status))}
        language={language} navigate={navigateLaunchMessage} />
      {review && !tutorialPractice && !presentation && (
        <Text
          testID="visualReviewMarker"
          pointerEvents="none"
          style={{
            position: "absolute",
            right: 8,
            bottom: 3,
            fontSize: 8,
            color: pageInk.text,
            fontFamily: fonts.body,
          }}
        >
          {themeCityID === save.cityID
            ? "Görsel inceleme"
            : `${name(themeCityID)} · Tema önizlemesi`}
        </Text>
      )}
    </View>
  );
}
const currentThemeCity = () => gameStore.get().save.cityID;
function GameTheme() {
  const cityID = useSyncExternalStore(gameStore.subscribe, currentThemeCity);
  const [preview, setPreview] = useState<string | null>(null);
  const themeCityID = preview ?? cityID;
  return (
    <CityThemeProvider cityID={themeCityID}>
      <Game themeCityID={themeCityID} onPreviewTheme={setPreview} />
    </CityThemeProvider>
  );
}
export default function App() {
  useEffect(() => {
    appConfig.refresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") appConfig.refresh();
    });
    return () => subscription.remove();
  }, []);
  return (
    <GestureHandlerRootView
      onLayout={() => SplashScreen.hide()}
      style={{ flex: 1 }}
    >
      <SafeAreaProvider>
        <StatusBar hidden />
        <PrepareAppleButton />
        <GameAlerts>
          <StorePurchases>
            <GameTheme />
          </StorePurchases>
        </GameAlerts>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
