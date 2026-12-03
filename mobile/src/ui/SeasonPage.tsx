import { AppButton, AppCloseButton, Label } from "./Controls";
import { PageShell } from "./PageShell";
import { Sprite } from "./Art";
import { fonts } from "./theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { activeSeason, seasonBoxes, type SeasonOpening, type SeasonProgress } from "../game/season";
import { gameStore } from "../state/store";
import type { Action, Result } from "../game/engine";

const colors = { cream: "#fff4cc", gold: "#ffcf76", muted: "#c8dfeb" };

const titleArt = require("../../assets/art/season/market-title.png");
const stallArt = require("../../assets/art/season/concept-stall.png");
const marketTitleArt = require("../../assets/art/season/reference-title.png");
const marketChests = [
  require("../../assets/art/season/market-chest-0.png"),
  require("../../assets/art/season/market-chest-1.png"),
  require("../../assets/art/season/market-chest-2.png"),
  require("../../assets/art/season/market-chest-3.png"),
  require("../../assets/art/season/market-chest-4.png"),
];
const podiumArt = require("../../assets/art/season/market-podium.png");
const panelOak = require("../../assets/art/season/panel-oak.png");
const ticketStripArt = require("../../assets/art/season/ticket-strip.png");
const ticketButtonArt = require("../../assets/art/season/ticket-button.png");
const ledgerPanelArt = require("../../assets/art/season/ticket-ledger-panel.jpg");
const archivePaper = require("../../assets/art/season/concept-ticket-ledger.png");
const ticketArt = require("../../assets/art/season/market-ticket-single.png");
const displayChests = [
  require("../../assets/art/season/concept-chest-0.png"),
  require("../../assets/art/season/concept-chest-1.png"),
  require("../../assets/art/season/concept-chest-2.png"),
  require("../../assets/art/season/concept-chest-3.png"),
  require("../../assets/art/season/concept-chest-4.png"),
];

function MarketTicket({ size = 15 }: { size?: number }) {
  return <Image accessible={false} source={ticketArt} resizeMode="contain"
    style={{ width: size, height: size }} />;
}

function TicketLedgerRow({ title, amount, status }: {
  title: string;
  amount: number;
  status: string;
}) {
  return (
    <View style={styles.ledgerRow}>
      <Label title size={14} style={styles.ledgerName}>{title}</Label>
      <Label size={12} color="#38562e" style={styles.ledgerStatus}>{status}</Label>
      <View style={styles.ledgerCount}>
        <MarketTicket />
        <Label title size={14}>{amount}</Label>
      </View>
    </View>
  );
}

function MarketButton({ text, onPress, testID }: {
  text: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.marketButton, { opacity: pressed ? 0.8 : 1 }]}>
      <View pointerEvents="none" style={styles.marketButtonFace}>
        <Image accessible={false} source={ticketButtonArt} resizeMode="stretch"
          style={styles.balanceArt} />
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.15}
        style={styles.marketButtonText}>{text}</Text>
    </Pressable>
  );
}

export function SeasonGuideCard({ tr, step, dismiss, visit }: {
  tr: boolean; step: "first-ticket" | "affordable"; dismiss: () => void; visit: () => void;
}) {
  const message = step === "first-ticket"
    ? tr
      ? "İlk Yılbaşı Panayırı biletini kazandın! Hadi gel, açabileceğin kutulara bakalım."
      : "You earned your first Christmas Market ticket! Come see which boxes you can open."
    : tr
      ? "4 biletin oldu! Hadi gel, açabileceğin kutulara bakalım."
      : "You’ve earned 4 Christmas Market tickets! Come see which boxes you can open.";
  return <View style={styles.guide} testID={`season-guide-${step}`}>
    <View style={styles.guidePortrait}><Image accessible={false}
      source={require("../../assets/art/tutorial/belenyaka-guide.png")} style={styles.guidePortraitArt} resizeMode="contain" /></View>
    <View style={styles.guideBubble}>
      <View pointerEvents="none" style={styles.guideTail} />
      <View style={styles.marketCopy}>
        <Label size={13}>{message}</Label>
        <AppButton text={tr ? "Panayırı gör" : "Visit the market"} onPress={visit} style={styles.guideVisit} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={tr ? "Mesajı kapat" : "Dismiss message"} onPress={dismiss}
        testID={`close-season-guide-${step}`} style={styles.guideClose}>
        <Label title size={15}>×</Label>
      </Pressable>
    </View>
  </View>;
}

const surpriseChest = require("../../assets/art/season/box-5.png");
const openBoxes = [
  require("../../assets/art/season/market-open-0.png"),
  require("../../assets/art/season/market-open-1.png"),
  require("../../assets/art/season/market-open-2.png"),
  require("../../assets/art/season/market-open-3.png"),
  require("../../assets/art/season/market-open-4.png"),
  require("../../assets/art/season/open-5.png"),
];

function Chest({ size, tier, lid }: { size: number; tier: number; lid?: Animated.AnimatedInterpolation<number> }) {
  const closed = marketChests[tier] ?? surpriseChest;
  const opened = openBoxes[tier]!;
  const spriteStyle = (source: number) => {
    const { width = 1, height = 1 } = Image.resolveAssetSource(source) ?? {};
    return { position: "absolute" as const, bottom: 0, width: size, height: size * height / width };
  };
  return (
    <View accessible={false} style={{ width: size, height: size }}>
      <Animated.Image source={closed} resizeMode="contain" style={[spriteStyle(closed), lid && {
        opacity: lid.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
      }]} />
      {lid && <Animated.Image source={opened} resizeMode="contain" style={[spriteStyle(opened), { opacity: lid }]} />}
    </View>
  );
}

const openingTints = ["#ffad69", "#8cebb2", "#8be2ff", "#ffdb83", "#d1b4ff", "#ff9db9"];
const sparkAngles = [-2.94, -2.5, -2.05, -1.56, -1.05, -0.62, -0.24];
const revealDuration = 1280;

function Reveal({ opening, tr, reduced, close }: {
  opening: SeasonOpening; tr: boolean; reduced: boolean; close: () => void;
}) {
  const [bonus, setBonus] = useState(false);
  const [ready, setReady] = useState(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const stageWidth = Math.min(width - 24, 422);
  const stageHeight = Math.min(height - insets.top - insets.bottom - 20, stageWidth * 1.62);
  const chestSize = Math.min(stageWidth * 0.6, stageHeight * 0.35);
  const purchasedTier = seasonBoxes.findIndex((box) => box.id === opening.boxID);
  const tier = bonus ? 5 : purchasedTier;
  const box = seasonBoxes[purchasedTier]!;
  const reward = bonus ? opening.bonus! : opening.reward;
  const hasSurprise = !bonus && !!opening.bonus;
  const name = bonus ? (tr ? "Sürpriz Kutu" : "Surprise Box") : tr ? box.tr : box.en;
  const [timeline] = useState(() => new Animated.Value(0));
  const motion = useMemo(() => {
    const phase = (from: number, to: number) => timeline.interpolate({
      inputRange: [from, to], outputRange: [0, 1], extrapolate: "clamp",
    });
    return {
      arrival: phase(0, 340), lid: phase(350, 630), burst: phase(370, 1020),
      energy: phase(540, 860), gems: phase(755, 1080), surprise: phase(1000, revealDuration),
    };
  }, [timeline]);
  const { arrival, lid, burst, energy, gems, surprise } = motion;
  const finish = () => {
    timeline.stopAnimation();
    timeline.setValue(revealDuration);
    setReady(true);
  };

  useLayoutEffect(() => {
    timeline.setValue(reduced ? revealDuration : 0);
    setReady(reduced);
    if (reduced) return;
    const end = hasSurprise ? revealDuration : 1080;
    const animation = Animated.timing(timeline, {
      toValue: end, duration: end, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    });
    animation.start(({ finished }) => { if (finished) setReady(true); });
    return () => animation.stop();
  }, [tier, hasSurprise, reduced, timeline]);

  const advance = () => {
    if (!ready) {
      finish();
    } else if (hasSurprise) {
      setReady(false);
      setBonus(true);
    } else {
      close();
    }
  };
  const rewardTile = (value: Animated.AnimatedInterpolation<number>, icon: number, label: string, amount: number, x: number) => (
    <Animated.View accessibilityElementsHidden={!ready} importantForAccessibility={ready ? "auto" : "no-hide-descendants"}
      style={[styles.reward, { opacity: value, transform: [
        { translateX: value.interpolate({ inputRange: [0, 1], outputRange: [reduced ? 0 : x, 0] }) },
        { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [reduced ? 0 : -stageHeight * 0.16, 0] }) },
        { scale: value.interpolate({ inputRange: [0, 0.78, 1], outputRange: [0.55, 1.06, 1] }) },
      ] }]}>
      <View style={styles.rewardAmount}><Sprite kind="icons" index={icon} size={34} />
        <Label title size={17} color="#542e19">+{amount}</Label></View>
      <Text style={styles.rewardLabel}>{label}</Text>
    </Animated.View>
  );
  const tint = openingTints[tier]!;
  return (
    <Modal transparent visible animationType={reduced ? "none" : "fade"}
      onRequestClose={() => { if (!ready) finish(); else if (!hasSurprise) close(); }}>
      <View style={styles.modal}>
        <View accessibilityViewIsModal style={[styles.reveal, { width: stageWidth, height: stageHeight }]} testID="season-reveal">
          <Image accessible={false} source={require("../../assets/art/season/reveal-frame.jpg")} resizeMode="stretch" style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} />
          <View style={styles.revealTitle}>
            <Image accessible={false} source={titleArt} resizeMode="stretch" style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} />
            <Label title size={25} color={colors.cream} style={styles.revealName}>{name}</Label>
          </View>
          <Image accessible={false} source={podiumArt} resizeMode="contain" style={styles.podium} />
          <View style={[styles.stage, { top: stageHeight * 0.61 - chestSize }]}>
            {!reduced && (
              <View pointerEvents="none" accessible={false} style={styles.effects}>
                <Animated.View style={[styles.glow, { backgroundColor: tint,
                  opacity: burst.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.65, 0] }),
                  transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.18, 2.2] }) }],
                }]} />
                {sparkAngles.map((angle, i) => {
                  const distance = stageWidth * (0.25 + (i % 3) * 0.055);
                  return <Animated.Text key={angle} style={[styles.spark, { color: i % 3 ? tint : colors.cream,
                    fontSize: 10 + (i % 4) * 4,
                    opacity: burst.interpolate({ inputRange: [0, 0.12, 0.58, 1], outputRange: [0, 1, 0.95, 0] }),
                    transform: [
                      { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * distance] }) },
                      { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * distance] }) },
                    ],
                  }]}>✦</Animated.Text>;
                })}
              </View>
            )}
            <Animated.View style={{ opacity: arrival, transform: [
              { translateY: arrival.interpolate({ inputRange: [0, 0.76, 1], outputRange: [-28, 3, 0] }) },
              { rotate: arrival.interpolate({ inputRange: [0, 0.75, 1], outputRange: [hasSurprise || bonus ? "7deg" : "-7deg", "0deg", "0deg"] }) },
              { scale: arrival.interpolate({ inputRange: [0, 0.76, 1], outputRange: [0.78, 1.05, 1] }) },
            ] }}>
              <Chest size={chestSize} tier={tier} lid={lid} />
            </Animated.View>
          </View>
          <View style={styles.rewardRow}>
            {rewardTile(energy, 5, tr ? "Enerji" : "Energy", reward.energy, stageWidth * 0.15)}
            {rewardTile(gems, 7, tr ? "Elmas" : "Gems", reward.gems, -stageWidth * 0.15)}
          </View>
          <View style={styles.revealFooter}>
            {hasSurprise && <Animated.View accessibilityElementsHidden={!ready} importantForAccessibility={ready ? "auto" : "no-hide-descendants"}
              style={[styles.surprise, { opacity: surprise, transform: [
                { translateY: surprise.interpolate({ inputRange: [0, 1], outputRange: [reduced ? 0 : -22, 0] }) },
              ] }]}>
              <Chest size={34} tier={5} />
              <Label title size={14} color={colors.cream}>{tr ? "Sürpriz kutu!" : "Surprise box!"}</Label>
            </Animated.View>}
            <Pressable key={String(ready)} testID="season-reveal-action" accessibilityRole="button"
              onPress={advance} style={styles.revealAction}>
              <Image accessible={false} source={ticketButtonArt} resizeMode="stretch" style={styles.balanceArt} />
              <Label title size={17} color={colors.cream}>
                {!ready ? (tr ? "Geç" : "Skip") : hasSurprise ? (tr ? "Aç" : "Open") : (tr ? "Pazara dön" : "Back to market")}
              </Label>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function SeasonPage({ season, language, reduced, dispatch, close, footer, width, height }: {
  season: SeasonProgress | undefined;
  language: string;
  reduced: boolean;
  dispatch: (action: Action) => Result | null;
  close: () => void;
  footer: ReactNode;
  width: number;
  height: number;
}) {
  const tr = language === "tr";
  const [info, setInfo] = useState(false);
  const [wallet, setWallet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const writeLock = useRef(false);
  const [revealReady, setRevealReady] = useState(false);
  const balance = season?.balances[activeSeason.id] ?? 0;
  const pending = season?.pending;
  useEffect(() => {
    if (!pending || writeLock.current) return;
    let attached = true;
    void gameStore.flush().then(() => {
      if (attached) setRevealReady(true);
    }, () => {
      if (attached) setFailed(true);
    });
    return () => { attached = false; };
  }, [pending]);

  const purchase = async (id?: string) => {
    if (writeLock.current) return;
    writeLock.current = true;
    setBusy(true);
    setFailed(false);
    setRevealReady(false);
    try {
      if (id && dispatch({ type: "open-season-box", id })?.kind !== "tap") {
        setRevealReady(true);
        return;
      }
      await gameStore.flush();
      setRevealReady(true);
    } catch {
      setFailed(true);
    } finally {
      writeLock.current = false;
      setBusy(false);
    }
  };

  const archive = Object.entries(season?.balances ?? {}).filter(([id]) => id !== activeSeason.id);
  const stallWidth = width * 1062 / 1206 - 12;
  const stallHeight = Math.max(350, stallWidth * 1.28);
  const boxCard = (tier: number) => {
    const box = seasonBoxes[tier]!;
    const featured = tier === 0;
    const missing = Math.max(0, box.cost - balance);
    const disabled = busy || !!pending || missing > 0;
    const action = missing ? (tr ? `${missing} eksik` : `Need ${missing}`) : tr ? "Al" : "Buy";
    const actionLabel = missing
      ? (tr ? `${missing} bilet daha gerekli` : `${missing} more tickets needed`)
      : `${action} · ${box.cost} ${tr ? "bilet" : "tickets"}`;
    const name = tr ? box.tr : box.en;
    const price = (
      <View style={styles.priceTag}>
        <View style={styles.priceAmount}><MarketTicket /><Label title size={14}>{box.cost}</Label></View>
        <Pressable testID={`season-box-${box.id}`} accessibilityRole="button" disabled={disabled}
          accessibilityLabel={actionLabel} accessibilityState={{ disabled }} onPress={() => void purchase(box.id)}
          style={({ pressed }) => [styles.purchase, { opacity: pressed ? 0.8 : 1 }]}>
          <View style={[styles.buyFace, disabled && styles.unavailableFace]}>
            <Label title size={11} numberOfLines={1} color={colors.cream}>{action}</Label>
          </View>
        </Pressable>
      </View>
    );
    return (
      <View key={box.id} pointerEvents="box-none" style={[styles.displayBox, {
        left: featured ? "8%" : tier % 2 ? "9%" : "55%",
        top: featured ? "8%" : tier < 3 ? "42%" : "68%",
        width: featured ? "84%" : "36%",
        height: featured ? stallHeight * 0.245 : stallHeight * 0.222,
      }]}>
        {featured ? (
          <>
            <View pointerEvents="none" style={[styles.chestShadow, styles.featureShadow]} />
            <Image accessible={false} source={displayChests[tier]} resizeMode="contain" style={styles.featureChest} />
            <View style={styles.featureLabel}>
              <Label title size={16} style={styles.shelfName}>{name}</Label>
              {price}
            </View>
          </>
        ) : (
          <>
            <View style={styles.nameTag}>
              <Label title size={12} numberOfLines={1} style={styles.shelfName}>{name}</Label>
            </View>
            <View pointerEvents="none" style={styles.chestShadow} />
            <Image accessible={false} source={displayChests[tier]} resizeMode="contain" style={styles.shelfChest} />
            <View style={styles.shelfPrice}>{price}</View>
          </>
        )}
      </View>
    );
  };

  return (
    <PageShell title={wallet ? (tr ? "Biletlerim" : "My Tickets") : (tr ? activeSeason.tr : activeSeason.en)}
      width={width} height={height} reduced={reduced} routeKey={wallet ? "season-wallet" : "season-boxes"}
      onClose={wallet ? () => setWallet(false) : close} headingArt={marketTitleArt}
      panelArt={wallet ? ledgerPanelArt : panelOak}
      cornerSnow={require("../../assets/art/season/panel-corner-snow.png")} footer={footer}>
      <View style={styles.page}>
        {wallet ? (
          <>
            <View style={styles.ledger}>
              <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Image accessible={false} source={archivePaper} resizeMode="stretch" style={styles.balanceArt} />
              </View>
              <View style={styles.ledgerHeader}>
                <Label title size={12} style={styles.ledgerName}>{tr ? "Etkinlik" : "Event"}</Label>
                <Label title size={12} style={styles.ledgerStatus}>{tr ? "Durum" : "Status"}</Label>
                <Label title size={12} style={styles.ledgerCountHeading}>{tr ? "Bilet" : "Tickets"}</Label>
              </View>
              <TicketLedgerRow title={tr ? activeSeason.tr : activeSeason.en}
                amount={balance} status={tr ? "Aktif" : "Active"} />
              <View style={styles.archiveHeading}>
                <Label title size={15}>{tr ? "Geçmiş sezonlar" : "Past seasons"}</Label>
              </View>
              {archive.length ? archive.map(([id, amount]) => (
                <TicketLedgerRow key={id}
                  title={id.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  amount={amount} status={tr ? "Arşiv" : "Archived"} />
              )) : <Label size={13} style={styles.archiveEmpty}>
                {tr ? "Henüz geçmiş sezon bileti yok." : "No past season tickets yet."}
              </Label>}
            </View>
            <View style={styles.returnButton}>
              <MarketButton text={tr ? "Panayıra dön" : "Back to market"} onPress={() => setWallet(false)} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.balanceBar}>
              <Image pointerEvents="none" accessible={false} source={ticketStripArt} resizeMode="stretch"
                style={styles.balanceArt} />
              <View style={styles.balance}><MarketTicket size={21} />
                <Text testID="season-ticket-balance" style={styles.balanceText}>
                  {`${balance} ${tr ? "bilet" : balance === 1 ? "ticket" : "tickets"}`}
                </Text>
              </View>
              <Pressable testID="season-ticket-info" accessibilityRole="button" disabled={busy || !!pending}
                accessibilityState={{ disabled: busy || !!pending }}
                accessibilityLabel={tr ? "Bilet nasıl kazanılır?" : "How to earn tickets"}
                style={styles.infoButton}
                onPress={() => setInfo(true)}>
                <View style={styles.infoFace}><Label title size={13} color={colors.cream}>i</Label></View>
              </Pressable>
              <View style={styles.walletButton}>
                <MarketButton testID="season-ticket-wallet"
                  text={tr ? "Biletlerim" : "My Tickets"} onPress={() => setWallet(true)} />
              </View>
            </View>
            <View style={[styles.stall, { height: stallHeight }]}>
              <Image pointerEvents="none" accessible={false} source={stallArt} resizeMode="stretch"
                style={styles.balanceArt} />
              {seasonBoxes.map((_, tier) => boxCard(tier))}
            </View>
          </>
        )}
        {failed && <AppButton onPress={() => void purchase()} text={tr ? "Kaydı tekrar dene" : "Retry saving"} />}
      </View>
      {info && <Modal transparent visible animationType={reduced ? "none" : "fade"} onRequestClose={() => setInfo(false)}>
        <View style={styles.modal}>
          <View accessibilityViewIsModal style={styles.infoPanel}>
            <View style={styles.infoHeader}>
              <MarketTicket size={18} />
              <Label title size={18} color={colors.cream} style={{ flex: 1 }}>{tr ? "Bilet nasıl kazanılır?" : "How to earn tickets"}</Label>
              <AppCloseButton onPress={() => setInfo(false)} testID="season-ticket-info-close" />
            </View>
            {[
              [1, tr ? "2 farklı üretici · 4. aşama veya üstü bir ürün" : "2 different producers · an item at rank 4 or higher"],
              [2, tr ? "3 farklı üretici · 6. aşama veya üstü bir ürün" : "3 different producers · an item at rank 6 or higher"],
            ].map(([count, detail]) => (
              <View key={count} style={styles.infoRule}>
                <Label title size={14} color={colors.cream}>+{count} {tr ? "bilet" : count === 1 ? "ticket" : "tickets"}</Label>
                <Text style={styles.details}>{detail}</Text>
              </View>
            ))}
            <Text style={styles.details}>{tr
              ? "Seçili başarılar da bilet verir. Isınma ve üretici açma siparişleri bilet vermez."
              : "Selected achievements also award tickets. Warm-up and producer unlock orders earn none."}</Text>
            <Label title size={14} color={colors.cream}>{tr ? "Kutu ödülleri" : "Box rewards"}</Label>
            {seasonBoxes.map(box => <Text key={box.id} style={styles.details}>
              {tr ? box.tr : box.en} · ⚡ {box.energy.join("–")} · ◆ {box.gems.join("–")} · {tr ? "Sürpriz" : "Surprise"} {tr ? `%${box.surprise}` : `${box.surprise}%`}
            </Text>)}
          </View>
        </View>
      </Modal>}
      {pending && revealReady && (
        <Reveal key={pending.sequence} opening={pending} tr={tr} reduced={reduced}
          close={() => dispatch({ type: "dismiss-season-opening", sequence: pending.sequence })} />
      )}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  page: { gap: 7, padding: 6, paddingBottom: 10 },
  balance: { position: "absolute", left: "10%", right: "57%", top: 0, bottom: 0,
    flexDirection: "row", alignItems: "center", gap: 6 },
  balanceText: { color: colors.cream, fontFamily: fonts.title, fontSize: 14, flexShrink: 1 },
  balanceBar: { height: 49, backgroundColor: "#5b321e", borderRadius: 6, overflow: "hidden" },
  balanceArt: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  stall: { position: "relative" },
  displayBox: { position: "absolute" },
  featureChest: { position: "absolute", width: "44%", height: "96%", left: 0, bottom: 0 },
  featureLabel: { position: "absolute", right: 0, top: "22%", width: "53%",
    paddingHorizontal: 6, paddingTop: 5, paddingBottom: 3, borderRadius: 6,
    borderColor: "#a46d37", borderWidth: 2, backgroundColor: "#f4dca8" },
  marketCopy: { gap: 8, zIndex: 2 },
  nameTag: { borderRadius: 8, borderColor: "#b37a3e", borderWidth: 1,
    backgroundColor: "#efd6a3", paddingHorizontal: 3, paddingVertical: 2, alignSelf: "stretch", marginHorizontal: 5 },
  shelfName: { textAlign: "center", alignSelf: "stretch" },
  shelfChest: { position: "absolute", width: "74%", height: "65%", alignSelf: "center", bottom: "15%" },
  chestShadow: { position: "absolute", width: "54%", height: 7, alignSelf: "center",
    bottom: "13%", borderRadius: 12, backgroundColor: "#2a120d9c" },
  featureShadow: { bottom: -1, left: "3%", width: "37%" },
  shelfPrice: { position: "absolute", left: 0, right: 0, bottom: -14 },
  priceTag: { flexDirection: "row", alignItems: "center", justifyContent: "center",
    height: 30, gap: 3, backgroundColor: "#f2d7a1", borderRadius: 9,
    borderWidth: 1.5, borderColor: "#ab6d34", paddingHorizontal: 4 },
  priceAmount: { flexDirection: "row", alignItems: "center", gap: 3 },
  purchase: { flex: 1, minWidth: 0, height: 44, justifyContent: "center" },
  buyFace: { minHeight: 21, alignItems: "center", justifyContent: "center",
    borderRadius: 9, backgroundColor: "#834616" },
  unavailableFace: { backgroundColor: "#54301f" },
  ledger: { minHeight: 232, paddingTop: 43, paddingHorizontal: "8.5%", paddingBottom: 54 },
  ledgerHeader: { flexDirection: "row", alignItems: "center", paddingBottom: 3,
    borderBottomWidth: 1, borderBottomColor: "#af824d", gap: 4 },
  ledgerRow: { flexDirection: "row", alignItems: "center", minHeight: 35, gap: 4,
    borderBottomColor: "#ad815570", borderBottomWidth: 1 },
  ledgerName: { flex: 1, minWidth: 0 },
  ledgerStatus: { width: "24%" },
  ledgerCount: { width: "21%", flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 3 },
  ledgerCountHeading: { width: "21%", textAlign: "right" },
  archiveHeading: { paddingTop: 10, paddingBottom: 4 },
  archiveEmpty: { paddingVertical: 5, textAlign: "center", fontStyle: "italic" },
  returnButton: { alignSelf: "center", width: "54%", marginTop: 2 },
  guide: { flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 9, paddingVertical: 5 },
  guideBubble: { flex: 1, minWidth: 0, minHeight: 88,
    backgroundColor: "#fff5e1", borderColor: "#ba874b", borderWidth: 1, borderRadius: 10,
    paddingVertical: 12, paddingLeft: 12, paddingRight: 32 },
  guideTail: { position: "absolute", left: -6, width: 11, height: 11, top: "43%", backgroundColor: "#fff5e1",
    borderLeftWidth: 1, borderBottomWidth: 1, borderColor: "#ba874b", transform: [{ rotate: "45deg" }] },
  guidePortrait: { width: 59, height: 59, borderRadius: 30, borderWidth: 2, borderColor: "#c78d39",
    backgroundColor: "#366747", overflow: "hidden" },
  guidePortraitArt: { position: "absolute", width: 103, height: 98, left: -9, top: 2 },
  guideClose: { position: "absolute", top: 2, right: 2, width: 30, height: 30,
    alignItems: "center", justifyContent: "center", zIndex: 3 },
  guideVisit: { alignSelf: "flex-start", minHeight: 34, marginVertical: 0, paddingVertical: 4, paddingHorizontal: 10 },
  walletButton: { position: "absolute", left: "61.5%", right: "5%", top: 2 },
  marketButton: { height: 44, paddingHorizontal: 15, justifyContent: "center" },
  marketButtonFace: { position: "absolute", top: 5, bottom: 5, left: 0, right: 0 },
  marketButtonText: { color: colors.cream, fontFamily: fonts.title, fontSize: 14,
    textAlign: "center", includeFontPadding: false },
  infoButton: { position: "absolute", left: "51.5%", top: 2, width: 44, height: 44,
    marginLeft: -22, alignItems: "center", justifyContent: "center" },
  infoFace: { width: 25, height: 25, borderRadius: 13, borderWidth: 1, borderColor: colors.gold,
    backgroundColor: "#1d494b", alignItems: "center", justifyContent: "center" },
  infoPanel: { width: "88%", maxWidth: 390, backgroundColor: "#142e3e", borderColor: "#d0a05d",
    borderWidth: 1.5, borderRadius: 16, padding: 15, gap: 10 },
  infoHeader: { flexDirection: "row", alignItems: "center", gap: 7 },
  infoRule: { backgroundColor: "#244658", padding: 9, borderRadius: 8, gap: 3 },
  details: { color: colors.muted, fontSize: 12, fontFamily: fonts.body },
  modal: { flex: 1, backgroundColor: "#061521bd", justifyContent: "center", alignItems: "center" },
  reveal: { overflow: "hidden", borderRadius: 19, backgroundColor: "#122632", borderWidth: 1, borderColor: "#b98549" },
  revealTitle: { position: "absolute", top: "1%", left: "4%", right: "4%", height: "16%", paddingTop: 15, alignItems: "center", justifyContent: "center" },
  podium: { position: "absolute", top: "54%", width: "84%", height: "17%", alignSelf: "center" },
  revealName: { textAlign: "center", textShadowColor: "#21110b", textShadowRadius: 5, textShadowOffset: { width: 0, height: 2 } },
  stage: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  effects: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  glow: { position: "absolute", width: 60, height: 60, borderRadius: 30 },
  spark: { position: "absolute", textShadowColor: "#ffe19a", textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 } },
  revealAction: { minHeight: 46, alignItems: "center", justifyContent: "center" },
  revealFooter: { position: "absolute", bottom: "7%", left: "23%", right: "23%" },
  surprise: { position: "absolute", bottom: "100%", left: -24, right: -24, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 4 },
  rewardRow: { position: "absolute", top: "67%", left: "12%", right: "12%", flexDirection: "row", justifyContent: "center", gap: 12 },
  reward: { flex: 1, backgroundColor: "#f7dfaf", borderColor: "#b88142", borderWidth: 2,
    borderRadius: 9, alignItems: "center", paddingVertical: 11 },
  rewardAmount: { flexDirection: "row", alignItems: "center", gap: 4 },
  rewardLabel: { color: "#634027", fontSize: 12, fontFamily: fonts.body },
});
