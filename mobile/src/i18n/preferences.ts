import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { getStorefront } from "expo-iap";
import { getLocales } from "expo-localization";
import { chooseStorefrontLanguage, languageStore, type Language } from "./locale";
const KEY = "@masterland/language/v1";
export async function loadLanguage() {
  const saved = await AsyncStorage.getItem(KEY);
  if (saved === "tr" || saved === "en") {
    languageStore.set(saved);
    return;
  }
  const storefront =
    Platform.OS === "ios" ? await getStorefront().catch(() => null) : null;
  const preference = await AsyncStorage.getItem(KEY);
  languageStore.set(
    chooseStorefrontLanguage(preference, storefront, getLocales()[0]?.regionCode),
  );
}
export async function setLanguage(language: Language) {
  await AsyncStorage.setItem(KEY, language);
  languageStore.set(language);
}
