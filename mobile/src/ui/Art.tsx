import { productArt } from "./boardArt";
import { undercityItems } from "./undercityItems";
import { stargateItems } from "./stargateItems";
import { manespringItems } from "./manespringItems";
import ironBounds from "../../assets/art/demirdere/item-bounds.json";
import silkBounds from "../../assets/art/ipekyolu/item-bounds.json";
import harborBounds from "../../assets/art/yalikoru/item-bounds.json";
import reference from "../../../data/content-reference.json";
import candyBounds from "../../assets/art/badinca/candy-bounds.json";
import boardBounds from "../../assets/art/board-item-bounds.json";
import havenBounds from "../../assets/art/haven-items-v1-bounds.json";
import { memo } from "react";
import { Image, View, type ImageSourcePropType } from "react-native";
import { art } from "./theme";
function dimensions(source: ImageSourcePropType) {
  const m = Image.resolveAssetSource(source);
  if (!m?.width || !m.height) throw Error("Eksik görsel boyutu.");
  return { width: m.width, height: m.height };
}
export const Crop = memo(function Crop({
  source,
  x,
  y,
  w,
  h,
  width,
  height,
}: {
  source: ImageSourcePropType;
  x: number;
  y: number;
  w: number;
  h: number;
  width: number;
  height: number;
}) {
  const meta = dimensions(source),
    sx = width / w,
    sy = height / h;
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={{ width, height, overflow: "hidden" }}
    >
      <Image
        source={source}
        resizeMode="stretch"
        fadeDuration={0}
        style={{
          position: "absolute",
          width: meta.width * sx,
          height: meta.height * sy,
          left: -x * sx,
          top: -y * sy,
        }}
      />
    </View>
  );
});
export const Sprite = memo(function Sprite({
  kind,
  index,
  size,
}: {
  kind: "icons";
  index: number;
  size: number;
}) {
  const source = art[kind],
    m = dimensions(source),
    rows = 2,
    x = Math.round(((index % 4) * m.width) / 4),
    y = Math.round((Math.floor(index / 4) * m.height) / rows),
    w = Math.round((((index % 4) + 1) * m.width) / 4) - x,
    h = Math.round(((Math.floor(index / 4) + 1) * m.height) / rows) - y;
  return (
    <Crop source={source} x={x} y={y} w={w} h={h} width={size} height={size} />
  );
});
const previewItemArtwork = [
  {
    bounds: harborBounds,
    source: require("../../assets/art/yalikoru/items.png"),
  },
  {
    bounds: ironBounds,
    source: require("../../assets/art/demirdere/items.png"),
  },
  {
    bounds: silkBounds,
    source: require("../../assets/art/ipekyolu/items.png"),
  },
].reduce((entries, atlas) => {
  for (const [id, crop] of Object.entries(atlas.bounds))
    entries.set(id, {
      source: atlas.source,
      crop: crop as [number, number, number, number],
    });
  return entries;
}, new Map<string, { source: ImageSourcePropType; crop: [number, number, number, number] }>());
/** One measured crop per canonical item; both board and page views use these layers. */
export function itemArtwork(id: string): {
  source: ImageSourcePropType;
  crop: readonly [number, number, number, number];
} {
  const individualArtwork = productArt[id] ?? manespringItems[id] ?? stargateItems[id] ?? undercityItems[id];
  if (individualArtwork) {
    const { width, height } = dimensions(individualArtwork);
    return { source: individualArtwork, crop: [0, 0, width, height] };
  }
  const preview = previewItemArtwork.get(id);
  if (preview) return preview;
  const custom = (
    reference.item_art as Record<string, { sheet: string; index: number }>
  )[id];
  if (custom?.sheet === "candy")
    return {
      source: require("../../assets/art/badinca/candy-items.png"),
      crop: candyBounds[custom.index]! as [number, number, number, number],
    };
  if (custom)
    return {
      source: require("../../assets/art/badinca/items.png"),
      crop: havenBounds[custom.index]! as [number, number, number, number],
    };
  throw Error("Eksik ürün görseli: " + id);
}
export function boardItemArtwork(id: string): ReturnType<typeof itemArtwork> {
  const artwork = itemArtwork(id);
  if (productArt[id]) return artwork;
  const crop = (boardBounds as Record<string, number[]>)[id];
  return crop
    ? { source: artwork.source, crop: crop as [number, number, number, number] }
    : artwork;
}
/** Trim metadata is measured offline; objects keep their native aspect and soft edge. */
export const Item = memo(function Item({
  id,
  size,
  width = size,
  height = size,
}: {
  id: string;
  size: number;
  width?: number;
  height?: number;
}) {
  const { source, crop } = itemArtwork(id),
    ratio = crop[2] / crop[3];
  const w = Math.min(width, height * ratio),
    h = w / ratio;
  return (
    <View
      pointerEvents="none"
      style={{ width, height, alignItems: "center", justifyContent: "center" }}
    >
      <Crop
        source={source}
        x={crop[0]}
        y={crop[1]}
        w={crop[2]}
        h={crop[3]}
        width={w}
        height={h}
      />
    </View>
  );
});
