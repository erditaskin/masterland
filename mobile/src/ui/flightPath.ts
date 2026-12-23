import { BOARD_ROWS } from "../game/grid";
import type { Tile } from "../game/engine";
import { cellCenter, type Playfield } from "./layout";

export type Point = { x: number; y: number };
export type Arrival = { kind: "produce" | "merge"; x: number; y: number };

/** Only animate tiles the successful transaction actually removed. */
export function collectionSources(before: (Tile | null)[], after: (Tile | null)[], layout: Playfield) {
  return before.flatMap((tile, index) =>
    tile && tile.id !== after[index]?.id && index < layout.columns * BOARD_ROWS ? [{ ...cellCenter(layout, index), tile }] : [],
  );
}

export function arc(x: number, y: number, t: number) {
  "worklet";
  const curve = 4 * t * (1 - t);
  const bend = Math.min(55, Math.abs(y) * 0.18);
  return {
    x: x * t + (x < 0 ? -bend : bend) * curve,
    y: y * t - Math.min(62, 13 + Math.abs(x) * 0.2 + Math.abs(y) * 0.08) * curve,
  };
}
