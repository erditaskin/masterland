import { Platform } from "react-native";

export const colors = {
  navy: "#08434b",
  navyLight: "#17636b",
  gold: "#d7ad62",
  goldLight: "#f8dda0",
  ink: "#593a24",
  muted: "#8a6b4a",
  paper: "#f9e8c8",
  paperAlt: "#f3dfb9",
  wood: "#82502b",
  green: "#518719",
  blue: "#467e98",
  outline: "rgba(110,73,38,0.12)",
};
export const fonts = {
  title: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  body: Platform.OS === "ios" ? "System" : "sans-serif",
  number: Platform.OS === "ios" ? "System" : "sans-serif-medium",
};
export const art = {
  icons: require("../../assets/art/icons.png"),
};

/** Shared ink and paper tokens for every control inside parchment pages. */
export const parchment = {
  radius: 13,
  controlHeight: 44,
  fontSize: 14,
};
