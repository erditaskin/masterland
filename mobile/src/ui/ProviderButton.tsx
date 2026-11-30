import { AppleAuthenticationButton, AppleAuthenticationButtonStyle, AppleAuthenticationButtonType } from "expo-apple-authentication";
import { Image, Text, View } from "react-native";
import type { LoginProvider } from "../account/auth";
import { Button } from "./Controls";
import { useDesignSpace } from "./DesignSpace";

const providers = {
  google: {
    testID: "signInGoogle",
    image: require("../../assets/brand/google-g.png"),
    fill: "#ffffff",
    edge: "#dadce0",
    ink: "#1f1f1f",
  },
  facebook: {
    testID: "signInFacebook",
    image: require("../../assets/brand/facebook.png"),
    fill: "#0866ff",
    edge: "#0866ff",
    ink: "#ffffff",
  },
};

export function ProviderButton({
  provider,
  text,
  disabled,
  onPress,
}: {
  provider: LoginProvider;
  text: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const { scale } = useDesignSpace();
  if (provider === "apple") {
    return (
      <View pointerEvents={disabled ? "none" : "auto"} style={{ flex: 1, opacity: disabled ? 0.6 : 1 }}>
        <AppleAuthenticationButton
          testID="signInApple"
          buttonType={AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={28 * scale}
          onPress={disabled ? () => {} : onPress}
          style={{ width: "100%", height: 146 * scale }}
        />
      </View>
    );
  }
  const { testID, image, fill, edge, ink } = providers[provider];
  return (
    <Button testID={testID} label={text} disabled={disabled} onPress={onPress} style={{ flex: 1 }}>
      <View
        pointerEvents="none"
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          paddingHorizontal: 24 * scale,
          gap: 14 * scale,
          borderRadius: 28 * scale,
          borderWidth: 3 * scale,
          borderColor: edge,
          backgroundColor: fill,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <Image source={image} resizeMode="contain" accessible={false}
          style={{ width: 47 * scale, height: 47 * scale }} />
        <Text numberOfLines={1} adjustsFontSizeToFit accessible={false}
          style={{ flexShrink: 1, color: ink, fontSize: 52 * scale, fontWeight: "500" }}>
          {text}
        </Text>
      </View>
    </Button>
  );
}
