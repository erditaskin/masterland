import { Workshop, Ticket, OrderPages } from "./WorkbenchOrders";
import { DeliverySample } from "./BoardFrameSample";
import { BOARD_ROWS } from "../game/grid";
import { producerHaptic } from "./producerHaptic";
import { memo, useEffect, useLayoutEffect, useRef, useState, useCallback, type ComponentRef } from "react";
import { ScrollView, View } from "react-native";
import {
  city,
  cityProducers,
  producerAccessLevel,
  producerRequiredLevel,
  producerUnlockCost,
  productionBatchSize,
  productionPlan,
  producerCatalog,
  name,
  type Action,
  type Producer,
  type Save,
  type Result,
} from "../game/engine";
import type { orderProgress } from "../game/orderProgress";
import { DesignImage, type DesignRect } from "./DesignSpace";
import { itemArtwork } from "./Art";
import { producerArt } from "./boardArt";
import { useProducerActivityClock } from "./ProducerActivity";
import { ProducerButton } from "./ProducerButton";
import { producerSlot, ticketSlot, workbenchScale, type orderStrip, type Playfield } from "./layout";
import { collectDuration, DeliveryEffect, type Flight } from "./BoardMotion";
import { collectionSources } from "./flightPath";
import type { PowerAnchor } from "./PowerMenu";
import type { Page } from "./Pages";

export function DesignItem({ id, rect }: { id: string; rect: DesignRect }) {
  const { source, crop } = itemArtwork(id);
  return <DesignImage source={source} crop={crop} rect={rect} fit />;
}

export function ProducerArt({
  index,
  rect,
  shelfSize,
}: {
  index: number;
  rect: DesignRect;
  shelfSize?: boolean;
}) {
  const producer = producerCatalog[index];
  const source = producer && producerArt[producer.id];
  if (!source) return null;
  return (
    <DesignImage source={source} rect={rect} fit testID={shelfSize ? "detail-producer-face" : undefined} />
  );
}

type Progress = ReturnType<typeof orderProgress>;
type Controls = {
  paused: boolean;
  language: string;
  layout: Playfield;
  save: Save;
  reduced: boolean;
  dispatch: (action: Action) => void;
  open: (page: Page) => void;
  onPowerOpen: (anchor: PowerAnchor) => void;
};

const ProductionTile = memo(function ProductionTile({
  paused,
  p,
  slot,
  count,
  clock,
  active,
  layout,
  save,
  language,
  dispatch,
  open,
  onPowerOpen,
  reduced,
}: Controls & {
  p: Producer;
  slot: number;
  count: number;
  clock: ReturnType<typeof useProducerActivityClock>;
  active: boolean;
}) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const rect = producerSlot(layout, slot, count);
  const c = city(save);
  const owned = c.owned.includes(p.id);
  const plan = productionPlan(save, p);
  const batch = c.batches[p.id];
  const readyAt = batch?.readyAt ?? 0;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (paused || !readyAt) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      const time = Date.now();
      setNow(time);
      if (readyAt > time) timer = setTimeout(refresh, (readyAt - time) % 1000 || 1000);
    }
    refresh();
    return () => clearTimeout(timer);
  }, [paused, readyAt]);
  const seconds = Math.max(0, Math.ceil((readyAt - now) / 1000));
  const required = producerRequiredLevel(save, p);
  const unlocked = producerAccessLevel(save) >= required;
  const price = producerUnlockCost(save, p);
  const tr = language === "tr";
  const status = !owned
    ? !unlocked
      ? (tr ? "Seviye " : "Level ") + required
      : price.toLocaleString(tr ? "tr-TR" : "en-US")
    : seconds
      ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
      : "";
  const details = () => open({ kind: "producer", index: producerCatalog.indexOf(p) });
  return (
    <View ref={anchor} collapsable={false} style={{ position: "absolute", ...rect }}>
      <ProducerButton
        testID={p.id}
        reduced={reduced}
        style={{ flex: 1 }}
        label={[
          name(p.id),
          status || plan.cost + (tr ? " enerji" : " energy"),
          !owned ? (tr ? "Kilitli" : "Locked") : tr ? "Güç için basılı tut" : "Hold for power",
        ].join(", ")}
        onPress={() => {
          if (save.haptics !== false) void producerHaptic();
          if (!owned || seconds) details();
          else if (save.stamina < plan.cost) open({ kind: "energy" });
          else dispatch({ type: "produce", id: p.id });
        }}
        onLongPress={() =>
          !owned
            ? details()
            : anchor.current?.measureInWindow((x, y, width, height) =>
                onPowerOpen({ index: producerCatalog.indexOf(p), x, y, width, height }),
              )
        }
      >
        {(pressure) => (
          <Workshop
            id={p.id}
            slot={slot}
            width={rect.width}
            height={rect.height}
            clock={clock}
            pressure={pressure}
            active={active && !seconds}
            status={status}
            cost={plan.cost}
            owned={owned}
            reduced={reduced}
            remaining={batch?.remaining ?? productionBatchSize}
            unlockable={!owned && unlocked && save.gold >= price}
          />
        )}
      </ProducerButton>
    </View>
  );
});

export const BoardChrome = memo(function BoardChrome({
  progress,
  strip,
  onDeliver,
  guideTarget,
  pageIndex,
  onPage,
  hideProducerSparks = false,
  profileDelivery,
  ...controls
}: Controls & {
  progress: Progress;
  strip: ReturnType<typeof orderStrip>;
  onDeliver: (id: string) => Result | null | undefined;
  guideTarget?: { id: string };
  pageIndex: number;
  onPage: (index: number) => void;
  hideProducerSparks?: boolean;
  profileDelivery?: "single" | "series";
}) {
  const { layout, save, reduced, language, open, paused } = controls;
  const { rail } = layout;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const [deliveries, setDeliveries] = useState<{
    serial: number;
    id: string;
    cards: Progress;
    strip: typeof strip;
    flights: Flight[];
    tickets: number;
    sendAt: number;
  }[]>([]);
  const serial = useRef(0);
  const completed = useRef<number[]>([]);
  const delivery = deliveries.at(-1);
  const [holding, setHolding] = useState(false);
  const pending = useRef<number | null>(null);
  const release = useCallback((serial: number) => {
    if (pending.current !== serial) return;
    pending.current = null;
    setHolding(false);
  }, []);
  const finish = useCallback((serial: number) => {
    release(serial);
    if (profileDelivery) completed.current.push(serial);
    setDeliveries((active) => active.filter((effect) => effect.serial !== serial));
  }, [profileDelivery, release]);
  useEffect(() => {
    if (!delivery) return;
    // Only the latest ticket holds the rail. Earlier rewards finish independently.
    const timer = setTimeout(() => {
      release(delivery.serial);
      if (paused || reduced) setDeliveries([]);
    }, paused || reduced ? 0 : Math.max(collectDuration, delivery.sendAt + 160));
    return () => clearTimeout(timer);
  }, [delivery, reduced, paused, release]);
  const cards = holding && delivery ? delivery.cards : progress;
  const { slots, offsets } = holding && delivery ? delivery.strip : strip;
  const first = slots[0];
  const readyIDs = cards
    .filter((e) => e.ready)
    .map((e) => e.order.id)
    .join("|");
  const page = Math.max(0, Math.min(offsets.length - 1, pageIndex));
  useLayoutEffect(() => {
    // The rail remounts at the first ticket after returning from a menu.
    // Preserve that position even when the native scroll view stays mounted.
    if (paused) {
      if (offset.current || pageIndex) scroll.current?.scrollTo({ x: 0, animated: false });
      offset.current = 0;
      if (pageIndex) onPage(0);
    }
  }, [paused, pageIndex, onPage]);
  const goTo = useCallback(
    (index: number, animated: boolean) => {
      const x = offsets[index] ?? 0;
      if (!animated) offset.current = x;
      scroll.current?.scrollTo({ x, animated });
      onPage(index);
    },
    [offsets, onPage],
  );
  const previousOffsets = useRef(offsets);
  useLayoutEffect(() => {
    // Only realign after the order set changes. Never interrupt a native swipe.
    if (!paused && previousOffsets.current[pageIndex] !== offsets[page]) goTo(page, false);
    previousOffsets.current = offsets;
  }, [offsets, paused, pageIndex, page, goTo]);
  const previousReady = useRef(readyIDs);
  useEffect(() => {
    if (!holding && (save.onboarding === "deliver" || (readyIDs !== previousReady.current && readyIDs)))
      goTo(0, false);
    previousReady.current = readyIDs;
  }, [readyIDs, save.onboarding, holding, goTo]);
  const previousGuide = useRef<typeof guideTarget>(undefined);
  useEffect(() => {
    if (!guideTarget || previousGuide.current === guideTarget) return;
    previousGuide.current = guideTarget;
    const index = progress.findIndex((e) => e.order.id === guideTarget.id);
    if (index >= 0) goTo(Math.max(0, index - 2), !reduced);
  }, [guideTarget, goTo, reduced, progress]);
  const groups = cityProducers(save);
  const c = city(save);
  const available = c.board.slice(0, layout.columns * BOARD_ROWS).includes(null);
  const active = groups.map((p) => {
    if (!available || !c.owned.includes(p.id) || !!c.batches[p.id]?.readyAt) return false;
    const plan = productionPlan(save, p);
    return (
      save.stamina >= plan.cost && (plan.product.tier === 1 || save.discoveries.includes(plan.product.id))
    );
  });
  const clock = useProducerActivityClock(
    !paused && active.some(Boolean) && !hideProducerSparks,
    reduced,
  );
  function tap(id: string) {
    if (pending.current) return;
    const index = cards.findIndex((entry) => entry.order.id === id);
    const entry = cards[index];
    if (!entry) return;
    const outcome = onDeliver(entry.order.id);
    if (outcome?.kind !== "reward" || reduced) return;
    const s = workbenchScale(layout);
    const card = slots[index]!;
    const left = rail.left + card.left - offset.current;
    const sources = collectionSources(c.board, city(outcome.state).board, layout);
    const flights: Flight[] = sources.map(({ tile, x, y }, i) => {
      const iTarget = entry.requirements.findIndex((r) => r.item_id === tile.item);
      const pos = ticketSlot(card.width, rail.height, iTarget, entry.requirements.length);
      return {
        id: tile.id,
        item: tile.item,
        from: { x, y },
        delay: Math.min(275, i * 55),
        to: { x: left + pos.x, y: rail.top + pos.y },
      };
    });
    const sendAt = 300 + (flights.at(-1)?.delay ?? 0);
    const tickets = outcome.ticketsEarned ?? 0;
    if (entry.order.gold > 0)
      for (let j = 0; j < 3; j++)
        flights.push({
          id: "gold-" + j,
          item: "gold",
          from: { x: left + card.width * 0.25, y: rail.top + rail.height * 0.14 },
          to: { x: s.x * 806, y: s.at(235) },
          delay: sendAt + 335 + j * 48,
        });
    if (entry.order.xp > 0) {
      for (let j = 0; j < 3; j++)
        flights.push({
          id: "xp-" + j,
          item: "xp",
          from: { x: left + card.width * 0.75, y: rail.top + rail.height * 0.14 },
          to: { x: layout.width * 0.53, y: layout.masteryTop + layout.masteryHeight / 2 },
          delay: sendAt + 375 + j * 48,
        });
    }
    if (tickets)
      flights.push({
        id: "ticket",
        item: "ticket",
        from: { x: left + card.width * 0.5, y: rail.top + rail.height / 2 },
        to: { x: s.x * 1080, y: s.at(2445) },
        delay: sendAt + 510,
      });
    const effect = { serial: ++serial.current, id: entry.order.id, cards, strip, flights, sendAt, tickets };
    pending.current = effect.serial;
    setHolding(true);
    setDeliveries((active) => [...active, effect]);
  }
  // Keep card callbacks stable, but resolve their latest position after a rail reorder.
  const latestTap = useRef(tap);
  useLayoutEffect(() => {
    latestTap.current = tap;
  });
  const onCardTap = useCallback((id: string) => latestTap.current(id), []);
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", inset: 0 }}>
      {profileDelivery && <DeliverySample key={profileDelivery} completed={completed} tap={onCardTap} series={profileDelivery === "series"} />}
      <ScrollView
        ref={scroll}
        testID="orderRail"
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEnabled={!holding}
        scrollEventThrottle={16}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.x;
          let idx = 0;
          while (idx + 1 < offsets.length && offset.current > (offsets[idx]! + offsets[idx + 1]!) / 2) idx++;
          if (idx !== page) onPage(idx);
        }}
        bounces={false}
        snapToOffsets={offsets}
        decelerationRate="fast"
        style={{ position: "absolute", ...rail }}
        contentContainerStyle={{ gap: first?.gap, paddingHorizontal: first?.left }}
      >
        {cards.map((entry, i) => (
          <Ticket
            key={entry.order.id}
            entry={entry}
            width={slots[i]!.width}
            height={rail.height}
            language={language}
            open={open}
            onTap={onCardTap}
            sendAt={delivery?.id === entry.order.id ? delivery.sendAt : undefined}
            reflow={!!delivery && !holding && !reduced && !paused}
          />
        ))}
      </ScrollView>
      <OrderPages
        layout={layout}
        index={page}
        count={offsets.length}
        tr={language === "tr"}
        next={() => {
          if (!holding) goTo((page + 1) % offsets.length, !reduced);
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: "absolute", left: layout.shelfInset, right: layout.shelfInset,
          top: layout.shelfTop + layout.shelfHeight * 0.8, height: layout.shelfHeight * 0.15,
          backgroundColor: "#112848", borderTopColor: "#7196bd", borderTopWidth: 1,
          borderBottomColor: "#061328", borderBottomWidth: 3, borderRadius: 6,
        }}
      />
      {groups.map((p, i) => (
        <ProductionTile
          {...controls}
          key={p.id}
          p={p}
          slot={i}
          count={groups.length}
          active={!hideProducerSparks && !!active[i]}
          clock={clock}
        />
      ))}
      {!paused && !reduced && deliveries.map((effect) => (
        <DeliveryEffect
          key={effect.serial}
          serial={effect.serial}
          flights={effect.flights}
          tickets={effect.tickets}
          tr={language === "tr"}
          layout={layout}
          sendAt={effect.sendAt}
          size={Math.min(layout.cellWidth, layout.cellHeight) * 0.9}
          onEnd={finish}
        />
      ))}
    </View>
  );
});
