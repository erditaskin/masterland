import assert from "node:assert/strict";
import test from "node:test";
import { pinchFrame } from "../src/ui/atlasCamera";

const width = 390;
const height = 700;
const camera = { x: -350, y: -260, zoom: 2 };
const start = { focalX: 140, focalY: 170, scale: 1.04, numberOfPointers: 2 };

test("pinch zooms in and out around the same map point under the fingers", () => {
  const first = pinchFrame(camera, null, start, width, height);
  assert.deepEqual(first.camera, camera);
  const anchor = first.anchor!;
  for (const scale of [1.3, 0.9]) {
    const event = { ...start, focalX: 155, focalY: 180, scale };
    const { camera: result } = pinchFrame(camera, anchor, event, width, height);
    assert.equal(result.zoom, 2 * scale / start.scale);
    assert.ok(Math.abs(result.x + anchor.mapX * result.zoom - event.focalX) < 1e-9);
    assert.ok(Math.abs(result.y + anchor.mapY * result.zoom - event.focalY) < 1e-9);
  }
});

test("a lifted finger cannot move the camera to the last single-touch focal point", () => {
  const first = pinchFrame(camera, null, start, width, height);
  const moved = pinchFrame(camera, first.anchor, { ...start, scale: 1.3 }, width, height);
  const ended = pinchFrame(moved.camera, moved.anchor, {
    focalX: 0, focalY: 0, scale: 0.5, numberOfPointers: 1,
  }, width, height);
  assert.deepEqual(ended, { camera: moved.camera, anchor: null });
  const restarted = pinchFrame(ended.camera, ended.anchor, start, width, height);
  assert.deepEqual(restarted.camera, moved.camera);
});
