import { memo, useEffect, useMemo } from "react";
import { Animated as Native, Image, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  LinearTransition,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { name, productionBatchSize } from "../game/engine";
import { type orderProgress, sameOrderProgress } from "../game/orderProgress";
import { cuts } from "./workbenchArt";
import { ticketItemAt, ticketSlot, type Playfield } from "./layout";
import { boardArt, producerArt } from "./boardArt";
import { Crop, Item } from "./Art";
import { Caption, Glyph, ui } from "./BoardStyle";
import { Button } from "./Controls";
import type { Page } from "./Pages";

const actors = [cuts.actor1, cuts.actor2, cuts.actor3, cuts.actor4, cuts.actor5];
const samples = Array.from({ length: 33 }, (_, i) => i / 32);

export const Workshop = memo(function Workshop({
  slot,
  width,
  height,
  clock,
  pressure,
  active,
  owned,
  status,
  cost,
  remaining,
  unlockable,
  reduced,
  id,
}: {
  slot: number;
  width: number;
  height: number;
  clock: Native.Value;
  pressure: SharedValue<number>;
  active: boolean;
  owned: boolean;
  status: string;
  cost: number;
  remaining: number;
  unlockable: boolean;
  reduced: boolean;
  id: string;
}) {
  const pose = useAnimatedStyle(() => {
    const value = pressure.get();
    return {
      opacity: 1 - Math.max(0, value) * 0.14,
      transform: reduced ? [] : [{ translateY: 2 * value }, { scale: 1 - 0.06 * value }],
    };
  });
  const wave = useMemo(
    () =>
      clock.interpolate({
        inputRange: samples,
        outputRange: samples.map((n) => height * 0.015 * Math.sin((n + slot * 0.19) * Math.PI * 2)),
      }),
    [clock, slot, height],
  );
  const localArt = !id.startsWith("frostpine-") && producerArt[id];
  const angle = localArt ? 0 : (2 - slot) * 3;
  const actor = actors[slot]!;
  // The original cutouts include soft shadows. City portraits are already cropped to their artwork.
  const artWidth = width * (localArt ? 0.86 : 1.08);
  const artHeight = Math.min(height * 0.76, artWidth * (localArt ? 1 : actor[4] / actor[3]));
  return (
    <>
      <Image
        source={cuts.base3[0]}
        resizeMode="stretch"
        style={{
          position: "absolute",
          left: -width * 0.14,
          top: -height * 0.04,
          width: width * 1.28,
          height: height * 1.04,
        }}
      />
      <Animated.View
        style={[
          {
            position: "absolute",
            left: (width - artWidth) / 2,
            bottom: height * (localArt ? 0.3 : 0.255),
            width: artWidth,
            height: artHeight,
          },
          pose,
        ]}
      >
        <Native.Image
          accessible={false}
          source={localArt || actor[0]}
          testID={"shelf-face-" + id}
          resizeMode="contain"
          fadeDuration={0}
          style={{
            width: "100%",
            height: "100%",
            opacity: owned ? (status ? 0.76 : 1) : unlockable ? 0.86 : 0.53,
            transform: [{ translateY: active && !reduced ? wave : 0 }, { rotate: angle + "deg" }],
          }}
        />
      </Animated.View>
      <View
        style={[
          ui.row,
          ui.center,
          {
            position: "absolute",
            top: height * 0.705,
            height: height * 0.165,
            left: width * 0.24,
            width: width * 0.52,
            gap: 2,
          },
        ]}
      >
        <Glyph
          size={status ? 10 : height * 0.146}
          source={
            !status
              ? cuts.energy3[0]
              : owned
                ? require("../../assets/art/karbasan/clock.png")
                : require("../../assets/art/karbasan/lock.png")
          }
        />
        <Caption
          testID={owned && status ? "producer-clock-" + id : undefined}
          style={{ color: unlockable ? "#92ffd7" : "#ffefcb", fontSize: status ? 10 : 12, flexShrink: 1 }}
        >
          {status || cost}
        </Caption>
      </View>
      {!status && remaining < productionBatchSize && remaining > 0 && (
        <View style={[ui.row, ui.center, { position: "absolute", top: height * 0.87, width, gap: 2 }]}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                width: 5,
                height: 3,
                borderRadius: 2,
                backgroundColor: i < (3 * remaining) / productionBatchSize ? "#6bffca" : "#283145",
              }}
            />
          ))}
        </View>
      )}
    </>
  );
});

const settle = LinearTransition.duration(190).easing(Easing.out(Easing.cubic));
const reveal = FadeIn.duration(155);

type Entry = ReturnType<typeof orderProgress>[number];
export const Ticket = memo(
  function Ticket({
    entry,
    width,
    height,
    language,
    onTap,
    open,
    sendAt,
    reflow,
  }: {
    entry: Entry;
    width: number;
    height: number;
    language: string;
    onTap: (id: string) => void;
    open: (p: Page) => void;
    sendAt?: number;
    reflow: boolean;
  }) {
    const { order, requirements, ready, lockedProducer, fulfilled, total } = entry;
    const deliver = ready && !sendAt;
    const tr = language === "tr";
    const action = sendAt
      ? tr
        ? "Teslim edildi"
        : "Delivered"
      : ready
        ? tr
          ? "Teslim et"
          : "Deliver"
        : lockedProducer
          ? tr
            ? "Kilidi aç"
            : "Unlock"
          : (order.warmUp ? (tr ? "Isınma " : "Warm-up ") : "") + fulfilled + "/" + total;
    const label =
      requirements.map((r) => r.quantity + " " + name(r.item_id)).join(", ") +
      ", " +
      order.gold +
      (tr ? " altın, " : " gold, ") +
      order.xp +
      " XP, " +
      action;
    const elapsed = useSharedValue(0);
    useEffect(() => {
      elapsed.set(sendAt ? withTiming(sendAt + 100, { duration: sendAt + 100, easing: Easing.linear }) : 0);
    }, [elapsed, sendAt]);
    const seal = useAnimatedStyle(() => {
      const t = Math.max(0, Math.min(1, (elapsed.get() - (sendAt ?? 0)) / 70));
      return {
        opacity: Math.min(1, t * 4),
        transform: [{ scale: interpolate(t, [0, 0.68, 1], [1.55, 0.88, 1]) }],
      };
    });
    const landed = useAnimatedStyle(() => ({ opacity: !sendAt || elapsed.get() >= sendAt ? 1 : 0.32 }));
    const rewardSize = Math.min(14, height * 0.17, width * 0.131);
    const showProgress = !ready && !lockedProducer && !order.warmUp && total > 0;
    return (
      <Animated.View
        layout={reflow ? settle : undefined}
        entering={reflow ? reveal : undefined}
        style={{ width, height }}
      >
        <View pointerEvents="none" style={[styles.edge, deliver && styles.ready]}>
          <View style={styles.paper}>
            <Crop source={cuts.ticket[0]} x={158} y={43} w={300} h={150} width={width} height={height} />
          </View>
        </View>
        <View pointerEvents="none" style={[ui.row, styles.rewards, { height: height * 0.225 }]}>
          {[order.gold, order.xp].map((amount, i) => (
            <View key={i} style={[ui.row, ui.center, styles.reward]}>
              <Glyph source={i ? boardArt.xp : boardArt.gold} size={rewardSize} />
              <Caption style={[styles.amount, { fontSize: Math.min(11.5, height * 0.135, width * 0.098) }]}>
                +{amount}
              </Caption>
            </View>
          ))}
        </View>
        <View pointerEvents="none" style={[ui.row, ui.center, styles.action, { height: height * 0.245 }]}>
          <Image
            accessible={false}
            source={deliver ? cuts.deliver[0] : require("../../assets/art/karbasan/inactive.png")}
            resizeMode="stretch"
            style={{
              position: "absolute",
              width: (width - 12) * (deliver ? 1.1 : 1),
              height: height * (deliver ? 0.34 : 0.245),
            }}
          />
          {showProgress && (
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(fulfilled / total) * 100}%` }]} />
            </View>
          )}
          <Caption style={[styles.actionText, { fontSize: Math.min(13, height * 0.15) }]}>{action}</Caption>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          testID={"order-" + order.id}
          style={StyleSheet.absoluteFill}
          onPress={({ nativeEvent }) => {
            if (ready || sendAt || (lockedProducer && nativeEvent.locationY >= height * 0.72)) {
              onTap(order.id);
              return;
            }
            const index = ticketItemAt(width, height, requirements.length, nativeEvent.locationX);
            open({ kind: "order-guide", id: order.id, itemID: requirements[index]?.item_id });
          }}
        />
        <Animated.View style={[StyleSheet.absoluteFill, landed]} pointerEvents={ready ? "none" : "box-none"}>
          {requirements.map((r, i) => {
            const { x, y, width: w, height: h } = ticketSlot(width, height, i, requirements.length);
            const complete = r.available === r.quantity;
            const multiple = r.quantity > 1;
            const icon = Math.min(w * 0.93, h * (multiple ? 0.78 : 0.94));
            return (
              <View
                key={r.item_id}
                pointerEvents="box-none"
                style={[
                  ui.center,
                  { position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h },
                ]}
              >
                <View pointerEvents="none" style={{ marginBottom: multiple ? h * 0.21 : 0 }}>
                  <Item id={r.item_id} size={icon} />
                </View>
                {multiple ? (
                  <View pointerEvents="none" style={[styles.quantity, complete && styles.complete]}>
                    <Caption style={{ fontSize: 10 }}>
                      {r.available}/{r.quantity}
                    </Caption>
                  </View>
                ) : (
                  complete && (
                    <Image
                      pointerEvents="none"
                      accessible={false}
                      source={cuts.check[0]}
                      style={styles.check}
                    />
                  )
                )}
                {!ready && (
                  <Button
                    testID={"order-item-" + order.id + "-" + r.item_id}
                    label={name(r.item_id)}
                    onPress={() => open({ kind: "order-guide", id: order.id, itemID: r.item_id })}
                    style={StyleSheet.absoluteFill}
                  >
                    {null}
                  </Button>
                )}
              </View>
            );
          })}
        </Animated.View>
        {sendAt !== undefined && (
          <Animated.Image
            pointerEvents="none"
            source={require("../../assets/art/karbasan/seal.png")}
            style={[
              {
                position: "absolute",
                top: height * 0.18,
                alignSelf: "center",
                width: height * 0.6,
                height: height * 0.6,
              },
              seal,
            ]}
          />
        )}
      </Animated.View>
    );
  },
  (a, b) =>
    a.reflow === b.reflow &&
    a.width === b.width &&
    a.height === b.height &&
    a.language === b.language &&
    a.open === b.open &&
    a.onTap === b.onTap &&
    a.sendAt === b.sendAt &&
    sameOrderProgress(a.entry, b.entry),
);

export function OrderPages({
  layout,
  count,
  index,
  next,
  tr,
}: {
  layout: Playfield;
  count: number;
  index: number;
  next: () => void;
  tr: boolean;
}) {
  if (count < 2) return null;
  return (
    <Pressable
      testID="next-order"
      accessibilityLabel={(tr ? "Sonraki sipariş" : "Next order") + ", " + (index + 1) + "/" + count}
      accessibilityRole="button"
      style={[ui.center, styles.pager, { top: layout.rail.top - 42 }]}
      onPress={next}
    >
      <View style={[ui.row, ui.center, styles.dots]}>
        {Array.from({ length: count }, (_, i) => (
          <Glyph key={i} source={index === i ? cuts.dotOn[0] : cuts.dotOff[0]} size={13} />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  edge: {
    position: "absolute",
    top: 1,
    bottom: 2,
    left: 0,
    right: 0,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: "#f9d38f",
    backgroundColor: "#ac6745",
    shadowColor: "#00112b",
    shadowOpacity: 0.75,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 2 },
  },
  ready: { borderColor: "#84ffd0", backgroundColor: "#0c8365" },
  paper: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 11,
    borderColor: "#fff6db",
    borderWidth: 1.5,
    marginBottom: 2,
    backgroundColor: "#fbe9ce",
  },
  rewards: { position: "absolute", left: 5, right: 5, top: "3%", gap: 3 },
  reward: { flex: 1, gap: 1 },
  amount: {
    color: "#3e2530",
    fontWeight: "900",
    textShadowColor: "transparent",
    flexShrink: 1,
    letterSpacing: -0.25,
  },
  action: { position: "absolute", bottom: "6.5%", left: 6, right: 6, paddingHorizontal: 12, gap: 5 },
  actionText: { color: "#fff9df", fontWeight: "900", flexShrink: 1 },
  track: {
    flex: 1,
    backgroundColor: "#021632",
    height: 7,
    borderRadius: 4,
    borderColor: "#486a92",
    borderWidth: 1,
  },
  fill: { height: "100%", backgroundColor: "#53f5c8", borderRadius: 4 },
  quantity: {
    position: "absolute",
    bottom: -1,
    backgroundColor: "#13263e",
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  complete: { backgroundColor: "#075f46" },
  check: { position: "absolute", right: 0, bottom: -1, width: 18, height: 18 },
  pager: { position: "absolute", right: 4, minWidth: 48, height: 42, paddingTop: 15 },
  dots: { backgroundColor: "#051328bb", paddingHorizontal: 4, paddingVertical: 1, borderRadius: 12 },
});
