import { AppButton, AppCloseButton, Label } from "./Controls";
import { FairFrameSample } from "./BoardFrameSample";
import { testModeEnabled } from "../game/testMode";
import { useProducerActivityClock } from "./ProducerActivity";
import { PageShell } from "./PageShell";
import { Sprite } from "./Art";
import { boardArt } from "./boardArt";
import { FairMotion } from "./FairMotion";
import {
  bonusStart, fairEnd, fairPath, fireworkEnd, fireworkFrames, fireworkStart,
  flights, lidDuration, lidFrames, lidStart,
} from "./fairCues";
import { pageInk, pageSurface } from "./pageTheme";
import { fonts } from "./theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  PixelRatio,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { activeSeason, seasonBoxes, type SeasonOpening, type SeasonProgress, type SeasonReward } from "../game/season";
import { gameStore } from "../state/store";
import type { Action, Result } from "../game/engine";

const colors = { cream: "#fff4cc", gold: "#ffcf76", muted: "#c8dfeb" };

const marketChests = [
  require("../../assets/art/season/market-chest-0.png"),
  require("../../assets/art/season/market-chest-1.png"),
  require("../../assets/art/season/market-chest-2.png"),
  require("../../assets/art/season/market-chest-3.png"),
  require("../../assets/art/season/market-chest-4.png"),
];
const floatSteps = Array.from({ length: 33 }, (_, i) => i / 32);
const podiumArt = require("../../assets/art/season/market-podium.png");
const ticketArt = require("../../assets/art/season/market-ticket-single.png");
function MarketTicket({ size = 15 }: { size?: number }) {
  return (
    <Image accessible={false} source={ticketArt} resizeMode="contain" style={{ width: size, height: size }} />
  );
}

function TicketLedgerRow({ title, amount, status }: { title: string; amount: number; status: string }) {
  return (
    <View style={styles.ledgerRow}>
      <Label title size={14} style={styles.ledgerName}>
        {title}
      </Label>
      <Label size={12} color={pageInk.success} style={styles.ledgerStatus}>
        {status}
      </Label>
      <View style={styles.ledgerCount}>
        <MarketTicket />
        <Label title size={14}>
          {amount}
        </Label>
      </View>
    </View>
  );
}

function MarketButton({ text, onPress, testID }: { text: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.marketButton, { opacity: pressed ? 0.8 : 1 }]}
    >
      <View pointerEvents="none" style={[pageSurface.jade, styles.marketButtonFace]} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.15}
        style={styles.marketButtonText}
      >
        {text}
      </Text>
    </Pressable>
  );
}

export function SeasonGuideCard({
  tr,
  step,
  dismiss,
  visit,
}: {
  tr: boolean;
  step: "first-ticket" | "affordable";
  dismiss: () => void;
  visit: () => void;
}) {
  const message =
    step === "first-ticket"
      ? tr
        ? "İlk Yılbaşı Panayırı biletini kazandın! Hadi gel, açabileceğin kutulara bakalım."
        : "You earned your first Christmas Market ticket! Come see which boxes you can open."
      : tr
        ? "4 biletin oldu! Hadi gel, açabileceğin kutulara bakalım."
        : "You’ve earned 4 Christmas Market tickets! Come see which boxes you can open.";
  return (
    <View style={styles.guide} testID={`season-guide-${step}`}>
      <View style={styles.guidePortrait}>
        <Image
          accessible={false}
          source={require("../../assets/art/tutorial/belenyaka-guide.png")}
          style={styles.guidePortraitArt}
          resizeMode="contain"
        />
      </View>
      <View style={styles.guideBubble}>
        <View pointerEvents="none" style={styles.guideTail} />
        <View style={{ flex: 1 }}>
          <Label size={13} color={colors.cream}>{message}</Label>
          <AppButton
            text={tr ? "Panayırı gör" : "Visit the market"}
            onPress={visit}
            style={styles.guideVisit}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr ? "Mesajı kapat" : "Dismiss message"}
          onPress={dismiss}
          testID={`close-season-guide-${step}`}
          style={styles.guideClose}
        >
          <Label title size={15} color={colors.cream}>
            ×
          </Label>
        </Pressable>
      </View>
    </View>
  );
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

const hingeSheets = [
  require("../../assets/art/season/hinge-0.webp"),
  require("../../assets/art/season/hinge-1.webp"),
  require("../../assets/art/season/hinge-2.webp"),
  require("../../assets/art/season/hinge-3.webp"),
  require("../../assets/art/season/hinge-4.webp"),
  require("../../assets/art/season/hinge-5.webp"),
];

// Both paintings share the front rim. Keep the foot planted and hinge the lid at the rear edge.
// Cover the seam with the interior before the front edge lifts away from the base.
// These constraints are now baked into the 3D renders. Step both axes together so that
// adjacent cells never scroll past the viewport, even when wrapping to the next row.
function sheetMotion(count: number, columns: number) {
  const frames = Array.from({ length: count }, (_, i) => i);
  // Keep the switch off the half-frame boundary sampled on 120 Hz displays.
  const inputRange = frames.flatMap((i) => [(i - 0.49) / (count - 1), (i + 0.50999) / (count - 1)]);
  return (phase: Animated.AnimatedInterpolation<number>, width: number, height: number) => {
    const step = (axis: (i: number) => number) => phase.interpolate({
      inputRange,
      outputRange: frames.flatMap((i) => [-axis(i), -axis(i)]),
      extrapolate: "clamp",
    });
    return {
      width: width * columns, height: height * (count / columns),
      transform: [
        { translateX: step((i) => (i % columns) * width) },
        { translateY: step((i) => Math.floor(i / columns) * height) },
      ],
    };
  };
}
const hingeMotion = sheetMotion(lidFrames, 5);
const fireworksMotion = sheetMotion(fireworkFrames, 6);

function Chest({ size, tier, lid, loaded }: {
  size: number;
  tier: number;
  lid: Animated.AnimatedInterpolation<number>;
  loaded: () => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View pointerEvents="none" style={{ width: size, height: size, overflow: "hidden" }}>
      {failed ? (
        <Image accessible={false} source={openBoxes[tier]} resizeMode="contain" style={{ width: size, height: size }} />
      ) : (
        <Animated.Image
          source={hingeSheets[tier]}
          accessible={false}
          resizeMode="stretch"
          fadeDuration={0}
          onLoad={loaded}
          onError={() => { setFailed(true); loaded(); }}
          style={hingeMotion(lid, size, size)}
        />
      )}
    </View>
  );
}

function RewardIcon({ kind, size }: { kind: keyof SeasonReward; size: number }) {
  return kind === "energy" ? <Sprite kind="icons" index={5} size={size} /> :
    <Image accessible={false} source={boardArt.gem} fadeDuration={0} resizeMode="contain" style={{ width: size * 0.85, height: size * 0.85 }} />;
}

const RewardFlight = memo(function RewardFlight({ kind, amount, startX, startY, width, offset }: {
  kind: keyof SeasonReward;
  amount: number;
  startX: number;
  startY: number;
  width: number;
  offset: number;
}) {
  const { clock, scale } = useContext(FairMotion)!;
  const { from, hit, iconX, side } = flights[kind];
  const path = fairPath(kind, scale.x * iconX - startX, scale.at(235) - startY, width);
  const tint = kind === "energy" ? "#ffdf68" : "#ff6985";
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", left: startX, top: startY }}>
      {[2, 1, 0].map((trail) => {
        const t = clock.interpolate({
          inputRange: [offset + from + 42 * trail, offset + hit + 28 * trail],
          outputRange: [0, 1], extrapolate: "clamp",
        });
        const size = trail ? 31 - 5 * trail : Math.min(64, width * 0.17);
        return (
          <Animated.View key={trail} style={{
            position: "absolute", width: size, height: size, left: -size / 2, top: -size / 2,
            justifyContent: "center", alignItems: "center",
            opacity: t.interpolate({ inputRange: trail ? [0.65, 0.75, 0.94, 1] : [0, 0.08, 0.96, 1],
              outputRange: [0, 1, 1, 0], extrapolate: "clamp" }),
            transform: [
              { translateX: t.interpolate({ inputRange: path.inputRange, outputRange: path.x }) },
              { translateY: t.interpolate({ inputRange: path.inputRange, outputRange: path.y }) },
              { scale: t.interpolate({ inputRange: [0, 0.21, 0.32, 0.59, 0.69, 1], outputRange: [0.15, 1.16, 1, 1, 1.08, 0.35] }) },
            ],
          }}>
            <Animated.View style={[!trail && { shadowColor: tint, shadowRadius: 9, shadowOpacity: 0.85,
              shadowOffset: { width: 0, height: 0 } }, {
              transform: [{ rotate: t.interpolate({ inputRange: [0, 0.22, 0.34, 0.62, 1],
                outputRange: [side * 32 + "deg", -side * 9 + "deg", "0deg", "0deg", side * 24 + "deg"] }) }],
            }]}>
              <RewardIcon kind={kind} size={size} />
            </Animated.View>
            {!trail && (
              <Animated.View style={[styles.prizeAmount, { top: size * 0.85, borderColor: tint,
                opacity: t.interpolate({ inputRange: [0.08, 0.16, 0.68, 0.75], outputRange: [0, 1, 1, 0], extrapolate: "clamp" }) }]}>
                <Text style={styles.prizeText} maxFontSizeMultiplier={1.1}>+{amount}</Text>
              </Animated.View>
            )}
          </Animated.View>
        );
      })}
    </View>
  );
});

const openingTints = ["#ffad69", "#8cebb2", "#8be2ff", "#ffdb83", "#d1b4ff", "#ff9db9"];

const Fireworks = memo(function Fireworks({ phase, width, originY }: {
  phase: Animated.AnimatedInterpolation<number>;
  width: number;
  originY: number;
}) {
  const w = PixelRatio.roundToNearestPixel(width * 0.84);
  const h = PixelRatio.roundToNearestPixel(w * 192 / 280);
  // Both shells leave the mouth of the chest at (140, 176) in each 280 × 192 tile.
  return (
    <View pointerEvents="none" style={{
      position: "absolute", alignSelf: "center", top: originY - h * 176 / 192,
      width: w, height: h, overflow: "hidden",
    }}>
      <Animated.Image
        accessible={false}
        source={require("../../assets/art/season/fireworks.webp")}
        resizeMode="stretch"
        fadeDuration={0}
        style={fireworksMotion(phase, w, h)}
      />
    </View>
  );
});

function Reveal({
  opening,
  tr,
  reduced,
  close,
}: {
  opening: SeasonOpening;
  tr: boolean;
  reduced: boolean;
  close: () => void;
}) {
  const [bonus, setBonus] = useState(false);
  const [presented, setPresented] = useState(false);
  const [loadedTier, setLoadedTier] = useState<number>();
  const [finished, setReady] = useState(false);
  const ready = finished || reduced;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const stageWidth = Math.min(width - 24, 422);
  const { clock: timeline, scale } = useContext(FairMotion)!;
  const hudBottom = scale.at(330);
  const stageHeight = Math.min(height - hudBottom - insets.bottom - 16, stageWidth * 1.62);
  const compact = stageHeight < 580;
  const stageY = Math.max(hudBottom + 8, (height - stageHeight) / 2);
  const chestSize = PixelRatio.roundToNearestPixel(Math.min(stageWidth * 0.71, stageHeight * 0.425));
  const baseY = stageHeight * 0.61 + chestSize * 0.04;
  const originY = baseY - chestSize * 0.424;
  const purchasedTier = seasonBoxes.findIndex((box) => box.id === opening.boxID);
  const tier = bonus ? 5 : purchasedTier;
  const box = seasonBoxes[purchasedTier]!;
  const reward = bonus ? opening.bonus! : opening.reward;
  const hasSurprise = !bonus && !!opening.bonus;
  const name = bonus ? (tr ? "Sürpriz Kutu" : "Surprise Box") : tr ? box.tr : box.en;
  const offset = bonus ? bonusStart : 0;
  const end = hasSurprise ? bonusStart : fairEnd;
  const running = presented && tier === loadedTier;
  const surfaceFrame = useRef<number | undefined>(undefined);
  useEffect(() => () => {
    if (surfaceFrame.current !== undefined) cancelAnimationFrame(surfaceFrame.current);
  }, []);
  const chestLoaded = () => {
    // The bonus has no modal fade. Let its new sheet reach the display before moving the lid and rewards.
    if (bonus && !reduced) {
      surfaceFrame.current = requestAnimationFrame(() => setLoadedTier(tier));
    } else {
      setLoadedTier(tier);
    }
  };
  const motion = useMemo(() => {
    const phase = (from: number, to: number) =>
      timeline.interpolate({
        inputRange: [offset + from, offset + to],
        outputRange: [0, 1],
        extrapolate: "clamp",
      });
    return {
      arrival: phase(0, 410),
      tension: phase(380, 1080),
      lid: phase(lidStart, lidStart + lidDuration),
      burst: phase(fireworkStart, fireworkEnd),
      energy: phase(flights.energy.hit - 155, flights.energy.hit + 155),
      gems: phase(flights.gems.hit - 155, flights.gems.hit + 155),
      surprise: phase(flights.gems.hit + 35, bonusStart),
      light: phase(lidStart + 145, lidStart + 590),
    };
  }, [timeline, offset]);
  const { arrival, tension, lid, burst, energy, gems, surprise } = motion;
  const finish = () => {
    timeline.stopAnimation();
    timeline.setValue(offset + end);
    setReady(true);
  };

  useLayoutEffect(() => {
    if (ready) {
      timeline.setValue(offset + end);
      return;
    }
    timeline.setValue(offset);
    if (!running) return;
    const animation = Animated.timing(timeline, {
      toValue: offset + end,
      duration: end,
      easing: Easing.linear,
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start(({ finished }) => {
      if (finished) setReady(true);
    });
    return () => animation.stop();
  }, [running, ready, timeline, offset, end]);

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
  const rewardTile = (
    value: Animated.AnimatedInterpolation<number>,
    kind: keyof SeasonReward,
    label: string,
    amount: number,
  ) => (
    <Animated.View
      accessibilityElementsHidden={!ready}
      importantForAccessibility={ready ? "auto" : "no-hide-descendants"}
      style={[
        styles.reward,
        kind === "energy" ? styles.energyReward : styles.gemReward,
        compact && { paddingVertical: 3 },
        {
          opacity: value,
          transform: [
            { translateY: value.interpolate({ inputRange: [0, 0.72, 1], outputRange: [10, -2, 0] }) },
            { scale: value.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.84, 1.04, 1] }) },
          ],
        },
      ]}
    >
      <View style={[styles.rewardSeal, kind === "energy" ? styles.energySeal : styles.gemSeal]}>
        <RewardIcon kind={kind} size={compact ? 29 : 34} />
      </View>
      <View style={styles.rewardCopy}>
        <Label title size={compact ? 17 : 21} numberOfLines={1} color={kind === "energy" ? "#ffdc87" : "#ffb5cb"}>
          +{amount}
        </Label>
        <Label size={compact ? 11 : 12} numberOfLines={1} style={styles.rewardLabel}>{label}</Label>
      </View>
    </Animated.View>
  );
  return (
    <Modal
      transparent
      visible
      animationType={reduced ? "none" : "fade"}
      onShow={() => setPresented(true)}
      onRequestClose={() => {
        if (!ready) finish();
        else if (!hasSurprise) close();
      }}
    >
      <View style={{ flex: 1, alignItems: "center" }}>
        <View pointerEvents="none" style={{
          ...StyleSheet.absoluteFill,
          backgroundImage: "linear-gradient(180deg, #06152114 " + (hudBottom - 18) + "px, #061521db " + (hudBottom + 26) + "px)",
        }} />
        {testModeEnabled && process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" &&
          running && !reduced && gameStore.get().review && (
            <FairFrameSample key={tier} name={bonus ? "bonus" : hasSurprise ? "surprise" : "regular"}
              duration={end} />
          )}
        <View
          accessibilityViewIsModal
          style={[styles.reveal, { width: stageWidth, height: stageHeight, top: stageY }]}
          testID="season-reveal"
        >
          <Image
            accessible={false}
            source={require("../../assets/art/season/reveal-frame.jpg")}
            resizeMode="stretch"
            style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
          />
          <View style={styles.revealTitle}>
            <Label title size={25} color={colors.cream} style={styles.revealName}>
              {name}
            </Label>
          </View>
          <Image accessible={false} source={podiumArt} resizeMode="contain" style={styles.podium} />
          <Animated.View pointerEvents="none" style={{
            position: "absolute", alignSelf: "center", width: chestSize * 0.79, height: chestSize * 0.102,
            top: stageHeight * 0.61 - chestSize * 0.077, borderRadius: 200, backgroundColor: "#441a0a80",
            boxShadow: "0 3px 8px 3px #32110773", opacity: arrival,
            transform: [{ scale: arrival.interpolate({ inputRange: [0, 1], outputRange: [0.67, 1] }) }],
          }} />
          <View style={[styles.stage, { top: baseY - chestSize }]}>
            <Animated.View
              style={{
                opacity: arrival,
                transformOrigin: "bottom center",
                transform: [
                  { rotateZ: tension.interpolate({
                    inputRange: [0, 0.16, 0.32, 0.46, 0.59, 0.7, 0.82, 1],
                    outputRange: ["0deg", "-2deg", "2.3deg", "-3.2deg", "3deg", "-2deg", "1.2deg", "0deg"],
                  }) },
                  {
                    scaleY: tension.interpolate({
                      inputRange: [0, 0.54, 0.8, 0.94, 1],
                      outputRange: [1, 0.996, 0.976, 1.012, 1],
                    }),
                  },
                  { translateY: arrival.interpolate({ inputRange: [0, 0.76, 1], outputRange: [-28, 3, 0] }) },
                  {
                    rotate: arrival.interpolate({
                      inputRange: [0, 0.75, 1],
                      outputRange: [hasSurprise || bonus ? "7deg" : "-7deg", "0deg", "0deg"],
                    }),
                  },
                  { scale: arrival.interpolate({ inputRange: [0, 0.76, 1], outputRange: [0.78, 1.05, 1] }) },
                ],
              }}
            >
              <Chest key={tier} size={chestSize} tier={tier} lid={lid} loaded={chestLoaded} />
            </Animated.View>
          </View>
          {/* Empty first and last frames let the bonus reuse the same decoded sheet. */}
          {!reduced && (
            <Animated.View pointerEvents="none" style={[styles.chestLight, { top: originY - 22,
              opacity: motion.light.interpolate({ inputRange: [0, 0.32, 1], outputRange: [0, 0.96, 0] }),
              transform: [
                { scaleX: motion.light.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.1, 1, 1.42] }) },
                { scaleY: motion.light.interpolate({ inputRange: [0, 0.48, 1], outputRange: [0.06, 1.08, 1.9] }) },
              ],
            }]} />
          )}
          {!reduced && <Fireworks phase={burst} width={stageWidth} originY={originY} />}
          <View style={styles.rewardRow}>
            {rewardTile(energy, "energy", tr ? "Enerji" : "Energy", reward.energy)}
            {rewardTile(gems, "gems", tr ? "Elmas" : "Gems", reward.gems)}
          </View>
          <View style={[styles.revealFooter, compact && { bottom: "4%" }]}>
            {hasSurprise && (
              <Animated.View
                accessibilityElementsHidden={!ready}
                importantForAccessibility={ready ? "auto" : "no-hide-descendants"}
                style={[
                  styles.surprise,
                  {
                    opacity: surprise,
                    transform: [
                      {
                        translateY: surprise.interpolate({
                          inputRange: [0, 1],
                          outputRange: [reduced ? 0 : -22, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Image accessible={false} source={surpriseChest} resizeMode="contain" style={{ width: compact ? 23 : 34, height: compact ? 23 : 34 }} />
                <Label title size={14} color={colors.cream}>
                  {tr ? "Sürpriz kutu!" : "Surprise box!"}
                </Label>
              </Animated.View>
            )}
            <Pressable
              key={String(ready)}
              testID="season-reveal-action"
              accessibilityRole="button"
              onPress={advance}
              style={({ pressed }) => [
                pageSurface.jade,
                styles.revealAction,
                { opacity: pressed ? 0.76 : 1 },
              ]}
            >
              <Label title size={17} color={colors.cream}>
                {!ready
                  ? tr
                    ? "Geç"
                    : "Skip"
                  : hasSurprise
                    ? tr
                      ? "Aç"
                      : "Open"
                    : tr
                      ? "Pazara dön"
                      : "Back to market"}
              </Label>
            </Pressable>
          </View>
        </View>
        {!reduced && (["energy", "gems"] as const).map((kind) => (
          <RewardFlight key={kind} kind={kind} amount={reward[kind]} width={stageWidth} offset={offset}
            startX={width / 2} startY={stageY + originY} />
        ))}
      </View>
    </Modal>
  );
}

export function SeasonPage({
  season,
  language,
  reduced,
  dispatch,
  close,
  footer,
  width,
  height,
}: {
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
  const floating = !wallet && !info && !pending && !busy && !reduced;
  const clock = useProducerActivityClock(floating, reduced, 3400);
  const lift = useMemo(() => marketChests.map((_, tier) => clock.interpolate({
    inputRange: floatSteps,
    outputRange: floatSteps.map((t) => (tier ? 2 : 0) - 2 * Math.sin((t + tier * 0.19) * 2 * Math.PI)),
  })), [clock]);
  useEffect(() => {
    if (!pending || writeLock.current) return;
    let attached = true;
    void gameStore.flush().then(
      () => {
        if (attached) setRevealReady(true);
      },
      () => {
        if (attached) setFailed(true);
      },
    );
    return () => {
      attached = false;
    };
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
  const unit = Math.min(1.12, width / 402);
  const boxCard = (tier: number) => {
    const box = seasonBoxes[tier]!;
    const featured = tier === 0;
    const missing = Math.max(0, box.cost - balance);
    const disabled = busy || !!pending || missing > 0;
    const action = missing ? (tr ? `${missing} eksik` : `Need ${missing}`) : tr ? "Al" : "Buy";
    const actionLabel = missing
      ? tr
        ? `${missing} bilet daha gerekli`
        : `${missing} more tickets needed`
      : `${action} · ${box.cost} ${tr ? "bilet" : "tickets"}`;
    const name = tr ? box.tr : box.en;
    return (
      <Pressable
        key={box.id}
        testID={`season-box-${box.id}`}
        accessibilityRole="button"
        disabled={disabled}
        accessibilityState={{ disabled }}
        accessibilityLabel={name + ", " + actionLabel}
        onPress={() => void purchase(box.id)}
        style={({ pressed }) => [
          styles.box,
          featured && styles.feature,
          {
            height: (featured ? 126 : 161) * unit,
            borderColor: featured ? "#ffc76b" : "#b99963",
            opacity: pressed ? 0.83 : 1,
            transform: [{ scale: pressed && !reduced ? 0.974 : 1 }],
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundImage: `linear-gradient(155deg,${openingTints[tier]}39,transparent 58%)` },
          ]}
        />
        <Animated.Image
          source={marketChests[tier]}
          resizeMode="contain"
          accessible={false}
          fadeDuration={0}
          style={[
            featured ? styles.chestBig : styles.chestSmall,
            floating && { transform: [{ translateY: lift[tier]! }] },
          ]}
        />
        <View style={featured ? styles.offerBig : styles.offer}>
          <Label
            title
            size={featured ? 18 : 13}
            color="#fff1d2"
            numberOfLines={1}
            style={{ textAlign: "center" }}
          >
            {name}
          </Label>
          <View style={[disabled ? pageSurface.navy : pageSurface.jade, styles.priceTag]}>
            <MarketTicket size={17 * unit} />
            <Label title color="#ffe598" size={13}>
              {box.cost}
            </Label>
            <View style={styles.priceRule} />
            <Label
              title
              size={12}
              numberOfLines={1}
              color={disabled ? "#e0e5f0" : "#fff6cf"}
              style={{ flexShrink: 1 }}
            >
              {action}
            </Label>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <PageShell
      title={wallet ? (tr ? "Biletlerim" : "My Tickets") : tr ? activeSeason.tr : activeSeason.en}
      width={width}
      height={height}
      reduced={reduced}
      routeKey={wallet ? "season-wallet" : "season-boxes"}
      onClose={wallet ? () => setWallet(false) : close}
      cornerSnow={require("../../assets/art/season/panel-corner-snow.png")}
      footer={footer}
    >
      <View style={styles.page}>
        {wallet ? (
          <>
            <View style={styles.ledger}>
              <View style={styles.ledgerHeader}>
                <Label title size={12} style={styles.ledgerName}>
                  {tr ? "Etkinlik" : "Event"}
                </Label>
                <Label title size={12} style={styles.ledgerStatus}>
                  {tr ? "Durum" : "Status"}
                </Label>
                <Label title size={12} style={styles.ledgerCountHeading}>
                  {tr ? "Bilet" : "Tickets"}
                </Label>
              </View>
              <TicketLedgerRow
                title={tr ? activeSeason.tr : activeSeason.en}
                amount={balance}
                status={tr ? "Aktif" : "Active"}
              />
              <View style={styles.archiveHeading}>
                <Label title size={15}>
                  {tr ? "Geçmiş sezonlar" : "Past seasons"}
                </Label>
              </View>
              {archive.length ? (
                archive.map(([id, amount]) => (
                  <TicketLedgerRow
                    key={id}
                    title={id
                      .split("-")
                      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(" ")}
                    amount={amount}
                    status={tr ? "Arşiv" : "Archived"}
                  />
                ))
              ) : (
                <Label size={13} style={styles.archiveEmpty}>
                  {tr ? "Henüz geçmiş sezon bileti yok." : "No past season tickets yet."}
                </Label>
              )}
            </View>
            <View style={styles.returnButton}>
              <MarketButton text={tr ? "Panayıra dön" : "Back to market"} onPress={() => setWallet(false)} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.balanceBar}>
              <View style={styles.balance}>
                <MarketTicket size={21} />
                <Text testID="season-ticket-balance" style={styles.balanceText}>
                  {`${balance} ${tr ? "bilet" : balance === 1 ? "ticket" : "tickets"}`}
                </Text>
              </View>
              <Pressable
                testID="season-ticket-info"
                accessibilityRole="button"
                disabled={busy || !!pending}
                accessibilityState={{ disabled: busy || !!pending }}
                accessibilityLabel={tr ? "Bilet nasıl kazanılır?" : "How to earn tickets"}
                style={styles.infoButton}
                onPress={() => setInfo(true)}
              >
                <View style={styles.infoFace}>
                  <Label title size={13} color={colors.cream}>
                    i
                  </Label>
                </View>
              </Pressable>
              <View style={styles.walletButton}>
                <MarketButton
                  testID="season-ticket-wallet"
                  text={tr ? "Biletlerim" : "My Tickets"}
                  onPress={() => setWallet(true)}
                />
              </View>
            </View>
            <View style={styles.stall}>{seasonBoxes.map((_, tier) => boxCard(tier))}</View>
          </>
        )}
        {failed && (
          <AppButton onPress={() => void purchase()} text={tr ? "Kaydı tekrar dene" : "Retry saving"} />
        )}
      </View>
      {info && (
        <Modal
          transparent
          visible
          animationType={reduced ? "none" : "fade"}
          onRequestClose={() => setInfo(false)}
        >
          <View style={styles.modal}>
            <View accessibilityViewIsModal style={styles.infoPanel}>
              <View style={styles.infoHeader}>
                <MarketTicket size={18} />
                <Label title size={18} color={colors.cream} style={{ flex: 1 }}>
                  {tr ? "Bilet nasıl kazanılır?" : "How to earn tickets"}
                </Label>
                <AppCloseButton onPress={() => setInfo(false)} testID="season-ticket-info-close" />
              </View>
              {[
                [
                  1,
                  tr
                    ? "2 farklı üretici · 4. aşama veya üstü bir ürün"
                    : "2 different producers · an item at rank 4 or higher",
                ],
                [
                  2,
                  tr
                    ? "3 farklı üretici · 6. aşama veya üstü bir ürün"
                    : "3 different producers · an item at rank 6 or higher",
                ],
              ].map(([count, detail]) => (
                <View key={count} style={styles.infoRule}>
                  <Label title size={14} color={colors.cream}>
                    +{count} {tr ? "bilet" : count === 1 ? "ticket" : "tickets"}
                  </Label>
                  <Text style={styles.details}>{detail}</Text>
                </View>
              ))}
              <Text style={styles.details}>
                {tr
                  ? "Seçili başarılar da bilet verir. Isınma ve üretici açma siparişleri bilet vermez."
                  : "Selected achievements also award tickets. Warm-up and producer unlock orders earn none."}
              </Text>
              <Label title size={14} color={colors.cream}>
                {tr ? "Kutu ödülleri" : "Box rewards"}
              </Label>
              {seasonBoxes.map((box) => (
                <Text key={box.id} style={styles.details}>
                  {tr ? box.tr : box.en} · ⚡ {box.energy.join("–")} · ◆ {box.gems.join("–")} ·{" "}
                  {tr ? "Sürpriz" : "Surprise"} {tr ? `%${box.surprise}` : `${box.surprise}%`}
                </Text>
              ))}
            </View>
          </View>
        </Modal>
      )}
      {pending && revealReady && (
        <Reveal
          key={pending.sequence}
          opening={pending}
          tr={tr}
          reduced={reduced}
          close={() => dispatch({ type: "dismiss-season-opening", sequence: pending.sequence })}
        />
      )}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  chestLight: {
    position: "absolute", width: "24%", height: 44, alignSelf: "center", borderRadius: 24,
    backgroundColor: "#fffde3", boxShadow: "0 0 15px 10px #fff6c7, 0 0 35px 26px #ffd061ab",
  },
  prizeAmount: {
    position: "absolute", backgroundColor: "#0d2039f5", borderRadius: 15, borderWidth: 1.4,
    paddingHorizontal: 10, paddingVertical: 1, boxShadow: "0 2px 4px #071227ab, inset 0 2px 3px #ffffff38",
  },
  prizeText: { color: "#fff7df", fontSize: 20, fontFamily: fonts.title, lineHeight: 25 },
  page: { gap: 8, padding: 3, paddingBottom: 6 },
  balance: {
    position: "absolute",
    left: 10,
    right: "54%",
    top: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  balanceText: { color: "#ffe4ac", fontWeight: "800", fontSize: 15, flexShrink: 1 },
  balanceBar: {
    height: 49,
    backgroundColor: "#0a1d38",
    borderColor: "#537c9c",
    borderWidth: 1,
    borderRadius: 15,
  },
  stall: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 },
  box: { ...pageSurface.navy, width: "49%", borderRadius: 15, overflow: "hidden", alignItems: "center" },
  feature: {
    width: "100%",
    flexDirection: "row",
    backgroundImage: "linear-gradient(110deg,#793443,#391d3c 48%,#162c51)",
  },
  chestBig: { width: "45%", height: "95%" },
  chestSmall: { width: "80%", height: "58%" },
  offerBig: { width: "51%", alignItems: "center", gap: 10 },
  offer: { flex: 1, width: "94%", alignItems: "center", justifyContent: "space-evenly", paddingBottom: 2 },
  priceTag: {
    alignSelf: "center",
    flexDirection: "row",
    borderRadius: 20,
    minHeight: 31,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 10,
  },
  priceRule: { width: 1, height: 14, backgroundColor: "#fff2c675" },
  ledger: {
    minHeight: 212,
    padding: 12,
    gap: 7,
    ...pageSurface.card,
    borderRadius: 14,
  },
  ledgerHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: pageInk.gold,
    gap: 4,
  },
  ledgerRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 35,
    gap: 4,
    borderBottomColor: pageInk.rule,
    borderBottomWidth: 1,
  },
  ledgerName: { flex: 1, minWidth: 0 },
  ledgerStatus: { width: "24%" },
  ledgerCount: {
    width: "21%",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 3,
  },
  ledgerCountHeading: { width: "21%", textAlign: "right" },
  archiveHeading: { paddingTop: 10, paddingBottom: 4 },
  archiveEmpty: { paddingVertical: 5, textAlign: "center", color: pageInk.muted },
  returnButton: { alignSelf: "center", width: "54%", marginTop: 2 },
  guide: { flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 9, paddingVertical: 5 },
  guideBubble: {
    flex: 1,
    minWidth: 0,
    minHeight: 88,
    ...pageSurface.navy,
    borderRadius: 16,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 32,
  },
  guideTail: {
    position: "absolute",
    left: -6,
    width: 11,
    height: 11,
    top: "43%",
    backgroundColor: "#162e50",
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#edb95c",
    transform: [{ rotate: "45deg" }],
  },
  guidePortrait: {
    width: 59,
    height: 59,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#c78d39",
    backgroundColor: "#366747",
    overflow: "hidden",
  },
  guidePortraitArt: { position: "absolute", width: 103, height: 98, left: -9, top: 2 },
  guideClose: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
  guideVisit: {
    alignSelf: "flex-start",
    minHeight: 34,
    marginVertical: 0,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  walletButton: { position: "absolute", left: "58%", right: "5%", top: 2 },
  marketButton: { height: 44, paddingHorizontal: 15, justifyContent: "center" },
  marketButtonFace: { borderRadius: 20, position: "absolute", top: 5, bottom: 5, left: 0, right: 0 },
  marketButtonText: {
    color: colors.cream,
    fontWeight: "800",
    fontSize: 14,
    textAlign: "center",
    includeFontPadding: false,
  },
  infoButton: {
    position: "absolute",
    left: "42%",
    top: 2,
    width: 44,
    height: 44,
    marginLeft: -22,
    alignItems: "center",
    justifyContent: "center",
  },
  infoFace: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: "#1d494b",
    alignItems: "center",
    justifyContent: "center",
  },
  infoPanel: {
    width: "88%",
    maxWidth: 390,
    backgroundColor: "#142e3e",
    borderColor: "#d0a05d",
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 15,
    gap: 10,
  },
  infoHeader: { flexDirection: "row", alignItems: "center", gap: 7 },
  infoRule: { backgroundColor: "#244658", padding: 9, borderRadius: 8, gap: 3 },
  details: { color: colors.muted, fontSize: 12, fontFamily: fonts.body },
  modal: { flex: 1, backgroundColor: "#061521bd", justifyContent: "center", alignItems: "center" },
  reveal: {
    overflow: "hidden",
    borderRadius: 19,
    backgroundColor: "#122632",
    borderWidth: 1,
    borderColor: "#b98549",
  },
  revealTitle: {
    position: "absolute",
    top: "1%",
    left: "4%",
    right: "4%",
    height: "16%",
    paddingTop: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  podium: { position: "absolute", top: "53%", width: "84%", height: "17%", alignSelf: "center" },
  revealName: {
    textAlign: "center",
    textShadowColor: "#21110b",
    textShadowRadius: 5,
    textShadowOffset: { width: 0, height: 2 },
  },
  stage: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  revealAction: { borderRadius: 24, minHeight: 46, alignItems: "center", justifyContent: "center" },
  revealFooter: { position: "absolute", bottom: "6%", left: "23%", right: "23%" },
  surprise: {
    position: "absolute",
    bottom: "100%",
    left: -24,
    right: -24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  rewardRow: {
    position: "absolute",
    top: "69.5%",
    left: "9%",
    right: "9%",
    flexDirection: "row",
    gap: 10,
  },
  reward: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 17,
    borderWidth: 1.2,
    borderBottomWidth: 2,
    paddingVertical: 7,
    backgroundColor: "#112744",
    boxShadow: "0 3px 5px #020b2070, inset 0 1px 1px #ffffff28",
  },
  energyReward: {
    borderColor: "#ebbc68",
    backgroundImage: "linear-gradient(128deg,#46516b,#1c385b 48%,#0b203b)",
  },
  gemReward: {
    borderColor: "#e9a0af",
    backgroundImage: "linear-gradient(128deg,#563c66,#2d335b 48%,#111f40)",
  },
  rewardSeal: { alignItems: "center", justifyContent: "center", padding: 2, borderRadius: 24, borderWidth: 1 },
  energySeal: { borderColor: "#ffc46294", backgroundColor: "#312b32" },
  gemSeal: { borderColor: "#ff9ebc96", backgroundColor: "#331c40" },
  rewardCopy: { flexShrink: 1, alignItems: "center" },
  rewardLabel: { color: pageInk.text, fontWeight: "600" },
});
