import { product, producerCatalog, type Tile } from "./engine";
import { BOARD_COLUMNS, BOARD_ROWS } from "./grid";

/** Same next-tier rule as a move. A spare copy remains mergeable even when another is reserved. */
export function mergeTargets(board: readonly (Tile | null)[], source: number | null): number[] {
  const tile = source === null ? null : board[source];
  if (!tile) return [];
  const item = product(tile.item);
  if (!producerCatalog[item.producer]?.products[item.tier]) return [];
  const matches: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (i !== source && board[i]?.item === tile.item) matches.push(i);
  }
  return matches;
}

/** Board-local points only. A right-edge crossing must never wrap to the next row. */
export function hitCell(
  x: number,
  y: number,
  width: number,
  height: number = width,
  columns: number = BOARD_COLUMNS,
): number | null {
  "worklet";
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    width <= 0 ||
    height <= 0 ||
    x < 0 ||
    y < 0 ||
    x >= width * columns ||
    y >= height * BOARD_ROWS
  )
    return null;
  return Math.floor(y / height) * columns + Math.floor(x / width);
}
