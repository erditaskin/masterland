import AsyncStorage from "@react-native-async-storage/async-storage";
import { parseLaunchMessages, type LaunchMessage } from "./launchMessages";
import { useSyncExternalStore } from "react";
import { accountClient, accountConfig } from "./client";

type AppConfig = {
  launchMessages: LaunchMessage[];
  gemStoreEnabled: boolean;
  rewardedAdsEnabled: boolean;
  announcement: { tr: string; en: string } | null;
};

const defaults: AppConfig = {
  launchMessages: [],
  gemStoreEnabled: true,
  rewardedAdsEnabled: true,
  announcement: null,
};

function parse(value: unknown): AppConfig | null {
  if (!value || typeof value !== "object" || !("version" in value) || value.version !== 1 ||
      !("gemStoreEnabled" in value) || typeof value.gemStoreEnabled !== "boolean" ||
      !("rewardedAdsEnabled" in value) || typeof value.rewardedAdsEnabled !== "boolean" ||
      !("announcement" in value)) return null;
  const announcement = value.announcement;
  const config: AppConfig = {
    launchMessages: parseLaunchMessages("launchMessages" in value ? value.launchMessages : undefined),
    gemStoreEnabled: value.gemStoreEnabled,
    rewardedAdsEnabled: value.rewardedAdsEnabled,
    announcement: null,
  };
  if (announcement === null) return config;
  if (!announcement || typeof announcement !== "object" ||
      !("tr" in announcement) || !("en" in announcement)) return null;
  const { tr, en } = announcement;
  if (typeof tr !== "string" || !tr.trim() || tr.length > 500 ||
      typeof en !== "string" || !en.trim() || en.length > 500) return null;
  // Keep existing panel announcements visible to upgraded installs.
  let hash = 2166136261;
  for (const character of JSON.stringify([tr, en])) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return { ...config, announcement: { tr, en }, launchMessages: [
    ...config.launchMessages,
    { id: `legacy-${hash >>> 0}`, kind: "announcement", title: { tr: "Duyuru", en: "Announcement" }, body: { tr, en } },
  ] };
}

const key = `masterland.app-config.v1.${accountConfig.environment}`;
const listeners = new Set<() => void>();
let current = defaults;
let refreshInFlight: Promise<void> | undefined;

function apply(config: AppConfig) {
  current = config;
  for (const listener of listeners) listener();
}

export const appConfig = {
  get: () => current,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  refresh() {
    if (!accountClient || accountConfig.appHeader !== "masterland") return;
    refreshInFlight ??= (async () => {
      const cached = await AsyncStorage.getItem(key).then(
        (stored) => { try { return stored ? parse(JSON.parse(stored)) : null; } catch { return null; } },
        () => null,
      );
      if (current === defaults && cached) apply(cached);
      const response = await accountClient.request("/v1/app-config", { anonymous: true, timeoutMs: 2200 }).catch(() => null);
      const remote = parse(response);
      if (!remote) return;
      apply(remote);
      await AsyncStorage.setItem(key, JSON.stringify(response)).catch(() => undefined);
    })().finally(() => { refreshInFlight = undefined; });
  },
};

export const useAppConfig = () => useSyncExternalStore(appConfig.subscribe, appConfig.get);
