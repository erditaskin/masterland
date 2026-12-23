import { boardArt as a } from "./boardArt";
import { Image, StyleSheet, Text, type ImageSourcePropType, type TextProps } from "react-native";

export const glass = {
  backgroundColor: "#162e41ec",
  backgroundImage: "linear-gradient(180deg, #ffffff28, #ffffff02 50%, #000b1e28)",
  borderColor: "#fbeadc9c",
  borderWidth: 0.8,
  boxShadow: "0 3px 5px #06132764, inset 0 1px 1px #ffffff41, inset 0 -1px 1px #0000003d",
} as const;

// The dark edge unifies the title, order shelf and dock. The lighter middle
// gives the ceramic board a rim of reflected light from the local landscape.
export const tones: Record<string, [string, string]> = {
  city6: ["#142940", "#455d78"],
  city1: ["#102e19", "#3e6437"],
  city9: ["#052d35", "#195961"],
  city2: ["#47132c", "#932f58"],
  city3: ["#042946", "#087294"],
  city4: ["#0b2037", "#285078"],
  city5: ["#321234", "#813966"],
  city17: ["#0d332f", "#39745c"],
  city7: ["#1e1245", "#563884"],
  city8: ["#0b143c", "#233d74"],
};

const winter = {
  village: a.snowVillage,
  accent: "#37f6b6",
  glow: "#a5ffd7",
  reflected: "#6588aa",
} as const;
const farm = {
  village: a.farmVillage,
  accent: "#9bf63c",
  glow: "#d3ff80",
  reflected: "#91ad45",
} as const;
const sea = {
  village: a.coastVillage,
  accent: "#25ffe6",
  glow: "#82ffef",
  reflected: "#21a9a8",
} as const;
const iron = {
  village: a.forgeVillage,
  accent: "#ffb13c",
  glow: "#ffdf76",
  reflected: "#e46618",
} as const;
const skins: Record<string, {
  village: ImageSourcePropType; accent: string; glow: string; reflected: string;
}> = {
  city1: farm,
  city17: farm,
  city2: { ...farm, reflected: "#ef7990", accent: "#ff9cbe" },
  city3: sea,
  city4: iron,
  city5: { ...farm, reflected: "#f67963", accent: "#ffb374" },
  city6: winter,
  city9: sea,
};
const cavern = { ...sea, reflected: "#9369fc", accent: "#97edff" };

export function boardSkin(id: string) {
  return skins[id] ?? cavern;
}

export const ui = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  center: { alignItems: "center", justifyContent: "center" },
  gold: { color: "#ffdf93" },
  ink: { color: "#282627", textShadowRadius: 0, textShadowColor: "transparent" },
  text: {
    color: "#fffcf6",
    fontSize: 12,
    fontWeight: "700",
    includeFontPadding: false,
    textShadowColor: "#000b1c8a",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
    fontVariant: ["tabular-nums"],
  },
});

export function Caption({ style, ...props }: TextProps) {
  return (
    <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.1} style={[ui.text, style]} {...props} />
  );
}

export function Glyph({ source, size }: { source: ImageSourcePropType; size: number }) {
  return (
    <Image
      accessible={false}
      fadeDuration={0}
      source={source}
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
}
