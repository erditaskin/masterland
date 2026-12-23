import { memo, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Animated as NativeAnimated, Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  cancelAnimation,
  interpolate,
  withDelay,
  withSequence,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { FairMotion } from "./FairMotion";
import { bonusStart, fairBalances, flights } from "./fairCues";
import type { SeasonOpening, SeasonReward } from "../game/season";
import type { MenuNews } from "./useMenuNews";
import { pageSurface } from "./pageTheme";
import { cityOrderProgress, level, name, newGameXpBoost, type Save } from "../game/engine";
import { rankingCache } from "../account/rankingRepository";
import { accountStore } from "../account/auth";
import { Button } from "./Controls";
import { Caption, Glyph, glass, ui } from "./BoardStyle";
import { boardArt } from "./boardArt";
import { workbenchScale, type Playfield } from "./layout";
import { cuts, type Cut } from "./workbenchArt";
import type { Page } from "./Pages";

export type Scale = ReturnType<typeof workbenchScale>;
type Common = { layout: Playfield; save: Save; open: (page: Page) => void; tr: boolean };
export function rect(s: Scale, x: number, y: number, w: number, h: number) {
  return { position: "absolute" as const, left: x * s.x, top: s.at(y), width: w * s.x, height: h * s.y };
}

export function Layer({ cut, scale, dx = 0, dy = 0 }: { cut: Cut; scale: Scale; dx?: number; dy?: number }) {
  const [source, x, y, w, h] = cut;
  return (
    <Image
      accessible={false}
      pointerEvents="none"
      fadeDuration={0}
      resizeMode="stretch"
      source={source}
      style={rect(scale, x + dx, y + dy, w, h)}
    />
  );
}

// Proportional glyphs from the approved lettering. Wallet values, levels and
// order amounts are laid out from live data, including localized separators.
const digits = "0123456789.,+";
const advances = [
  [25.592, 18.854, 23.416, 24.415, 25.175, 24.287, 25.027, 22.035, 25.556, 25.137, 11.127, 11.127, 25.147],
  [21.487, 15.842, 19.664, 20.501, 21.138, 20.394, 21.014, 18.508, 21.457, 21.107, 9.368, 9.368, 21.115],
  [22.858, 16.848, 20.917, 21.808, 22.485, 21.693, 22.354, 19.685, 22.825, 22.452, 9.956, 9.956, 22.461],
  [21.487, 15.842, 19.664, 20.501, 21.138, 20.394, 21.014, 18.508, 21.457, 21.107, 9.368, 9.368, 21.115],
  [29.679, 21.848, 27.151, 28.311, 29.194, 28.162, 29.022, 25.546, 29.637, 29.151, 12.868, 12.868, 29.162],
];
const Counter = memo(function Counter({
  text,
  scale: s,
  x,
  y,
  width,
  row,
  left,
}: {
  text: string;
  scale: Scale;
  x: number;
  y: number;
  width: number;
  row: number;
  left: boolean;
}) {
  const line = advances[row]!;
  const glyphs = Array.from(text, (c) => digits.indexOf(c));
  const full = glyphs.reduce((total, index) => total + line[index]!, 0);
  const zoom = Math.min(1, width / full);
  const start = left ? x : Math.round(x - width / 2) + Math.round((width - full * zoom) / 2);
  let pen = 0;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      {glyphs.map((index, i) => {
        const origin = start + Math.round(pen * zoom);
        pen += line[index]!;
        return (
          <View
            key={i}
            style={[rect(s, origin - 12 * zoom, y - 48 * zoom, 56 * zoom, 96 * zoom), { overflow: "hidden" }]}
          >
            <Image
              accessible={false}
              fadeDuration={0}
              source={require("../../assets/art/karbasan/digits.png")}
              resizeMode="stretch"
              style={{
                position: "absolute",
                left: -index * 56 * zoom * s.x,
                top: -row * 96 * zoom * s.y,
                width: 728 * zoom * s.x,
                height: 480 * zoom * s.y,
              }}
            />
          </View>
        );
      })}
    </View>
  );
});

export function Ink({
  scale: s,
  x,
  y,
  width,
  size,
  color = "#fff4d9",
  left = false,
  dark = false,
  children,
  testID,
}: {
  scale: Scale;
  x: number;
  y: number;
  width: number;
  size: number;
  color?: string;
  left?: boolean;
  dark?: boolean;
  children: ReactNode;
  testID?: string;
}) {
  const text = Array.isArray(children) ? children.join("") : String(children);
  if (/^[0-9.,+]+$/.test(text)) {
    const row = dark ? 2 : size === 37 ? 0 : size === 43 ? 4 : color === "#fff2ca" ? 3 : 1;
    return <Counter text={text} scale={s} x={x} y={y} width={width} row={row} left={left} />;
  }
  const px = Math.min(s.x, s.y * 1.1) * size;
  return (
    <View
      pointerEvents="none"
      style={[rect(s, left ? x : x - width / 2, y - 34, width, 68), { justifyContent: "center" }]}
    >
      <Text
        testID={testID}
        numberOfLines={1}
        allowFontScaling={false}
        adjustsFontSizeToFit
        style={{
          fontFamily: "ui-rounded",
          fontSize: px,
          fontWeight: "800",
          color,
          textAlign: left ? "left" : "center",
          letterSpacing: size > 48 ? s.x : 0,
          ...(!dark && {
            textShadowColor: "#100b23d9",
            textShadowRadius: 5 * s.x,
            textShadowOffset: { width: 0, height: 3 * s.y },
          }),
        }}
      >
        {children}
      </Text>
    </View>
  );
}

export const WorkbenchBackdrop = memo(function WorkbenchBackdrop({ layout }: { layout: Playfield }) {
  return (
    <Image
      source={cuts.land[0]}
      resizeMode="stretch"
      fadeDuration={0}
      pointerEvents="none"
      accessible={false}
      style={{ position: "absolute", width: layout.width, height: layout.height }}
    />
  );
});

// The badge is a crop of the same painted HUD. Its hit area never moves.
const FairCounter = memo(function FairCounter({
  clock, receipt, kind, total, tr, s, cx, width,
}: {
  clock: NativeAnimated.Value;
  receipt: SeasonOpening;
  kind: keyof SeasonReward;
  total: number;
  tr: boolean;
  s: Scale;
  cx: number;
  width: number;
}) {
  const hit = flights[kind].hit;
  const impacts = receipt.bonus ? [hit, bonusStart + hit] : [hit];
  const amounts = fairBalances(total, receipt, kind);
  const pulse = clock.interpolate({
    inputRange: impacts.flatMap((t) => [t - 20, t + 65, t + 155, t + 245]),
    outputRange: impacts.flatMap(() => [1, 1.135, 1.012, 1]),
    extrapolate: "clamp",
  });
  const left = kind === "energy" ? 642 : 953;
  const w = kind === "energy" ? 121 : 140;
  const local = { ...s, at: (y: number) => (y - 197) * s.y };
  return (
    <NativeAnimated.View pointerEvents="none" style={[
      rect(s, left, 197, w, 79), { overflow: "hidden", transform: [
        { translateY: pulse.interpolate({ inputRange: [1, 1.135], outputRange: [0, -2.5] }) },
        { scale: pulse },
      ] },
    ]}>
      <Layer cut={cuts.hud} scale={local} dx={-left} />
      {amounts.map((amount, i) => (
        <NativeAnimated.View key={i} style={[StyleSheet.absoluteFill, {
          opacity: clock.interpolate({
            inputRange: impacts.flatMap((t) => [t - 1, t]),
            outputRange: impacts.flatMap((_, j) => [Number(i === j), Number(i === j + 1)]),
            extrapolate: "clamp",
          }),
        }]}>
          <Ink scale={local} x={cx - left} y={235} width={width} size={31}>
            {amount.toLocaleString(tr ? "tr-TR" : "en-US")}
          </Ink>
        </NativeAnimated.View>
      ))}
    </NativeAnimated.View>
  );
});

export function WorkbenchWallet({
  layout,
  save,
  tr,
  open,
  energy,
  avatar,
}: Common & { energy: ReactNode; avatar?: ImageSourcePropType }) {
  const s = useMemo(() => workbenchScale(layout), [layout]);
  const fair = useContext(FairMotion);
  const receipt = save.season?.pending;
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Layer cut={cuts.hud} scale={s} />
      {avatar && (
        <>
          <Image
            accessible={false}
            source={avatar}
            testID="profile-menu-avatar"
            fadeDuration={0}
            style={[rect(s, 50, 199, 92, 92), { borderRadius: 46 * s.x }]}
          />
          <View pointerEvents="none" style={[rect(s, 54, 270, 84, 43), {
            borderRadius: 22 * s.x, borderWidth: 1, borderColor: "#ffda8e", backgroundColor: "#0b2344",
          }]} />
        </>
      )}
      <Ink scale={s} x={96} y={avatar ? 292 : 258} width={avatar ? 67 : 79} size={37} color="#fff7e6">
        {level(save)}
      </Ink>
      <Button
        testID="profile-menu"
        label={(tr ? "Genel seviye " : "General level ") + level(save) + (tr ? ", hesap" : ", account")}
        onPress={() => open({ kind: "profile" })}
        style={rect(s, 22, 186, 134, 134)}
      >
        {null}
      </Button>
      {(["stamina", "gold", "gems"] as const).map((id, i) => {
        const amount = save[id].toLocaleString(tr ? "tr-TR" : "en-US");
        const [x, w, cx, tw] = [
          [636, 132, 724, 73],
          [768, 181, 882, 119],
          [949, 141, 1048, 89],
        ][i]!;
        return (
          <View key={id} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            {fair && receipt && id !== "gold" ? (
              <FairCounter clock={fair.clock} receipt={receipt} kind={id === "stamina" ? "energy" : "gems"}
                total={save[id]} tr={tr} s={s} cx={cx!} width={tw!} />
            ) : (
              <Ink scale={s} x={cx!} y={235} width={tw!} size={31}>
                {amount}
              </Ink>
            )}
            <Button
              testID={id}
              label={amount}
              onPress={() => open({ kind: id === "stamina" ? "energy" : "market" })}
              style={rect(s, x!, 186, w!, 132)}
            >
              {null}
            </Button>
            {id === "stamina" && (
              <View pointerEvents="none" style={[ui.center, rect(s, x!, 263, w!, 40)]}>
                {energy}
              </View>
            )}
          </View>
        );
      })}
      <Button
        testID="openSettings"
        label={tr ? "Ayarlar" : "Settings"}
        style={rect(s, 1090, 186, 116, 132)}
        onPress={() => open({ kind: "profile" })}
      >
        {null}
      </Button>
    </View>
  );
}

export function WorkbenchTitle({ save, layout }: Pick<Common, "save" | "layout">) {
  const s = workbenchScale(layout);
  return save.cityID === "city6" && name(save.cityID) === "Karbasan" ? (
    <Image source={require("../../assets/art/karbasan/title-tr.png")} accessible={false}
      pointerEvents="none" resizeMode="stretch" style={rect(s, 160, 181, 442, 104)} />
  ) : (
    <Ink scale={s} x={171} y={233} width={450} size={51} left color="#fff1d3">
      {name(save.cityID)}
    </Ink>
  );
}

export function WorkbenchGuide({
  layout,
  save,
  guideLabel,
  copy,
  show,
  onPress,
  target,
  extra,
}: {
  layout: Playfield;
  save: Save;
  guideLabel: string;
  copy: string;
  show: boolean;
  target: boolean;
  onPress: () => void;
  extra: ReactNode;
}) {
  const s = workbenchScale(layout);
  return (
    <>
      <WorkbenchTitle save={save} layout={layout} />
      <Pressable
        accessibilityLabel={guideLabel}
        accessibilityRole="button"
        testID={target ? "board-guide-target" : "board-guide"}
        onPress={onPress}
        style={rect(s, 156, 186, 480, 132)}
      />
      {show && (
        <Pressable
          style={[
            glass,
            ui.row,
            ui.center,
            rect(s, 57, 307, 1092, 101),
            { paddingHorizontal: 8, gap: 5, borderRadius: 15 },
          ]}
          onPress={onPress}
        >
          {extra}
          <Caption style={{ fontSize: 12, textAlign: "center", flexShrink: 1 }} numberOfLines={2}>
            {copy}
          </Caption>
        </Pressable>
      )}
    </>
  );
}

function MenuBag({ s, count, active }: { s: Scale; count: number; active: boolean }) {
  const phase = useSharedValue(0);
  useEffect(() => {
    phase.set(0);
    if (!active || !count) return;
    const toss = () => withTiming(1, { duration: 1380, easing: Easing.linear });
    phase.set(withSequence(withDelay(650, toss()), withDelay(9000, withTiming(0, { duration: 0 })), toss()));
    return () => cancelAnimation(phase);
  }, [active, count, phase]);

  const shake = useAnimatedStyle(() => {
    const t = phase.get();
    // Shorter flights and smaller rebounds keep the bag grounded between jumps.
    const jump = (start: number, end: number, height: number) => {
      const u = (t - start) / (end - start);
      return u > 0 && u < 1 ? -4 * height * u * (1 - u) : 0;
    };
    const y = jump(0.1, 0.4, 10) + jump(0.46, 0.7, 6.4) + jump(0.76, 0.94, 3.6);
    const squash = interpolate(t,
      [0, 0.07, 0.12, 0.25, 0.4, 0.43, 0.48, 0.58, 0.7, 0.73, 0.78, 0.85, 0.94, 0.96, 1],
      [1, 0.89, 1.06, 1, 1, 0.88, 1.045, 1, 1, 0.92, 1.03, 1, 1, 0.96, 1]);
    const angle = interpolate(t, [0, 0.1, 0.25, 0.4, 0.58, 0.7, 0.85, 0.94, 1], [0, -3, 5, 0, -3.5, 0, 2, 0, 0]);
    return {
      transform: [
        { translateY: y },
        { rotate: angle + "deg" },
        { scaleX: 1 + (1 - squash) * 0.55 },
        { scaleY: squash },
      ],
    };
  });
  const star = useAnimatedStyle(() => {
    const t = phase.get();
    return {
      opacity: interpolate(t, [0, 0.1, 0.22, 0.39, 0.54, 1], [0, 0, 1, 1, 0, 0]),
      transform: [
        { translateY: interpolate(t, [0, 0.1, 0.23, 0.32, 0.4, 0.55, 1], [0, 0, -18, -22, -19, 0, 0]) },
        { rotate: (t * 170 - 44) + "deg" },
      ],
    };
  });
  const [source, x, y, w, h] = cuts.bag;
  return (
    <View pointerEvents="none" style={rect(s, x, y, w, h)}>
      {active && count > 0 && (
        <Animated.Image source={boardArt.gold} accessible={false}
          style={[{ position: "absolute", width: 17, height: 17, top: "21%", left: "38%" }, star]} />
      )}
      <Animated.Image source={source} accessible={false} resizeMode="stretch"
        style={[{ width: "100%", height: "100%", transformOrigin: "bottom center" }, shake]} />
    </View>
  );
}

function AchievementNotice({ s, earned, tr, reduced }: {
  s: Scale;
  earned: number;
  tr: boolean;
  reduced: boolean;
}) {
  const previous = useRef(earned);
  const [count, setCount] = useState(0);
  const time = useSharedValue(0);
  useEffect(() => {
    const added = earned - previous.current;
    previous.current = earned;
    if (added <= 0) return;
    // Mount the trophy after the ticket stamp, outside the first delivery frames.
    const delay = reduced ? 0 : 1050;
    const show = setTimeout(() => {
      setCount(added);
      time.set(0);
      if (!reduced) time.set(withTiming(1, { duration: 1630, easing: Easing.linear }));
    }, delay);
    const timer = setTimeout(() => setCount(0), delay + 1660);
    return () => {
      clearTimeout(show);
      clearTimeout(timer);
      cancelAnimation(time);
    };
  }, [earned, reduced, time]);
  const motion = useAnimatedStyle(() => {
    const t = time.get();
    const fly = Math.max(0, (t - 0.78) / 0.22) ** 2;
    return {
      opacity: interpolate(t, [0, 0.07, 0.94, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: fly * s.x * 477 },
        { translateY: s.y * (interpolate(t, [0, 0.12, 0.78, 1], [60, -10, 0, 0]) + fly * 485) },
        { scale: interpolate(t, [0, 0.12, 0.2, 0.78, 1], [0.42, 1.08, 1, 1, 0.17]) },
      ],
    };
  });
  if (!count) return null;
  return (
    <Animated.View pointerEvents="none" testID="achievement-notice"
      style={[{ position: "absolute", alignSelf: "center", top: s.at(1870) }, !reduced && motion]}>
      <View style={[ui.row, ui.center, pageSurface.navy, {
        gap: 8, paddingLeft: 6, paddingRight: 16, paddingVertical: 5, borderWidth: 1.5, borderRadius: 26,
        borderColor: "#ffcc67", boxShadow: "0 4px 9px #06132985, inset 0 2px 2px #ffffff38" }]}>
        <Glyph source={boardArt.cup} size={38} />
        <View>
          <Caption style={{ fontSize: 15, color: "#ffdf94" }}>
            {tr ? count + " yeni başarı!" : count === 1 ? "New achievement!" : count + " new achievements!"}
          </Caption>
          <Caption style={{ fontSize: 11 }}>{tr ? "Çantadan al" : "Claim in your bag"}</Caption>
        </View>
      </View>
    </Animated.View>
  );
}

export function WorkbenchDock({
  layout,
  save,
  open,
  tr,
  news,
  rankingEnabled,
  achievements,
}: Common & {
  news: MenuNews;
  rankingEnabled: boolean;
  achievements: string;
}) {
  const owner = useSyncExternalStore(accountStore.subscribe, accountStore.get).user?.id;
  const ranking = useSyncExternalStore(rankingCache.subscribe, rankingCache.get);
  const rank = owner && ranking?.owner === owner ? ranking.value.me.rank : undefined;
  const rankingLabel = (tr ? "Sıralama" : "Leaderboard") + (rank ? " · " + rank : "");
  const count = news.collection + news.achievements;
  const badgeText = (n: number) => n + (tr ? " yeni" : " new");
  const [expanded, setExpanded] = useState(false);
  const reduced = useReducedMotion() || save.reducedMotion;
  const s = workbenchScale(layout);
  const progress = cityOrderProgress(save);
  const fill = progress.remaining === null ? 1 : Math.min(1, progress.earned / Math.max(1, progress.needed));
  const value = useSharedValue(fill);
  useEffect(() => {
    value.set(reduced ? fill : withTiming(fill, { duration: 430, easing: Easing.out(Easing.cubic) }));
  }, [value, fill, reduced]);
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: value.get() }] }));
  const [detail, setDetail] = useState(false);
  const boost = newGameXpBoost(save);
  const label =
    (tr ? "Şehir seviyesi " : "Town level ") +
    progress.stage +
    " · " +
    (progress.remaining === null
      ? tr
        ? "Tamamlandı"
        : "Complete"
      : progress.remaining + (tr ? " XP kaldı" : " XP left")) +
    (boost ? " · +%" + boost + " XP" : "");
  const actions = [
    ["orders", "tab-orders", tr ? "Siparişler" : "Orders", boardArt.journal],
    ["collection", "board-collection", tr ? "Koleksiyon" : "Collection", boardArt.iceBook],
    ["achievements", "cityAchievementsHUD", tr ? "Başarılar" : "Achievements", boardArt.brassCompass],
    ["season", "tab-season", tr ? "Panayır" : "Fair", boardArt.tent],
    ["market", "tab-market", tr ? "Market" : "Shop", boardArt.shop],
    ["how-to-play", "openHowToPlay", tr ? "Nasıl oynanır?" : "How to play", boardArt.ledger],
    ["ranking", "openRanking", tr ? "Sıralama" : "Leaderboard", boardArt.cup],
  ] as const;
  return (
    <View pointerEvents="box-none" testID="city-navigation" style={StyleSheet.absoluteFill}>
      <Layer cut={cuts.track} scale={s} />
      <Animated.Image
        source={cuts.lit[0]}
        accessible={false}
        resizeMode="stretch"
        style={[rect(s, 242, 2438, 685, 20), { transformOrigin: "left center" }, bar]}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Layer
          key={i}
          cut={(i + 1) / 6 <= fill ? cuts.gemOn : cuts.gemOff}
          scale={s}
          dx={360 + i * 109}
          dy={2448}
        />
      ))}
      <Layer cut={cuts.crest} scale={s} />
      <Ink scale={s} x={238} y={2440} width={58} size={43} color="#ffda76">
        {progress.stage}
      </Ink>
      <Layer cut={cuts.map} scale={s} />
      <AchievementNotice s={s} earned={news.earned} tr={tr} reduced={reduced} />
      <MenuBag s={s} count={count} active={!reduced && !expanded} />
      <Button
        testID="tab-cities"
        label={tr ? "Şehirler" : "Cities"}
        style={rect(s, 0, 2360, 192, 160)}
        onPress={() => open({ kind: "cities" })}
      >
        {null}
      </Button>
      <Button
        testID="board-town-progress"
        label={label}
        style={rect(s, 192, 2370, 768, 148)}
        onPress={() => open({ kind: "town" })}
        onLongPress={() => setDetail((v) => !v)}
      >
        {null}
      </Button>
      {detail && (
        <Pressable
          style={[glass, ui.center, rect(s, 205, 2315, 772, 86), { borderRadius: 10 }]}
          onPress={() => setDetail(false)}
        >
          <Caption>{label}</Caption>
        </Pressable>
      )}
      <Button
        testID="workbench-bag"
        label={(tr ? "Çanta ve menü" : "Bag and menu") + (count ? ", " + badgeText(count) : "")}
        style={rect(s, 960, 2352, 246, 168)}
        onPress={() => setExpanded((v) => !v)}
      >
        {null}
      </Button>
      {count > 0 ? (
        <View pointerEvents="none" testID="bag-news" style={[
          ui.center, pageSurface.ruby, rect(s, 1107, 2352, 70, 65), { borderRadius: 15 },
        ]}>
          <Caption style={{ fontSize: 12 }}>{count}</Caption>
        </View>
      ) : news.claimable && (
        <View pointerEvents="none" style={[
          rect(s, 1130, 2370, 34, 34),
          { backgroundColor: "#3feaa0", borderColor: "#ffdf8e", borderWidth: 1.5, borderRadius: 10 },
        ]} />
      )}
      {expanded && (
        <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
          <Pressable
            accessibilityLabel={tr ? "Kapat" : "Close"}
            accessibilityRole="button"
            style={[StyleSheet.absoluteFill, { backgroundColor: "#04142a66" }]}
            onPress={() => setExpanded(false)}
          />
          <Animated.View
            entering={reduced ? undefined : FadeInDown.duration(160)}
            style={[
              pageSurface.navy,
              {
                position: "absolute",
                bottom: layout.bottom + 8,
                right: 11,
                width: Math.min(287, layout.width - 22),
                borderRadius: 21,
                padding: 10,
                backgroundColor: "#0c2543fa",
              },
            ]}
          >
            {actions.map(([kind, id, label, icon]) => {
              if (kind === "ranking" && !rankingEnabled) return null;
              const unread = kind === "collection" || kind === "achievements" ? news[kind] : 0;
              const title = kind === "ranking" ? rankingLabel : kind === "achievements" ? achievements : label;
              return (
                <Button
                  key={id}
                  label={title + (unread ? ", " + badgeText(unread) : "")}
                  testID={id}
                  style={{ height: Math.min(56, Math.max(44, layout.height / 14)), borderBottomColor: "#cedfff27", borderBottomWidth: 1 }}
                  onPress={() => {
                    setExpanded(false);
                    open(kind === "achievements" ? { kind, cityID: save.cityID } : { kind });
                  }}
                >
                  <View style={[ui.row, { width: "100%", paddingHorizontal: 12, gap: 14 }]}>
                    <Glyph source={icon} size={35} />
                    <Caption style={{ fontSize: 16, flexShrink: 1 }}>{label}</Caption>
                    {unread > 0 && (
                      <View style={[pageSurface.ruby, { marginLeft: "auto", borderRadius: 14, paddingHorizontal: 9, paddingVertical: 3 }]}>
                        <Caption testID={"new-" + kind} style={{ fontSize: 12 }}>{badgeText(unread)}</Caption>
                      </View>
                    )}
                    {kind === "ranking" && <Caption testID="rankingHudRank">{rank ?? "–"}</Caption>}
                  </View>
                </Button>
              );
            })}
            <Pressable
              accessibilityRole="button"
              style={[ui.center, pageSurface.jade, { height: 44, borderRadius: 22, marginTop: 8 }]}
              onPress={() => setExpanded(false)}
            >
              <Caption style={ui.gold}>{tr ? "Kapat" : "Close"}</Caption>
            </Pressable>
          </Animated.View>
        </View>
      )}
    </View>
  );
}
