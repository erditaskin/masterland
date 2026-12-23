import { activeSeason } from "./season";
import { BOARD_CAPACITY, boardCapacity } from "./grid";
import { cityThresholds, standardOrderReward } from "./orders/cityArc";
import {
  activateOrderModel,
  activateSeason,
  city,
  cityProducers,
  cityRules,
  fresh,
  level,
  levelRange,
  newCity,
  producers,
  type Order,
  type Save,
} from "./engine";

/** Sample order cards for the approved board composition, not a live order pool. */
export function presentationRailOrders(size = 3, mixed = false): Order[] {
  const samples = [
    ["item1"],
    ["item1", "item37"],
    ["item1", "item33", "item7"],
  ];
  return Array.from({ length: size }, (_, index) => ({
    id: `presentation-rail-${index}`,
    requirements: (mixed && samples[index]
      ? samples[index]
      : [producers[0]!.products[0]!.id]
    ).map((item_id) => ({
      item_id,
      quantity: mixed && item_id === "item33" ? 4 : 1,
    })),
    gold: mixed ? ([13, 39, 78][index] ?? 13) : 13,
    xp: mixed ? ([3, 7, 12][index] ?? 3) : 3,
    titles: [],
  }));
}

const revealCities = {
  "reveal-create": "city6",
  "reveal-merge": "city7",
  "reveal-orders": "city4",
  "reveal-explore": "city2",
} as const;

function revealFixture(now: number, view: keyof typeof revealCities): Save {
  const cityID = revealCities[view];
  const initial = fresh(now, cityID);
  for (const rule of cityRules) {
    if (rule.enabled) initial.cities[rule.id] ??= newCity(rule.id);
  }
  const save = activateSeason(activateOrderModel(initial, false), () => "fb952958-c169-4e34-82f1-331da214abbc");
  save.onboarding = "done";
  save.gold = 4200;
  save.gems = 25;
  save.stamina = 180;
  while (level(save) < 60) save.xp = levelRange(save)[1];
  const current = city(save);
  const groups = cityProducers(save);
  const arc = current.arc!;
  current.owned = groups.map((group) => group.id);
  current.opened = groups.flatMap((group) => group.products.map((item) => item.id));
  save.discoveries = [...current.opened];
  current.orderXp = cityThresholds[7];
  arc.stage = 8;
  arc.opening = 2;
  arc.entered = [...current.owned];
  arc.cards = [];
  const setTile = (index: number, item: string) => {
    current.board[index] = { id: `reveal-${index}`, item };
  };
  const positions = [0, 2, 4, 6, 8, 10, 13, 15, 17, 18, 20, 22, 25, 27, 29, 30, 32, 34, 37, 39, 41, 42, 44, 46];
  const createPositions = [2, 8, 13, 17, 20, 25, 29, 32, 37, 44];
  const createTiers = [7, 3, 8, 5, 3, 7, 5, 8, 3, 5];
  (view === "reveal-create" ? createPositions : positions).forEach((position, index) => {
    const group = groups[index % groups.length]!;
    const tier = Math.min(group.products.length, view === "reveal-create" ? createTiers[index]! : 5 + index % 2);
    setTile(position, group.products[tier - 1]!.id);
  });
  if (view === "reveal-merge") {
    for (const [group, tier, from, to] of [[0, 6, 19, 21], [2, 7, 31, 33]] as const) {
      const item = groups[group]!.products[tier - 1]!.id;
      setTile(from, item);
      setTile(to, item);
    }
  }
  if (view === "reveal-orders") {
    for (const [index, selection] of [[[0, 6], [1, 5], [2, 4]], [[2, 6], [3, 7], [4, 6]]].entries()) {
      const items = selection.map(([group, tier]) => ({ product: groups[group!]!.products[tier! - 1]!, quantity: 1 }));
      items.forEach(({ product }, slot) => setTile(index * 6 + slot + 9, product.id));
      arc.cards.push({
        id: `reveal-order-${index}`,
        stage: arc.stage,
        purpose: "normal",
        requirements: items.map(({ product, quantity }) => ({ item_id: product.id, quantity })),
        ...standardOrderReward(items),
        titles: [],
      });
    }
    return save;
  }
  return activateOrderModel(save, false);
}

/** Transient visual fixture. The store guard forbids this path in distributed builds. */
export function presentationFixture(
  now: number,
  fullBoard = false,
  view?: string,
): Save {
  if (view === "reveal-workbench" || view === "reveal-workbench-still" || view === "reveal-workbench-input" || view === "reveal-workbench-tour" || view === "reveal-workbench-delivery" || view === "reveal-workbench-series") {
    const save = revealFixture(now, "reveal-create");
    save.reducedMotion = view === "reveal-workbench-still";
    save.stamina = 84;
    if (view === "reveal-workbench") save.season!.balances[activeSeason.id] = 300;
    save.powerHintSeen = true;
    const c = city(save);
    c.board.fill(null);
    const rows = [
      ". 1-1 . 4-3 . 2-3",
      "2-8 . 4-2 . 5-4 3-4",
      ". 5-5 1-7 1-1 . 1-1",
      "3-1 . 2-3 . 2-8 .",
      ". 4-3 . 5-6 4-2 .",
      "1-1 . 3-4 5-5 . 5-4",
      "1-7 2-3 . 1-1 . 2-8",
      ". 4-2 . 4-3 . .",
    ];
    rows.join(" ").split(" ").forEach((code, i) => {
      if (code !== ".") c.board[i] = { id: "workbench-" + i, item: "frostpine-item-" + code };
    });
    if (view === "reveal-workbench-series") {
      // The first three tickets can be delivered without restocking between taps.
      for (const [i, code] of [[0, "2-9"], [12, "3-8"], [29, "4-10"], [46, "5-7"]] as const)
        c.board[i] = { id: "workbench-" + i, item: "frostpine-item-" + code };
    }
    c.orderXp = cityThresholds[7] + 2332;
    const groups = cityProducers(save);
    const tickets = [
      [[0, 7], [4, 6]],
      [[1, 9]],
      [[2, 8], [3, 10], [4, 7]],
      [[0, 5], [1, 6]],
      [[0, 4]],
    ] as const;
    c.arc!.cards = tickets.map((tiers, i) => {
      const items = tiers.map(([group, tier]) => ({
        product: groups[group]!.products[tier - 1]!,
        quantity: 1,
      }));
      return {
        id: "workbench-" + i,
        stage: 8,
        purpose: "normal",
        requirements: items.map(({ product, quantity }) => ({ item_id: product.id, quantity })),
        ...standardOrderReward(items),
        titles: [],
      };
    });
    return save;
  }
  if (view?.startsWith("reveal-create-profile-")) {
    const save = revealFixture(now, "reveal-create");
    return {
      ...save, sound: false,
      reducedMotion: view === "reveal-create-profile-quiet" || view === "reveal-create-profile-disk",
    };
  }
  if (view === "reveal-create-sparks-off") return revealFixture(now, "reveal-create");
  if (view === "reveal-create" || view === "reveal-merge" || view === "reveal-orders" || view === "reveal-explore") return revealFixture(now, view);
  if (view === "ranking-board") return presentationFixture(now, fullBoard, "board");
  if (view === "stargate" || view === "undercity" || view === "treasurebay") {
    const isUndercity = view === "undercity";
    const isTreasurebay = view === "treasurebay";
    const initial = fresh(now, isTreasurebay ? "city9" : isUndercity ? "city8" : "city7");
    for (const rule of cityRules) {
      if (rule.id === initial.cityID) break;
      initial.cities[rule.id] = newCity(rule.id);
    }
    const save = activateOrderModel(initial, false);
    save.onboarding = "done";
    while (level(save) < (isTreasurebay ? 82 : isUndercity ? 73 : 60)) save.xp = levelRange(save)[1];
    save.gold = 4200;
    const current = city(save);
    const groups = cityProducers(save);
    current.owned = groups.map((producer) => producer.id);
    current.opened = groups.flatMap((producer) => producer.products.map((item) => item.id));
    save.discoveries = [...current.opened];
    const arc = current.arc!;
    arc.entered = [...current.owned];
    arc.opening = 2;
    arc.stage = 5;
    arc.cards = [];
    current.orderXp = cityThresholds[4];
    for (const [column, group] of groups.entries()) {
      const tiers = isUndercity || isTreasurebay
        ? [3, ...group.products.slice(3).map((item) => item.tier - 1)]
        : [3, 3, 1, group.products.length - 1];
      for (const [row, tier] of tiers.entries()) {
        const index = row * 6 + column;
        current.board[index] = { id: `preview-${save.cityID}-${index}`, item: group.products[tier]!.id };
      }
    }
    if (isUndercity) {
      const lowerTiers = [
        [groups[0]!, [35, 41, 47]],
        [groups[1]!, [23, 29, 36]],
        [groups[3]!, [37, 38, 39]],
        [groups[4]!, [5, 11, 17]],
      ] as const;
      for (const [group, slots] of lowerTiers) {
        for (const [tier, index] of slots.entries()) {
          current.board[index] = { id: `preview-${save.cityID}-${index}`, item: group.products[tier]!.id };
        }
      }
    }
    return activateOrderModel(save, false);
  }
  if (view === "manespring") {
    const save = fresh(now, "city17");
    save.onboarding = "done";
    while (level(save) < 55) save.xp = levelRange(save)[1];
    save.gold = 4200;
    const current = city(save);
    const groups = cityProducers(save);
    current.owned = groups.map((producer) => producer.id);
    current.opened = groups.flatMap((producer) => producer.products.map((item) => item.id));
    save.discoveries = [...current.opened];
    for (const [column, group] of groups.entries()) {
      for (const [row, tier] of [0, 0, 1, group.products.length - 1].entries()) {
        const index = row * 6 + column;
        current.board[index] = { id: `preview-city17-${index}`, item: group.products[tier]!.id };
      }
    }
    for (const [offset, tier] of [2, 3].entries()) {
      const index = 24 + offset;
      current.board[index] = { id: `preview-city17-${index}`, item: groups[2]!.products[tier]!.id };
    }
    return save;
  }
  if (view?.startsWith("ranking")) {
    const save = fresh(now, "city6");
    return { ...save, onboarding: "done", stamina: 100, gold: 127, gems: 29 };
  }
  if (view === "demirdere" || view === "ipekyolu") {
    const save = presentationFixture(now, false, "yalikoru");
    for (const cityID of ["city4", "city5"]) {
      const current = (save.cities[cityID] = newCity(cityID));
      const groups = cityProducers({ ...save, cityID });
      current.owned = groups.map((producer) => producer.id);
      current.opened = groups.flatMap((producer) =>
        producer.products.map((item) => item.id),
      );
      save.discoveries.push(...current.opened);
      const [a, b, c, d, e] = groups.map((group) =>
        group.products.map((item) => item.id),
      );
      const sample = [
        [0, a![0]],
        [1, a![0]],
        [5, b![0]],
        [7, c![0]],
        [8, c![0]],
        [10, a![0]],
        [12, e![1]],
        [15, e![0]],
        [19, b![0]],
        [22, cityID === "city4" ? d![4] : d![1]],
        [24, c![0]],
        [27, a![0]],
        [29, b![1]],
        [30, e![0]],
        [32, cityID === "city4" ? d![3] : d![0]],
        [37, a![1]],
        [40, e![1]],
        [45, b![0]],
        [49, c![1]],
        [47, cityID === "city4" ? d![5] : d![0]],
      ] as const;
      for (const [position, item] of sample)
        if (item)
          current.board[position] = {
            id: `preview-${cityID}-${position}`,
            item,
          };
      current.batches[groups[4]!.id] = { readyAt: now + 134000, remaining: 0 };
    }
    save.cityID = view === "demirdere" ? "city4" : "city5";
    save.gold = 4200;
    save.gems = 25;
    return save;
  }
  if (view === "yalikoru") {
    const save = fresh(now, "city1");
    save.cityID = "city3";
    save.cities.city2 = newCity("city2");
    const current = (save.cities.city3 = newCity("city3"));
    const groups = cityProducers(save);
    while (level(save) < 15) save.xp = levelRange(save)[1];
    save.stamina = 99;
    current.owned = groups.map((producer) => producer.id);
    current.opened = groups.flatMap((producer) =>
      producer.products.map((item) => item.id),
    );
    save.discoveries = [...current.opened];
    current.batches.producer17 = { readyAt: now + 134000, remaining: 0 };
    const pieces = {
      0: "item15",
      3: "item205",
      5: "item167",
      6: "item21",
      8: "item16",
      7: "item168",
      9: "item21",
      14: "item15",
      16: "item169",
      19: "item167",
      20: "item167",
      23: "item170",
      24: "item169",
      25: "item205",
      28: "item21",
      32: "item168",
      33: "item21",
      35: "item15",
      36: "item167",
      40: "item170",
      42: "item205",
      45: "item18",
      43: "item23",
      44: "item15",
      46: "item22",
      47: "item168",
    };
    for (const [position, item] of Object.entries(pieces))
      current.board[Number(position)] = {
        id: `harbor-preview-${position}`,
        item,
      };
    return save;
  }
  if (view === "badinca") {
    const save = fresh(now, "city1");
    save.cityID = "city2";
    const current = (save.cities.city2 = newCity(save.cityID));
    const plan = producers.filter(
      (producer) => producer.cityID === save.cityID,
    );
    while (level(save) < 16) save.xp = levelRange(save)[1];
    save.gold = 8000;
    save.gems = 25;
    save.stamina = 99;
    current.owned = plan.map((producer) => producer.id);
    current.opened = plan.flatMap((producer) =>
      producer.products.map((item) => item.id),
    );
    save.discoveries = [...current.opened];
    const sample = [
      "item128",
      "item134",
      "item143",
      "item152",
      "item126",
      "item136",
      "item141",
      "item150",
      "item145",
      "item154",
      "item127",
      "item138",
      "item143",
    ];
    [0, 5, 7, 10, 12, 17, 20, 24, 27, 34, 39, 46, 47].forEach(
      (position, index) => {
        current.board[position] = {
          id: "badinca-preview-" + position,
          item: sample[index]!,
        };
      },
    );
    current.board[6] = { id: "badinca-preview-6", item: "item143" };
    current.board[30] = { id: "badinca-preview-30", item: "item160" };
    current.board[44] = { id: "badinca-preview-50", item: "item162" };
    return save;
  }
  const s = fresh(now, "city1"),
    c = city(s),
    groups = producers.filter((p) => p.cityID === "city1");
  s.xp = 5500;
  s.gold = 2480;
  s.gems = 24;
  s.stamina = 75;
  c.owned = groups.map((p) => p.id);
  c.opened = groups.flatMap((p) => p.products.map((item) => item.id));
  const known = [4, 3, 4, 3, 4];
  s.discoveries = groups.flatMap((p, i) =>
    p.products.slice(0, known[i]).map((item) => item.id),
  );
  const ids = [
    [0, 0],
    [1, 0],
    [0, 1],
    [4, 0],
    [2, 0],
    [3, 0],
  ].map(([g, tier]) => groups[g!]!.products[tier!]!.id);
  const positions = [
    0, 5, 7, 10, 14, 16, 20, 23, 24, 28, 32, 35, 36, 40, 43, 44, 45, 47,
  ];
  c.board = Array.from({ length: BOARD_CAPACITY }, (_, i) => {
    const index =
      i >= boardCapacity(s.cityID) ? -1 : fullBoard ? i : positions.indexOf(i);
    return index < 0
      ? null
      : { id: `presentation-board-${i}`, item: ids[index % ids.length]! };
  });
  c.storage = [
    [0, 0],
    [0, 1],
    [1, 1],
    [2, 3],
    [3, 0],
    [4, 0],
    [2, 0],
    [1, 0],
  ].map(([g, tier], i) => ({
    id: `presentation-storage-${i}`,
    item: groups[g!]!.products[tier!]!.id,
  }));
  if (view === "producer-cooldown")
    c.batches[groups[0]!.id] = { readyAt: now + 134000, remaining: 0 };
  if (view === "achievements" || view === "achievement") {
    c.introIndex = 1;
    s.claimedAchievements = ["achievement1", "achievement2", "achievement5"];
  }
  if (view === "orders") {
    const excluded = [groups[2]!.products[3]!.id, groups[3]!.products[0]!.id];
    c.board = c.board.map((tile) =>
      tile && excluded.includes(tile.item) ? null : tile,
    );
    c.storage = c.storage.filter((tile) => !excluded.includes(tile.item));
  }
  s.rewardQueue = [];
  // The local board preview starts with the approved sample inventory.
  if (view === "board" || view === "board-two" || view === "board-mixed") {
    s.xp = 0;
    s.gold = 5;
    s.gems = 0;
    s.stamina = 99;
    c.owned = [groups[0]!.id];
    // Match the approved board's sample contents without touching a player's save.
    const samples: [number, string][] = [
      [0, "item1"],
      [1, "item50"],
      [5, "item37"],
      [7, "item50"],
      [14, "item37"],
      ...(view === "board-mixed" ? [[12, "item1"], [42, "item1"]] as [number, string][] : []),
      [16, "item53"],
      [18, "item7"],
      [21, "item33"],
      [23, "item1"],
      [31, "item33"],
      [34, "item37"],
      [37, "item53"],
      [39, "item7"],
      [46, "item1"],
      [47, "item50"],
    ];
    c.board = Array.from({ length: BOARD_CAPACITY }, (_, index) => {
      const sample = samples.find(([position]) => position === index);
      return sample
        ? { id: `presentation-board-${index}`, item: sample[1] }
        : null;
    });
  }
  return s;
}
