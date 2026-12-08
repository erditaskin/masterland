const usesAppleReleaseRouting =
  process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "production" &&
  process.env.EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED === "true";

type AppleEnvironment = "sandbox" | "production";
let environment: AppleEnvironment | null = null;

export const needsAppleReleaseRouting = () => usesAppleReleaseRouting;
export const appleReleaseEnvironment = () => environment;
export const isAppleSandboxRelease = () => usesAppleReleaseRouting && environment === "sandbox";

export function selectAppleReleaseEnvironment(transaction: { environment: string } | null) {
  const value = transaction?.environment.toLowerCase();
  environment = value === "sandbox" || value === "production" ? value : null;
}
