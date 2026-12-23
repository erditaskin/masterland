import { city, product, type Order, type Save } from "../game/engine";
import { lateWarmUpStage } from "../game/orders/warmUp";
import { tierRange } from "../game/orders/cityArc";
import { orderProgress } from "../game/orderProgress";

export { orderItemHighlights } from "../game/orderProgress";

export function ordersByProgress<T extends Order>(input: T[], save: Save) {
  return orderProgress(input, save).sort(
    (a, b) =>
      Number(b.ready) - Number(a.ready) ||
      b.fulfilled * a.total - a.fulfilled * b.total,
  );
}

export function readyOrdersFirst<T extends Order>(input: T[], save: Save): T[] {
  return ordersByProgress(input, save).map(({ order }) => order);
}

/** Keep the main order first; expose available production variety before duplicates. */
function orderRailVariety(input: Order[]): Order[] {
  if (input.length < 2) return input;
  const result = [input[0]!],
    remaining = input.slice(1);
  const seen = new Set(
    result[0]!.requirements.map((r) => product(r.item_id).producer),
  );
  while (result.length < 3) {
    const candidate = remaining
      .filter((o) => !seen.has(product(o.requirements[0]!.item_id).producer))
      .sort(
        (a, b) =>
          product(b.requirements[0]!.item_id).tier -
          product(a.requirements[0]!.item_id).tier,
      )[0];
    if (!candidate) break;
    result.push(candidate);
    seen.add(product(candidate.requirements[0]!.item_id).producer);
    remaining.splice(remaining.indexOf(candidate), 1);
  }
  return [...result, ...remaining];
}

export function prioritizeOrderRail(input: Order[], save?: Save): Order[] {
  if (!save || input.length < 2) return orderRailVariety(input);
  return prioritizeOrderProgress(input, save).map(({ order }) => order);
}

export function prioritizeOrderProgress(input: Order[], save: Save) {
  if (input.length < 2) return orderProgress(input, save);
  const warmUp = input.some((order) => order.warmUp)
    ? input.filter((order) => order.warmUp)
    : undefined;
  const main = warmUp ? input.filter((order) => !order.warmUp) : input;
  const ordered = orderRailVariety(main);
  const progress = orderProgress(warmUp ? [...ordered, ...warmUp] : ordered, save);
  const ranked = (warmUp ? progress.slice(0, main.length) : progress).sort(
    (a, b) => Number(b.ready) - Number(a.ready) || b.fulfilled * a.total - a.fulfilled * b.total,
  );
  if (save.orderModelVersion === 1) {
    const arc = city(save).arc;
    const gate = arc?.cards.find((card) => card.purpose === "gate");
    const tutorial = save.cityID === "city6" && save.onboarding === "deliver" && !gate
      ? city(save).arc?.cards.find((card) => card.requirements.length === 1 && card.requirements.some((line) => line.item_id === "frostpine-item-1-2" && line.quantity === 1))
      : undefined;
    const featured = ranked.findIndex(({ order }) => order.id === (gate ?? tutorial)?.id);
    if (featured > 0) ranked.unshift(ranked.splice(featured, 1)[0]!);
    if (warmUp) {
      const late = (arc?.stage ?? 0) >= lateWarmUpStage;
      const front = ranked.reduce((last, { ready, order }, index) =>
        ready && (!late || order.xp > 0) ? index + 1 : last, 0);
      ranked.splice(Math.max(front, featured >= 0 ? 1 : 0), 0, ...progress.slice(main.length));
    }
    // A returning warm-up must not push the affordable main order off the first page at 10/10.
    if (arc && arc.stage >= 6 && (!warmUp || arc.stage === 10) && featured < 0 &&
        !ranked[2]?.ready && !ranked[2]?.order.warmUp) {
      const [floor] = tierRange(arc.stage);
      const short = ranked.findIndex(({ order, requirements, lockedProducer }) => !order.warmUp && !lockedProducer &&
        requirements.length === 1 && requirements[0]!.quantity === 1 && product(requirements[0]!.item_id).tier === floor);
      if (short > 2) ranked.splice(2, 0, ranked.splice(short, 1)[0]!);
    }
    return ranked;
  }
  const lockedIndex = ranked.findIndex(({ lockedProducer }) => lockedProducer);
  if (lockedIndex > 2) ranked.splice(2, 0, ranked.splice(lockedIndex, 1)[0]!);
  return ranked;
}
