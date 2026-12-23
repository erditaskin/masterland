import type { ReactNode } from "react";
import { View } from "react-native";
import { pageSurface } from "./pageTheme";
import Animated, { FadeInDown } from "react-native-reanimated";

export function ModalCard({
  children,
  reduced,
  compact = false,
}: {
  children: ReactNode;
  reduced: boolean;
  compact?: boolean;
}) {
  return (
    <Animated.View
      entering={
        reduced ? undefined : FadeInDown.withInitialValues({ transform: [{ translateY: 12 }] }).duration(165)
      }
      style={{
        width: "100%",
        alignItems: "stretch",
        gap: compact ? 8 : 12,
        padding: compact ? 14 : 21,
        borderRadius: 20,
        ...pageSurface.navy,
        shadowColor: "#050f24",
        shadowOpacity: 0.32,
        shadowRadius: 7,
        shadowOffset: { width: 0, height: 7 },
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          inset: 4,
          borderWidth: 1,
          borderRadius: 15,
          borderColor: "#ffdda64d",
        }}
      />
      {children}
    </Animated.View>
  );
}
