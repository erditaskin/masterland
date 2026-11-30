import { Image, View } from "react-native";
import { frostpineWinterArt } from "./standardCityArt";

export function FrostpineBoardSnow({ width }: { width: number }) {
  const leftWidth = width * 0.48;
  const rightWidth = width * 0.49;
  return (
    <View pointerEvents="none" accessible={false} style={{ position: "absolute", top: 0, left: 0, width }}>
      <Image source={frostpineWinterArt.boardLeft} resizeMode="stretch"
        style={{ position: "absolute", top: -14, left: -8, width: leftWidth, height: leftWidth / 3 }} />
      <Image source={frostpineWinterArt.boardRight} resizeMode="stretch"
        style={{ position: "absolute", top: -13, right: -8, width: rightWidth, height: rightWidth / 3 }} />
    </View>
  );
}
