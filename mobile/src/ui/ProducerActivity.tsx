import { useEffect, useState } from "react";
import { AppState, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useDesignRect, type DesignRect } from "./DesignSpace";

export function useProducerActivityClock(enabled: boolean, reduced: boolean) {
  const phase = useSharedValue(0);
  const [foreground, setForeground] = useState(AppState.currentState === "active");
  useEffect(() => {
    if (reduced || !enabled) return;
    setForeground(AppState.currentState === "active");
    const subscription = AppState.addEventListener("change", (state) => setForeground(state === "active"));
    return () => subscription.remove();
  }, [enabled, reduced]);
  useEffect(() => {
    phase.set(0);
    if (enabled && foreground && !reduced) {
      phase.set(withRepeat(withTiming(1, { duration: 2350, easing: Easing.linear }), -1));
    }
    return () => cancelAnimation(phase);
  }, [enabled, foreground, phase, reduced]);
  return phase;
}

function Spark({
  clock, offset, left, top, size, rise, reduced,
}: {
  clock: SharedValue<number>;
  offset: number;
  left: `${number}%`;
  top: `${number}%`;
  size: number;
  rise: number;
  reduced: boolean;
}) {
  const animated = useAnimatedStyle(() => {
    const position = (clock.get() + offset) % 1;
    const life = Math.min(1, position / 0.44);
    const glow = Math.min(1, life * 5, (1 - life) * 4);
    return {
      opacity: reduced ? 0.82 : glow,
      transform: [
        { translateY: reduced ? 0 : -rise * life },
        { scale: reduced ? 1 : 0.7 + 0.36 * Math.sin(life * Math.PI) },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: "absolute", left, top }, animated]}>
      <Text style={{ fontSize: size, lineHeight: size * 1.2, color: "#fff5bd", textShadowColor: "#8a551f", textShadowRadius: 2 }}>
        ✦
      </Text>
    </Animated.View>
  );
}

export function ProducerActivity({
  clock, rect, slot, resting, reduced,
}: {
  clock: SharedValue<number>;
  rect: DesignRect;
  slot: number;
  resting: boolean;
  reduced: boolean;
}) {
  const placement = useDesignRect(rect);
  const width = Number(placement.width);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={placement}>
      {resting ? (
        <View style={{
          position: "absolute", left: "10%", top: "8%", paddingHorizontal: 4,
          backgroundColor: "#23374b", borderRadius: 6,
        }}>
          <Text style={{ color: "#d5e9ff", fontSize: Math.max(8, width * 0.16), fontWeight: "700" }}>
            zZz
          </Text>
        </View>
      ) : (
        <>
          <Spark clock={clock} offset={slot * 0.19} left="15%" top="27%" size={width * 0.26} rise={width * 0.17} reduced={reduced} />
          {!reduced && <>
            <Spark clock={clock} offset={slot * 0.19 + 1 / 3} left="58%" top="32%" size={width * 0.19} rise={width * 0.18} reduced={false} />
            <Spark clock={clock} offset={slot * 0.19 + 2 / 3} left="38%" top="42%" size={width * 0.14} rise={width * 0.22} reduced={false} />
          </>}
        </>
      )}
    </View>
  );
}
