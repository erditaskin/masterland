import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { accountStore } from "../account/auth";
import { accountConfig } from "../account/client";
import { createMenuSelector, menuNews, type MenuItems } from "../game/menuNews";
import type { Save } from "../game/engine";
import type { Page } from "./Pages";

type Receipt = { key: string; items: MenuItems };

function readReceipt(raw: string | null): MenuItems | undefined {
  if (!raw) return;
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value?.collection) && Array.isArray(value?.achievements)) return value;
  } catch {
    // Invalid local UI receipts never affect the game save.
  }
}

export function useMenuNews(save: Save, page: Page | null, ready: boolean, review: boolean) {
  const owner = useSyncExternalStore(accountStore.subscribe, accountStore.get).user?.id ?? "local";
  const key = ready ? [accountConfig.environment, review ? "preview" : owner, save.cityID].join(".") : "";
  const [readMenu] = useState(createMenuSelector);
  const current = useMemo(() => readMenu(save), [readMenu, save]);
  const [receipt, setReceipt] = useState<Receipt>();
  const seen = receipt?.key === key ? receipt.items : undefined;

  useEffect(() => {
    if (!key || seen) return;
    let cancelled = false;
    const storage = "masterland.menu." + key;
    async function load() {
      const raw = review ? null : await AsyncStorage.getItem(storage).catch(() => null);
      if (cancelled) return;
      // Existing collections start read. Local preview boards demonstrate one new discovery.
      const items = readReceipt(raw) ?? {
        collection: review ? current.collection.slice(0, -1) : current.collection,
        achievements: [],
      };
      setReceipt({ key, items });
      if (!review && !raw) void AsyncStorage.setItem(storage, JSON.stringify(items)).catch(() => {});
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [key, seen, review, current]);

  const section =
    page?.kind === "achievements" && (!page.cityID || page.cityID === save.cityID)
      ? "achievements"
      : page?.kind === "collection"
        ? "collection"
        : undefined;
  useEffect(() => {
    if (!section || !seen || current[section].every((id) => seen[section].includes(id))) return;
    const frame = requestAnimationFrame(() => {
      const items = { ...seen, [section]: current[section] };
      setReceipt({ key, items });
      if (!review) void AsyncStorage.setItem("masterland.menu." + key, JSON.stringify(items)).catch(() => {});
    });
    return () => cancelAnimationFrame(frame);
  }, [key, seen, current, section, review]);

  return useMemo(
    () => ({
      earned: current.earned,
      claimable: current.achievements.length > 0,
      ...menuNews(current, seen ?? current),
    }),
    [current, seen],
  );
}

export type MenuNews = ReturnType<typeof useMenuNews>;
