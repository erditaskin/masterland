import { useEffect, useState } from "react";
import { Animated, AppState, Easing } from "react-native";

export function useProducerActivityClock(enabled: boolean, reduced: boolean, duration = 3200) {
  const [phase] = useState(() => new Animated.Value(0));
  const [foreground, setForeground] = useState(AppState.currentState === "active");
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => setForeground(state === "active"));
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    phase.setValue(0);
    if (!enabled || !foreground || reduced) return;
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, foreground, phase, reduced, duration]);
  return phase;
}

// One native clock drives the five staggered paths without per-frame JS callbacks.