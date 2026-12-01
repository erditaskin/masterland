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
  const futureEnergy = energyAt > now ? energyAt : Infinity;
  // At zero energy, an early producer reminder would consume the daily slot
  // before the player can return to a full refill.
  const prioritizeEnergy = save.stamina === 0 && Number.isFinite(futureEnergy);
  const next = prioritizeEnergy ? futureEnergy : Math.min(futureEnergy, producerAt);
  if (!Number.isFinite(next)) return null;
  const energy = futureEnergy <= next + combineWindow;
  const producer = producerAt <= next + combineWindow &&
    (!prioritizeEnergy || producerAt >= next - combineWindow);
  const at = Math.max(energy ? energyAt : 0, producer ? producerAt : 0);
  if (lastReminder > 0 && at - lastReminder < dayMs) return null;
  return { at, energy, producer };
}
