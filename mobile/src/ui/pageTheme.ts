import { StyleSheet } from "react-native";

export const pageInk = {
  text: "#fff5df",
  muted: "#c1d6eb",
  gold: "#ffda8e",
  success: "#78f3cd",
  warning: "#ffb0a1",
  rule: "#507297",
} as const;

// Native list cells and design-coordinate panels use the same stops.
export const cardFace = {
  normal: { top: "#28486d", base: "#102849", edge: "#6084ac" },
  selected: { top: "#176561", base: "#093948", edge: "#5ce6bf" },
  danger: { top: "#593648", base: "#2b203b", edge: "#e28c76" },
} as const;

function surface({ top, base, edge }: typeof cardFace[keyof typeof cardFace]) {
  return {
    backgroundColor: base,
    backgroundImage: `linear-gradient(135deg, ${top}, ${base})`,
    borderColor: edge,
    borderWidth: 1,
  };
}

export const pageSurface = StyleSheet.create({
  card: surface(cardFace.normal),
  selected: surface(cardFace.selected),
  danger: surface(cardFace.danger),
  field: {
    backgroundColor: "#081c37",
    borderColor: "#6286ab",
    borderWidth: 1,
    borderRadius: 12,
  },
  navy: {
    backgroundColor: "#112947",
    backgroundImage: "linear-gradient(180deg,#294569,#142a4d 36%,#0a1a37)",
    borderColor: "#edb95c",
    borderWidth: 1.3,
    borderBottomWidth: 2.5,
  },
  jade: {
    backgroundColor: "#087058",
    backgroundImage: "linear-gradient(180deg,#20a58a,#087463 48%,#003d40)",
    borderColor: "#f1be60",
    borderWidth: 1.3,
    borderBottomWidth: 2.5,
  },
  ruby: {
    backgroundColor: "#a63336",
    backgroundImage: "linear-gradient(180deg,#f37d56,#c53c38 52%,#851e30)",
    borderColor: "#f4bf68",
    borderWidth: 1.4,
    borderBottomWidth: 2.5,
  },
});
