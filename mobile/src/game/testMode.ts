// Build-time switches are inlined by Expo. Production defaults remain closed.
export const testModeEnabled = process.env.EXPO_PUBLIC_TEST_MODE === "true";
export const cityTourTestEnabled = testModeEnabled &&
  process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" &&
  process.env.EXPO_PUBLIC_BACKEND_ENABLED !== "true" &&
  process.env.EXPO_PUBLIC_CITY_TOUR_QA === "true";
export const energyBoostTestEnabled = testModeEnabled &&
  process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" &&
  process.env.EXPO_PUBLIC_ENERGY_BOOST_QA === "true";
export const testFlightBeta =
  process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "testflight";
export const productionRelease =
  process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "production";
export const storeKitTestEnabled = testModeEnabled && !testFlightBeta;

export const rankingPreviewEnabled = testModeEnabled &&
  process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local";

export const localRankingBackend = process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" &&
  process.env.EXPO_PUBLIC_LOCAL_RANKING_BACKEND === "true" && !testModeEnabled;
