/** Immutable visual configuration. City IDs never depend on translated names. */
export interface CityTheme {
  readonly id: string;
  readonly material: "oak" | "ceramic" | "timber" | "stone" | "textile";
  readonly ink: string;
  readonly mutedInk: string;
  readonly paper: string;
  readonly paperLight: string;
  readonly edge: string;
  readonly highlight: string;
  readonly heading: string;
  readonly headingLight: string;
  readonly onHeading: string;
  readonly primary: string;
  readonly primaryLight: string;
  readonly onPrimary: string;
  readonly navSelected: string;
  readonly navSelectedLight: string;
  readonly navSelectedInk: string;
  readonly profileFill: string;
  readonly orderReadyFill: string;
  readonly orderReadyEnd: string;
  readonly orderBadgeFill: string;
  readonly selected: string;
  readonly selectedInk: string;
}

export const semanticColors = Object.freeze({
  success: "#34852b",
  successLight: "#e1f2b3",
  pending: "#8b652d",
  danger: "#a93929",
  disabled: "#a7aaa9",
  disabledInk: "#f6f5f0",
});

const definitions = {
  city1: {
    orderReadyFill: "#c9d976",
    orderReadyEnd: "#b2cd5d",
    orderBadgeFill: "#34852b",
    profileFill: "#086451",
    navSelected: "#df9c24",
    navSelectedLight: "#ffe6a7",
    navSelectedInk: "#fff3cf",
    material: "oak",
    ink: "#583715",
    mutedInk: "#92744c",
    paper: "#ffe7bd",
    paperLight: "#fff2d9",
    edge: "#b87a37",
    highlight: "#ffe6a8",
    heading: "#865020",
    headingLight: "#c48b42",
    onHeading: "#fff0cc",
    primary: "#367c19",
    primaryLight: "#78b83a",
    onPrimary: "#fff8e3",
    selected: "#b4d568",
    selectedInk: "#315b26",
  },
  city2: {
    orderReadyFill: "#fff1d7",
    orderReadyEnd: "#ffe3b7",
    orderBadgeFill: "#a33342",
    profileFill: "#a54149",
    navSelected: "#ffd598",
    navSelectedLight: "#fff3d5",
    navSelectedInk: "#773e29",
    material: "ceramic",
    ink: "#63351f",
    mutedInk: "#966a57",
    paper: "#ffe8c8",
    paperLight: "#fff5e4",
    edge: "#bd7653",
    highlight: "#ffe7bb",
    heading: "#a33342",
    headingLight: "#d56966",
    onHeading: "#fff3d9",
    primary: "#a72d40",
    primaryLight: "#de6f7c",
    onPrimary: "#fff8e8",
    selected: "#f8c8ba",
    selectedInk: "#8a2639",
  },
  city6: {
    orderReadyFill: "#fff0d4",
    orderReadyEnd: "#ffe5bb",
    orderBadgeFill: "#34852b",
    profileFill: "#087a70",
    navSelected: "#166155",
    navSelectedLight: "#75c4bc",
    navSelectedInk: "#f4fff1",
    material: "timber",
    ink: "#5a3a22",
    mutedInk: "#8a7054",
    paper: "#dceff5",
    paperLight: "#effbff",
    edge: "#ae7948",
    highlight: "#ffe5ac",
    heading: "#71502c",
    headingLight: "#b1844d",
    onHeading: "#fff2d4",
    primary: "#166155",
    primaryLight: "#75c4bc",
    onPrimary: "#f4fff1",
    selected: "#bee8d4",
    selectedInk: "#06675e",
  },
  city3: {
    orderReadyFill: "#fff0d4",
    orderReadyEnd: "#ffe5bb",
    orderBadgeFill: "#34852b",
    profileFill: "#087a70",
    navSelected: "#007c75",
    navSelectedLight: "#39b6a7",
    navSelectedInk: "#f4fff1",
    material: "timber",
    ink: "#5a3a22",
    mutedInk: "#8a7054",
    paper: "#ffe7c1",
    paperLight: "#fff2da",
    edge: "#ae7948",
    highlight: "#ffe5ac",
    heading: "#71502c",
    headingLight: "#b1844d",
    onHeading: "#fff2d4",
    primary: "#007c75",
    primaryLight: "#39b6a7",
    onPrimary: "#f4fff1",
    selected: "#bee8d4",
    selectedInk: "#06675e",
  },
  city4: {
    orderReadyFill: "#d5df96",
    orderReadyEnd: "#bbc96d",
    orderBadgeFill: "#34852b",
    profileFill: "#176d60",
    navSelected: "#b64d12",
    navSelectedLight: "#ec8b33",
    navSelectedInk: "#fff8e7",
    material: "stone",
    ink: "#58371e",
    mutedInk: "#877462",
    paper: "#ffe6bf",
    paperLight: "#fff2dc",
    edge: "#8c6a52",
    highlight: "#e2d3ba",
    heading: "#504944",
    headingLight: "#80766c",
    onHeading: "#fff1d9",
    primary: "#b64d12",
    primaryLight: "#ec8b33",
    onPrimary: "#fff8e7",
    selected: "#f5d0a3",
    selectedInk: "#8f3c10",
  },
  city5: {
    orderReadyFill: "#fff0d1",
    orderReadyEnd: "#ffe5b7",
    orderBadgeFill: "#34852b",
    profileFill: "#146e5e",
    navSelected: "#603074",
    navSelectedLight: "#a263aa",
    navSelectedInk: "#fff2ce",
    material: "textile",
    ink: "#603c20",
    mutedInk: "#917152",
    paper: "#ffe9c5",
    paperLight: "#fff3db",
    edge: "#bf8e42",
    highlight: "#ffe18e",
    heading: "#512e67",
    headingLight: "#8c518e",
    onHeading: "#fff0c7",
    primary: "#603074",
    primaryLight: "#a263aa",
    onPrimary: "#fff2ce",
    selected: "#e5c9ec",
    selectedInk: "#633379",
  },
} as const;

const manespringPalette = {
  ...definitions.city1,
  heading: "#734b2c",
  headingLight: "#c69761",
  primary: "#4b682f",
  primaryLight: "#8ca954",
  navSelected: "#617b36",
  navSelectedLight: "#a5bf66",
} as const;

const stargatePalette = {
  ...definitions.city5,
  primary: "#32244b",
  primaryLight: "#716296",
  paper: "#d8c5df",
  paperLight: "#f3eaf6",
  edge: "#b28b51",
  heading: "#462d2f",
  headingLight: "#795155",
  navSelected: "#236978",
  navSelectedLight: "#6ab4bd",
  selected: "#aad7d7",
  selectedInk: "#224f58",
} as const;

const undercityPalette = {
  ...stargatePalette,
  material: "stone",
  paper: "#d3dfd3",
  paperLight: "#eff4de",
  ink: "#243b30",
  edge: "#977344",
  heading: "#203c38",
  headingLight: "#416b60",
  primary: "#22584a",
  primaryLight: "#588b73",
  navSelected: "#20584d",
  navSelectedLight: "#629783",
} as const;

const treasurebayPalette = {
  ...undercityPalette,
  material: "timber",
  paper: "#e3cca7",
  paperLight: "#fff0cf",
  ink: "#442c20",
  edge: "#a67340",
  heading: "#4a2e23",
  headingLight: "#8a573d",
  primary: "#245959",
  primaryLight: "#4f8987",
} as const;

export const cityThemes: Readonly<Record<string, CityTheme>> = Object.freeze(
  Object.fromEntries(
    Object.entries({ ...definitions, city17: manespringPalette, city7: stargatePalette, city8: undercityPalette, city9: treasurebayPalette }).map(([id, palette]) => [
      id,
      Object.freeze({ id, ...palette }),
    ]),
  ),
);

/** Unknown future content stays usable without silently changing a player's city. */
export function resolveCityTheme(cityID: string): CityTheme {
  return cityThemes[cityID] ?? cityThemes.city1!;
}
