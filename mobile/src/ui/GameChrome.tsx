import { avatars, localRankingProfile } from "./profileAvatars";
import { accountStore } from "../account/auth";
import { rankingBackendEnabled } from "../account/client";
import { rankingCache, readRankings } from "../account/rankingRepository";
import { rankingPreviewEnabled } from "../game/testMode";
import { TicketRewardIcon } from "./RewardAmounts";
import { activeSeason } from "../game/season";
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion } from "react-native-reanimated";
import {
  cityAchievementsTitle,
  earnedAchievementsLabel,
  languageStore,
} from "../i18n/locale";
import { Fragment, memo, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Animated as NativeAnimated, Easing, Image, Pressable, StyleSheet, View } from "react-native";
import { Label } from "./Controls";
import { Item } from "./Art";
import type { Language } from "../i18n/locale";
import { renderBoardGuide, type BoardGuide } from "../game/boardGuide";
import { useReadyPulse } from "./ReadyGlow";
import { Button } from "./Controls";
import {
  approvedDesignRect,
  approvedLayout,
  cityNavigationHeight,
  referenceNavigationRect,
} from "./layout";
import {
  DesignBox,
  DesignImage,
  DesignSpace,
  DesignSurface,
  DesignText,
  useDesignSpace,
  type DesignRect,
} from "./DesignSpace";
import { MaterialTray } from "./DesignMaterial";
import { belenyakaLayout, belenyakaRect } from "./belenyakaLayout";
import { frostpineWinterArt, standardArtForCity } from "./standardCityArt";
import { cityArt } from "./cityArt";
import { art } from "./theme";
import { useCityTheme } from "./CityThemeProvider";
import {
  achievementState,
  cityAchievements,
  cityOrderProgress,
  newGameXpBoost,
  level,
  energyCap,
  nextEnergySeconds,
  name,
  type Save,
} from "../game/engine";
import type { Page } from "./Pages";

export const CityBackdrop = memo(function CityBackdrop({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const theme = useCityTheme(),
    source = cityArt[theme.id]!.scene;
  const standardArt = standardArtForCity(theme.id);
  if (standardArt)
    return (
      <DesignSpace scale={width / 1206}>
        <DesignImage
          source={standardArt.scene}
          rect={[0, 0, 1206, (height * 1206) / width]}
        />
      </DesignSpace>
    );
  const m = Image.resolveAssetSource(source);
  if (!m?.width || !m.height) throw Error("Eksik şehir görseli.");
  return (
    <DesignSpace scale={width / 1206}>
      <DesignImage
        source={source}
        rect={[0, 0, 1206, (height * 1206) / width]}
        crop={[
          0,
          80,
          m.width,
          Math.min(m.height - 80, Math.round((m.width * height) / width)),
        ]}
      />
    </DesignSpace>
  );
});

export function ChromeSprite({
  index,
  rect,
  crop,
}: {
  index: number;
  crop?: readonly [number, number, number, number];
  rect: readonly [number, number, number, number];
}) {
  const m = Image.resolveAssetSource(art.icons);
  if (!m?.width || !m.height) throw Error("Eksik ikon atlası.");
  return (
    <DesignImage
      source={art.icons}
      rect={rect}
      crop={
        crop ?? [
          ((index % 4) * m.width) / 4,
          (Math.floor(index / 4) * m.height) / 2,
          m.width / 4,
          m.height / 2,
        ]
      }
      fit
    />
  );
}

const achievementBadgeCrop = (
  require("../../assets/art/route-icons-v2-bounds.json") as number[][]
)[1] as [number, number, number, number];

function EnergyWalletStatus({ save, icon, bounds, boostBounds }: {
  save: Save;
  icon: DesignRect;
  bounds: DesignRect;
  boostBounds: DesignRect;
}) {
  const [now, setNow] = useState(Date.now);
  const { scale } = useDesignSpace();
  const systemReduced = useReducedMotion();
  const boost = save.energyBoost;
  const currentTime = Math.max(now, save.energyAt, boost?.startedAt ?? 0);
  const active = !!boost && boost.endsAt > currentTime;
  const filling = save.stamina < energyCap(save);
  const pulse = useRef(new NativeAnimated.Value(0)).current;
  useEffect(() => {
    if (!filling && !active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [filling, active]);
  useEffect(() => {
    if (!active || save.reducedMotion || systemReduced) return;
    const animation = NativeAnimated.loop(NativeAnimated.sequence([
      NativeAnimated.timing(pulse, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      NativeAnimated.timing(pulse, { toValue: 0, duration: 850, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    animation.start();
    return () => { animation.stop(); pulse.setValue(0); };
  }, [active, pulse, save.reducedMotion, systemReduced]);
  const seconds = nextEnergySeconds(save, currentTime);
  const time = seconds === null ? "" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const boostSeconds = active ? Math.ceil((boost.endsAt - currentTime) / 1000) : 0;
  const boostTime = `${Math.floor(boostSeconds / 3600)}:${String(Math.floor(boostSeconds / 60) % 60).padStart(2, "0")}:${String(boostSeconds % 60).padStart(2, "0")}`;
  const showBoostExpiry = active && !filling;
  const timerBounds = showBoostExpiry ? boostBounds : bounds;
  return (
    <>
      {active && (
        <DesignBox rect={icon} testID="energyBoostActive" style={{ pointerEvents: "none" }}>
          <NativeAnimated.View style={{
            position: "absolute", inset: 2 * scale, borderRadius: icon[2] * scale / 2,
            backgroundColor: "#B52C23", borderColor: "#FFD75A", borderWidth: Math.max(1, 3 * scale),
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.91, 1.02] }) }],
          }} />
        </DesignBox>
      )}
      <ChromeSprite index={5} rect={icon} />
      {(active || seconds !== null) && (
        <>
          <DesignSurface rect={timerBounds} fill={active ? "#7F281E" : "#163749"} stroke={active ? "#FFD75A" : "#d8ae58"} radius={11} line={1} />
          <DesignText rect={timerBounds} size={24} fit bold align="center" color="#fff0c2">
            {showBoostExpiry ? `3× · ${boostTime}` : active ? `3× · ${time}` : `+1 · ${time}`}
          </DesignText>
        </>
      )}
    </>
  );
}

function GoldCounter({ target, reduced, language, bounds, size }: {
  target: number; reduced: boolean; language: string;
  bounds: readonly [number, number, number, number]; size: number;
}) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (reduced) {
      current.current = target;
      const frame = requestAnimationFrame(() => setShown(target));
      return () => cancelAnimationFrame(frame);
    }
    if (current.current === target) return;
    const from = current.current;
    const start = Date.now();
    const timer = setInterval(() => {
      const progress = Math.min(1, (Date.now() - start) / 800);
      current.current = Math.round(from + (target - from) * progress);
      setShown(current.current);
      if (progress === 1) clearInterval(timer);
    }, 33);
    return () => clearInterval(timer);
  }, [target, reduced]);
  return <DesignText rect={bounds} size={size} fit bold align="center" color="#fff0c2" accessible={false}>
    {(reduced ? target : shown).toLocaleString(language === "tr" ? "tr-TR" : "en-US")}
  </DesignText>;
}

export const WalletHUD = memo(function WalletHUD({
  save,
  width,
  height,
  safeTop = 0,
  rankingPreview = false,
  open,
}: {
  save: Save;
  width: number;
  height: number;
  safeTop?: number;
  rankingPreview?: boolean;
  open: (page: Page) => void;
}) {
  const language = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.get,
  );
  const scale = width / 1206;
  const theme = useCityTheme();
  const standardArt = standardArtForCity(theme.id);
  const source = standardArt ? belenyakaLayout : approvedLayout.wallet;
  const place = standardArt ? belenyakaRect : approvedDesignRect;
  const levelRect = place(source.level, width, height);
  const offset = Math.max(0, safeTop + 4 - levelRect[1] * scale) / scale;
  const rect = (value: readonly number[]) => {
    const r = place(value, width, height);
    return [r[0], r[1] + offset, r[2], r[3]] as const;
  };
  const [, shieldY, , shieldH] = rect(source.level);
  const badge = [76, shieldY - 5, 112, shieldH + 10] as const;
  const profileScale = 1.2;
  const profileRect = ([x, y, w, h]: DesignRect): DesignRect =>
    [badge[0] + 120 + (x - 120) * profileScale,
      badge[1] + 35 + (y - 35) * profileScale, w * profileScale, h * profileScale];
  const shield = profileRect([22, 55, 66, 69]);
  const shieldImage = standardArt ? standardArt.level : require("../../assets/art/level-shield-v11.png");
  const profileRing = profileRect([-12, -39, 134, 134]);
  const ringRadius = profileRing[2] / 2;
  const woodRim = 13 * profileScale;
  const profileWell = [
    profileRing[0] + woodRim, profileRing[1] + woodRim,
    profileRing[2] - 2 * woodRim, profileRing[3] - 2 * woodRim,
  ] as const;
  const portrait = require("../../assets/art/tutorial/reward-celebration-duo.png");
  const portraitWidth = profileRing[2] * 1.13;
  const portraitHeight = portraitWidth * 2 / 3;
  const duo = [
    profileWell[0] + (profileWell[2] - portraitWidth) / 2,
    profileWell[1] + profileWell[3] - portraitHeight,
    portraitWidth, portraitHeight,
  ] as const;
  const handWindows = [[0.015, 0.335, 0.14, 0.16], [0.785, 0.27, 0.13, 0.31]] as const;
  const profileHitRect = [
    duo[0], profileRing[1], Math.max(duo[2], shield[0] + shield[2] - duo[0]), shield[1] + shield[3] - profileRing[1],
  ] as const;
  const playerAccount = useSyncExternalStore(accountStore.subscribe, accountStore.get).user?.id;
  const ranking = useSyncExternalStore(rankingCache.subscribe, rankingCache.get);
  const localProfile = useSyncExternalStore(localRankingProfile.subscribe, localRankingProfile.get);
  useEffect(() => {
    if (rankingPreviewEnabled) void localRankingProfile.load().catch(() => {});
  }, []);
  const avatar = rankingBackendEnabled && playerAccount && ranking?.owner === playerAccount
    ? avatars[ranking.value.me.avatar]
    : rankingPreviewEnabled && localProfile ? avatars[localProfile.avatar] : undefined;
  useEffect(() => {
    if (rankingBackendEnabled && playerAccount)
      void readRankings(playerAccount).catch(() => {});
  }, [playerAccount]);
  const rankedPlayer = ranking?.owner === playerAccount ? ranking?.value.me : undefined;
  const rank = rankingPreview ? 128 : rankedPlayer?.rank;
  const rankingLabel = language === "tr" ? "Sıralama" : "Leaderboard";
  const rankingButtonLabel = rankedPlayer && !rankingPreview
    ? `${rankingLabel}, ${language === "tr" ? "sıra" : "rank"} ${rankedPlayer.rank}, ${rankedPlayer.score.total} ${language === "tr" ? "puan" : "points"}`
    : rankingLabel;
  const rankingEnabled = rankingPreviewEnabled || rankingBackendEnabled;
  const walletStride = rankingEnabled ? 229 : 264;
  const walletWidth = walletStride - 15;
  const [, gemY, , gemHeight] = rect(source.gems);
  const infoSize = Math.min(76, gemHeight * 0.88);
  const infoRight = 1152;
  const infoX = infoRight - infoSize;
  const rankingSize = Math.max(116, infoSize + 38);
  const rankingX = infoX - rankingSize - 12;
  const rankingY = Math.max(safeTop / scale + 18, gemY + (gemHeight - rankingSize) / 2);
  const rankingFace = [rankingX, rankingY, rankingSize, rankingSize] as const;
  const trophyY = rankingY - 28;
  const trophySize = 106;
  const rankChipWidth = Math.min(96, Math.max(50, 22 + String(rank ?? "").length * 14));
  const rankChip = [rankingX + (rankingSize - rankChipWidth) / 2, rankingY + 85, rankChipWidth, 29] as const;
  const gemRight = (rankingEnabled ? rankingX : infoX) - 20;
  const walletStart = gemRight - 2 * walletStride - walletWidth;
  const infoRect = [infoRight - infoSize, gemY + (gemHeight - infoSize) / 2, infoSize, infoSize] as const;
  return (
    <View style={{ position: "absolute", inset: 0 }} pointerEvents="box-none">
      <DesignSpace scale={scale}>
        <DesignBox rect={profileRing} style={{
          pointerEvents: "none",
          borderRadius: ringRadius * scale,
          backgroundColor: "#3d210f",
          shadowColor: "#07131c",
          shadowOpacity: 0.75,
          shadowRadius: 9 * scale,
          shadowOffset: { width: 0, height: 7 * scale },
          elevation: 4,
        }} />
        <DesignImage
          source={wood}
          rect={profileRing}
          crop={woodGrain}
          radius={ringRadius}
        />
        <DesignSurface rect={profileRing} stroke="#6a3918" radius={ringRadius} line={3.5} />
        <DesignSurface rect={profileWell} fill="#315c64" end="#143b51"
          stroke="#db9e50" radius={ringRadius - woodRim} line={3} />
        <DesignBox rect={profileWell} style={{
          overflow: "hidden",
          borderRadius: (ringRadius - woodRim) * scale,
          pointerEvents: "none",
        }}>
          {avatar ? (
            <DesignImage source={avatar} testID="profile-menu-avatar"
              rect={[0, 0, profileWell[2], profileWell[3]]} crop={[17, 17, 158, 158]} />
          ) : (
            <DesignImage source={portrait}
              rect={[duo[0] - profileWell[0], duo[1] - profileWell[1], duo[2], duo[3]]}
              fit />
          )}
        </DesignBox>
        {!avatar && handWindows.map(([x, y, w, h]) => (
          <DesignBox key={x} rect={[duo[0] + x * duo[2], duo[1] + y * duo[3], w * duo[2], h * duo[3]]}
            style={{ overflow: "hidden", pointerEvents: "none" }}>
            <DesignImage source={portrait} rect={[-x * duo[2], -y * duo[3], duo[2], duo[3]]} fit />
          </DesignBox>
        ))}
        <DesignImage
          source={shieldImage}
          rect={shield}
          crop={standardArt ? undefined : [161, 85, 930, 1050]}
          fit
        />
        <DesignText rect={shield} size={30 * profileScale} bold fit
          color="#fff2bf" align="center" accessible={false}>
          {level(save)}
        </DesignText>
        <DesignBox rect={profileHitRect}>
          <Button
            testID="profile-menu"
            label={language === "tr" ? `Genel seviye ${level(save)}, hesap` : `General level ${level(save)}, account`}
            onPress={() => open({ kind: "profile" })}
            feedbackFrame={{
              left: (profileRing[0] - profileHitRect[0]) * scale,
              top: 0,
              width: profileRing[2] * scale,
              height: profileRing[3] * scale,
              borderRadius: ringRadius * scale,
            }}
            style={{ flex: 1 }}
          >
            <View />
          </Button>
        </DesignBox>
        {(
          [
            ["stamina", String(save.stamina), 5, source.energy],
            [
              "gold",
              save.gold.toLocaleString(language === "tr" ? "tr-TR" : "en-US"),
              6,
              source.gold,
            ],
            ["gems", String(save.gems), 7, source.gems],
          ] as const
        ).map(([id, value, index, bounds]) => {
          const [, y, , h] = rect(bounds);
          const x = walletStart + (index - 5) * walletStride;
          const w = walletWidth;
          const diameter = h * 0.54;
          return (
            <Fragment key={id}>
              {standardArt ? (
                <DesignImage
                  source={standardArt.wallet[index - 5]}
                  rect={[x, y, w, h]}
                />
              ) : (
                <DesignSurface
                  rect={[x, y, w, h]}
                  fill="#163749"
                  end="#071f2e"
                  stroke="#d8ae58"
                  radius={h * 0.45}
                  line={2.5}
                />
              )}
              {id === "stamina" ? (
                <EnergyWalletStatus save={save} icon={[x + 7, y + h * 0.1, h * 0.8, h * 0.8]}
                  bounds={[x + 64, y + h + 3, w - 128, 33]}
                  boostBounds={[x + 36, y - 37, w - 72, 33]} />
              ) : (
                <ChromeSprite index={index} rect={[x + 7, y + h * 0.1, h * 0.8, h * 0.8]} />
              )}
              {id === "gold" ? <GoldCounter target={save.gold} reduced={save.reducedMotion} language={language}
                bounds={[x + w * 0.29, y, w * 0.46, h]} size={Math.min(34, h * 0.65)} /> : <DesignText
                rect={[x + w * 0.29, y, w * 0.46, h]}
                size={Math.min(34, h * 0.65)}
                fit
                bold
                color="#fff0c2"
                align="center"
                accessible={false}
              >
                {value}
              </DesignText>}
              <DesignSurface
                rect={[
                  x + w - diameter - 7,
                  y + (h - diameter) / 2,
                  diameter,
                  diameter,
                ]}
                fill="#173e50"
                stroke="#d8ae58"
                radius={diameter / 2}
                line={2}
              />
              <DesignText
                rect={[x + w - diameter - 7, y, diameter, h]}
                size={28}
                color="#edcb7b"
                align="center"
                accessible={false}
              >
                +
              </DesignText>
              <DesignBox
                rect={[x, y - (Math.max(h, 132) - h) / 2, w, Math.max(h, 132)]}
              >
                <Button
                  testID={id}
                  label={value}
                  onPress={() =>
                    open({ kind: id === "stamina" ? "energy" : "market" })
                  }
                  style={{ flex: 1 }}
                >
                  <View />
                </Button>
              </DesignBox>
            </Fragment>
          );
        })}
        {rankingEnabled && <>
          <DesignSurface rect={[rankingX + 2, rankingY + 6, rankingSize, rankingSize]}
            fill="#42220e" radius={rankingSize / 2} />
          <DesignImage source={wood} rect={rankingFace} crop={woodGrain} radius={rankingSize / 2} />
          <DesignSurface rect={rankingFace} stroke="#51250e" radius={rankingSize / 2} line={3} />
          <DesignSurface rect={[rankingX + 3, rankingY + 3, rankingSize - 6, rankingSize - 6]}
            stroke="#c27b34" radius={(rankingSize - 6) / 2} line={3} />
          <DesignSurface rect={[rankingX + 8, rankingY + 8, rankingSize - 16, rankingSize - 16]}
            fill="#35170760" stroke="#693611" radius={(rankingSize - 16) / 2} line={4} />
          <DesignSurface rect={[rankingX + 10, rankingY + 10, rankingSize - 20, rankingSize - 20]}
            stroke="#eda94f" radius={(rankingSize - 20) / 2} line={2} />
          <DesignImage source={require("../../assets/art/ranking/wooden-trophy.png")}
            rect={[rankingX + (rankingSize - trophySize) / 2 + 3, trophyY, trophySize, trophySize]} fit />
          <DesignSurface rect={rankChip} fill="#ffe5ac" end="#d9a15b" stroke="#653811" radius={14.5} line={2} />
          <DesignText rect={[rankChip[0], rankChip[1] - 2, rankChip[2], rankChip[3]]}
            testID="rankingHudRank" size={21} fit bold align="center" color="#4b260f">{rank ?? "–"}</DesignText>
          <DesignBox rect={[rankingX - 5, trophyY, rankingSize + 10, rankingY + rankingSize + 5 - trophyY]}>
            <Button testID="openRanking" label={rankingButtonLabel}
              onPress={() => open({ kind: "ranking" })} style={{ flex: 1 }}><View /></Button>
          </DesignBox>
        </>}
        <DesignSurface rect={infoRect} fill="#195847" end="#0b342e" stroke="#e4b65d" radius={infoSize / 2} line={3} />
        <DesignText rect={infoRect} size={40} bold align="center" color="#fff0c2">i</DesignText>
        <DesignBox rect={[rankingEnabled ? infoX - 5 : gemRight, gemY + (gemHeight - 132) / 2, rankingEnabled ? infoSize + 16 : 132, 132]}>
          <Button testID="openHowToPlay" label={language === "tr" ? "Nasıl oynanır?" : "How to play"}
            onPress={() => open({ kind: "how-to-play" })} style={{ flex: 1 }}><View /></Button>
        </DesignBox>
      </DesignSpace>
    </View>
  );
});

const pageShortcuts = [
  ["board", "Tahta", "Board", require("../../assets/art/board-dock/nav-board-relief.png")],
  ["town", "Şehir", "City", require("../../assets/art/board-dock/nav-town-relief.png")],
  ["cities", "Şehirler", "Cities", require("../../assets/art/board-dock/nav-cities-relief.png")],
  ["season", activeSeason.tr, activeSeason.en, null],
] as const;

export const GameNavigation = memo(function GameNavigation({
  width, height, bottom, language, guide, open, onGuide, save, boardEnd, boardLeft, boardWidth,
}: {
  width: number;
  height: number;
  bottom: number;
  language: Language;
  guide: BoardGuide;
  save: Save;
  boardEnd: number;
  boardLeft: number;
  boardWidth: number;
  open: (page: Page) => void;
  onGuide: (order: string) => void;
}) {
  const theme = useCityTheme();
  const scale = width / 1206;
  const standardArt = standardArtForCity(theme.id);
  const [left, top, w, h] = referenceNavigationRect(width, height, bottom, theme.id);
  const navWidth = w * scale;
  const buttonSize = Math.max(44, Math.min(55, h * scale - 9));
  const sidePadding = 15;
  const gap = 6;
  const panelWidth = navWidth - 2 * (buttonSize + sidePadding + gap);
  const panelHeight = buttonSize - 3;
  const loc = (tr: string, en: string) => language === "tr" ? tr : en;
  const [shown, setShown] = useState(guide);
  const changedAt = useRef(Date.now());
  const identity = JSON.stringify(guide);
  const displayedIdentity = JSON.stringify(shown);
  useEffect(() => {
    if (identity === displayedIdentity) return;
    const remaining = Math.max(0, 1800 - (Date.now() - changedAt.current));
    const timer = setTimeout(() => {
      changedAt.current = Date.now();
      setShown(JSON.parse(identity) as BoardGuide);
    }, remaining);
    return () => clearTimeout(timer);
  }, [identity, displayedIdentity]);
  guide = shown;
  const copy = renderBoardGuide(guide, language);
  const progress = cityOrderProgress(save);
  const boost = newGameXpBoost(save);
  const boostLabel = boost ? loc(`Yeni Oyun +%${boost} XP`, `New Game +${boost}% XP`) : "";
  const progressHeight = Math.min(44, Math.max(37, top * scale - boardEnd - 5));
  const fill = progress.remaining === null ? 1 : progress.earned / Math.max(1, progress.needed);
  const progressLabel = progress.remaining === null ? loc("Tamamlandı", "Complete")
    : progress.remaining === 0 ? loc("Teslimat gerekli", "Delivery required")
    : loc(`${progress.remaining.toLocaleString("tr-TR")} XP kaldı`, `${progress.remaining.toLocaleString("en-US")} XP left`);
  const guideLabel = guide.itemID ? `${name(guide.itemID)}. ${copy}` : copy;
  const panel = (
    <>
      <Image accessible={false} pointerEvents="none"
        source={require("../../assets/art/board-dock/guide-plaque.png")}
        resizeMode="stretch" style={{ position: "absolute", left: 0, top: 0, width: panelWidth, height: panelHeight }} />
      {guide.itemID && <Item id={guide.itemID} size={24} />}
      {!!guide.params?.ticketsEarned && <TicketRewardIcon size={23} />}
      <View style={{ flex: 1, minWidth: 0 }}>
        {guide.itemID && <Label numberOfLines={1} title size={13} color="#513017">{name(guide.itemID)}</Label>}
        <Label numberOfLines={2} size={guide.itemID ? 13 : 15} color="#513017">{copy}</Label>
      </View>
    </>
  );
  const panelStyle = {
    width: panelWidth, height: panelHeight, paddingHorizontal: 10, gap: 5, overflow: "hidden" as const,
    flexDirection: "row" as const, alignItems: "center" as const,
  };
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", inset: 0 }}>
      {standardArt && (
        <Pressable testID="board-town-progress" accessibilityRole="button"
          accessibilityLabel={loc(`Şehir seviyesi ${progress.stage}. ${progressLabel} ${boostLabel}`, `Town level ${progress.stage}. ${progressLabel} ${boostLabel}`)}
          onPress={() => open({ kind: "town" })}
          style={{ position: "absolute", left: boardLeft, width: boardWidth,
            top: boardEnd + 2, height: progressHeight,
            paddingHorizontal: 13, justifyContent: "center", gap: 5, borderRadius: 7, overflow: "hidden",
            borderWidth: 1.5, borderColor: theme.edge, backgroundColor: theme.primary }}>
          <Image source={standardArt.heading} resizeMode="stretch" accessible={false}
            style={{ position: "absolute", top: 0, left: 0, height: "100%", width: boardWidth, opacity: 0.22 }} />
          <View pointerEvents="none" style={{ position: "absolute", top: 1, left: 8, right: 8, height: 1, backgroundColor: theme.primaryLight }} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
            <View accessible={false} style={{ width: progressHeight - 8, height: progressHeight - 7, alignItems: "center", justifyContent: "center" }}>
              <Image source={standardArt.level} resizeMode="contain" accessible={false}
                style={{ position: "absolute", width: "100%", height: "100%" }} />
              <Image source={standardArt.level} resizeMode="contain" accessible={false}
                style={{ position: "absolute", width: "88%", height: "88%", tintColor: theme.primary }} />
              <Label size={18} title color="#fff1c2">{progress.stage}</Label>
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Label size={13} title color="#fff1c2">{boostLabel || loc("Şehir ilerlemesi", "Town progress")}</Label>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Label size={12} color="#fff1c2">{progressLabel}</Label>
                  <Label size={18} color={theme.highlight}>›</Label>
                </View>
              </View>
              <View style={{ height: 7, backgroundColor: "#26190fa6", borderRadius: 3, overflow: "hidden" }}>
                <View style={{ width: `${Math.min(1, fill) * 100}%`, height: "100%", borderRadius: 3, backgroundColor: theme.highlight }} />
              </View>
            </View>
          </View>
        </Pressable>
      )}
      <DesignSpace scale={scale}>
        {standardArt ? (
          <DesignImage rect={[left, top, w, h]} source={standardArt.navigation}
            crop={standardArt.navigationCrop} radius={standardArt.navigationCrop ? 52 : 0} />
        ) : <MaterialTray rect={[left, top, w, h]} />}
        {save.cityID === "city6" && (
          <DesignImage source={frostpineWinterArt.dockHolly}
            rect={[left + w - 355, top - 22, 310, 45]} fit />
        )}
      </DesignSpace>
      {save.cityID === "city6" && (
        <Image source={frostpineWinterArt.boardBottom} resizeMode="stretch"
          accessible={false} pointerEvents="none"
          style={{ position: "absolute", top: boardEnd - 16, left: boardLeft - 5, width: boardWidth + 10, height: 18 }} />
      )}
      <View style={{
        position: "absolute", left: left * scale, top: top * scale, width: navWidth, height: h * scale,
        paddingHorizontal: sidePadding, gap, flexDirection: "row", alignItems: "center",
      }}>
        <BoardDockButton id="cities" testID="tab-town" label={loc("Şehir", "Town")}
          size={buttonSize} onPress={() => open({ kind: "town" })} />
        {guide?.orderID ? (
          <Pressable accessibilityRole="button" accessibilityLabel={guideLabel}
            testID="board-guide-target" onPress={() => onGuide(guide.orderID!)} style={panelStyle}>{panel}</Pressable>
        ) : <View accessible accessibilityLabel={guideLabel} testID="board-guide" style={panelStyle}>{panel}</View>}
        <BoardDockButton id="market" testID="tab-market" label="Market"
          size={buttonSize} onPress={() => open({ kind: "market" })} />
      </View>
    </View>
  );
});

const dockButtonArt = {
  cities: require("../../assets/art/board-dock/cities.png"),
  market: require("../../assets/art/board-dock/market.png"),
};

function BoardDockButton({ id, testID, label, size, onPress }: {
  id: keyof typeof dockButtonArt;
  testID: string;
  label: string;
  size: number;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} testID={testID}
      onPress={onPress} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {({ pressed }) => (
        <Image accessible={false} pointerEvents="none" resizeMode="contain"
          source={dockButtonArt[id]} style={{
            width: size - 2, height: size - 2, transform: [{ scale: pressed ? 0.96 : 1 }],
          }} />
      )}
    </Pressable>
  );
}

const pageDockArt = require("../../assets/art/yalikoru/navigation.png");
const dockInsetArt = require("../../assets/art/board-dock/reference-cities.png");

export function CityNavigation({ language, active, onBoard, open }: {
  language: Language;
  active: string;
  onBoard: () => void;
  open: (page: Page) => void;
}) {
  return (
    <View testID="city-navigation" style={{ height: cityNavigationHeight, paddingHorizontal: 20,
      paddingVertical: 8, gap: 6, flexDirection: "row" }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={pageDockArt} resizeMode="stretch" accessible={false}
          style={{ width: "100%", height: cityNavigationHeight }} />
      </View>
      {pageShortcuts.map(([id, tr, en, icon]) => {
        const label = language === "tr" ? tr : en;
        const selected = id === active;
        return (
          <Pressable key={id} testID={`tab-${id}`} accessibilityRole="button" accessibilityLabel={label}
            accessibilityState={{ selected }} onPress={() => id === "board" ? onBoard() : open({ kind: id })}
            style={({ pressed }) => ({ flex: 1, minWidth: 0, height: 48,
              justifyContent: "center", alignItems: "center",
              borderRadius: 8, borderWidth: 1.5, overflow: "hidden",
              borderColor: selected ? "#ffd289" : "#aa7139",
              backgroundColor: selected ? "#c38a43" : "#693a22",
              transform: [{ scale: pressed ? 0.96 : 1 }] })}>
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Image source={dockInsetArt} resizeMode="stretch" accessible={false}
                style={{ width: "100%", height: "100%", opacity: selected ? 0.55 : 1 }} />
            </View>
            {id === "season" && (
              <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Image source={require("../../assets/art/board-dock/nav-market-producer.png")}
                  resizeMode="stretch" accessible={false} style={cityNavigationStyles.marketArt} />
              </View>
            )}
            {icon && <Image source={icon} resizeMode="contain" style={{ width: 38, height: 38 }} accessible={false} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const cityNavigationStyles = StyleSheet.create({
  marketArt: { width: "100%", height: "100%" },
});

const wood = require("../../assets/art/city-achievement-wood-v1.png");
const woodGrain = [310, 266, 450, 270] as const;

export function CityAchievementBadge({ save, reduced, achievementRect, open }: {
  save: Save; reduced: boolean; achievementRect: DesignRect; open: (page: Page) => void;
}) {
  const language = useSyncExternalStore(languageStore.subscribe, languageStore.get);
  const { earned, claimable } = useMemo(() => {
    let earned = 0;
    let claimable = false;
    for (const achievement of cityAchievements(save.cityID)) {
      const state = achievementState(save, achievement);
      if (state === "ready") claimable = true;
      if (state === "ready" || state === "claimed") earned++;
    }
    return { earned, claimable };
  }, [save]);
  const reducedMotion = reduced || !!save.reducedMotion;
  const badgePulse = useReadyPulse(claimable, reducedMotion, earned, -1);
  const readyLight = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(reducedMotion ? 1 : badgePulse.get(), [0, 1], ["#ffc94e", "#92c94f"]),
  }));
  const [x, y, w, h] = achievementRect;
  const { scale } = useDesignSpace();
  return <>
        <DesignSurface rect={[x, y + 4, w, h]} fill="#4b220e" radius={31} />
        <DesignImage
          source={wood}
          crop={woodGrain}
          rect={achievementRect}
          radius={31}
        />
        <DesignSurface rect={achievementRect} stroke="#663713" radius={31} line={3} />
        <DesignSurface
          rect={[x + 5, y + 5, w - 10, h - 10]}
          fill="#3216067a"
          stroke="#e4a449"
          radius={26}
          line={2}
        />
        <DesignSurface rect={[x + w * 0.14, y + h * 0.14, h * 0.72, h * 0.72]}
          fill="#562b0f" end="#331807" stroke="#b37439" radius={h * 0.36} line={2} />
        <DesignImage
          source={require("../../assets/art/route-icons-v2.png")}
          crop={achievementBadgeCrop}
          rect={[x + w * 0.14, y + h * 0.20, h * 0.72, h * 0.60]}
          fit
        />
        <DesignBox rect={[x + w * 0.11, y + h * 0.66, h * 0.20, h * 0.20]} style={{ pointerEvents: "none" }}>
          <Animated.View style={[StyleSheet.absoluteFill, {
            backgroundColor: "#ffc94e",
            borderColor: "#5a411b",
            borderRadius: h * 0.10 * scale,
            borderWidth: 2 * scale,
          }, claimable && readyLight]} />
        </DesignBox>
        <DesignText
          rect={[x + w * 0.53, y, w * 0.4, h]}
          size={42}
          bold
          fit
          align="center"
          color="#fff0c2"
          accessible={false}
        >
          {earned}
        </DesignText>
        <DesignBox
          rect={[x, y - (Math.max(132, h) - h) / 2, w, Math.max(132, h)]}
        >
          <Button
            testID="cityAchievementsHUD"
            label={`${cityAchievementsTitle(name(save.cityID), language)}, ${earnedAchievementsLabel(earned, language)}`}
            onPress={() => open({ kind: "achievements", cityID: save.cityID })}
            style={{ flex: 1 }}
          >
            <View />
          </Button>
        </DesignBox>
  </>;
}
