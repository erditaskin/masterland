import { boardColumns } from "../game/grid";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AppState, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  cancelAnimation,
} from "react-native-reanimated";
import { idleHint } from "../game/idleHint";
import { type Order, type Save } from "../game/engine";
import { Item } from "./Art";
import { MergeFrame } from "./BoardCues";
import { accountText } from "../i18n/locale";
import { Caption, glass } from "./BoardStyle";
// The board, scenery and orders do not need to render on every touch.
export function createBoardActivity() {
  const listeners = new Set<() => void>();
  let snapshot = { activity: 0, touching: false };
  function update(touching: boolean) {
    snapshot = { activity: snapshot.activity + 1, touching };
    listeners.forEach((notify) => notify());
  }
  return {
    get: () => snapshot,
    start: () => update(true),
    end: () => update(false),
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
  };
}
export type BoardActivity = ReturnType<typeof createBoardActivity>;

export function WhileIdle({ input, children }: { input: BoardActivity; children: ReactNode }) {
  const { touching } = useSyncExternalStore(input.subscribe, input.get);
  return touching ? null : children;
}

/** One timeout and one UI-thread animation. No game action is dispatched. */
export function IdleHint({
  save,
  orders,
  enabled,
  reduced,
  input,
  cell,
  cellHeight = cell,
  inset,
  width,
}: {
  save: Save;
  orders: readonly Order[];
  enabled: boolean;
  reduced: boolean;
  input: BoardActivity;
  cell: number;
  cellHeight?: number;
  inset: number;
  width: number;
}) {
  const { touching, activity } = useSyncExternalStore(input.subscribe, input.get);
  const [activation, setActivation] = useState<{
      activity: number;
      at: number;
    } | null>(null),
    [foreground, setForeground] = useState(AppState.currentState === "active");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => setForeground(s === "active"));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!enabled || touching || !foreground) return;
    const t = setTimeout(() => setActivation({ activity, at: Date.now() }), 2800);
    return () => clearTimeout(t);
  }, [enabled, activity, touching, foreground]);
  const columns = boardColumns(save.cityID);
  const visible = enabled && !touching && foreground && activation?.activity === activity;
  const hint = useMemo(
    () => (visible && activation ? idleHint(save, activation.at, orders) : null),
    [visible, activation, save, orders],
  );
  const hasHint = !!hint;
  const phase = useSharedValue(0);
  const from = hint && "from" in hint ? hint.from : 0,
    to = hint && "to" in hint ? hint.to : 0;

  useEffect(() => {
    phase.set(0);
    if (hasHint && !reduced && from !== to)
      phase.set(
        withRepeat(
          withSequence(
            withTiming(0, { duration: 350 }),
            withTiming(1, { duration: 1000 }),
            withTiming(1, { duration: 300 }),
            withTiming(0, { duration: 180 }),
          ),
          3,
          false,
        ),
      );
    return () => cancelAnimation(phase);
  }, [from, to, hasHint, phase, reduced]);
  const style = useAnimatedStyle(() => {
    const t = phase.get();
    return {
      opacity: Math.min(1, t * 6, (1 - t) * 6) * 0.88,
      transform: [
        { translateX: ((to % columns) - (from % columns)) * cell * t },
        { translateY: (Math.floor(to / columns) - Math.floor(from / columns)) * cellHeight * t },
      ],
    };
  });
  if (!hint) return null;
  return (
    <View pointerEvents="none" testID="idleHint" style={{ position: "absolute", inset: 0 }}>
      {"from" in hint ? (
        <>
          {[from, to].map((index) => (
            <View
              key={index}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: inset + (index % columns) * cell,
                top: inset + Math.floor(index / columns) * cellHeight,
                width: cell,
                height: cellHeight,
              }}
            >
              <MergeFrame state="idle" />
            </View>
          ))}
          {!reduced && (
            <Animated.View
              collapsable={false}
              testID="idleMergeMotion"
              style={[
                {
                  position: "absolute",
                  left: inset + (from % columns) * cell,
                  top: inset + Math.floor(from / columns) * cellHeight,
                  width: cell,
                  height: cellHeight,
                  alignItems: "center",
                  justifyContent: "center",
                },
                style,
              ]}
            >
              <Item id={hint.item} size={Math.min(cell, cellHeight) * 0.79} />
            </Animated.View>
          )}
        </>
      ) : (
        <View
          style={{
            position: "absolute",
            bottom: inset + 1,
            left: 0,
            width,
            alignItems: "center",
          }}
        >
          <View style={[glass, { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 }]}>
            <Caption style={{ fontSize: 11 }}>
              {accountText("Üretim için aşağıdaki kutulara dokun", "Tap the producers below to make items")}
            </Caption>
          </View>
        </View>
      )}
    </View>
  );
}
