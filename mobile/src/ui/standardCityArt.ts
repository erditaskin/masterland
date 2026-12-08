import { belenyakaArt } from "./belenyakaArt";

const badincaArt: typeof belenyakaArt = {
  level: belenyakaArt.level,
  wallet: belenyakaArt.wallet,
  scene: require("../../assets/art/badinca/scene.png"),
  upperPanel: require("../../assets/art/badinca/upper-panel.png"),
  board: require("../../assets/art/badinca/board-6x9.png"),
  filter: require("../../assets/art/badinca/05-filtre.png"),
  heading: require("../../assets/art/badinca/heading.png"),
  profile: require("../../assets/art/badinca/07-profil.png"),
  shelf: require("../../assets/art/badinca/11-uretici-rafi.png"),
  navigation: require("../../assets/art/cities-v1/city2-chrome.png"),
  navigationCrop: [52, 754, 1432, 198],
  navigationBakedDividers: false,
  navigationSelected: require("../../assets/art/badinca/menu-selected.png"),
  order: belenyakaArt.order,
  orderMissing: [
    require("../../assets/art/badinca/ilan-sol-kenar-eksik.png"),
    require("../../assets/art/badinca/ilan-orta-doku-eksik.png"),
    require("../../assets/art/badinca/ilan-sag-kenar-eksik.png"),
  ],
  give: require("../../assets/art/badinca/ilan-ver-dugmesi.png"),
  producers: [
    require("../../assets/art/producer-hd/city2-1.jpg"),
    require("../../assets/art/producer-hd/city2-2.jpg"),
    require("../../assets/art/producer-hd/city2-3.jpg"),
    require("../../assets/art/producer-hd/city2-4.jpg"),
    require("../../assets/art/producer-hd/city2-5.jpg"),
  ],
};

const yalikoruArt: typeof belenyakaArt = {
  ...belenyakaArt,
  scene: require("../../assets/art/cities-v1/city3-scene.png"),
  heading: require("../../assets/art/yalikoru/heading.png"),
  shelf: require("../../assets/art/yalikoru/shelf.png"),
  navigation: require("../../assets/art/yalikoru/navigation.png"),
  navigationCrop: undefined,
  navigationBakedDividers: true,
  navigationSelected: require("../../assets/art/yalikoru/menu-selected.png"),
  orderMissing: badincaArt.orderMissing,
  producers: [
    require("../../assets/art/producer-hd/city3-1.jpg"),
    require("../../assets/art/producer-hd/city3-2.jpg"),
    require("../../assets/art/producer-hd/city3-3.jpg"),
    require("../../assets/art/producer-hd/city3-4.jpg"),
    require("../../assets/art/producer-hd/city3-5.jpg"),
  ],
};

const ipekyoluArt: typeof belenyakaArt = {
  ...belenyakaArt,
  scene: require("../../assets/art/cities-v1/city5-scene.png"),
  heading: require("../../assets/art/ipekyolu/heading.png"),
  shelf: require("../../assets/art/ipekyolu/shelf.png"),
  board: require("../../assets/art/ipekyolu/board-6x9.png"),
  navigation: require("../../assets/art/ipekyolu/navigation.png"),
  navigationCrop: undefined,
  navigationSelected: undefined,
  orderMissing: badincaArt.orderMissing,
  producers: [
    require("../../assets/art/producer-hd/city5-1.jpg"),
    require("../../assets/art/producer-hd/city5-2.jpg"),
    require("../../assets/art/producer-hd/city5-3.jpg"),
    require("../../assets/art/producer-hd/city5-4.jpg"),
    require("../../assets/art/producer-hd/city5-5.jpg"),
  ],
};

const demirdereArt: typeof belenyakaArt = {
  ...belenyakaArt,
  scene: require("../../assets/art/cities-v1/city4-scene.png"),
  upperPanel: require("../../assets/art/demirdere/shelf.png"),
  heading: require("../../assets/art/demirdere/heading.png"),
  shelf: require("../../assets/art/demirdere/shelf.png"),
  board: require("../../assets/art/demirdere/board-6x9.png"),
  navigation: require("../../assets/art/demirdere/navigation.png"),
  navigationCrop: undefined,
  navigationSelected: undefined,
  orderMissing: badincaArt.orderMissing,
  producers: [
    require("../../assets/art/producer-hd/city4-1.jpg"),
    require("../../assets/art/producer-hd/city4-2.jpg"),
    require("../../assets/art/producer-hd/city4-3.jpg"),
    require("../../assets/art/producer-hd/city4-4.jpg"),
    require("../../assets/art/producer-hd/city4-5.jpg"),
  ],
};

const frostpineArt: typeof belenyakaArt = {
  ...yalikoruArt,
  scene: require("../../assets/art/frostpine/scene.jpg"),
  producers: [
    require("../../assets/art/frostpine/producer-1.png"),
    require("../../assets/art/frostpine/producer-2.jpg"),
    require("../../assets/art/frostpine/producer-3.jpg"),
    require("../../assets/art/frostpine/producer-4.jpg"),
    require("../../assets/art/frostpine/producer-5.jpg"),
  ],
};

const manespringArt: typeof belenyakaArt = {
  ...belenyakaArt,
  scene: require("../../assets/art/manespring/scene.png"),
  heading: require("../../assets/art/manespring/heading.png"),
  shelf: require("../../assets/art/manespring/shelf.png"),
  navigation: require("../../assets/art/manespring/navigation.png"),
  navigationSelected: require("../../assets/art/manespring/menu-selected.png"),
  navigationCrop: undefined,
  navigationBakedDividers: true,
  producers: [
    require("../../assets/art/manespring/bakim-kulubesi.png"),
    require("../../assets/art/manespring/egitim-alani.png"),
    require("../../assets/art/manespring/binek-padoku.png"),
    require("../../assets/art/manespring/eyer-atolyesi.png"),
    require("../../assets/art/manespring/yem-ambari.png"),
  ],
};

const stargateArt: typeof belenyakaArt = {
  ...belenyakaArt,
  scene: require("../../assets/art/stargate/scene-concept-v2.png"),
  upperPanel: require("../../assets/art/stargate/upper-panel.png"),
  heading: require("../../assets/art/stargate/heading.png"),
  shelf: require("../../assets/art/stargate/shelf.png"),
  board: undefined,
  navigation: require("../../assets/art/stargate/navigation.png"),
  navigationCrop: undefined,
  producers: [
    require("../../assets/art/stargate/producer-1.png"),
    require("../../assets/art/stargate/producer-2.png"),
    require("../../assets/art/stargate/producer-3.png"),
    require("../../assets/art/stargate/producer-4.png"),
    require("../../assets/art/stargate/producer-5.png"),
  ],
};

const undercityArt: typeof belenyakaArt = {
  ...stargateArt,
  scene: require("../../assets/art/undercity/scene.png"),
  heading: belenyakaArt.heading,
  producers: [
    require("../../assets/art/undercity/producer-1.png"),
    require("../../assets/art/undercity/producer-2.png"),
    require("../../assets/art/undercity/producer-3.png"),
    require("../../assets/art/undercity/producer-4.png"),
    require("../../assets/art/undercity/producer-5.png"),
  ],
};

const treasurebayArt: typeof belenyakaArt = {
  ...stargateArt,
  scene: require("../../assets/art/treasurebay/scene.png"),
  heading: belenyakaArt.heading,
  producers: [
    require("../../assets/art/treasurebay/producer-1.png"),
    require("../../assets/art/treasurebay/producer-2.png"),
    require("../../assets/art/treasurebay/producer-3.png"),
    require("../../assets/art/treasurebay/producer-4.png"),
    require("../../assets/art/treasurebay/producer-5.png"),
  ],
};

const cities: Readonly<Partial<Record<string, typeof belenyakaArt>>> = {
  city6: frostpineArt,
  city17: manespringArt,
  city7: stargateArt,
  city8: undercityArt,
  city9: treasurebayArt,
  city1: belenyakaArt,
  city2: badincaArt,
  city3: yalikoruArt,
  city4: demirdereArt,
  city5: ipekyoluArt,
};

export function standardArtForCity(cityID: string) {
  return cities[cityID];
}

export const frostpineWinterArt = {
  boardLeft: require("../../assets/art/frostpine/snow-board-left.png"),
  boardBottom: require("../../assets/art/frostpine/snow-board-bottom.png"),
  boardRight: require("../../assets/art/frostpine/snow-board-right.png"),
  dockHolly: require("../../assets/art/frostpine/snow-dock-holly.png"),
  headerSnowman: require("../../assets/art/frostpine/snow-header-snowman.png"),
  collectionCap: require("../../assets/art/frostpine/snow-collection-cap.png"),
  achievementsCap: require("../../assets/art/frostpine/snow-achievements-cap.png"),
};
