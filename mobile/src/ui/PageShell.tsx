import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Animated, Image, Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppButton, Label } from "./Controls";
import { DesignImage, DesignSpace, DesignText } from "./DesignSpace";
import { MaterialFrame, MaterialPlaque } from "./DesignMaterial";
import { cityNavigationHeight } from "./layout";

/** The same material, viewport and scroll origin serve every live page. */
export function PageShell({
  title,
  titleSuffixColor,
  headingArt,
  panelArt,
  cornerSnow,
  width,
  height,
  onClose,
  reduced,
  children,
  footer,
  scroll = true,
  routeKey,
  onBodyHeight,
  dimmed = false,
  parchment = false,
}: {
  title: string;
  titleSuffixColor?: string;
  headingArt?: ImageSourcePropType;
  panelArt?: ImageSourcePropType;
  cornerSnow?: ImageSourcePropType;
  width: number;
  height: number;
  onClose: () => void;
  reduced: boolean;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  dimmed?: boolean;
  parchment?: boolean;
  routeKey: string;
  onBodyHeight?: (height: number) => void;
}) {
  const insets = useSafeAreaInsets(),
    scale = width / 1206;
  const [settled, setSettled] = useState(reduced);
  const opacity = useMemo(() => new Animated.Value(reduced ? 1 : 0), [reduced]);
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: reduced ? 0 : 130,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setSettled(true);
    });
    return () => opacity.stopAnimation();
  }, [opacity, reduced]);
  const footerBottom = insets.bottom + 8 + 16 * scale;
  const panelBottom = footer
    ? footerBottom + cityNavigationHeight + 8
    : insets.bottom + 196 * scale;
  const panelEnd = (height - panelBottom) / scale;
  const lift = headingArt ? 88 : 0;
  const bodyHeight = Math.max(1, panelEnd - 728 + lift) * scale;
  return (
    <Animated.View
      testID="fullScreenPage"
      pointerEvents={dimmed ? "auto" : "box-none"}
      style={{
        position: "absolute",
        inset: 0,
        opacity: settled ? undefined : opacity,
        backgroundColor: dimmed ? "#071619bb" : undefined,
      }}
    >
      <DesignSpace scale={scale}>
        <MaterialFrame rect={[48, 664 - lift, 1110, Math.max(200, panelEnd - 664 + lift)]} parchment={parchment} />
      {panelArt && <Image pointerEvents="none" accessible={false} source={panelArt} resizeMode="stretch"
        style={{ position: "absolute", left: 61 * scale, top: (677 - lift) * scale,
          width: 1084 * scale, height: (panelEnd - 691 + lift) * scale, borderRadius: 8 }} />}
        {headingArt ? <>
          <DesignImage source={headingArt} rect={[54, 516 - lift, 1098, 163]} />
          <DesignText rect={[244, 567 - lift, 718, 100]} size={53} bold fit align="center" color="#fff4ce">{title}</DesignText>
        </> : <MaterialPlaque rect={[180, 550, 846, 120]} title={title} titleSuffixColor={titleSuffixColor} />}
        {headingArt ? <Pressable testID="closePage" accessibilityRole="button"
          accessibilityLabel={title === "Christmas Market" || title === "My Tickets" ? "Close" : "Kapat"}
          onPress={onClose} style={({ pressed }) => ({ position: "absolute", top: (549 - lift) * scale,
            left: 1038 * scale, width: 44, height: 44, alignItems: "center", justifyContent: "center",
            opacity: pressed ? 0.85 : 1 })}>
          <View pointerEvents="none" style={{ width: 38, height: 38, borderRadius: 19, overflow: "hidden",
            backgroundColor: "#65391e", borderColor: "#d6a45a", borderWidth: 2,
            alignItems: "center", justifyContent: "center" }}>
            <Image accessible={false} source={require("../../assets/art/season/panel-oak.png")} resizeMode="cover"
              style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} />
            <Label title size={23} color="#fff0d0">×</Label>
          </View>
        </Pressable> : <AppButton
          text="×"
          tone="secondary"
          designRect={[1038, 552 - lift, 132, 132]}
          testID="closePage"
          onPress={onClose}
        />}
        {cornerSnow && (
          <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
            <Image source={cornerSnow} resizeMode="contain" style={{
              position: "absolute", left: 36 * scale, top: (panelEnd - 45) * scale,
              width: 150 * scale, height: 51 * scale,
            }} />
            <Image source={cornerSnow} resizeMode="contain" style={{
              position: "absolute", right: 36 * scale, top: (panelEnd - 39) * scale,
              width: 136 * scale, height: 44 * scale, transform: [{ scaleX: -1 }],
            }} />
          </View>
        )}
      </DesignSpace>
      <View
        testID="pageContent"
        collapsable={false}
        style={{
          position: "absolute",
          left: 72 * scale,
          top: (712 - lift) * scale,
          width: 1062 * scale,
          height: bodyHeight,
          overflow: "hidden",
        }}
      >
        <View style={{ flex: 1, overflow: "hidden" }}
          onLayout={(event) => onBodyHeight?.(event.nativeEvent.layout.height)}>
          <DesignSpace scale={scale} x={72} y={712 - lift}>
            {scroll ? (
              <ScrollView
                key={routeKey}
                testID="pageScroll"
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 0 }}
              >
                {children}
              </ScrollView>
            ) : (
              children
            )}
          </DesignSpace>
        </View>
      </View>
      {footer && (
        <View pointerEvents="box-none" style={{
          position: "absolute",
          left: 72 * scale,
          width: 1062 * scale,
          bottom: footerBottom,
        }}>
          {footer}
        </View>
      )}
    </Animated.View>
  );
}
