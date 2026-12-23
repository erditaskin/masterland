import { BOARD_ROWS, boardColumns } from "../game/grid";

export const cityNavigationHeight = 64;

/** Enlarge the hit target around the unchanged painted face, in device points. */
export function centeredHitRect(
  rect: readonly [number, number, number, number],
  scale: number,
  minimumPoints = 44,
): readonly [number, number, number, number] {
  const [x, y, width, height] = rect;
  const hitWidth = Math.max(width, minimumPoints / scale);
  const hitHeight = Math.max(height, minimumPoints / scale);
  return [x - (hitWidth - width) / 2, y - (hitHeight - height) / 2, hitWidth, hitHeight];
}

/** One physical-pixel-aligned square pitch drives all 54 cells. */
export function fitSquareBoard(width: number, height: number, top: number, bottom: number, pixels: number) {
  const scale = width / 1206;
  const navTop = height - bottom - 160 * scale;
  const frameInset = Math.round(24 * scale * pixels) / pixels;
  const cell =
    Math.floor(
      Math.min(
        164 * scale,
        (navTop - 36 * scale - Math.max(800 * scale, top + 180 * scale) - 2 * frameInset) / 9,
      ) * pixels,
    ) / pixels;
  const boardWidth = cell * 6 + frameInset * 2;
  return {
    cell,
    frameInset,
    boardWidth,
    boardTop: navTop - 36 * scale - (cell * 9 + frameInset * 2),
    navTop,
  };
}

function ticketInset(width: number) {
  return Math.round(width * 0.015) - 1;
}

/** All board views, flight paths and tutorial cutouts share logical points. */
export function fitReferenceBoard(
  width: number,
  height: number,
  top: number,
  bottom: number,
  pixels: number,
  cityID = "city1",
  columns = boardColumns(cityID),
) {
  const snap = (value: number) => Math.round(value * pixels) / pixels;
  const available = height - top - bottom;
  // Workbench artwork is measured in physical pixels inside the two safe insets.
  const x = width / 1206;
  const y = available / 2334;
  const at = (v: number) => snap(top + (v - 186) * y);
  // The frame image has a 1056px grid inside 1126px of visible brass and wood.
  // Align its painted edges with the tickets, keeping the hit grid inside the frame.
  const edge = ticketInset(width);
  const boardTop = at(700);
  const cellWidth = snap(((width - 2 * edge) * 1056) / (1126 * columns));
  const cellHeight = snap(Math.min(cellWidth, 170 * y));
  const boardWidth = cellWidth * columns;
  const shelfTop = boardTop + cellHeight * BOARD_ROWS + snap(30 * y);
  const railTop = at(414);
  return {
    workbench: true,
    width,
    height,
    top,
    bottom,
    columns,
    rail: { left: 0, width, top: railTop, height: at(660) - railTop },
    gap: 0,
    titleTop: at(307),
    titleHeight: 101 * y,
    boardTop,
    cellWidth,
    cellHeight,
    boardLeft: snap((width - boardWidth) / 2),
    frameInset: 0,
    boardWidth,
    shelfTop,
    // The producer cutouts have a small transparent margin on either side.
    shelfInset: edge - snap(5 * x),
    shelfHeight: at(2366) - shelfTop,
    masteryTop: at(2370),
    masteryHeight: at(2518) - at(2370),
    navTop: at(2370),
    navHeight: at(2518) - at(2370),
  };
}

export type Playfield = ReturnType<typeof fitReferenceBoard>;

export function producerSlot(layout: Playfield, index: number, count: number) {
  const { rail, shelfTop, shelfHeight, shelfInset } = layout;
  const width = (rail.width - 2 * shelfInset) / Math.max(1, count);
  return { left: rail.left + shelfInset + index * width, top: shelfTop, width, height: shelfHeight };
}

export function orderSlot(layout: Playfield, index: number, count: number) {
  const { rail } = layout;
  const gap = Math.round((layout.width * 10) / 898);
  const width = (rail.width - 2 * gap) / 3;
  const offset = Math.max(0, ((3 - count) * (width + gap)) / 2);
  return { width, gap, left: offset + index * (width + gap) };
}

/** A fourth product gets a second row instead of running the counters together. */
export function requirementSlot(width: number, height: number, index: number, count: number) {
  const compact = count > 3;
  const cols = compact ? 2 : count;
  const w = (width * 0.575) / cols;
  const h = (height * 0.57) / (compact ? 2 : 1);
  return {
    left: 3 + (index % cols) * w,
    top: 3 + Math.floor(index / cols) * h,
    width: w,
    height: h,
    compact,
    icon: compact ? Math.min(h - 2, w * 0.53) : Math.min(w - 2, h * 0.74),
  };
}

export function cellCenter(layout: Playfield, index: number) {
  const { columns, cellWidth, cellHeight, boardLeft, boardTop } = layout;
  return {
    x: boardLeft + ((index % columns) + 0.5) * cellWidth,
    y: boardTop + (Math.floor(index / columns) + 0.5) * cellHeight,
  };
}

/** Fixed-size sections keep route cards readable as a city's achievement count grows. */
export function routeSections<T extends { id: string; city_id: string }>(
  stops: readonly { city_id: string }[],
  achievements: readonly T[],
) {
  return stops.flatMap((stop, region) => {
    const nodes = achievements.filter((a) => a.city_id === stop.city_id);
    return Array.from({ length: Math.max(1, Math.ceil(nodes.length / 4)) }, (_, i) => ({
      id: stop.city_id + "-" + i,
      region,
      first: i === 0,
      nodes: nodes.slice(i * 4, i * 4 + 4),
    }));
  });
}

// Both the visible cutouts and the delivery flights use these ticket-local anchors.
export function ticketSlot(cardWidth: number, cardHeight: number, index: number, count: number) {
  const width = Math.min((cardWidth - 6) / count, cardHeight * 0.65);
  return {
    x: cardWidth / 2 + (index - (count - 1) / 2) * width,
    y: cardHeight * 0.465,
    width,
    height: cardHeight * 0.51,
  };
}

// Extend the outer products to the edges, splitting the gaps at the visual midpoints.
export function ticketItemAt(width: number, height: number, count: number, x: number) {
  const slot = ticketSlot(width, height, 0, count);
  return Math.max(0, Math.min(count - 1, Math.round((x - slot.x) / slot.width)));
}

export function orderStrip(layout: Playfield, counts: number[]) {
  const width = layout.rail.width;
  const gap = Math.round(width * 0.015);
  const weights = counts.map((count) => 3 + count);
  const firstThree = weights.slice(0, 3).reduce((sum, w) => sum + w, 0);
  const inset = ticketInset(width);
  const span = width - 2 * (inset + gap);
  // Fit the first three cards, then keep identical item counts the same width while scrolling.
  const unit = span / (counts.length < 3 ? Math.max(11, firstThree) : firstThree);
  let left = counts.length < 3 ? (width - unit * firstThree - gap * (counts.length - 1)) / 2 : inset;
  const offsets = [0];
  const slots = weights.map((weight, index) => {
    const slot = { left, width: weight * unit, gap };
    left += slot.width + gap;
    // Each additional card snaps fully into view against the trailing edge.
    if (index >= 3) offsets.push(left - gap + inset - width);
    return slot;
  });
  return { slots, offsets };
}

export function workbenchScale(layout: Playfield) {
  const x = layout.width / 1206;
  const y = (layout.height - layout.top - layout.bottom) / 2334;
  return { x, y, at: (v: number) => layout.top + (v - 186) * y };
}

export function pageMetrics(width: number, height: number, top: number, bottom: number, footer: boolean) {
  const scale = width / 1206;
  const footerBottom = bottom + 5;
  const panelBottom = footer ? footerBottom + cityNavigationHeight + 9 : bottom + 8;
  const panelTop = top + Math.min(90, Math.max(64, (height - top - bottom) * 0.112));
  return { scale, panelTop, panelBottom, footerBottom, contentWidth: 1062 * scale };
}
