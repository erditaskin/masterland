import { memo, useEffect, useImperativeHandle, useState, type Ref } from "react";
import { Image, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { cuts } from "./workbenchArt";

const styles = StyleSheet.create({
  selected: {
    position: "absolute", inset: 0.5, borderRadius: 8, borderWidth: 1.5,
    borderColor: "#315220", backgroundColor: "#a1e47a73",
  },
  hidden: { opacity: 0 },
  brackets: { position: "absolute", inset: 0.5 },
  corner: {
    position: "absolute", width: 16, height: 16,
    borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 8,
    borderColor: "#98c86b", shadowColor: "#183714", shadowOpacity: 1,
    shadowRadius: 1, shadowOffset: { width: 0, height: 0.5 },
  },
  glint: {
    position: "absolute", left: -2.5, top: -2.5, width: 12, height: 12,
    borderTopWidth: 1.5, borderLeftWidth: 1.5, borderTopLeftRadius: 6,
    borderColor: "#ecffc3",
  },
  match: {
    position: "absolute", inset: 1, borderRadius: 8,
    borderWidth: 2.5, borderColor: "#ffe39a", backgroundColor: "#fff3cd44",
  },
  idle: { backgroundColor: "transparent" },
  rim: {
    ...StyleSheet.absoluteFill, borderRadius: 5.5, borderWidth: 1.5, borderColor: "#b16812",
  },
  target: {
    position: "absolute", inset: -1, borderRadius: 10, borderWidth: 3.5,
    borderColor: "#ffe39a", backgroundColor: "#fff3cd44",
  },
  tick: {
    position: "absolute", right: 1.5, bottom: 2, width: 18, height: 16,
    shadowColor: "#062c1c", shadowOpacity: 0.6, shadowOffset: { width: 0, height: 1 }, shadowRadius: 1,
  },
  tickOutline: {
    position: "absolute", left: 0, top: 0, width: 18, height: 11, borderRadius: 2,
    borderLeftWidth: 6, borderBottomWidth: 6, borderColor: "#005b31", transform: [{ rotate: "-45deg" }],
  },
  tickLight: {
    position: "absolute", left: 1.5, top: 1.5, width: 15, height: 8, borderRadius: 1,
    borderLeftWidth: 3, borderBottomWidth: 3, borderColor: "#f6ffce", transform: [{ rotate: "-45deg" }],
  },
});

export function MergeFrame({ state }: { state?: "hover" | "idle" }) {
  return (
    <View style={[
      state === "hover" ? styles.target : styles.match,
      state === "idle" && styles.idle,
    ]}>
      <View style={styles.rim} />
    </View>
  );
}

export type BoardFocusHandle = { setDragTargets: (targets: number[] | null) => void };

/** A drag changes only this overlay at pickup and release, never the whole grid. */
export const BoardFocus = memo(function BoardFocus({
  ref, selected: source, matches: selectedMatches, positions, reduced,
}: {
  ref: Ref<BoardFocusHandle>;
  selected: number | null;
  matches: readonly number[];
  positions: ViewStyle[];
  reduced: boolean;
}) {
  const [dragTargets, setDragTargets] = useState<number[] | null>(null);
  useImperativeHandle(ref, () => ({ setDragTargets }), []);
  const selected = dragTargets === null ? source : null;
  const matches = dragTargets ?? selectedMatches;
  const active = selected !== null || matches.length > 0;
  // One short UI-thread pulse for the source and all its matches. Keep the contours when it settles.
  const phase = useSharedValue(0);
  useEffect(() => {
    phase.set(0);
    if (active && !reduced) {
      phase.set(withRepeat(withTiming(1, { duration: 470, easing: Easing.inOut(Easing.sin) }), 6, true));
    }
    return () => cancelAnimation(phase);
  }, [active, phase, reduced, selected]);
  const corners = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.09 * phase.get() }] }));
  const pulse = useAnimatedStyle(() => ({ opacity: 1 - 0.32 * phase.get() }));
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={[positions[selected ?? 0], selected === null && styles.hidden]}
        testID={selected === null ? undefined : "selected-cell-" + selected}
      >
        <View style={styles.selected} />
        <Image
          source={cuts.ready[0]}
          resizeMode="stretch"
          fadeDuration={0}
          style={{ width: "100%", height: "100%" }}
        />
        <Animated.View style={[styles.brackets, corners]}>
          {[0, 1, 2, 3].map((corner) => (
            <View key={corner} style={[styles.corner, {
              [corner % 2 ? "right" : "left"]: 0,
              [corner >= 2 ? "bottom" : "top"]: 0,
              transform: [{ scaleX: corner % 2 ? -1 : 1 }, { scaleY: corner >= 2 ? -1 : 1 }],
            }]}>
              <View style={styles.glint} />
            </View>
          ))}
        </Animated.View>
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, pulse]}>
        {matches.map((i) => (
          <View key={i} style={positions[i]} testID={"merge-target-" + i}>
            <MergeFrame />
          </View>
        ))}
      </Animated.View>
    </View>
  );
});

export function ReadyCheck({ pulse, dragID, tileID }: {
  pulse: SharedValue<number>;
  dragID: SharedValue<string>;
  tileID: string;
}) {
  const motion = useAnimatedStyle(() => ({
    opacity: dragID.get() === tileID ? 0 : 1,
    transform: [{ scale: 0.85 * (1 + 0.13 * pulse.get()) }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.tick, motion]}>
      <View style={styles.tickOutline} />
      <View style={styles.tickLight} />
    </Animated.View>
  );
}
