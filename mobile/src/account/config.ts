export type BackendEnvironment = "disabled" | "test" | "production";
export interface AccountConfig {
  enabled: boolean;
  environment: BackendEnvironment;
  url: string;
  appHeader: "masterland" | null;
  googleIOSClientID: string;
  googleWebClientID: string;
  facebookEnabled: boolean;
  error: "not-configured" | "invalid-config" | "test-on-production" | null;
}

export function resolveAccountConfig(
  input: {
    enabled?: string;
    environment?: string;
    url?: string;
    googleIOSClientID?: string;
    googleWebClientID?: string;
    facebookEnabled?: string;
  },
  testBuild: boolean,
): AccountConfig {
  const environment: BackendEnvironment =
    input.environment === "production"
      ? "production"
      : input.environment === "test"
        ? "test"
        : "disabled";
  const base = {
    enabled: false,
    environment,
    url: input.url ?? "",
    appHeader: null,
    googleIOSClientID: input.googleIOSClientID ?? "",
    googleWebClientID: input.googleWebClientID ?? "",
    facebookEnabled: input.facebookEnabled === "true",
  };
  if (input.enabled !== "true") return { ...base, error: "not-configured" };
  if (testBuild && environment === "production")
    return { ...base, error: "test-on-production" };
  // API origins are closed per environment; credentials never belong in the mobile configuration.
  const erdapi = environment === "production" && base.url === "https://api.erdapi.com";
  const legacy = environment === "production" && base.url === "https://api.masterland.app";
  const test = environment === "test" && base.url === "https://api-test.masterland.app";
  if (!erdapi && !legacy && !test) return { ...base, error: "invalid-config" };
  return { ...base, enabled: true, appHeader: erdapi ? "masterland" : null, error: null };
}
