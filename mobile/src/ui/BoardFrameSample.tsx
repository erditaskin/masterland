import type { BoardActivity } from "./IdleHint";
import { gameStore } from "../state/store";
import { memo, useCallback, useEffect, useRef } from "react";
import * as FS from "expo-file-system/legacy";
import { useFrameCallback, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { producerHaptic } from "./producerHaptic";

type TapTiming = { at: number; handlerMs: number };
async function writeSample(view: string, duration: number, intervals: number[], taps?: TapTiming[], completed?: number[]) {
  if (!FS.documentDirectory) return;
  const count = intervals.length;
  const sorted = intervals.slice().sort((a, b) => a - b);
  const path = FS.documentDirectory + "board-profile/";
  await FS.makeDirectoryAsync(path, { intermediates: true });
  await FS.writeAsStringAsync(
    path + view + "-frames.json",
    JSON.stringify({
      view,
      sampledAt: Date.now(),
      count,
      duration,
      fps: (1000 * count) / duration,
      p95ms: sorted[Math.ceil(count * 0.95) - 1],
      p99ms: sorted[Math.ceil(count * 0.99) - 1],
      framesOver20ms: intervals.filter((ms) => ms > 20).length,
      framesOver33ms: intervals.filter((ms) => ms > 33.3).length,
      longest: sorted[count - 1],
      intervals: taps || view.startsWith("tour-") ? intervals : undefined,
      taps,
      completed,
    }),
  );
}

/** Only the local review board mounts this. Arm before the actual ticket handler runs. */
export const DeliverySample = memo(function DeliverySample({ tap, series, completed }: {
  tap: (id: string) => void;
  series: boolean;
  completed: { current: number[] };
}) {
  const elapsed = useSharedValue(0);
  const intervals = useSharedValue<number[]>([]);
  const armed = useSharedValue(false);
  const taps = useRef<TapTiming[]>([]);
  const finish = useCallback((duration: number, frames: number[]) => {
    if (taps.current.length !== (series ? 3 : 1)) return;
    void writeSample(series ? "delivery-series" : "delivery", duration, frames, taps.current, completed.current.slice());
  }, [series, completed]);
  useEffect(() => {
    let start = 0;
    const timers = (series ? [0, 800, 1600] : [0]).map((delay, index) => setTimeout(() => {
      const before = gameStore.get();
      if (!before.review || before.save.cityID !== "city6" || taps.current.length !== index) return;
      if (!index) armed.set(true);
      const at = performance.now();
      if (!index) start = at;
      tap("workbench-" + index);
      const handlerMs = performance.now() - at;
      const after = gameStore.get();
      if (after.revision === before.revision || after.result?.kind !== "reward") armed.set(false);
      else taps.current.push({ at: at - start, handlerMs });
    }, 2100 + delay));
    return () => timers.forEach(clearTimeout);
  }, [armed, tap, series]);
  useFrameCallback(({ timeSincePreviousFrame: dt }) => {
    if (!dt || !armed.get()) return;
    elapsed.set(elapsed.get() + dt);
    intervals.modify((values) => {
      values.push(dt);
      return values;
    });
    if (elapsed.get() >= (series ? 3450 : 1850)) {
      armed.set(false);
      scheduleOnRN(finish, elapsed.get(), intervals.get());
    }
  });
  return null;
});

export function FairFrameSample({ name, duration }: { name: string; duration: number }) {
  const elapsed = useSharedValue(0);
  const intervals = useSharedValue<number[]>([]);
  useFrameCallback(({ timeSincePreviousFrame: dt }) => {
    if (!dt || elapsed.get() >= duration) return;
    elapsed.set(elapsed.get() + dt);
    intervals.modify((frames) => {
      frames.push(dt);
      return frames;
    });
    if (elapsed.get() >= duration) scheduleOnRN(writeSample, "fair-" + name, elapsed.get(), intervals.get());
  });
  return null;
}

/** Only mounted by the local QA fixtures. One crossing to JS after the measured interval. */
export const BoardFrameSample = memo(function BoardFrameSample({
  view,
  input,
}: {
  view: string;
  input: BoardActivity;
}) {
  const elapsed = useSharedValue(0);
  const intervals = useSharedValue<number[]>([]);
  const opening = view.startsWith("page-");
  const armed = useSharedValue(opening);
  const contact = useSharedValue({ touching: false, activity: 0 });
  const released = useSharedValue(0);
  const isolated = view === "stargate" || view === "reveal-workbench-input";
  useEffect(() => {
    if (opening) return;
    // Independent finger gestures. Include the entire press and 500ms after release.
    if (isolated)
      return input.subscribe(() => {
        const event = input.get();
        contact.set(event);
        if (event.touching) armed.set(true);
      });
    const trigger = view === "reveal-orders" || view === "reveal-workbench" ? "reward" : "produce";
    const stop = gameStore.subscribe(() => {
      const snapshot = gameStore.get();
      if (snapshot.review && snapshot.result?.kind === trigger) {
        armed.set(true);
        stop();
      }
    });
    return stop;
  }, [armed, contact, input, isolated, opening, view]);
  useFrameCallback(({ timeSincePreviousFrame: dt }) => {
    "worklet";
    if (dt === null || !armed.get()) return;
    const duration = opening
      ? view === "page-chest"
        ? 1120
        : 350
      : view === "reveal-workbench"
        ? 1850
        : view === "reveal-orders"
          ? 1100
          : view === "reveal-create-profile-animation"
            ? 8100
            : 3800;
    if (isolated) released.set(contact.get().touching ? 0 : released.get() + dt);
    elapsed.set(elapsed.get() + dt);
    intervals.modify((frames) => {
      frames.push(dt);
      return frames;
    });
    if (isolated ? released.get() >= 500 : elapsed.get() >= duration) {
      const name = isolated ? view + "-" + contact.get().activity : view;
      scheduleOnRN(writeSample, name, elapsed.get(), intervals.get());
      elapsed.set(0);
      intervals.set([]);
      released.set(0);
      armed.set(false);
    }
  });
  return null;
});

// Exercise the normal navigation and move handlers without XCTest capturing the accessibility tree.
// Arm before each transition, including its first frame. Keep file I/O outside the measured sequence.
const steps = ["cities", "town", "season", "profile"] as const;
export const WorkbenchTour = memo(function WorkbenchTour({ open, back, move }: {
  open: (page: { kind: typeof steps[number] }) => void;
  back: () => void;
  move: (from: number, to: number, expected: string) => unknown;
}) {
  const phase = useSharedValue(-1);
  const frames = useSharedValue<number[][]>([]);
  const sampler = useFrameCallback(({ timeSincePreviousFrame: dt }) => {
    "worklet";
    const index = phase.get();
    if (dt === null || index < 0) return;
    frames.modify((samples) => {
      (samples[index] ??= []).push(dt);
      return samples;
    });
  });
  useEffect(() => {
    let first = -1, second = -1, tile = "";
    let produced = 0, merged = 0;
    const haptics: Promise<boolean>[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const after = (ms: number, callback: () => void) => {
      timers.push(setTimeout(() => {
        if (gameStore.get().review) callback();
      }, 1500 + ms));
    };
    const windowMs = 450;
    steps.forEach((kind, index) => {
      after(index * 2 * windowMs, () => { phase.set(index * 2); open({kind}); });
      after((index * 2 + 1) * windowMs, () => { phase.set(index * 2 + 1); back(); });
    });
    const start = steps.length * 2 * windowMs;
    for (let i = 0; i < 12; i++) {
      after(start + i * 150, () => {
        if (i === 0) phase.set(steps.length * 2);
        if (i % 3 === 2) {
          if (tile && second >= 0) {
            move(first, second, tile);
            if (gameStore.get().result?.kind === "merge") merged++;
          }
          tile = "";
          second = -1;
          return;
        }
        if (gameStore.get().save.haptics !== false) haptics.push(producerHaptic());
        const result = gameStore.dispatch({type: "produce", id: "frostpine-producer-1"});
        if (result?.kind !== "produce" || result.to === undefined) return;
        produced++;
        if (i % 3 === 0) {
          first = result.to;
          tile = result.state.cities.city6!.board[first]!.id;
        } else second = result.to;
      });
    }
    after(start + 2200, () => {
      phase.set(-1);
      sampler.setActive(false);
      const samples = frames.get();
      const names = steps.flatMap(kind => [kind, "from-" + kind]);
      names.push("burst-" + produced + "-" + merged);
      void (async () => {
        for (const [index, timings] of samples.entries()) {
          if (!timings?.length) continue;
          await writeSample("tour-" + names[index], timings.reduce((sum, ms) => sum + ms, 0), timings);
        }
        if (FS.documentDirectory) {
          const accepted = (await Promise.all(haptics)).filter(Boolean).length;
          await FS.writeAsStringAsync(FS.documentDirectory + "board-profile/haptics.json",
            JSON.stringify({ sampledAt: Date.now(), requested: haptics.length, accepted }));
        }
      })();
    });
    return () => timers.forEach(clearTimeout);
  }, [open, back, move, phase, frames, sampler]);
  return null;
});
