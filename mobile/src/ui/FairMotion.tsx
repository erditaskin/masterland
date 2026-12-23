import { createContext, useMemo, type ReactNode } from "react";
import { Animated } from "react-native";
import { workbenchScale, type Playfield } from "./layout";

// A single native clock spans the modal and the wallet below it, including the optional second box.
export const FairMotion = createContext<{
  clock: Animated.Value;
  scale: ReturnType<typeof workbenchScale>;
} | null>(null);

export function FairPlayback({
  sequence,
  layout,
  children,
}: {
  sequence?: number;
  layout: Playfield;
  children: ReactNode;
}) {
  const clock = useMemo(
    () => (sequence == null ? null : new Animated.Value(0)),
    [sequence],
  );
  const motion = useMemo(
    () => clock && { clock, scale: workbenchScale(layout) },
    [clock, layout],
  );
  return <FairMotion.Provider value={motion}>{children}</FairMotion.Provider>;
}
