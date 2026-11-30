import { energyCap, energyIntervalMs, type Save } from "../game/engine";

export const dayMs = 24 * 60 * 60 * 1000;
const combineWindow = 15 * 60 * 1000;

export function planGameplayReminder(save: Save, now: number, lastReminder: number) {
  const energyAt = save.stamina < energyCap(save)
    ? save.energyAt + (energyCap(save) - save.stamina) * energyIntervalMs
    : Infinity;
  let producerAt = Infinity;
  for (const city of Object.values(save.cities)) {
    for (const id of city.owned) {
      const at = city.batches[id]?.readyAt ?? 0;
      if (at > now) producerAt = Math.min(producerAt, at);
    }
  }
  const next = Math.min(energyAt > now ? energyAt : Infinity, producerAt);
  if (!Number.isFinite(next)) return null;
  const windowEnd = next + combineWindow;
  const energy = energyAt > now && energyAt <= windowEnd;
  const producer = producerAt <= windowEnd;
  const at = Math.max(energy ? energyAt : 0, producer ? producerAt : 0);
  if (lastReminder > 0 && at - lastReminder < dayMs) return null;
  return { at, energy, producer };
}
