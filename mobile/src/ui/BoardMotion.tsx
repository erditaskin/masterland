import { useCityTheme } from "./CityThemeProvider";
import { type Playfield, workbenchScale } from "./layout";
import { memo, useEffect, useState, type ReactNode } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Item } from "./Art";
import { Caption, Glyph, ui } from "./BoardStyle";
import { TicketRewardIcon } from "./RewardAmounts";
import { pageSurface } from "./pageTheme";
import { boardArt } from "./boardArt";
import { arc, type Arrival, type Point } from "./flightPath";

const ramp = [0, 0.12, 0.7, 0.82, 0.92, 1];
function Glint({
  time,
  dx,
  dy,
  tail,
  color,
}: {
  time: SharedValue<number>;
  dx: number;
  dy: number;
  tail: number;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const t = time.get();
    const point = arc(dx, dy, Math.max(0, Math.min(1, (t - tail * 0.038) / 0.72)));
    return {
      opacity: Math.max(0, Math.min(1, t * 10, (0.91 - t) * 9)) * (1 - tail / 6),
      transform: [{ translateX: point.x }, { translateY: point.y }, { scale: 1 - tail * 0.14 }],
    };
  });
  return <Animated.View style={[styles.spark, { backgroundColor: color, shadowColor: color }, style]} />;
}

/** The rendered tile itself travels. No timer owns the tile or edits its inventory. */
export function ArrivalEffect({
  arrival,
  children,
  onEnd,
}: {
  arrival: Arrival;
  children: ReactNode;
  onEnd: () => void;
}) {
  const winter = useCityTheme().id === "city6";
  const { x, y, kind } = arrival;
  const born = kind === "produce";
  const time = useSharedValue(0);
  useEffect(() => {
    time.set(
      withTiming(
        1,
        { duration: born ? 320 : 210, easing: Easing.linear },
        (done) => {
          if (done) scheduleOnRN(onEnd);
        },
      ),
    );
    return () => cancelAnimation(time);
  }, [born, time, onEnd]);
  const pose = useAnimatedStyle(() => {
    const t = time.get();
    const point = arc(-x, -y, Math.min(t / 0.72, 1));
    const zoom = born
      ? interpolate(t, ramp, [0.26, 0.8, 1.09, 0.91, 1.04, 1])
      : interpolate(t, [0, 0.27, 0.61, 1], [0.68, 1.22, 0.95, 1]);
    return {
      transform: [
        { translateX: born ? x + point.x : 0 },
        { translateY: born ? y + point.y : 0 },
        { rotate: (born ? 11 * Math.sin(Math.PI * Math.min(1, t / 0.72)) : 0) + "deg" },
        { scale: zoom },
      ],
    };
  });
  const impact = useAnimatedStyle(() => {
    const t = time.get();
    const v = born ? Math.max(0, (t - 0.5) * 2) : t;
    return { opacity: Math.max(0, Math.sin(v * Math.PI)), transform: [{ scale: 0.76 + 0.29 * v }] };
  });
  return (
    <>
      {winter ? (
        <Animated.View style={[StyleSheet.absoluteFill, impact]}>
          <Image
            source={require("../../assets/art/karbasan/landing.png")}
            resizeMode="contain"
            style={{ width: "99%", height: "49%", top: "52%" }}
          />
          <Image
            source={require("../../assets/art/karbasan/snow-puff.png")}
            resizeMode="contain"
            style={{ position: "absolute", bottom: "6%", width: "90%", height: "42%" }}
          />
          <Image
            source={require("../../assets/art/karbasan/shine.png")}
            style={{ position: "absolute", top: 2, right: 2, width: 14, height: 14 }}
          />
        </Animated.View>
      ) : (
        <Animated.View style={[StyleSheet.absoluteFill, impact]}>
          <View style={styles.impact} />
        </Animated.View>
      )}
      {born && (
        <View
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: [{ translateX: x }, { translateY: y }],
          }}
        >
          {[1, 2, 3, 4].map((tail) => (
            <Glint key={tail} time={time} tail={tail} dx={-x} dy={-y} color="#ffdb71" />
          ))}
        </View>
      )}
      <Animated.View style={pose}>{children}</Animated.View>
    </>
  );
}

export type Flight = { id: string; item: string; from: Point; to: Point; delay: number };
export const collectDuration = 570;

const Collectible = memo(function Collectible({
  flight,
  time,
  size,
}: {
  flight: Flight;
  time: SharedValue<number>;
  size: number;
}) {
  const { item, from, to, delay } = flight;
  const reward = item === "gold" || item === "xp" || item === "ticket";
  const style = useAnimatedStyle(() => {
    const t = Math.max(0, Math.min(1, (time.get() - delay) / (reward ? 420 : 300)));
    const travel = reward ? t * t * (2 - t) : t;
    const point = arc(to.x - from.x, to.y - from.y, travel);
    // Keep the gold stream below the camera cutout even from the leftmost ticket.
    const y = item === "gold" ? (to.y - from.y) * travel - 58 * travel * (1 - travel) : point.y;
    return {
      opacity: reward && t === 0 ? 0 : Math.min(1, 5 * (1 - t)),
      transform: [
        { translateX: point.x },
        { translateY: y },
        { scale: interpolate(t, [0, 0.16, 0.73, 1], [reward ? 0.3 : 1, 1.16, 0.8, 0.26]) },
      ],
    };
  });
  return (
    <Animated.View
      shouldRasterizeIOS
      style={[
        {
          position: "absolute",
          left: from.x - size / 2,
          top: from.y - size / 2,
          shadowColor: item === "gold" ? "#ffb123" : "#58ffbb",
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: reward ? 3 : 6,
          shadowOpacity: reward ? 0.62 : 0.9,
        },
        style,
      ]}
    >
      {item === "ticket" ? <TicketRewardIcon size={size} /> :
        item === "gold" || item === "xp" ? <Glyph source={boardArt[item]} size={size} /> : <Item id={item} size={size} />}
    </Animated.View>
  );
});

function BridgeTrain({
  time,
  delay,
  layout,
}: {
  time: SharedValue<number>;
  delay: number;
  layout: Playfield;
}) {
  const { x, y, at } = workbenchScale(layout);
  const train = useAnimatedStyle(() => {
    const t = Math.max(0, Math.min(1, (time.get() - delay) / 1130));
    return {
      opacity: Math.min(1, t * 8, (1 - t) * 9),
      transform: [
        { translateX: x * 540 * t },
        { translateY: y * (50 * t - 95 * t * (1 - t)) },
        { rotate: -5 + 18 * t + "deg" },
      ],
    };
  });
  const puff = useAnimatedStyle(() => {
    const t = Math.max(0, (time.get() - delay) / 370) % 1;
    return {
      opacity: 1 - t,
      transform: [{ translateX: -15 * t }, { translateY: -9 * t }, { scale: 0.5 + t }],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: at(369),
          left: 149 * x,
          width: 138 * x,
          height: 51 * y,
          flexDirection: "row",
        },
        train,
      ]}
    >
      <Image
        source={require("../../assets/art/karbasan/coach.png")}
        resizeMode="contain"
        style={{ width: "48%", height: "100%" }}
      />
      <Image
        source={require("../../assets/art/karbasan/engine-side.png")}
        resizeMode="contain"
        style={{ width: "52%", height: "100%", transform: [{ scaleX: -1 }] }}
      />
      <Animated.Image
        source={require("../../assets/art/karbasan/smoke.png")}
        resizeMode="contain"
        style={[{ position: "absolute", right: 3, top: -8, width: 10, height: 11 }, puff]}
      />
    </Animated.View>
  );
}

type StampProps = { tr: boolean; tickets: number; top: number };

export function DeliveryStamp(props: StampProps) {
  const time = useSharedValue(0);
  useEffect(() => {
    time.set(withTiming(720, { duration: 720, easing: Easing.linear }));
    return () => cancelAnimation(time);
  }, [time]);
  return <Stamp {...props} time={time} delay={0} />;
}

function Stamp({ tr, tickets, top, time, delay }: StampProps & { time: SharedValue<number>; delay: number }) {
  const style = useAnimatedStyle(() => {
    const t = Math.min(720, Math.max(0, time.get() - delay));
    return {
      opacity: interpolate(t, [0, 60, 520, 720], [0, 1, 1, 0]),
      transform: [
        { translateY: interpolate(t, [0, 140, 500, 720], [12, 0, -3, -18]) },
        { scale: interpolate(t, [0, 120, 210, 285, 520, 720], [0.42, 1.12, 0.97, 1, 1, 0.87]) },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" accessibilityElementsHidden
      style={[{ position: "absolute", alignSelf: "center", top }, style]}>
      <View style={[ui.center, ui.row, pageSurface.selected, styles.stamp]}>
        <Image accessible={false} source={require("../../assets/art/karbasan/seal.png")} style={{ width: 34, height: 34 }} />
        <Caption style={{ fontSize: 17 }}>{tr ? "Harika!" : "Great!"}</Caption>
        {tickets > 0 && <View style={[ui.row, ui.center, { gap: 2 }]}>
          <TicketRewardIcon size={23} />
          <Caption style={{ color: "#ffdf91", fontSize: 16 }}>+{tickets}</Caption>
        </View>}
      </View>
    </Animated.View>
  );
}

export const DeliveryEffect = memo(function DeliveryEffect({
  serial,
  flights,
  tickets,
  tr,
  size,
  layout,
  sendAt,
  onEnd,
}: {
  serial: number;
  flights: Flight[];
  tickets: number;
  tr: boolean;
  size: number;
  layout: Playfield;
  sendAt: number;
  onEnd: (serial: number) => void;
}) {
  const winter = useCityTheme().id === "city6";
  const duration = sendAt + (winter ? 1200 : 950);
  const time = useSharedValue(0);
  // Stop updating settled items and rewards while the train is still moving.
  const rewardStart = sendAt + 335;
  const itemTime = useDerivedValue(() => Math.min(time.get(), sendAt));
  const rewardTime = useDerivedValue(() => Math.max(rewardStart, Math.min(time.get(), rewardStart + 610)));
  const [rewardsMounted, setRewardsMounted] = useState(false);
  useEffect(() => {
    // Leave the tap frame to the removed tiles. The train and currency start
    // later on the same UI clock, so a delayed mount never shifts their impact.
    const prepare = setTimeout(() => setRewardsMounted(true), 150);
    time.set(
      withTiming(duration, { duration, easing: Easing.linear }, (done) => {
        if (done) scheduleOnRN(onEnd, serial);
      }),
    );
    return () => {
      clearTimeout(prepare);
      cancelAnimation(time);
    };
  }, [time, onEnd, duration, serial]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden>
      {winter && rewardsMounted && <BridgeTrain time={time} delay={sendAt + 70} layout={layout} />}
      {rewardsMounted && <Stamp time={time} tr={tr} tickets={tickets} top={layout.boardTop + layout.cellHeight * 0.72} delay={sendAt} />}
      {flights.map((flight) => (flight.delay < rewardStart || rewardsMounted) && (
        <Collectible
          key={flight.id}
          flight={flight}
          time={flight.delay >= rewardStart ? rewardTime : itemTime}
          size={flight.delay >= rewardStart ? size * 0.58 : size}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  stamp: {
    borderRadius: 24, borderColor: "#ffda86", borderWidth: 1.5,
    paddingVertical: 4, paddingLeft: 5, paddingRight: 14, gap: 6,
    boxShadow: "0 3px 6px #04152875, inset 0 2px 2px #ffffff35",
  },
  impact: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#ffbd358c",
    borderRadius: 7,
    borderWidth: 1.7,
    borderColor: "#fff7cf",
    shadowColor: "#ffac13",
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  spark: {
    position: "absolute",
    width: 7,
    height: 7,
    top: -3.5,
    left: -3.5,
    borderRadius: 4,
    shadowOpacity: 1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 0 },
  },
});
