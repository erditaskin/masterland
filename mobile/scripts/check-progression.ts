// Run with node --import tsx scripts/check-progression.ts. No saves or backend calls.
import assert from "node:assert/strict";
import { prioritizeOrderProgress } from "../src/ui/orderRail";
import {
  activateOrderModel, advance, city, cityOrderStage, cityRule, cityRules, energyIntervalMs,
  fresh, level, meetsCityLevel, name, orders, producerCatalog, producerUnlockCost,
  product, transition, validateSave, type Action, type Order,
} from "../src/game/engine";

let now = 1_800_000_000_000;
let save = activateOrderModel(fresh(now), false);
function play(action: Action) {
  const result = transition(save, action, now);
  assert.notEqual(result.kind, "blocked", [save.cityID, action.type, result.message].join(" "));
  save = result.state;
  return result;
}

let pulls = 0, merges = 0;
function build(item: string): number {
  const target = product(item);
  const producer = producerCatalog[target.producer]!;
  if (target.tier === 1) {
    const readyAt = city(save).batches[producer.id]?.readyAt ?? 0;
    // Only advance simulated time. The normal energy and producer timers handle the refill.
    now = Math.max(readyAt, save.stamina ? now : now + energyIntervalMs);
    pulls++;
    return play({ type: "produce", id: producer.id }).to!;
  }
  const lower = producer.products[target.tier - 2]!.id;
  const from = build(lower);
  const to = build(lower);
  assert.equal(play({ type: "move", from, to }).kind, "merge");
  merges++;
  return to;
}

function effort(order: Order) {
  return order.requirements.reduce((sum, r) => sum + r.quantity * 2 ** (product(r.item_id).tier - 1), 0);
}

// Fork only the in-memory save. A player can spend every coin and return before
// another warm-up is due. Test the three visible tickets without crediting a gift.
function checkEmptyWallet(destination: string) {
  const original = { save, now, pulls, merges };
  save = { ...save, gold: 0, warmUp: { cityID: save.cityID, openedAt: now, cards: [] } };
  const rule = cityRule(destination, save)!;
  const travel = { type: "travel", id: destination } as const;
  assert.equal(transition(save, travel, now).kind, "blocked");
  let extra = 0;
  while (save.gold < rule.gold) {
    assert.ok(++extra <= 120, "Unreachable fare in " + save.cityID);
    save = advance(activateOrderModel(JSON.parse(JSON.stringify(save)), true), now, true);
    const visible = prioritizeOrderProgress(orders(save), save).slice(0, 3);
    const ticket = visible.find(({ order, lockedProducer }) =>
      !lockedProducer && !order.warmUp && order.gold > 0 && effort(order) <= 64);
    assert.ok(ticket, "No short main ticket in " + save.cityID);
    const before = save.gold;
    for (const line of ticket.order.requirements)
      for (let i = 0; i < line.quantity; i++) build(line.item_id);
    assert.equal(play({ type: "deliver", id: ticket.order.id }).kind, "reward");
    assert.ok(save.gold > before && validateSave(save) && orders(save).length);
  }
  const gold = save.gold;
  assert.equal(play(travel).kind, "tap");
  assert.equal(save.cityID, destination);
  assert.equal(save.gold, gold - rule.gold);
  assert.ok(orders(save).length && validateSave(save));
  console.error([name(original.save.cityID), extra, pulls - original.pulls, merges - original.merges, gold, save.gold].join("\t"));
  ({ save, now, pulls, merges } = original);
}

play({ type: "onboarding-start" });
for (const [index, { id }] of cityRules.entries()) {
  assert.equal(save.cityID, id);
  pulls = merges = 0;
  let deliveries = 0;
  const destination = cityRules[index + 1]?.id;
  while (cityOrderStage(save) < 10) {
    assert.ok(++deliveries <= 120, "Stalled in " + id);
    const town = city(save);
    const cards = town.arc!.cards;
    const gate = cards.find((order) => order.purpose === "gate");
    const producer = producerCatalog.find((p) => p.id === gate?.producerID);
    if (producer && !town.owned.includes(producer.id) && producerUnlockCost(save, producer) <= save.gold)
      play({ type: "buy", id: producer.id });
    const unlocked = cards.filter((o) => !o.producerID || city(save).owned.includes(o.producerID));
    const target = unlocked.find((o) => o === gate) ?? unlocked.find((o) => o.purpose === "variety") ??
      unlocked.sort((a, b) => effort(a) - effort(b))[0];
    assert.ok(target, "No available order in " + id);
    for (const line of target.requirements)
      for (let i = 0; i < line.quantity; i++) build(line.item_id);
    assert.equal(play({ type: "deliver", id: target.id }).kind, "reward");
    if (id === "city6" && save.onboarding === "energy") play({ type: "onboarding-finish" });
    assert.ok(orders(save).length > 0);
    assert.ok(validateSave(save));
  }
  assert.equal(save.onboarding, "done");
  const rule = destination ? cityRule(destination, save)! : null;
  console.log([name(id), level(save), deliveries, pulls, merges, save.gold, rule?.gold ?? "-"].join("\t"));
  if (rule) {
    assert.ok(meetsCityLevel(save, rule) && save.gold >= rule.gold, "Unaffordable route to " + rule.id);
    if (process.argv.includes("--empty-wallet")) checkEmptyWallet(rule.id);
    const before = save.gold;
    assert.equal(play({ type: "travel", id: rule.id }).kind, "tap");
    assert.equal(save.cityID, rule.id);
    assert.equal(save.gold, before - rule.gold);
    save = advance(activateOrderModel(JSON.parse(JSON.stringify(save)), true), now, true);
    assert.ok(orders(save).length && validateSave(save), "Empty board on arrival in " + rule.id);
  }
}
