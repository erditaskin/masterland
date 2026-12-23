import { memo, useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import placement from "../../assets/atlas/placement.json";
import { atlasTiles } from "../../assets/atlas/tiles";
import { atlasCovers } from "../../assets/atlas/covers";
import { cityRules } from "../game/engine";
import { clamp, pinchFrame, position, zoomAt, type Camera, type PinchAnchor } from "./atlasCamera";

import { pageSurface } from "./pageTheme";
import { boardArt } from "./boardArt";
import { cuts } from "./workbenchArt";
const toolbarHeight = 66;
// Bounds are the inner brass edges in the source art, measured in pixels.
// The interactive viewport now uses the device safe area instead of the old picture frame.
const { width: mapWidth, height: mapHeight } = placement.coordinateSystem;
type AtlasCity = (typeof placement.cities)[number];
type VisibleTiles = { tier: number; left: number; right: number; top: number; bottom: number };

export function AtlasButton({
  label,
  onPress,
  children,
  disabled,
  testID,
  entry = false,
  compact = false,
}: {
  label: string;
  onPress: () => void;
  children?: ReactNode;
  disabled?: boolean;
  testID?: string;
  entry?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      testID={testID}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        entry && styles.entryButton,
        compact && styles.compactButton,
        compact && testID !== "atlas-close" && pageSurface.jade,
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      {entry && (
        <Image
          source={boardArt.brassCompass}
          style={{ width: 50, height: 50 }}
          resizeMode="contain"
          accessible={false}
        />
      )}
      {children ?? <Text style={[styles.buttonText, compact && styles.compactText]}>{label}</Text>}
      {entry && (
        <Text style={{ marginLeft: "auto", fontSize: 30, color: "#ffe2a4", fontWeight: "800" }}>›</Text>
      )}
    </Pressable>
  );
}

/** Sample rounded corners once, then reuse the same path geometry at every zoom. */
const trails = placement.paths.flatMap(({ type, points }) => {
  const rounded: number[][] = [points[0]!];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1]!,
      b = points[i]!,
      c = points[i + 1]!;
    const entry = b.map((v, axis) => v + (a[axis]! - v) * 0.25);
    const exit = b.map((v, axis) => v + (c[axis]! - v) * 0.25);
    rounded.push(entry);
    for (const t of [0.5, 1]) {
      const s = 1 - t;
      rounded.push(b.map((v, axis) => s * s * entry[axis]! + 2 * s * t * v + t * t * exit[axis]!));
    }
  }
  rounded.push(points[points.length - 1]!);
  return rounded.slice(1).map(([x, y], index) => {
    const [px, py] = rounded[index]!;
    const dx = x! - px!,
      dy = y! - py!;
    return {
      type,
      x: (x! + px!) / 2,
      y: (y! + py!) / 2,
      length: Math.hypot(dx, dy),
      angle: Math.atan2(dy, dx),
    };
  });
});

const DetailTile = memo(function DetailTile({
  source,
  edge,
  row,
  column,
}: {
  source: ImageSourcePropType;
  edge: number;
  row: number;
  column: number;
}) {
  const opacity = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.Image
      source={source}
      resizeMode="stretch"
      resizeMethod="scale"
      fadeDuration={0}
      onLoad={() => {
        opacity.set(withTiming(1, { duration: 140 }));
      }}
      style={[
        { position: "absolute", left: column * edge, top: row * edge, width: edge, height: edge },
        fade,
      ]}
    />
  );
});

function TileLayer({
  tier,
  edge,
  camera,
  visible,
  reduced,
}: {
  reduced?: boolean;
  tier: number;
  edge: number;
  camera: SharedValue<Camera>;
  visible?: VisibleTiles;
}) {
  const animated = useAnimatedStyle(() => ({
    transform: [
      { translateX: camera.get().x },
      { translateY: camera.get().y },
      { scale: camera.get().zoom / tier },
    ],
  }));
  const tiles = atlasTiles[tier]!.map((source, index) => {
    const row = Math.floor(index / tier),
      column = index % tier;
    if (
      visible &&
      (row < visible.top || row > visible.bottom || column < visible.left || column > visible.right)
    )
      return null;
    if (!reduced && tier > 1)
      return <DetailTile key={index} source={source} edge={edge} row={row} column={column} />;
    return (
      <Image
        key={index}
        source={source}
        resizeMode="stretch"
        resizeMethod="scale"
        fadeDuration={0}
        style={{ position: "absolute", left: column * edge, top: row * edge, width: edge, height: edge }}
      />
    );
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.mapLayer, { width: edge * tier, height: edge * tier }, animated]}
    >
      {tiles}
    </Animated.View>
  );
}

const TrailLayer = memo(function TrailLayer({ edge, camera }: { edge: number; camera: SharedValue<Camera> }) {
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: camera.get().x }, { translateY: camera.get().y }, { scale: camera.get().zoom }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.mapLayer, { width: edge, height: edge }, animated]}>
      {trails.map((trail, index) => {
        const width = (trail.length * edge) / mapWidth + 0.5;
        return (
          <View
            key={index}
            style={{
              position: "absolute",
              left: (trail.x * edge) / mapWidth - width / 2,
              top: (trail.y * edge) / mapHeight - 0.35,
              width,
              height: 0.7,
              backgroundColor: trail.type === "land" ? "#f5ca7cba" : "#cee6ef80",
              transform: [{ rotate: `${trail.angle}rad` }],
            }}
          />
        );
      })}
    </Animated.View>
  );
});

const CityMarker = memo(function CityMarker({
  item,
  edge,
  camera,
  language,
  onSelect,
}: {
  item: AtlasCity;
  edge: number;
  camera: SharedValue<Camera>;
  language: "tr" | "en";
  onSelect: (city: AtlasCity) => void;
}) {
  const animated = useAnimatedStyle(() => {
    const mapEdge = edge * camera.get().zoom;
    return {
      transform: [
        { translateX: camera.get().x + (item.x * mapEdge) / mapWidth - 65 },
        { translateY: camera.get().y + (item.y * mapEdge) / mapHeight - 24 },
      ],
    };
  });
  const labelSize = useAnimatedStyle(() => ({
    transform: [{ scale: 0.8 + (camera.get().zoom - 1) * 0.18 }],
  }));
  return (
    <Animated.View pointerEvents="box-none" style={[styles.markerPosition, animated]}>
      <Animated.View style={labelSize}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item[language]}
          testID={`atlas-city-${item.id}`}
          onPress={() => onSelect(item)}
          hitSlop={5}
          style={styles.marker}
        >
          <Text numberOfLines={1} style={styles.markerText}>
            {item[language]}
          </Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
});

function AtlasZoom({
  camera,
  tr,
  onStep,
}: {
  camera: SharedValue<Camera>;
  tr: boolean;
  onStep: (step: number) => void;
}) {
  const [percent, setPercent] = useState(100);
  useAnimatedReaction(
    () => {
      const zoom = camera.get().zoom;
      return zoom === 1 || zoom === 4 ? zoom * 100 : clamp(Math.round(zoom * 20) * 5, 101, 399);
    },
    (next, previous) => {
      if (next !== previous) scheduleOnRN(setPercent, next);
    },
  );
  return (
    <View style={styles.zoomGroup}>
      <AtlasButton
        compact
        label={tr ? "Uzaklaştır" : "Zoom out"}
        testID="atlas-zoom-out"
        disabled={percent === 100}
        onPress={() => onStep(-1)}
      >
        <Text style={[styles.buttonText, styles.compactText]}>−</Text>
      </AtlasButton>
      <Text style={styles.zoom} testID="atlas-zoom-level">
        {percent / 100}×
      </Text>
      <AtlasButton
        compact
        label={tr ? "Yakınlaştır" : "Zoom in"}
        testID="atlas-zoom-in"
        disabled={percent === 400}
        onPress={() => onStep(1)}
      >
        <Text style={[styles.buttonText, styles.compactText]}>+</Text>
      </AtlasButton>
    </View>
  );
}

const AtlasMap = memo(function AtlasMap({
  width,
  height,
  headerHeight,
  language,
  onSelect,
  onClose,
  reduced,
}: {
  width: number;
  height: number;
  reduced: boolean;
  headerHeight: number;
  language: "tr" | "en";
  onSelect: (city: AtlasCity) => void;
  onClose: () => void;
}) {
  const edge = Math.max(width, height);
  const camera = useSharedValue(position((width - edge) / 2, (height - edge) / 2, 1, width, height));
  const pinchAnchor = useSharedValue<PinchAnchor | null>(null);
  const pinching = useSharedValue(false);
  const panUsedMultipleTouches = useSharedValue(false);
  const zoomGoal = useSharedValue<number | null>(null);
  const [visible, setVisible] = useState<VisibleTiles>({ tier: 1, left: 0, right: 0, top: 0, bottom: 0 });
  const updateVisible = useCallback((value: VisibleTiles) => setVisible(value), []);

  useAnimatedReaction(
    () => {
      const { x, y, zoom } = camera.get();
      const tier = zoom < 1.35 ? 1 : zoom < 2 ? 2 : zoom < 2.85 ? 3 : 4;
      const tile = (edge * zoom) / tier;
      return {
        tier,
        left: clamp(Math.floor(-x / tile), 0, tier - 1),
        right: clamp(Math.ceil((width - x) / tile) - 1, 0, tier - 1),
        top: clamp(Math.floor(-y / tile), 0, tier - 1),
        bottom: clamp(Math.ceil((height - y) / tile) - 1, 0, tier - 1),
      };
    },
    (next, previous) => {
      if (
        !previous ||
        next.tier !== previous.tier ||
        next.left !== previous.left ||
        next.right !== previous.right ||
        next.top !== previous.top ||
        next.bottom !== previous.bottom
      )
        scheduleOnRN(updateVisible, next);
    },
    [edge, width, height, updateVisible],
  );

  const gesture = useMemo(() => {
    const stopAnimation = () => {
      "worklet";
      cancelAnimation(camera);
      zoomGoal.set(null);
    };
    const pan = Gesture.Pan()
      .minDistance(3)
      .onBegin(() => {
        "worklet";
        panUsedMultipleTouches.set(pinching.get());
      })
      .onTouchesDown((event) => {
        "worklet";
        if (event.numberOfTouches > 1) panUsedMultipleTouches.set(true);
      })
      .onStart(stopAnimation)
      .onChange((event) => {
        "worklet";
        if (panUsedMultipleTouches.get() || pinching.get() || event.numberOfPointers !== 1) return;
        const current = camera.get();
        camera.set(
          position(current.x + event.changeX, current.y + event.changeY, current.zoom, width, height),
        );
      })
      .onEnd((event, success) => {
        "worklet";
        if (
          reduced ||
          !success ||
          panUsedMultipleTouches.get() ||
          pinching.get() ||
          event.numberOfPointers > 1
        )
          return;
        const current = camera.get();
        const dx = clamp(event.velocityX * 0.12, -width * 0.45, width * 0.45);
        const dy = clamp(event.velocityY * 0.12, -height * 0.45, height * 0.45);
        camera.set(
          withTiming(position(current.x + dx, current.y + dy, current.zoom, width, height), {
            duration: 290,
            easing: Easing.out(Easing.cubic),
          }),
        );
      });
    const pinch = Gesture.Pinch()
      .onStart(() => {
        "worklet";
        stopAnimation();
        pinching.set(true);
        panUsedMultipleTouches.set(true);
        pinchAnchor.set(null);
      })
      .onUpdate((event) => {
        "worklet";
        const current = camera.get();
        const next = pinchFrame(current, pinchAnchor.get(), event, width, height);
        pinchAnchor.set(next.anchor);
        if (next.camera !== current) camera.set(next.camera);
      })
      .onFinalize(() => {
        "worklet";
        pinching.set(false);
        pinchAnchor.set(null);
      });
    return Gesture.Simultaneous(pan, pinch);
  }, [camera, pinchAnchor, pinching, panUsedMultipleTouches, zoomGoal, width, height, reduced]);

  const stepZoom = (step: number) => {
    scheduleOnUI((direction: number) => {
      "worklet";
      const current = camera.get();
      const start = zoomGoal.get() ?? current.zoom;
      const zoom = clamp(direction > 0 ? Math.floor(start) + 1 : Math.ceil(start) - 1, 1, 4);
      cancelAnimation(camera);
      zoomGoal.set(zoom);
      camera.set(
        withTiming(
          zoomAt(current, zoom, width / 2, height / 2, width, height),
          { duration: reduced ? 0 : 220, easing: Easing.out(Easing.cubic) },
          (finished) => {
            if (finished) zoomGoal.set(null);
          },
        ),
      );
    }, step);
  };

  const tr = language === "tr";
  return (
    <>
      <GestureDetector gesture={gesture}>
        <Animated.View
          collapsable={false}
          style={[styles.mapWindow, { top: headerHeight }]}
          testID="atlas-map"
        >
          <TileLayer tier={1} edge={edge} camera={camera} />
          {visible.tier > 1 && (
            <TileLayer
              key={visible.tier}
              reduced={reduced}
              tier={visible.tier}
              edge={edge}
              camera={camera}
              visible={visible}
            />
          )}
          <TrailLayer edge={edge} camera={camera} />
          {placement.cities.map((item) => (
            <CityMarker
              key={item.id}
              item={item}
              edge={edge}
              camera={camera}
              language={language}
              onSelect={onSelect}
            />
          ))}
        </Animated.View>
      </GestureDetector>
      <View style={[styles.controls, { height: headerHeight }]}>
        <View style={[styles.controlRow, { paddingHorizontal: clamp((width - 270) * 0.22, 10, 17) }]}>
          <View style={styles.titleGroup}>
            <Image
              source={boardArt.brassCompass}
              style={{ width: 37, height: 37 }}
              accessible={false}
              resizeMode="contain"
            />
            <Text
              accessible
              accessibilityRole="header"
              numberOfLines={1}
              adjustsFontSizeToFit
              accessibilityLabel={tr ? "Masterland Dünya Atlası" : "Masterland World Atlas"}
              style={styles.title}
            >
              {tr ? "Dünya Atlası" : "World Atlas"}
            </Text>
          </View>
          <View style={styles.controlCluster}>
            <AtlasZoom camera={camera} tr={tr} onStep={stepZoom} />
            <AtlasButton compact label={tr ? "Kapat" : "Close"} testID="atlas-close" onPress={onClose}>
              <Text style={[styles.buttonText, styles.compactText]}>×</Text>
            </AtlasButton>
          </View>
        </View>
      </View>
    </>
  );
});

export function WorldAtlas({
  language,
  onClose,
  captureHeight,
  reduced = false,
}: {
  reduced?: boolean;
  language: "tr" | "en";
  onClose: () => void;
  captureHeight?: number;
}) {
  const safeInsets = useSafeAreaInsets();
  const insets = captureHeight ? { ...safeInsets, top: 12, bottom: 12 } : safeInsets;
  const window = useWindowDimensions();
  const [surface, setSurface] = useState({ width: 0, height: 0 });
  const { width, height } = surface.width ? surface : window;
  const headerTop = insets.top + 3;
  const headerHeight = toolbarHeight;
  const mapTop = headerTop + headerHeight;
  const mapBottom = height - insets.bottom - 8;
  const left = insets.left + 9;
  const right = width - insets.right - 9;
  const [selected, setSelected] = useState<AtlasCity>();
  const tr = language === "tr";
  const copy = selected && (tr ? selected : selected.enCopy);
  const close = () => (selected ? setSelected(undefined) : onClose());
  return (
    <Modal
      visible
      animationType={reduced ? "none" : "fade"}
      presentationStyle="fullScreen"
      onRequestClose={close}
    >
      <GestureHandlerRootView
        style={[
          styles.root,
          captureHeight
            ? {
                flex: 0,
                height: captureHeight,
                marginTop: (window.height - captureHeight) / 2,
                overflow: "hidden",
              }
            : undefined,
        ]}
        onLayout={({
          nativeEvent: {
            layout: { width, height },
          },
        }) => {
          setSurface((previous) =>
            previous.width === width && previous.height === height ? previous : { width, height },
          );
        }}
      >
        <Image
          source={cuts.land[0]}
          accessible={false}
          pointerEvents="none"
          resizeMode="cover"
          style={styles.wood}
        />
        <View
          style={[
            styles.viewport,
            { top: headerTop, left, width: right - left, height: mapBottom - headerTop },
          ]}
        >
          {right > left && mapBottom > mapTop && headerHeight > 0 && (
            <AtlasMap
              key={`${right - left}:${mapBottom - mapTop}`}
              width={right - left}
              height={mapBottom - mapTop}
              reduced={reduced}
              headerHeight={headerHeight}
              language={language}
              onSelect={setSelected}
              onClose={onClose}
            />
          )}
        </View>
        {selected && copy && (
          <View
            style={[styles.detail, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
            accessibilityViewIsModal
          >
            <ScrollView contentContainerStyle={styles.detailContent}>
              {atlasCovers[selected.id] && (
                <Image source={atlasCovers[selected.id]} style={styles.cover} resizeMode="cover" />
              )}
              <Text accessibilityRole="header" style={styles.detailTitle}>
                {selected[language]}
              </Text>
              {!cityRules.some((rule) => rule.id === selected.id && rule.enabled) && (
                <Text style={styles.detailRole}>{tr ? "Henüz aktif değil" : "Not yet available"}</Text>
              )}
              {copy.role && <Text style={styles.detailRole}>{copy.role}</Text>}
              {[copy.description, copy.story, copy.residents, copy.crafts]
                .filter(Boolean)
                .map((paragraph, index) => (
                  <Text key={index} style={styles.paragraph}>
                    {paragraph}
                  </Text>
                ))}
            </ScrollView>
            <View style={[styles.detailClose, { top: insets.top + 8 }]}>
              <AtlasButton
                label={tr ? "Kapat" : "Close"}
                testID="atlas-city-close"
                onPress={() => setSelected(undefined)}
              >
                <Text style={styles.buttonText}>×</Text>
              </AtlasButton>
            </View>
          </View>
        )}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#091735" },
  titleGroup: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 6, marginRight: 5 },
  title: { flex: 1, color: "#fff0cf", fontWeight: "900", fontSize: 19 },
  viewport: { position: "absolute", ...pageSurface.navy, borderRadius: 20, overflow: "hidden" },
  mapWindow: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderColor: "#e6b762",
    overflow: "hidden",
    backgroundColor: "#183b53",
  },
  mapLayer: { position: "absolute", left: 0, top: 0, transformOrigin: "top left" },
  controls: { position: "absolute", top: 0, left: 0, right: 0 },
  controlRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  controlCluster: { flexDirection: "row", alignItems: "center", gap: 5 },
  zoomGroup: { flexDirection: "row", alignItems: "center", borderRadius: 23, backgroundColor: "#081b35" },
  button: {
    ...pageSurface.ruby,
    overflow: "hidden",
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  entryButton: {
    ...pageSurface.navy,
    backgroundImage: "linear-gradient(120deg,#143454,#0a2547 42%,#16645f)",
    minHeight: 65,
    flexDirection: "row",
    paddingHorizontal: 14,
    gap: 10,
    borderRadius: 15,
    marginHorizontal: 2,
  },
  compactButton: { paddingHorizontal: 0 },
  wood: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  buttonText: {
    color: "#fff2d3",
    fontWeight: "900",
    fontSize: 20,
    textShadowColor: "#071127",
    textShadowRadius: 3,
  },
  compactText: { fontSize: 24 },
  zoom: {
    color: "#ffe5a7",
    minWidth: 35,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  markerPosition: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 130,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  marker: {
    paddingVertical: 5,
    paddingHorizontal: 9,
    maxWidth: 130,
    borderRadius: 14,
    backgroundColor: "#0e203ef5",
    borderColor: "#f5bf64",
    borderWidth: 1.2,
  },
  markerText: { color: "#ffedc6", fontSize: 12, fontWeight: "800" },
  detail: { ...StyleSheet.absoluteFill, backgroundColor: "#081830f7" },
  detailContent: { padding: 18, paddingBottom: 25, gap: 12 },
  detailClose: { position: "absolute", right: 12 },
  cover: { width: "100%", height: 214, borderRadius: 16, borderColor: "#dda959", borderWidth: 1.5 },
  detailTitle: { color: "#fff1d2", fontSize: 35, fontWeight: "900" },
  detailRole: { color: "#edc78e", fontSize: 17, fontWeight: "700" },
  paragraph: { color: "#f8ecd3", fontSize: 17, lineHeight: 25 },
});
