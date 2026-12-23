const { expo } = require("./app.json");
module.exports = () => {
  if (
    process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "production" &&
    process.env.EXPO_PUBLIC_TEST_MODE === "true"
  ) {
    throw new Error("Production builds require EXPO_PUBLIC_TEST_MODE=false");
  }
  const iosClient = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const plugins = [...(expo.plugins || []), "expo-apple-authentication"];
  if (
    iosClient &&
    /^[a-zA-Z0-9-]+\.apps\.googleusercontent\.com$/.test(iosClient)
  )
    plugins.push([
      "@react-native-google-signin/google-signin",
      { iosUrlScheme: iosClient.split(".").reverse().join(".") },
    ]);
  const appId = process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID;
  const androidAppId = process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID;
  plugins.push([
    "react-native-google-mobile-ads",
    {
      // The sample ID keeps future Android QA builds bootable until its AdMob app is configured.
      androidAppId: /^ca-app-pub-\d+~\d+$/.test(androidAppId || "")
        ? androidAppId
        : "ca-app-pub-3940256099942544~3347511713",
      iosAppId: /^ca-app-pub-\d+~\d+$/.test(appId || "")
        ? appId
        : "ca-app-pub-3940256099942544~1458002511",
      delayAppMeasurementInit: true,
    },
  ]);
  if (process.env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL === "local" && process.env.EXPO_PUBLIC_TEST_MODE === "true") {
    plugins.push("./plugins/with-qa-vitals");
  }
  return { ...expo, ios: { ...expo.ios, usesAppleSignIn: true }, plugins };
};
