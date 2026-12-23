import { memo, startTransition, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { Animated, Easing, Image, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { accountText } from "../i18n/locale";
import { Button } from "./Controls";
import { DesignSpace } from "./DesignSpace";
import { boardArt } from "./boardArt";
import { cuts } from "./workbenchArt";
import { pageMetrics } from "./layout";
import { pageSurface } from "./pageTheme";

const emblems: Record<string, ImageSourcePropType> = {
  cities: cuts.map[0],
  town: boardArt.snowVillage,
  ranking: boardArt.cup,
  achievements: boardArt.cup,
  achievement: boardArt.cup,
  orders: boardArt.journal,
  market: boardArt.shop,
  season: boardArt.fairStall,
  profile: boardArt.gear,
  energy: boardArt.energy,
  collection: boardArt.iceBook,
  producer: boardArt.snowBox,
  purchases: cuts.bag[0],
  account: boardArt.gear,
  cloud: boardArt.ledger,
};
// One native transform for the entire page, independent of list length.
function PageBody({ reduced, width, children }: { reduced: boolean; width: number; children: ReactNode }) {
  // Mount the page chrome first, then commit its list before starting the native transition.
  const [ready, setReady] = useState(reduced);
  useLayoutEffect(() => {
    if (ready || reduced) return;
    const next = requestAnimationFrame(() => startTransition(() => setReady(true)));
    return () => cancelAnimationFrame(next);
  }, [ready, reduced]);
  const [phase] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useLayoutEffect(() => {
    if (reduced) {
      phase.setValue(1);
      return;
    }
    if (!ready) return;
    const animation = Animated.timing(phase, {
      toValue: 1, duration: 165, easing: Easing.out(Easing.cubic),
      useNativeDriver: true, isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [phase, reduced, ready]);
  const motion = useMemo(() => ({
    opacity: phase,
    transform: [{ translateY: phase.interpolate({ inputRange: [0, 1], outputRange: [9, 0] }) }],
  }), [phase]);
  return (
    <Animated.View testID="pageContent" collapsable={false} style={[styles.content, { width }, !reduced && motion]}>
      {(reduced || ready) && children}
    </Animated.View>
  );
}

const Crest = memo(function Crest({ icon }: { icon: ImageSourcePropType }) {
  return (
    <View pointerEvents="none" style={styles.crest}>
      <Image source={icon} resizeMode="contain" fadeDuration={0} accessible={false} style={styles.icon} />
    </View>
  );
});

/** The same material, viewport and scroll origin serve every live page. */
export function PageShell({
  title,
  titleSuffixColor,
  width,
  height,
  onClose,
  reduced,
  children,
  footer,
  scroll = true,
  routeKey,
  dimmed = false,
  cornerSnow,
}: {
  title: string;
  titleSuffixColor?: string;
  cornerSnow?: ImageSourcePropType;
  width: number;
  height: number;
  onClose: () => void;
  reduced: boolean;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  dimmed?: boolean;
  routeKey: string;
}) {
  const insets = useSafeAreaInsets();
  const { scale, panelTop, panelBottom, footerBottom, contentWidth } = pageMetrics(
    width,
    height,
    insets.top,
    insets.bottom,
    !!footer,
  );
  const kind = routeKey.split(/[:-]/)[0]!;
  return (
    <View testID="fullScreenPage" style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View
        pointerEvents="none"
        style={[styles.shade, { top: panelTop - 32 }, dimmed && { backgroundColor: "#06132cb0" }]}
      />
      <View
        style={[styles.panel, { top: panelTop, bottom: panelBottom, left: 38 * scale, right: 38 * scale }]}
      >
        <View pointerEvents="none" style={styles.lining} />
        <View style={styles.ribbon} pointerEvents="box-none">
          <Crest icon={emblems[kind] ?? boardArt.brassCompass} />
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.57}
            style={styles.title}
          >
            {title}
            {titleSuffixColor && <Text style={{ color: titleSuffixColor }}>!</Text>}
          </Text>
          <Button
            label={accountText("Kapat", "Close")}
            testID="closePage"
            style={styles.closeTarget}
            onPress={onClose}
          >
            <View style={[pageSurface.ruby, styles.close]}>
              <Text style={styles.cross}>×</Text>
            </View>
          </Button>
        </View>
        <PageBody key={routeKey} width={contentWidth} reduced={reduced}>
          <DesignSpace scale={scale} x={72} y={712}>
            {scroll ? (
              <ScrollView
                testID="pageScroll"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                contentContainerStyle={styles.scroll}
              >
                {children}
              </ScrollView>
            ) : (
              children
            )}
          </DesignSpace>
        </PageBody>
        {cornerSnow && (
          <Image
            style={styles.snow}
            source={cornerSnow}
            pointerEvents="none"
            accessible={false}
            resizeMode="contain"
          />
        )}
      </View>
      {footer && (
        <View
          pointerEvents="box-none"
          style={{ position: "absolute", left: 38 * scale, right: 38 * scale, bottom: footerBottom }}
        >
          {footer}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: "linear-gradient(180deg, #09163200, #081b3999 46%, #07142b70)",
  },
  panel: {
    ...pageSurface.navy,
    position: "absolute",
    borderRadius: 21,
    borderWidth: 1.6,
    borderColor: "#edb95c",
  },
  lining: {
    overflow: "hidden",
    position: "absolute",
    inset: 5,
    top: 53,
    borderRadius: 14,
    borderWidth: 1.2,
    backgroundColor: "#12274b",
    backgroundImage: "linear-gradient(155deg, #21446b, #101e3a 80%)",
    borderColor: "#537699",
  },
  ribbon: { height: 53, flexDirection: "row", alignItems: "center", paddingHorizontal: 6, gap: 6 },
  crest: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  icon: { width: 48, height: 46 },
  title: {
    flex: 1,
    color: "#fff3d4",
    textAlign: "center",
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: 0.15,
    textShadowColor: "#060f20",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
  closeTarget: { width: 44, height: 44 },
  close: { width: 35, height: 35, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  cross: { fontSize: 26, fontWeight: "800", color: "#fff9de", lineHeight: 28 },
  content: {
    position: "absolute",
    top: 59,
    bottom: 10,
    alignSelf: "center",
    overflow: "hidden",
    borderRadius: 11,
  },
  scroll: { paddingBottom: 8 },
  snow: { position: "absolute", width: 80, height: 27, right: 38, top: -15 },
});
