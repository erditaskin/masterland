import AsyncStorage from "@react-native-async-storage/async-storage";

// Stored profile IDs are zero-based and shared with the ranking API. Never reorder these slots.
export const avatars = [
  require("../../assets/art/ranking/avatar-1.png"),
  require("../../assets/art/ranking/avatar-2.png"),
  require("../../assets/art/ranking/avatar-3.png"),
  require("../../assets/art/ranking/avatar-4.png"),
  require("../../assets/art/ranking/avatar-5.png"),
  require("../../assets/art/ranking/avatar-6.png"),
  require("../../assets/art/ranking/avatar-7.png"),
  require("../../assets/art/ranking/avatar-8.png"),
  require("../../assets/art/ranking/avatar-9.png"),
] as const;

export type Profile = { name: string; avatar: number };
const storageKey = "@masterland/ranking/profile-preview";
let profile: Profile | null = null;
const listeners = new Set<() => void>();

function publish(next: Profile) {
  profile = next;
  listeners.forEach((listener) => listener());
}

export const localRankingProfile = {
  get: () => profile,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  async load() {
    const raw = await AsyncStorage.getItem(storageKey);
    if (!raw || profile) return;
    const stored = JSON.parse(raw) as Profile;
    if (typeof stored?.name === "string" && Number.isInteger(stored.avatar) && avatars[stored.avatar])
      publish(stored);
  },
  async save(next: Profile) {
    await AsyncStorage.setItem(storageKey, JSON.stringify(next));
    publish(next);
  },
};
