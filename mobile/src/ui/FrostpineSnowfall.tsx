import { memo, useEffect, useState } from "react";
import { AppState, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const layers = [0, 1, 2].map((depth) => ({
  depth,
  size: 2.6 + depth * 1.25,
  opacity: 0.61 + depth * 0.16,
  duration: 36000 / (2 + depth),
  flakes: Array.from({ length: depth === 2 ? 14 : 15 }, (_, index) => {
    const seed = index * 3 + depth;
    return {
      x: ((seed * 17 + 3) % 47) / 47,
      y: ((seed * 11 + 2) % 53) / 53,
    };
  }),
}));

export const FrostpineSnowfall = memo(function FrostpineSnowfall({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const [foreground, setForeground] = useState(AppState.currentState === "active");

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) =>
      setForeground(state === "active"),
    );
    setForeground(AppState.currentState === "active");
    return () => subscription.remove();
  }, []);

  if (!foreground) return null;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.viewport]}>
      {layers.map((layer) => (
        <SnowLayer key={layer.depth} layer={layer} width={width} height={height} />
      ))}
    </View>
  );
});

function SnowLayer({ layer, width, height }: {
  layer: (typeof layers)[number];
  width: number;
  height: number;
}) {
  const { depth, duration, flakes, opacity, size } = layer;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(0);
    progress.set(withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1));
    return () => cancelAnimation(progress);
  }, [duration, progress]);

  const motion = useAnimatedStyle(() => {
    const value = progress.get();
    return {
      transform: [
        { translateX: Math.sin(value * Math.PI * 2) * (6 + depth * 4) },
        { translateY: (value - 1) * height },
      ],
    };
  });

  // Two adjacent copies keep the field continuous when the layer loops.
  return (
    <Animated.View style={[StyleSheet.absoluteFill, motion]}>
      {[0, 1].map((copy) => flakes.map(({ x, y }, index) => (
        <View key={copy * flakes.length + index} style={[
          styles.flake,
          { left: x * width, top: (y + copy) * height, width: size, height: size, borderRadius: size / 2, opacity },
        ]} />
      )))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  viewport: { overflow: "hidden" },
  flake: { position: "absolute", backgroundColor: "#f5fbff" },
});
