import { memo, useEffect, useMemo, useState } from "react";
import { Animated, AppState, Easing, StyleSheet, View } from "react-native";

// Linear interpolation between 128 samples keeps lateral error under 0.005 pt.
const pathProgress = Array.from({ length: 129 }, (_, index) => index / 128);

const layers = [0, 1, 2].map((depth) => ({
  depth,
  size: 2.6 + depth * 1.25,
  opacity: 0.61 + depth * 0.16,
  duration: 36000 / (2 + depth),
  xPath: pathProgress.map((position) => Math.sin(position * Math.PI * 2) * (6 + depth * 4)),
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
  const { duration, flakes, opacity, size, xPath } = layer;
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    progress.setValue(0);
    const snowfall = Animated.loop(Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: true,
      isInteraction: false,
    }));
    snowfall.start();
    return () => snowfall.stop();
  }, [duration, progress]);

  const motion = useMemo(() => ({
    transform: [
      { translateX: progress.interpolate({ inputRange: pathProgress, outputRange: xPath }) },
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-height, 0] }) },
    ],
  }), [height, progress, xPath]);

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
