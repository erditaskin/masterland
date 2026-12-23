import { achievementState, city, cityAchievements, cityProducers, type Save } from "./engine";

export type MenuItems = { collection: string[]; achievements: string[] };

function sameIDs(a?: string[], b?: string[]) {
  return a === b || (!!a && !!b && a.length === b.length && a.every((id, i) => id === b[i]));
}

// Save snapshots copy the lists even for an ordinary board move. Only the
// inputs of achievementState and the collection can change the bag badges.
export function createMenuSelector() {
  let last: { save: Save; items: ReturnType<typeof menuItems> } | undefined;
  return (save: Save) => {
    const previous = last?.save;
    const id = save.cityID;
    if (last && previous?.cityID === id) {
      const a = city(previous), b = city(save);
      if (previous.deliveryProgress?.[id] === save.deliveryProgress?.[id] &&
          a.introIndex === b.introIndex && a.arc?.opening === b.arc?.opening &&
          a.arc?.entered.length === b.arc?.entered.length &&
          sameIDs(a.arc?.legacyReady, b.arc?.legacyReady) && sameIDs(a.owned, b.owned) &&
          sameIDs(previous.discoveries, save.discoveries) &&
          sameIDs(previous.claimedAchievements, save.claimedAchievements)) return last.items;
    }
    last = { save, items: menuItems(save) };
    return last.items;
  };
}

export function menuItems(save: Save) {
  const found = new Set(save.discoveries);
  const collection = cityProducers(save).flatMap((group) =>
    group.products.filter((item) => found.has(item.id)).map((item) => item.id),
  );
  const achievements: string[] = [];
  let earned = 0;
  for (const achievement of cityAchievements(save.cityID)) {
    const state = achievementState(save, achievement);
    if (state === "ready") achievements.push(achievement.id);
    if (state === "claimed" || state === "ready") earned++;
  }
  return { collection, achievements, earned };
}

export function menuNews(items: MenuItems, seen: MenuItems) {
  const unread = (section: keyof MenuItems) => {
    const read = new Set(seen[section]);
    return items[section].filter((id) => !read.has(id)).length;
  };
  return { collection: unread("collection"), achievements: unread("achievements") };
}
