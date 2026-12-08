import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import { Platform } from "react-native";
import { languageStore } from "../i18n/locale";
import { localRankingBackend, productionRelease, testModeEnabled } from "../game/testMode";
import { isAppleSandboxRelease } from "../game/appleRelease";
import { resolveAccountConfig } from "./config";
import { createSecureSessionStorage } from "./secureStorage";
import { createAccountClient } from "./sessionClient";

const configuredAccount = resolveAccountConfig(
  {
    enabled: process.env.EXPO_PUBLIC_BACKEND_ENABLED,
    environment: isAppleSandboxRelease() ? "test" : process.env.EXPO_PUBLIC_BACKEND_ENV,
    url: isAppleSandboxRelease() ? "https://api-test.erdapi.com" : process.env.EXPO_PUBLIC_API_URL,
    googleIOSClientID: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    googleWebClientID: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    facebookEnabled: process.env.EXPO_PUBLIC_FACEBOOK_LOGIN_ENABLED,
  },
  testModeEnabled,
);
export { localRankingBackend };
export const accountConfig = localRankingBackend
  ? { ...configuredAccount, enabled: true, environment: "test" as const, url: "http://localhost:4425", appHeader: null, error: null }
  : configuredAccount;
export const rankingBackendEnabled = accountConfig.enabled &&
  (localRankingBackend || process.env.EXPO_PUBLIC_RANKING_ENABLED === "true" ||
    (productionRelease && accountConfig.environment === "production" && process.env.EXPO_PUBLIC_RANKING_ENABLED !== "false"));
// Unsigned simulator builds cannot use the app's Keychain entitlement.
const storage = localRankingBackend ? AsyncStorage : createSecureSessionStorage(SecureStore, Crypto.randomUUID);
const deviceKey = localRankingBackend ? "masterland.installation.ranking-local" : "masterland.installation.id";
let installationID: Promise<string> | undefined;
async function getDevice() {
  const os = Platform.OS;
  if (os !== "ios" && os !== "android") return null;
  installationID ??= (async () => {
    const saved = await storage.getItem(deviceKey);
    if (saved) return saved;
    const id = Crypto.randomUUID();
    await storage.setItem(deviceKey, id);
    return id;
  })().catch((error) => {
    installationID = undefined;
    throw error;
  });
  return { id: await installationID, os };
}
const guestRequestKey = localRankingBackend ? "masterland.guest.request.local" : `masterland.guest.request.${accountConfig.environment}`;
export async function guestRegistrationRequest() {
  const saved = await storage.getItem(guestRequestKey);
  if (saved) return saved;
  const id = Crypto.randomUUID();
  await storage.setItem(guestRequestKey, id);
  return id;
}
export const clearGuestRegistrationRequest = () => storage.removeItem(guestRequestKey);
let progressGeneration: number | null = null;
let saveMigrationGeneration: number | null = null;
export function activeSaveMigration() {
  return saveMigrationGeneration !== null && saveMigrationGeneration === progressGeneration
    ? "erdapi-v1" as const
    : undefined;
}
export function setProgressGeneration(value: number) {
  progressGeneration = value;
}
let erdapiSaveAvailable: boolean | null = null;
const availabilityListeners = new Set<() => void>();
export const accountAvailability = {
  get: () => erdapiSaveAvailable,
  subscribe(listener: () => void) {
    availabilityListeners.add(listener);
    return () => { availabilityListeners.delete(listener); };
  },
};
function setAPIAvailability(available: boolean) {
  if (erdapiSaveAvailable === available) return;
  erdapiSaveAvailable = available;
  availabilityListeners.forEach((listener) => listener());
}
export const accountClient = accountConfig.enabled
  ? createAccountClient({
      url: accountConfig.url,
      appHeader: accountConfig.appHeader,
      onAvailability: accountConfig.appHeader ? setAPIAvailability : undefined,
      availabilityPath: "/v1/save",
      key: localRankingBackend ? "masterland.api.auth.ranking-local" : `masterland.api.auth.${accountConfig.environment}`,
      language: languageStore.get,
      storage,
      device: getDevice,
      progressGeneration: () => progressGeneration,
      fetch: (...args) => fetch(...args),
    })
  : null;
export async function fetchProgressGeneration() {
  const response = await accountClient?.request("/v1/bootstrap", { anonymous: true, timeoutMs: 2200 });
  if (!response || typeof response !== "object" || !("progress_generation" in response)) return null;
  const value = response.progress_generation;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) return null;
  saveMigrationGeneration = accountConfig.appHeader && value > 0 &&
    "save_migration" in response && response.save_migration === "erdapi-v1" ? value : null;
  return value;
}
export const facebookLoginVisible =
  process.env.EXPO_PUBLIC_FACEBOOK_LOGIN_HIDDEN !== "true";
export const authRedirect = "masterland://auth/callback";
