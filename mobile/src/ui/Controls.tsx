import Motion, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { centeredHitRect } from "./layout";
import { displayText } from "../i18n/display";
import { languageStore } from "../i18n/locale";
import { I18nText as Text } from "./I18nText";
import React, { useMemo, useSyncExternalStore } from "react";
import {
  Animated,
  Pressable,
  type AccessibilityRole,
  View,
  type ViewStyle,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { fonts, parchment } from "./theme";
import { pageInk, pageSurface } from "./pageTheme";
import {
  DesignBox,
  DesignSurface,
  DesignText,
  useDesignRect,
  useDesignSpace,
  type DesignRect,
} from "./DesignSpace";
export function Label({
  children,
  title = false,
  size = 14,
  color,
  tone = "default",
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  title?: boolean;
  size?: number;
  color?: string;
  tone?: "default" | "muted" | "success";
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      allowFontScaling
      maxFontSizeMultiplier={1.15}
      style={[
        {
          fontFamily: title ? fonts.title : fonts.body,
          fontWeight: title ? "800" : "500",
          fontSize: size,
          color: color ?? (tone === "muted" ? pageInk.muted : tone === "success" ? pageInk.success : pageInk.text),
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Button({
  children,
  onPress,
  onLongPress,
  label,
  testID,
  style,
  disabled = false,
  selected,
  role = "button",
  checked,
  feedbackFrame,
}: {
  children: React.ReactNode;
  onPress: () => void;
  onLongPress?: () => void;
  label: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  selected?: boolean;
  role?: AccessibilityRole;
  checked?: boolean;
  feedbackFrame?: {
    left: number;
    top: number;
    width: number;
    height: number;
    borderRadius: number;
  };
}) {
  const language = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.get,
  );
  const opacity = useMemo(() => new Animated.Value(1), []);
  return (
    <Pressable
      testID={testID}
      accessibilityRole={role}
      accessibilityLabel={displayText(label, language)}
      accessibilityState={{ selected, disabled, checked }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={450}
      onPressIn={() =>
        Animated.timing(opacity, {
          toValue: 0.84,
          duration: 65,
          useNativeDriver: true,
        }).start()
      }
      onPressOut={() =>
        Animated.timing(opacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start()
      }
      style={style}
    >
      <Animated.View
        style={{
          opacity: feedbackFrame ? undefined : opacity,
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
        }}
      >
        {children}
        {feedbackFrame && (
          <Animated.View
            pointerEvents="none"
            style={[
              { position: "absolute", backgroundColor: "#000000" },
              feedbackFrame,
              {
                opacity: opacity.interpolate({
                  inputRange: [0.84, 1],
                  outputRange: [0.16, 0],
                  extrapolate: "clamp",
                }),
              },
            ]}
          />
        )}
      </Animated.View>
    </Pressable>
  );
}
const buttonFaces = {
  primary: { top: "#14987f", base: "#004544", edge: "#efbc63" },
  gem: { top: "#8551bf", base: "#472086", edge: "#f3bf75" },
  secondary: { top: "#375e8c", base: "#102b51", edge: "#dfad61" },
  muted: { top: "#304d6b", base: "#132b45", edge: "#7293b4" },
  danger: { top: "#d94746", base: "#821f34", edge: "#f4bf68" },
  disabled: { top: "#435774", base: "#283950", edge: "#667f99" },
};

/** Non-interactive face for a button already owned by its surrounding achievement card. */
export function AppProgress({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label?: string;
}) {
  const fraction = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <View
      style={{
        height: label ? 18 : 10,
        width: "100%",
        borderRadius: 5,
        borderWidth: 1,
        borderColor: "#c59d58",
        backgroundColor: "#0a1c35",
        overflow: "hidden",
      }}
    >
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          width: `${fraction * 100}%`,
          backgroundColor: "#1ec693",
          backgroundImage: "linear-gradient(180deg,#92ffce,#17be94 48%,#067566)",
        }}
      />
      {label && (
        <Label title size={11} color="#ffffff" style={{ textAlign: "center" }}>
          {label}
        </Label>
      )}
    </View>
  );
}
/** Parchment controls share their surfaces, typography and press feedback. */
export function AppButton({
  text,
  onPress,
  testID,
  tone = "primary",
  style,
  disabled = false,
  designRect,
  selected,
}: {
  text: string;
  onPress: () => void;
  testID?: string;
  tone?: "primary" | "secondary" | "muted" | "danger" | "gem";
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  designRect?: DesignRect;
  selected?: boolean;
}) {
  const space = useDesignSpace();
  const hit = designRect
    ? centeredHitRect(designRect, space.scale)
    : ([0, 0, 0, 0] as const);
  const placement = useDesignRect(hit);
  const { top, base, edge } = buttonFaces[disabled ? "disabled" : tone];
  const ink = disabled || tone === "muted" ? pageInk.muted : pageInk.text;
  if (designRect) {
    const [x, y, w, h] = designRect;
    return (
      <>
        <DesignSurface rect={[x, y + 6, w, h]} fill="#06142c" radius={h / 2} />
        <DesignSurface
          rect={designRect}
          fill={top}
          end={base}
          stroke={edge}
          radius={h / 2}
        />
        <DesignSurface
          rect={[x + 6, y + 6, w - 12, h - 12]}
          stroke="#ffffff38"
          radius={h / 2 - 6}
          line={2}
        />
        <DesignText
          rect={[x + 18, y + 4, w - 36, h - 8]}
          size={44}
          fit
          bold
          color={ink}
          align="center"
          accessible={false}
        >
          {text}
        </DesignText>
        <Button
          label={text}
          testID={testID}
          onPress={onPress}
          disabled={disabled}
          selected={selected}
          style={[placement, style]}
          feedbackFrame={{
            left: (x - hit[0]) * space.scale,
            top: (y - hit[1]) * space.scale,
            width: w * space.scale,
            height: h * space.scale,
            borderRadius: (h * space.scale) / 2,
          }}
        >
          <View />
        </Button>
      </>
    );
  }
  return (
    <Button
      label={text}
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      selected={selected}
      style={[
        {
          minHeight: parchment.controlHeight,
          paddingHorizontal: 14,
          paddingVertical: 9,
          marginVertical: 4,
          borderWidth: 1,
          borderBottomWidth: 2,
          borderColor: edge,
          borderRadius: 18,
          backgroundColor: base,
          backgroundImage: `linear-gradient(180deg, ${top} 0%, ${base} 100%)`,
        },
        style,
      ]}
    >
      <Label
        title
        size={parchment.fontSize}
        color={ink}
        style={{ textAlign: "center", lineHeight: 19 }}
      >
        {text}
      </Label>
    </Button>
  );
}
// Existing call sites inherit the common parchment button rather than a second design.
export const ActionButton = AppButton;

function SettingSwitch({ checked, scale, reduced }: { checked: boolean; scale: number; reduced: boolean }) {
  const movement = useAnimatedStyle(() => {
    const x = checked ? 66 * scale : 0;
    return { transform: [{ translateX: reduced ? x : withTiming(x, { duration: 130 }) }] };
  });
  return (
    <Motion.View
      style={[
        { width: 62 * scale, height: 62 * scale, borderRadius: 32 * scale, backgroundColor: "#fff8dd" },
        movement,
      ]}
    />
  );
}

export function AppCheckbox({
  label,
  checked,
  onChange,
  testID,
  designRect,
  checkPosition = "right",
  reduced = false,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  testID?: string;
  designRect?: DesignRect;
  checkPosition?: "left" | "right";
  reduced?: boolean;
}) {
  const space = useDesignSpace();
  const hit = designRect ? centeredHitRect(designRect, space.scale) : ([0, 0, 0, 0] as const);
  const placement = useDesignRect(hit);
  if (designRect) {
    const [x, y] = designRect;
    const left = checkPosition === "left",
      box: DesignRect = left ? [x, y + 50, 75, 75] : [x + 757, y + 10, 153, 85];
    return (
      <>
        <DesignText
          rect={left ? [x + 115, y, 830, 220] : [x, y, 735, 105]}
          size={left ? 45 : 44}
          accessible={false}
        >
          {label}
        </DesignText>
        {left ? (
          <>
            <DesignSurface rect={box} fill={checked ? "#075b54" : "#091c36"} stroke={checked ? pageInk.success : pageInk.rule} radius={16} />
            {checked && (
              <DesignText
                rect={[x - 5, y + 45, 84, 84]}
                size={61}
                bold
                color={pageInk.success}
                align="center"
                accessible={false}
              >
                ✓
              </DesignText>
            )}
          </>
        ) : (
          <DesignBox
            rect={box}
            style={{
              backgroundColor: checked ? "#087562" : "#465876",
              borderRadius: 48 * space.scale,
              borderWidth: 1.2,
              borderColor: "#ce923f",
              justifyContent: "center",
              paddingHorizontal: space.scale * 9,
            }}
          >
            <SettingSwitch checked={checked} scale={space.scale} reduced={reduced} />
          </DesignBox>
        )}
        <Button
          label={label}
          role="checkbox"
          checked={checked}
          testID={testID}
          onPress={onChange}
          style={placement}
          feedbackFrame={{
            left: (box[0] - hit[0]) * space.scale,
            top: (box[1] - hit[1]) * space.scale,
            width: box[2] * space.scale,
            height: box[3] * space.scale,
            borderRadius: (left ? 10 : 48) * space.scale,
          }}
        >
          <View />
        </Button>
      </>
    );
  }
  return (
    <Button
      label={label}
      role="checkbox"
      checked={checked}
      testID={testID}
      onPress={onChange}
      style={{ minHeight: 48, marginVertical: 2 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "100%",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 25,
            height: 25,
            borderWidth: 1.5,
            borderColor: checked ? pageInk.success : pageInk.rule,
            borderRadius: 6,
            backgroundColor: checked ? "#075b54" : "#091c36",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {checked && (
            <Label size={20} color={pageInk.success} style={{ lineHeight: 23 }}>
              ✓
            </Label>
          )}
        </View>
        <Label size={15} style={{ flex: 1 }}>
          {label}
        </Label>
      </View>
    </Button>
  );
}

export function AppCloseButton({
  onPress,
  testID,
}: {
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Button
      label="Bitti"
      testID={testID}
      onPress={onPress}
      style={{ width: 44, height: 44 }}
    >
      <View
        pointerEvents="none"
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          ...pageSurface.ruby,
        }}
      >
        <Label size={23} color={pageInk.text} style={{ lineHeight: 27 }}>
          ×
        </Label>
      </View>
    </Button>
  );
}
export function Divider() {
  return (
    <View
      style={{ height: 1, backgroundColor: pageInk.rule, marginVertical: 12 }}
    />
  );
}
