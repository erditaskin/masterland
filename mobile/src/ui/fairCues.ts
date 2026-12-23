import type { SeasonOpening, SeasonReward } from "../game/season";

export const fairEnd = 2990;
export const bonusStart = 3160;
export const lidStart = 1000;
export const lidFrames = 30;
export const lidDuration = ((lidFrames - 1) * 1000) / 60;
export const fireworkFrames = 72;
export const fireworkStart = lidStart + 150;
export const fireworkEnd = fireworkStart + ((fireworkFrames - 1) * 1000) / 60;

export const flights = {
  energy: { from: 1240, hit: 2560, iconX: 670, side: -1 },
  gems: { from: 1310, hit: 2710, iconX: 986, side: 1 },
} as const;

// The transaction already includes both prizes. Only the visible number waits for impact.
export function fairBalances(
  total: number,
  receipt: SeasonOpening,
  kind: keyof SeasonReward,
) {
  const main = total - (receipt.bonus?.[kind] ?? 0);
  const before = main - receipt.reward[kind];
  return receipt.bonus ? [before, main, total] : [before, main];
}

// Sample the two paths once. The player sees the icons emerge together, then split around the title.
export function fairPath(
  kind: keyof SeasonReward,
  dx: number,
  dy: number,
  width: number,
) {
  const side = flights[kind].side;
  const points = Array.from({ length: 33 }, (_, i) => {
    const t = i / 32;
    // Pop out, drift together while the amounts are legible, then bank into the HUD.
    const pop = 1 - (1 - Math.min(1, t / 0.25)) ** 3;
    const leave = Math.min(1, Math.max(0, (t - 0.69) / 0.31));
    const rise = leave * leave;
    const bow = 4 * leave * (1 - leave);
    const spread = side * width * 0.174;
    const lift = Math.min(-dy * 0.49, width * 0.39);
    return {
      t,
      x: spread * pop * (1 - rise) + dx * rise + side * width * (side < 0 ? 0.15 : 0.085) * bow,
      y: -lift * (0.97 * pop + 0.03 * t) * (1 - rise) + dy * rise,
    };
  });
  return {
    inputRange: points.map((p) => p.t),
    x: points.map((p) => p.x),
    y: points.map((p) => p.y),
  };
}
