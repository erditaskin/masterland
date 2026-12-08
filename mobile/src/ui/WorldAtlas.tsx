import { memo, useCallback, useMemo, useState, type ReactNode } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ImageSourcePropType } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { cancelAnimation, Easing, useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import placement from "../../assets/atlas/placement.json";
import { atlasTiles } from "../../assets/atlas/tiles";
import { atlasCovers } from "../../assets/atlas/covers";
import { cityRules } from "../game/engine";
import { clamp, pinchFrame, position, zoomAt, type Camera, type PinchAnchor } from "./atlasCamera";

const wood = require("../../assets/art/season/panel-oak.png");
const atlasEntry = require("../../assets/atlas/atlas-button.png");
const atlasBackdrop = require("../../assets/atlas/atlas-backdrop-portrait.jpg");
const atlasTitles = {
  en: require("../../assets/atlas/atlas-title-en.png"),
  tr: require("../../assets/atlas/atlas-title-tr.png"),
};
const toolbarHeight = 88;
// Bounds are the inner brass edges in the source art, measured in pixels.
const backdrop = { width: 852, height: 1846, top: 287, bottom: 1688, left: 53, right: 799 };
const { width: mapWidth, height: mapHeight } = placement.coordinateSystem;
type AtlasCity = typeof placement.cities[number];
type VisibleTiles = { tier: number; left: number; right: number; top: number; bottom: number };

export function AtlasButton({ label, onPress, children, disabled, testID, entry = false, compact = false }: {
  label: string;
  onPress: () => void;
  children?: ReactNode;
  disabled?: boolean;
  testID?: string;
  entry?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
      testID={testID} onPress={onPress}
      style={({ pressed }) => [styles.button, entry && styles.entryButton, compact && styles.compactButton,
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }]}>
      <View pointerEvents="none" style={compact ? styles.compactWood : StyleSheet.absoluteFill}>
        {!compact && <Image source={entry ? atlasEntry : wood} resizeMode="stretch" style={styles.wood} />}
      </View>
      {children ?? <Text style={[styles.buttonText, compact && styles.compactText]}>{label}</Text>}
    </Pressable>
  );
}

/** Sample rounded corners once, then reuse the same path geometry at every zoom. */
const trails = placement.paths.flatMap(({ type, points }) => {
  const rounded: number[][] = [points[0]!];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1]!, b = points[i]!, c = points[i + 1]!;
    const entry = b.map((v, axis) => v + (a[axis]! - v) * 0.25);
    const exit = b.map((v, axis) => v + (c[axis]! - v) * 0.25);
    rounded.push(entry);
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const s = 1 - t;
      rounded.push(b.map((v, axis) => s * s * entry[axis]! + 2 * s * t * v + t * t * exit[axis]!));
    }
  }
  rounded.push(points[points.length - 1]!);
  return rounded.slice(1).map(([x, y], index) => {
    const [px, py] = rounded[index]!;
    const dx = x! - px!, dy = y! - py!;
    return { type, x: (x! + px!) / 2, y: (y! + py!) / 2, length: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
  });
});

const DetailTile = memo(function DetailTile({ source, edge, row, column }: {
  source: ImageSourcePropType;
  edge: number;
  row: number;
  column: number;
}) {
  const opacity = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.Image source={source} resizeMode="stretch" resizeMethod="scale" fadeDuration={0}
    onLoad={() => { opacity.value = withTiming(1, { duration: 140 }); }}
    style={[{ position: "absolute", left: column * edge, top: row * edge, width: edge, height: edge }, fade]} />;
});

function TileLayer({ tier, edge, camera, visible }: {
  tier: number;
  edge: number;
  camera: SharedValue<Camera>;
  visible?: VisibleTiles;
}) {
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: camera.value.x }, { translateY: camera.value.y }, { scale: camera.value.zoom / tier }],
  }));
  const tiles = atlasTiles[tier]!.map((source, index) => {
    const row = Math.floor(index / tier), column = index % tier;
    if (visible && (row < visible.top || row > visible.bottom || column < visible.left || column > visible.right)) return null;
    if (tier > 1) return <DetailTile key={index} source={source} edge={edge} row={row} column={column} />;
    return <Image key={index} source={source} resizeMode="stretch" resizeMethod="scale" fadeDuration={0}
      style={{ position: "absolute", left: column * edge, top: row * edge, width: edge, height: edge }} />;
  });
  return <Animated.View pointerEvents="none" style={[styles.mapLayer, { width: edge * tier, height: edge * tier }, animated]}>{tiles}</Animated.View>;
}

const TrailLayer = memo(function TrailLayer({ edge, camera }: { edge: number; camera: SharedValue<Camera> }) {
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: camera.value.x }, { translateY: camera.value.y }, { scale: camera.value.zoom }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.mapLayer, { width: edge, height: edge }, animated]}>
      {trails.map((trail, index) => {
        const width = trail.length * edge / mapWidth + 0.5;
        return <View key={index} style={{
          position: "absolute", left: trail.x * edge / mapWidth - width / 2, top: trail.y * edge / mapHeight - 0.35,
          width, height: 0.7, backgroundColor: trail.type === "land" ? "#f5ca7cba" : "#cee6ef80",
          transform: [{ rotate: `${trail.angle}rad` }],
        }} />;
      })}
    </Animated.View>
  );
});

function CityMarker({ item, edge, camera, language, onSelect }: {
  item: AtlasCity;
  edge: number;
  camera: SharedValue<Camera>;
  language: "tr" | "en";
  onSelect: (city: AtlasCity) => void;
}) {
  const animated = useAnimatedStyle(() => {
    const mapEdge = edge * camera.value.zoom;
    return { transform: [
      { translateX: camera.value.x + item.x * mapEdge / mapWidth - 65 },
      { translateY: camera.value.y + item.y * mapEdge / mapHeight - 24 },
    ] };
  });
  const labelSize = useAnimatedStyle(() => ({
    transform: [{ scale: 0.8 + (camera.value.zoom - 1) * 0.18 }],
  }));
  return (
    <Animated.View pointerEvents="box-none" style={[styles.markerPosition, animated]}>
      <Animated.View style={labelSize}>
        <Pressable accessibilityRole="button" accessibilityLabel={item[language]} testID={`atlas-city-${item.id}`}
          onPress={() => onSelect(item)} hitSlop={5} style={styles.marker}>
          <Text numberOfLines={1} style={styles.markerText}>{item[language]}</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function AtlasZoom({ camera, tr, onStep }: {
  camera: SharedValue<Camera>;
  tr: boolean;
  onStep: (step: number) => void;
}) {
  const [percent, setPercent] = useState(100);
  useAnimatedReaction(() => {
    const zoom = camera.value.zoom;
    return zoom === 1 || zoom === 4 ? zoom * 100 : clamp(Math.round(zoom * 20) * 5, 101, 399);
  }, (next, previous) => {
    if (next !== previous) scheduleOnRN(setPercent, next);
  });
  return (
    <View style={styles.zoomGroup}>
      <AtlasButton compact label={tr ? "Uzaklaştır" : "Zoom out"} testID="atlas-zoom-out"
        disabled={percent === 100} onPress={() => onStep(-1)}><Text style={[styles.buttonText, styles.compactText]}>−</Text></AtlasButton>
      <Text style={styles.zoom} testID="atlas-zoom-level">{percent / 100}×</Text>
      <AtlasButton compact label={tr ? "Yakınlaştır" : "Zoom in"} testID="atlas-zoom-in"
        disabled={percent === 400} onPress={() => onStep(1)}><Text style={[styles.buttonText, styles.compactText]}>+</Text></AtlasButton>
    </View>
  );
}

function AtlasMap({ width, height, headerHeight, language, onSelect, onClose }: {
  width: number;
  height: number;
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

  useAnimatedReaction(() => {
    const { x, y, zoom } = camera.value;
    const tier = zoom < 1.35 ? 1 : zoom < 2 ? 2 : zoom < 2.85 ? 3 : 4;
    const tile = edge * zoom / tier;
    return {
      tier,
      left: clamp(Math.floor(-x / tile), 0, tier - 1),
      right: clamp(Math.ceil((width - x) / tile) - 1, 0, tier - 1),
      top: clamp(Math.floor(-y / tile), 0, tier - 1),
      bottom: clamp(Math.ceil((height - y) / tile) - 1, 0, tier - 1),
    };
  }, (next, previous) => {
    if (!previous || next.tier !== previous.tier || next.left !== previous.left || next.right !== previous.right ||
      next.top !== previous.top || next.bottom !== previous.bottom)
      scheduleOnRN(updateVisible, next);
  }, [edge, width, height, updateVisible]);

  const gesture = useMemo(() => {
    const stopAnimation = () => {
      "worklet";
      cancelAnimation(camera);
      zoomGoal.value = null;
    };
    const pan = Gesture.Pan().minDistance(3).onBegin(() => {
      "worklet";
      panUsedMultipleTouches.value = pinching.value;
    }).onTouchesDown((event) => {
      "worklet";
      if (event.numberOfTouches > 1) panUsedMultipleTouches.value = true;
    }).onStart(stopAnimation).onChange((event) => {
      "worklet";
      if (panUsedMultipleTouches.value || pinching.value || event.numberOfPointers !== 1) return;
      const current = camera.value;
      camera.value = position(current.x + event.changeX, current.y + event.changeY, current.zoom, width, height);
    }).onEnd((event, success) => {
      "worklet";
      if (!success || panUsedMultipleTouches.value || pinching.value || event.numberOfPointers > 1) return;
      const current = camera.value;
      const dx = clamp(event.velocityX * 0.12, -width * 0.45, width * 0.45);
      const dy = clamp(event.velocityY * 0.12, -height * 0.45, height * 0.45);
      camera.value = withTiming(position(current.x + dx, current.y + dy, current.zoom, width, height),
        { duration: 290, easing: Easing.out(Easing.cubic) });
    });
    const pinch = Gesture.Pinch().onStart(() => {
      "worklet";
      stopAnimation();
      pinching.value = true;
      panUsedMultipleTouches.value = true;
      pinchAnchor.value = null;
    }).onUpdate((event) => {
      "worklet";
      const current = camera.value;
      const next = pinchFrame(current, pinchAnchor.value, event, width, height);
      pinchAnchor.value = next.anchor;
      if (next.camera !== current) camera.value = next.camera;
    }).onFinalize(() => {
      "worklet";
      pinching.value = false;
      pinchAnchor.value = null;
    });
    return Gesture.Simultaneous(pan, pinch);
  }, [camera, pinchAnchor, pinching, panUsedMultipleTouches, zoomGoal, width, height]);

  const stepZoom = (step: number) => {
    scheduleOnUI((direction: number) => {
      "worklet";
      const current = camera.value;
      const start = zoomGoal.value ?? current.zoom;
      const zoom = clamp(direction > 0 ? Math.floor(start) + 1 : Math.ceil(start) - 1, 1, 4);
      cancelAnimation(camera);
      zoomGoal.value = zoom;
      camera.value = withTiming(zoomAt(current, zoom, width / 2, height / 2, width, height),
        { duration: 240, easing: Easing.out(Easing.cubic) }, (finished) => {
          if (finished) zoomGoal.value = null;
        });
    }, step);
  };

  const tr = language === "tr";
  return (
    <>
      <GestureDetector gesture={gesture}>
        <Animated.View collapsable={false} style={[styles.mapWindow, { top: headerHeight }]} testID="atlas-map">
          <TileLayer tier={1} edge={edge} camera={camera} />
          {visible.tier > 1 && <TileLayer key={visible.tier} tier={visible.tier} edge={edge} camera={camera} visible={visible} />}
          <TrailLayer edge={edge} camera={camera} />
          {placement.cities.map((item) => <CityMarker key={item.id} item={item} edge={edge} camera={camera}
            language={language} onSelect={onSelect} />)}
        </Animated.View>
      </GestureDetector>
      <View style={[styles.controls, { height: headerHeight }]}>
        <View style={[styles.controlRow, { paddingHorizontal: clamp((width - 270) * 0.22, 10, 17) }]}>
          <View style={styles.titleGroup}>
            <Image source={atlasTitles[language]} accessible accessibilityRole="header"
              accessibilityLabel={tr ? "Masterland Dünya Atlası" : "Masterland World Atlas"}
              resizeMode="contain" style={styles.title} />
          </View>
          <View style={styles.controlCluster}>
            <AtlasButton compact label={tr ? "Kapat" : "Close"} testID="atlas-close" onPress={onClose}>
              <Text style={[styles.buttonText, styles.compactText]}>×</Text>
            </AtlasButton>
            <AtlasZoom camera={camera} tr={tr} onStep={stepZoom} />
          </View>
        </View>
      </View>
    </>
  );
}

export function WorldAtlas({ language, onClose, captureHeight }: { language: "tr" | "en"; onClose: () => void; captureHeight?: number }) {
  const safeInsets = useSafeAreaInsets();
  const insets = captureHeight ? { ...safeInsets, top: 12, bottom: 12 } : safeInsets;
  const window = useWindowDimensions();
  const [surface, setSurface] = useState({ width: 0, height: 0 });
  const { width, height } = surface.width ? surface : window;
  const scale = Math.max(width / backdrop.width, height / backdrop.height);
  const artWidth = backdrop.width * scale, artHeight = backdrop.height * scale;
  const artLeft = (width - artWidth) / 2, artTop = (height - artHeight) / 2;
  const mapTop = artTop + backdrop.top * scale;
  const mapBottom = artTop + backdrop.bottom * scale;
  const left = Math.max(insets.left, artLeft + backdrop.left * scale);
  const right = Math.min(width - insets.right, artLeft + backdrop.right * scale);
  const headerTop = Math.max(insets.top, mapTop - toolbarHeight);
  const headerHeight = mapTop - headerTop;
  const [selected, setSelected] = useState<AtlasCity>();
  const tr = language === "tr";
  const copy = selected && (tr ? selected : selected.enCopy);
  const close = () => selected ? setSelected(undefined) : onClose();
  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={close}>
      <GestureHandlerRootView style={[styles.root, captureHeight ? { flex: 0, height: captureHeight, marginTop: (window.height - captureHeight) / 2, overflow: "hidden" } : undefined]} onLayout={({ nativeEvent: { layout: { width, height } } }) => {
        setSurface((previous) => previous.width === width && previous.height === height ? previous : { width, height });
      }}>
        <Image source={atlasBackdrop} accessible={false} pointerEvents="none" resizeMode="cover" style={styles.wood} />
        <View style={[styles.viewport, { top: headerTop, left, width: right - left, height: mapBottom - headerTop }]}>
          {right > left && mapBottom > mapTop && headerHeight > 0 &&
            <AtlasMap key={`${right - left}:${mapBottom - mapTop}`} width={right - left} height={mapBottom - mapTop}
              headerHeight={headerHeight} language={language} onSelect={setSelected} onClose={onClose} />}
        </View>
        {selected && copy && (
          <View style={[styles.detail, { paddingTop: insets.top, paddingBottom: insets.bottom }]} accessibilityViewIsModal>
            <ScrollView contentContainerStyle={styles.detailContent}>
              {atlasCovers[selected.id] && <Image source={atlasCovers[selected.id]} style={styles.cover} resizeMode="cover" />}
              <Text accessibilityRole="header" style={styles.detailTitle}>{selected[language]}</Text>
              {!cityRules.some((rule) => rule.id === selected.id && rule.enabled) &&
                <Text style={styles.detailRole}>{tr ? "Henüz aktif değil" : "Not yet available"}</Text>}
              {copy.role && <Text style={styles.detailRole}>{copy.role}</Text>}
              {[copy.description, copy.story, copy.residents, copy.crafts].filter(Boolean).map((paragraph, index) =>
                <Text key={index} style={styles.paragraph}>{paragraph}</Text>)}
            </ScrollView>
            <View style={[styles.detailClose, { top: insets.top + 8 }]}>
              <AtlasButton label={tr ? "Kapat" : "Close"} testID="atlas-city-close" onPress={() => setSelected(undefined)}>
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
  root: { flex: 1, backgroundColor: "#28180f" },
  titleGroup: { flex: 1, minWidth: 0, maxWidth: 190, marginLeft: 20, justifyContent: "center", alignItems: "center",
    transform: [{ translateY: -5 }] },
  title: { width: "100%", height: 55 },
  viewport: { position: "absolute" },
  mapWindow: { position: "absolute", left: 0, right: 0, bottom: 0,
    overflow: "hidden", backgroundColor: "#183b53" },
  mapLayer: { position: "absolute", left: 0, top: 0, transformOrigin: "top left" },
  controls: { position: "absolute", top: 0, left: 0, right: 0 },
  controlRow: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 4 },
  controlCluster: { alignItems: "flex-end", marginLeft: "auto", marginRight: 5, transform: [{ translateY: -10 }] },
  zoomGroup: { flexDirection: "row", alignItems: "center", transform: [{ translateY: -3 }] },
  button: { overflow: "hidden", minWidth: 44, minHeight: 44, paddingHorizontal: 10, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: "#502a16", borderWidth: 1.5, borderColor: "#c59152" },
  entryButton: { minHeight: 60, backgroundColor: "transparent", borderWidth: 0, borderRadius: 0 },
  compactButton: { paddingHorizontal: 0, backgroundColor: "transparent", borderWidth: 0 },
  compactWood: { position: "absolute", width: 27, height: 27, borderRadius: 5,
    borderWidth: 1, borderColor: "#603318", borderTopColor: "#2c1209", borderBottomColor: "#b57843",
    backgroundColor: "#31140960" },
  wood: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  buttonText: { color: "#fff1d2", fontFamily: "Georgia", fontWeight: "700", fontSize: 21, textShadowColor: "#2b160b", textShadowRadius: 2 },
  compactText: { color: "#efc68e", fontSize: 16, textShadowOffset: { width: 0, height: -1 }, textShadowRadius: 1 },
  zoom: { color: "#efc68e", backgroundColor: "#31140960", borderRadius: 5, paddingVertical: 3, paddingHorizontal: 4,
    minWidth: 29, marginHorizontal: -5, textAlign: "center", fontSize: 12, fontVariant: ["tabular-nums"], fontWeight: "700",
    textShadowColor: "#260e07", textShadowOffset: { width: 0, height: -1 }, textShadowRadius: 1 },
  markerPosition: { position: "absolute", left: 0, top: 0, width: 130, height: 48, justifyContent: "center", alignItems: "center" },
  marker: { paddingVertical: 5, paddingHorizontal: 7, maxWidth: 130, borderRadius: 5, backgroundColor: "#1e1a16eb", borderColor: "#b88950", borderWidth: 1 },
  markerText: { color: "#fff1d2", fontFamily: "Georgia", fontSize: 11, fontWeight: "700" },
  detail: { position: "absolute", inset: 0, backgroundColor: "#101416f5" },
  detailContent: { padding: 18, paddingBottom: 32, gap: 12 },
  detailClose: { position: "absolute", right: 12 },
  cover: { width: "100%", height: 190, borderRadius: 12 },
  detailTitle: { color: "#fff1d2", fontSize: 35, fontFamily: "Georgia", fontWeight: "700" },
  detailRole: { color: "#edc78e", fontSize: 17, fontWeight: "700" },
  paragraph: { color: "#f8ecd3", fontSize: 17, lineHeight: 25 },
});
