import { displayText } from "../i18n/display";
import { languageStore } from "../i18n/locale";
import { useSyncExternalStore } from "react";
/* eslint-disable react-hooks/refs -- Native gesture callbacks read the latest JS handler after render, never during render. */
import { useCallback, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** Production taps are recognised on the UI runtime, independently of React press-state rendering. */
export function ProducerButton({
  children,
  onPress,
  onLongPress,
  label,
  testID,
  style,
  reduced = false,
}: {
  children: ReactNode | ((pressure: import("react-native-reanimated").SharedValue<number>) => ReactNode);
  reduced?: boolean;
  onPress: () => void;
  onLongPress: () => void;
  label: string;
  testID: string;
  style: StyleProp<ViewStyle>;
}) {
  const language = useSyncExternalStore(languageStore.subscribe, languageStore.get);
  const handlers = useRef({ onPress, onLongPress });
  useLayoutEffect(() => {
    handlers.current = { onPress, onLongPress };
  }, [onPress, onLongPress]);
  const press = useCallback(() => handlers.current.onPress(), []);
  const long = useCallback(() => handlers.current.onLongPress(), []);
  const compression = useSharedValue(0);
  const inner = typeof children === "function";
  const gesture = useMemo(() => {
    const tap = Gesture.Tap()
      .maxDuration(400)
      .maxDistance(8)
      .onBegin(() => {
        "worklet";
        compression.set(withTiming(1, { duration: inner ? 65 : 68 }));
      })
      .onEnd((_, success) => {
        "worklet";
        if (success) {
          scheduleOnRN(press);
          compression.set(
            inner
              ? withSequence(
                  withTiming(1, { duration: 35 }),
                  withTiming(0, { duration: 110, easing: Easing.out(Easing.back(1.45)) }),
                )
              : withSequence(
                  withTiming(1, { duration: 35 }),
                  withTiming(-0.42, { duration: 112, easing: Easing.out(Easing.cubic) }),
                  withTiming(0, { duration: 134 }),
                ),
          );
        }
      })
      .onFinalize((_, success) => {
        "worklet";
        if (!success) compression.set(withTiming(0, { duration: 100 }));
      });
    const hold = Gesture.LongPress()
      .minDuration(450)
      .maxDistance(8)
      .onStart(() => {
        "worklet";
        scheduleOnRN(long);
      })
      .onFinalize(() => {
        "worklet";
        compression.set(withTiming(0, { duration: 100 }));
      });
    return Gesture.Exclusive(hold, tap);
  }, [compression, press, long, inner]);
  const feedback = useAnimatedStyle(() => {
    const value = inner ? 0 : compression.get();
    return {
      opacity: 1 - Math.max(0, value) * 0.12,
      transform: reduced
        ? []
        : [{ translateY: 2.4 * value }, { scaleX: 1 - 0.04 * value }, { scaleY: 1 - 0.115 * value }],
    };
  });
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        collapsable={false}
        accessible
        accessibilityRole="button"
        accessibilityLabel={displayText(label, language)}
        testID={testID}
        onAccessibilityTap={press}
        accessibilityActions={[{ name: "longpress", label: "Geliştir" }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === "longpress") long();
        }}
        style={[style, { alignItems: "center", justifyContent: "center" }]}
      >
        <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0 }, feedback]}>
          {typeof children === "function" ? children(compression) : children}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}
