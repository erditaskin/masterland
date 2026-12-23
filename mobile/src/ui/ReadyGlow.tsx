import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

const boardPulseEasing = Easing.inOut(Easing.sin);
const defaultPulseEasing = Easing.inOut(Easing.quad);

/** One UI-thread clock serves ready backgrounds and the subtle icon scale. */
export function useReadyPulse(
  enabled: boolean,
  reduced: boolean,
  trigger: number | string,
  repeats = 3,
  smooth = false,
) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(pulse);
    pulse.set(0);
    if (enabled && !reduced)
      pulse.set(
        withRepeat(
          withSequence(
            withTiming(1, { duration: 550, easing: smooth ? boardPulseEasing : defaultPulseEasing }),
            withTiming(0, { duration: 1850, easing: smooth ? boardPulseEasing : defaultPulseEasing }),
          ),
          repeats,
          false,
        ),
      );
    return () => cancelAnimation(pulse);
  }, [enabled, reduced, trigger, pulse, repeats, smooth]);
  return pulse;
}
export function ReadyGlow({
  pulse,
  inset = 0,
  radius = 7,
}: {
  pulse: SharedValue<number>;
  inset?: number;
  radius?: number;
}) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.25 + pulse.get() * 0.5,
  }));
  return (
    // Animate only the wrapper. A bordered Reanimated view rasterizes its outline on every iOS update.
    <Animated.View pointerEvents="none" style={[{ position: "absolute", inset }, style]}>
      <View style={{
        ...StyleSheet.absoluteFill,
        borderRadius: radius,
        borderWidth: 2,
        borderColor: "#bfff8e",
        shadowColor: "#9bdd65",
        shadowOpacity: 0.28,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 0 },
      }} />
    </Animated.View>
  );
}

type ReadyIconProps = {
  pulse: SharedValue<number>;
  active: boolean;
  children: ReactNode;
  dragID?: SharedValue<string>;
  tileID?: string;
  testID?: string;
};

/** Animate artwork only; cell geometry, selection frame and input targets never scale. */
export function ReadyIcon({ pulse, active, children, dragID, tileID, testID }: ReadyIconProps) {
  // Keep the artwork mounted when an order changes readiness. Idle icons
  // have no shared animation or drag value in their worklet inputs.
  const activePulse = active ? pulse : undefined;
  const activeDragID = active ? dragID : undefined;
  const style = useAnimatedStyle(() => ({
    transform: [{
      scale: activePulse && (!activeDragID || activeDragID.get() !== tileID)
        ? 1 + 0.05 * activePulse.get()
        : 1,
    }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      testID={testID}
      collapsable={false}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
