import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";
import { producerCatalog } from "../src/game/engine";

const load = createRequire(new URL("../src/ui/Art.tsx", import.meta.url));

// Read the actual registry and atlas coordinates without mounting a native view.
function artworkModule(id: string): any {
  if (id === "@react-native-async-storage/async-storage") return {};
  if (id === "react-native")
    return { Platform: { OS: "ios" }, Image: { resolveAssetSource: dimensions } };
  if (!id.startsWith(".") || id.endsWith(".json")) return load(id);
  if (/\.(png|jpg|webp)$/.test(id)) {
    const path = load.resolve(id);
    assert(statSync(path).size > 0, id);
    return path;
  }
  const fileName = load.resolve(id);
  const code = ts.transpileModule(readFileSync(fileName, "utf8"), {
    fileName,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    },
  }).outputText;
  const exports = {};
  new Function("require", "exports", code)(artworkModule, exports);
  return exports;
}

const sizes = new Map<string, { width: number; height: number }>();
function dimensions(path: string) {
  const cached = sizes.get(path);
  if (cached) return cached;
  const png = readFileSync(path);
  assert.equal(png.toString("ascii", 1, 4), "PNG", path);
  const size = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
  sizes.set(path, size);
  return size;
}

test("every producer and city has art and every playable item fits its board and menu image", () => {
  const { producerArt, panoramas } = artworkModule("./boardArt");
  const { itemArtwork, boardItemArtwork } = artworkModule("./Art");
  for (const group of producerCatalog) {
    assert(panoramas[group.cityID], group.cityID);
    assert(producerArt[group.id], group.id);
    for (const item of group.products) {
      for (const resolve of [itemArtwork, boardItemArtwork]) {
        const { source, crop: [x, y, w, h] } = resolve(item.id);
        const { width, height } = dimensions(source);
        assert(x >= 0 && y >= 0 && w > 0 && h > 0, item.id);
        assert(x + w <= width && y + h <= height, item.id);
      }
    }
  }
});

test("the nine persisted profile IDs keep their portrait slots at Retina resolution", () => {
  const { avatars } = artworkModule("./profileAvatars");
  assert.equal(avatars.length, 9);
  for (const [id, path] of avatars.entries()) {
    assert(path.endsWith(`/ranking/avatar-${id + 1}.png`));
    const { width, height } = dimensions(path);
    assert.equal(width, height);
    assert(width >= 512);
  }
});

test("a production build cannot ship with test credits enabled", () => {
  const config = load("../../app.config.js");
  const previous = process.env;
  try {
    process.env = {
      ...previous, EXPO_PUBLIC_DISTRIBUTION_CHANNEL: "production", EXPO_PUBLIC_TEST_MODE: "true",
    };
    assert.throws(config, /EXPO_PUBLIC_TEST_MODE=false/);
    process.env.EXPO_PUBLIC_TEST_MODE = "false";
    assert.doesNotThrow(config);
  } finally {
    process.env = previous;
  }
});
