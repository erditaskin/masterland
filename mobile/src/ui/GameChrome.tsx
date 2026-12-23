import type { MenuNews } from "./useMenuNews";
import { WorkbenchBackdrop, WorkbenchTitle, WorkbenchWallet, WorkbenchDock, WorkbenchGuide } from "./Workbench";
import { usePlayerProfile } from "./usePlayerProfile";
import { rankingBackendEnabled } from "../account/client";
import { readRankings } from "../account/rankingRepository";
import { rankingPreviewEnabled } from "../game/testMode";
import { TicketRewardIcon } from "./RewardAmounts";

import { languageStore, cityAchievementsTitle, earnedAchievementsLabel, type Language } from "../i18n/locale";
import { memo, useEffect, useState, useSyncExternalStore } from "react";
import { Image, View, StyleSheet, Pressable } from "react-native";
import { renderBoardGuide, type BoardGuide } from "../game/boardGuide";
import { Item } from "./Art";
import { DesignImage } from "./DesignSpace";
import { cityNavigationHeight, type Playfield } from "./layout";
import { boardSkin, Caption, glass, tones, ui } from "./BoardStyle";
import { useCityTheme } from "./CityThemeProvider";
import { boardArt, dockCorners, panoramas } from "./boardArt";
import { art } from "./theme";
import {
  energyCap,
  nextEnergySeconds,
  name,
  type Save,
} from "../game/engine";
import type { Page } from "./Pages";

type Open = (page: Page) => void;

export const CityBackdrop = memo(function CityBackdrop({ layout }: { layout: Playfield }) {
  const { id } = useCityTheme();
  if (id === "city6") return <WorkbenchBackdrop layout={layout} />;
  const [dark, mid] = tones[id]!;
  const { width, rail, top, shelfTop, shelfHeight, masteryTop } = layout;
  const skin = boardSkin(id);
  const sceneHeight = rail.top - top + rail.height * 0.23;
  const sky = panoramas[id];
  // Keep the buildings below the wallet, with room for the sensor housing.
  const panoramaHeight = top + sceneHeight;
  const panoramaWidth = Math.max(width, panoramaHeight * 2.68);
  const fade = Math.max(15, rail.height * 0.37);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        StyleSheet.absoluteFill,
        {
          overflow: "hidden",
          backgroundColor: dark,
          backgroundImage: "linear-gradient(168deg, " + dark + " 19%, " + mid + " 46%, " + dark + " 92%)",
        },
      ]}
    >
      <View style={{ height: top + sceneHeight, width, overflow: "hidden" }}>
        <Image
          source={sky}
          fadeDuration={0}
          resizeMode="stretch"
          style={{ width: panoramaWidth, height: panoramaHeight, alignSelf: "center" }}
        />
        <View
          style={{
            position: "absolute",
            top: 0,
            width,
            height: top + sceneHeight,
            backgroundImage:
              "linear-gradient(180deg, #08132299, #08132292 37%, #09132a70 47%, transparent 65%,transparent 81%," +
              dark +
              ")",
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          top: rail.top + rail.height - fade,
          height: fade * 2,
          width,
          backgroundImage: "linear-gradient(180deg, " + dark + "00, " + dark + "90, " + dark + "00)",
        }}
      />
      <View
        style={{
          position: "absolute",
          width,
          top: shelfTop - 10,
          height: shelfHeight + 26,
          backgroundImage:
            "linear-gradient(180deg, " +
            dark +
            "00, #0311208f 6%, " +
            skin.reflected +
            "22 43%, " +
            skin.reflected +
            "69 79%, " +
            dark +
            "00)",
        }}
      />
      <View
        style={{
          position: "absolute",
          width,
          bottom: 0,
          top: masteryTop - 8,
          backgroundImage:
            "linear-gradient(165deg," +
            dark +
            "00, " +
            mid +
            "99," +
            dark +
            " 75%, " +
            skin.reflected +
            "77)",
        }}
      />
      {dockCorners[id]?.map((source, index) => (
        <Image
          key={index}
          source={source}
          fadeDuration={0}
          resizeMode="contain"
          style={{
            position: "absolute",
            bottom: -width * 0.06,
            [index ? "right" : "left"]: -width * 0.025,
            width: width * 0.233,
            height: width * 0.219,
            transform: [{ scaleX: index ? -1 : 1 }],
          }}
        />
      ))}
    </View>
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
  const icon = [boardArt.energy, boardArt.gold, boardArt.gem][index - 5];
  if (icon && !crop) return <DesignImage source={icon} rect={rect} fit />;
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

function EnergyStatus({ save }: { save: Save }) {
  const [now, setNow] = useState(Date.now);
  const filling = save.stamina < energyCap(save);
  const boost = save.energyBoost;
  const active = !!boost && boost.endsAt > now;
  useEffect(() => {
    if (!active && !filling) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active, filling]);
  const seconds = nextEnergySeconds(save, Math.max(now, save.energyAt));
  if (!active && seconds === null) return null;
  const left = seconds ?? Math.ceil((boost!.endsAt - now) / 1000);
  const label = (active ? "3× " : "+1 ") + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  return (
    <View
      testID={active ? "energyBoostActive" : "energy-refill"}
      style={[
        ui.center,
        {
          height: "94%",
          width: "94%",
          backgroundColor: active ? "#a83122" : "#102440f2",
          borderRadius: 7,
        },
      ]}
    >
      <Caption style={{ fontSize: 9, textAlign: "center", width: "95%", color: "#fff2ca" }}>{label}</Caption>
    </View>
  );
}

export const WalletHUD = memo(function WalletHUD({
  save,
  layout,
  open,
  showTools,
}: {
  save: Save;
  layout: Playfield;
  open: Open;
  showTools: boolean;
}) {
  const language = useSyncExternalStore(languageStore.subscribe, languageStore.get);
  const { playerAccount, avatar } = usePlayerProfile();
  useEffect(() => {
    if (rankingBackendEnabled && playerAccount) void readRankings(playerAccount).catch(() => {});
  }, [playerAccount]);
  const tr = language === "tr";
  return (
    <>
      {!showTools && <WorkbenchTitle layout={layout} save={save} />}
      <WorkbenchWallet
        save={save}
        layout={layout}
        tr={tr}
        open={open}
        avatar={avatar}
        energy={<EnergyStatus save={save} />}
      />
    </>
  );
});

export const GameNavigation = memo(function GameNavigation({
  save,
  news,
  layout,
  open,
  language,
  guide,
  onGuide,
  showHint,
}: {
  save: Save;
  layout: Playfield;
  open: Open;
  language: Language;
  guide: BoardGuide;
  onGuide: (id: string) => void;
  showHint: boolean;
  news: MenuNews;
}) {
  const tr = language === "tr";
  const { earned } = news;
  const copy = renderBoardGuide(guide, language);
  const guideLabel = guide.itemID ? name(guide.itemID) + ". " + copy : copy;
  const [showTip, setShowTip] = useState(false);
  useEffect(() => {
    if (!showTip) return;
    const timer = setTimeout(() => setShowTip(false), 3600);
    return () => clearTimeout(timer);
  }, [showTip]);
  const hint =
    showTip ||
    showHint ||
    guide.key === "guide.board.full" ||
    guide.key === "guide.board.emergencySpace" ||
    guide.key === "guide.board.energy";
  return (
    <>
      <WorkbenchGuide
        layout={layout}
        save={save}
        guideLabel={guideLabel}
        copy={copy}
        target={!!guide.orderID}
        show={hint}
        extra={
          guide.itemID ? (
            <Item id={guide.itemID} size={30} />
          ) : guide.params?.ticketsEarned ? (
            <TicketRewardIcon size={20} />
          ) : null
        }
        onPress={() => {
          setShowTip((v) => !v);
          if (guide.orderID) onGuide(guide.orderID);
        }}
      />
      <WorkbenchDock
        save={save}
        layout={layout}
        tr={tr}
        open={open}
        achievements={
          cityAchievementsTitle(name(save.cityID), language) +
          ", " +
          earnedAchievementsLabel(earned, language)
        }
        news={news}
        rankingEnabled={rankingPreviewEnabled || rankingBackendEnabled}
      />
    </>
  );
});

const pageTabs = [
  ["board", "Tahta", "Board", require("../../assets/art/board-dock/nav-board-relief.png")],
  ["town", "Şehir", "Town", boardArt.journal],
  ["cities", "Şehirler", "Cities", null],
  ["season", "Panayır", "Fair", boardArt.fairStall],
] as const;
const Dock = memo(function Dock({
  language,
  active,
  open,
  onBoard,
  height,
}: {
  language: Language;
  active?: string;
  open: Open;
  onBoard: () => void;
  height: number;
}) {
  const { id } = useCityTheme();
  const skin = boardSkin(id);
  return (
    <View
      testID="city-navigation"
      style={[
        glass,
        ui.row,
        {
          height,
          borderRadius: height * 0.22,
          backgroundColor: "#101e3c",
          borderColor: "#c38a42",
          borderWidth: 1.3,
          paddingHorizontal: 3,
        },
      ]}
    >
      {pageTabs.map(([key, tr, en, icon], i) => {
        const label = language === "tr" ? tr : en;
        const selected = active === key || (!active && i === 0);
        return (
          <Pressable
            key={key}
            testID={"tab-" + key}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => (key === "board" ? onBoard() : open({ kind: key }))}
            style={[ui.center, { flex: 1, height: "100%", borderRadius: 12 }, selected && {backgroundImage:"linear-gradient(180deg, #267d8d, #093c53)"}]}
          >
            {({ pressed }) => (
              <>
                {i !== 0 && (
                  <View
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "15%",
                      height: "70%",
                      width: 0.7,
                      backgroundColor: "#fffcf544",
                    }}
                  />
                )}
                <Image
                  accessible={false}
                  source={icon ?? skin.village}
                  fadeDuration={0}
                  resizeMode="contain"
                  style={{
                    height: height * 0.735,
                    width: "86%",
                    marginTop: -7,
                    transform: [{ scale: pressed ? 0.9 : 1 }],
                  }}
                />
                <Caption
                  style={{
                    color: selected ? "#ffdf91" : "#fff4db",
                    fontSize: Math.min(13, height * 0.221),
                    marginTop: 1,
                  }}
                >
                  {label}
                </Caption>
                {selected && (
                  <View
                    style={{
                      position: "absolute",
                      bottom: 1,
                      left: "12%",
                      right: "12%",
                      height: 2.5,
                      borderRadius: 5,
                      backgroundColor: skin.glow,
                      boxShadow: "0 0 5px 1px " + skin.accent,
                    }}
                  />
                )}
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
});

export function CityNavigation({
  language,
  active,
  open,
  onBoard,
}: {
  language: Language;
  active: string;
  open: Open;
  onBoard: () => void;
}) {
  return (
    <Dock language={language} active={active} open={open} onBoard={onBoard} height={cityNavigationHeight} />
  );
}
