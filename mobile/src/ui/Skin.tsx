import { memo } from "react";
import { View } from "react-native";
import { pageSurface } from "./pageTheme";

/** Curled vellum skin for maps, achievements and small reward scrolls. */
export const ParchmentPanel = memo(function ParchmentPanel({
  width,
  height,
}: {
  width?: number;
  height?: number;
}) {
  // Keep the old slot, but let the new face stretch to the live text and progress bar.
  return (
    <View
      pointerEvents="none"
      style={[pageSurface.navy, { position: "absolute", inset: 0, width, height, borderRadius: 22 }]}
    />
  );
});
