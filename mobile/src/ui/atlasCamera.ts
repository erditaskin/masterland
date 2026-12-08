export type Camera = { x: number; y: number; zoom: number };
export type PinchAnchor = { mapX: number; mapY: number; scale: number; zoom: number };

export function clamp(value: number, min: number, max: number) {
  "worklet";
  return Math.max(min, Math.min(max, value));
}

export function position(x: number, y: number, zoom: number, width: number, height: number): Camera {
  "worklet";
  const edge = Math.max(width, height) * zoom;
  return {
    x: edge <= width ? (width - edge) / 2 : clamp(x, width - edge, 0),
    y: edge <= height ? (height - edge) / 2 : clamp(y, height - edge, 0),
    zoom,
  };
}

export function zoomAt(camera: Camera, target: number, x: number, y: number, width: number, height: number) {
  "worklet";
  const zoom = clamp(target, 1, 4);
  const ratio = zoom / camera.zoom;
  return position(x - (x - camera.x) * ratio, y - (y - camera.y) * ratio, zoom, width, height);
}

export function pinchFrame(camera: Camera, anchor: PinchAnchor | null, event: {
  focalX: number; focalY: number; scale: number; numberOfPointers: number;
}, width: number, height: number): { camera: Camera; anchor: PinchAnchor | null } {
  "worklet";
  if (event.numberOfPointers !== 2 || !Number.isFinite(event.scale) || event.scale <= 0 ||
      !Number.isFinite(event.focalX) || !Number.isFinite(event.focalY)) return { camera, anchor: null };
  if (!anchor) return {
    camera,
    anchor: {
      mapX: (event.focalX - camera.x) / camera.zoom,
      mapY: (event.focalY - camera.y) / camera.zoom,
      scale: event.scale,
      zoom: camera.zoom,
    },
  };
  const zoom = clamp(anchor.zoom * event.scale / anchor.scale, 1, 4);
  return {
    camera: position(event.focalX - anchor.mapX * zoom, event.focalY - anchor.mapY * zoom, zoom, width, height),
    anchor,
  };
}
