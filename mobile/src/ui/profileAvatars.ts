import AsyncStorage from "@react-native-async-storage/async-storage";

export const avatars = [
  require("../../assets/art/ranking/avatar-1.webp"),
  require("../../assets/art/ranking/avatar-2.webp"),
  require("../../assets/art/ranking/avatar-3.webp"),
  require("../../assets/art/ranking/avatar-4.webp"),
  require("../../assets/art/ranking/avatar-5.webp"),
  require("../../assets/art/ranking/avatar-6.webp"),
  require("../../assets/art/ranking/avatar-7.webp"),
  require("../../assets/art/ranking/avatar-8.webp"),
  require("../../assets/art/ranking/avatar-9.webp"),
];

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
