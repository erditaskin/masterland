import assert from "node:assert/strict";
import { test } from "node:test";
import { activateOrderModel, activateSeason, city, cityAchievements, cityProducers, fresh, needsEmergencyBoardSpace, transition, validateSave } from "../src/game/engine";
import { activeSeason, earnSeasonTickets, nextSeasonGuide, openSeasonBox, seasonBoxes } from "../src/game/season";

const now = 1_800_000_000_000;
const seed = () => "788abf9b-b27c-4a5a-809a-7736e79abb41";

test("season migration discards storage while preserving the live board and records", () => {
  const save = activateOrderModel(fresh(now), false);
  const producer = cityProducers(save)[0]!;
  city(save).storage = [{ id: "old", item: producer.products[0]!.id }];
  city(save).storageCapacity = 28;
  city(save).board[0] = { id: "board", item: producer.products[0]!.id };
  const migrated = activateSeason(save, seed);
  assert.deepEqual(city(migrated).board, city(save).board);
  assert.deepEqual(city(migrated).storage, []);
  assert.equal(city(migrated).storageCapacity, 12);
  assert.equal(activateSeason(migrated, () => { throw Error("already migrated"); }), migrated);
  assert.equal(transition(migrated, { type: "store", index: 0 }, now).kind, "blocked");
  assert.equal(transition(migrated, { type: "expand", gems: false }, now).kind, "blocked");
  assert.ok(validateSave(migrated));
});

test("opening charges and credits one saved result, including a possible bonus", () => {
  const save = activateSeason(activateOrderModel(fresh(now), false), seed);
  save.season!.balances = { [activeSeason.id]: 50, "prior-season": 15 };
  const action = { type: "open-season-box", id: "star" } as const;
  const result = transition(save, action, now).state;
  const receipt = result.season!.pending!;
  assert.ok(receipt);
  assert.equal(result.season!.balances[activeSeason.id], 10);
  assert.equal(result.season!.balances["prior-season"], 15);
  assert.equal(result.gems - save.gems, receipt.reward.gems + (receipt.bonus?.gems ?? 0));
  assert.equal(result.stamina - save.stamina, receipt.reward.energy + (receipt.bonus?.energy ?? 0));
  assert.deepEqual(transition(save, action, now + 100).state.season!.pending, receipt);
  const reloaded = JSON.parse(JSON.stringify(result));
  assert.ok(validateSave(reloaded));
  assert.equal(transition(reloaded, action, now + 100).kind, "blocked");
  assert.equal(transition(reloaded, { type: "dismiss-season-opening", sequence: 2 }, now).kind, "blocked");
  const dismissed = transition(reloaded, { type: "dismiss-season-opening", sequence: 1 }, now).state;
  assert.equal(transition(dismissed, action, now).kind, "blocked");
  assert.equal(transition(dismissed, { type: "open-season-box", id: "ribbon" }, now).state.season?.sequence, 2);

  for (const box of seasonBoxes) {
    let bonuses = 0;
    for (let sequence = 0; sequence < 500; sequence++) {
      const opening = openSeasonBox({ seed: seed(), sequence, balances: { [activeSeason.id]: box.cost } }, box.id)!.pending!;
      assert.ok(opening.reward.energy >= box.energy[0] && opening.reward.energy <= box.energy[1]);
      assert.ok(opening.reward.gems >= box.gems[0] && opening.reward.gems <= box.gems[1]);
      if (opening.bonus) bonuses++;
    }
    assert.ok(Math.abs(bonuses / 5 - box.surprise) < 6);
  }
});

test("full board rescue works with a healthy wallet and empty legacy storage", () => {
  const save = activateSeason(activateOrderModel(fresh(now), false), seed);
  const last = cityProducers(save)[0]!.products.at(-1)!;
  city(save).board = city(save).board.map((_, index) => ({ id: `full-${index}`, item: last.id }));
  save.gold = 9999;
  save.gems = 9999;
  assert.ok(needsEmergencyBoardSpace(save));
  const rescue = transition(save, { type: "emergency-discard", index: 0, expectedID: "full-0" }, now);
  assert.equal(rescue.state.cities[save.cityID]!.board[0], null);
  assert.equal(needsEmergencyBoardSpace(rescue.state), false);
});

test("hard orders earn tickets once and warm-up orders earn none", () => {
  const save = activateSeason(activateOrderModel(fresh(now), false), seed);
  save.onboarding = "done";
  const town = city(save);
  const [a, b] = cityProducers(save);
  assert.ok(a && b && town.arc);
  town.owned = [a.id, b.id];
  town.arc.entered = [a.id, b.id];
  town.arc.opening = 2;
  town.arc.stage = 4;
  const itemIDs = [a.products[3]!.id, b.products[1]!.id];
  const card = { id: "hard-fixture", purpose: "normal" as const, stage: 4, xp: 100, gold: 50, titles: [],
    requirements: itemIDs.map((item_id) => ({ item_id, quantity: 1 })) };
  town.arc.cards = [card];
  itemIDs.forEach((item, index) => { town.board[index] = { id: `fixture-${index}`, item }; });
  const done = transition(save, { type: "deliver", id: card.id }, now);
  assert.equal(done.state.season!.balances[activeSeason.id], 1);
  assert.equal(done.ticketsEarned, 1);
  assert.equal(done.state.gold - save.gold, 50);
  assert.equal(done.state.xp - save.xp, 200);
  assert.equal(transition(done.state, { type: "deliver", id: card.id }, now + 1).kind, "blocked");
  const warm = { id: "warm", warmUp: true as const, requirements: [{ item_id: itemIDs[0]!, quantity: 1 }], xp: 100, gold: 30, titles: [] };
  save.warmUp = { cityID: save.cityID, openedAt: now, cards: [warm] };
  const warmedUp = transition(save, { type: "deliver", id: warm.id }, now);
  assert.equal(warmedUp.state.season!.balances[activeSeason.id], undefined);
  assert.equal(warmedUp.ticketsEarned, undefined);
});

test("three producers and a rank-six item earn two tickets, while producer gates earn none", () => {
  const save = activateSeason(activateOrderModel(fresh(now), false), seed);
  save.onboarding = "done";
  const town = city(save);
  const [a, b, c] = cityProducers(save);
  assert.ok(a && b && c && town.arc);
  town.owned = [a.id, b.id, c.id];
  town.arc.entered = [a.id, b.id, c.id];
  town.arc.opening = 2;
  town.arc.stage = 5;
  const itemIDs = [a.products[5]!.id, b.products[1]!.id, c.products[1]!.id];
  const card = { id: "variety-fixture", purpose: "variety" as const, stage: 5, xp: 100, gold: 50, titles: [],
    requirements: itemIDs.map((item_id) => ({ item_id, quantity: 1 })) };
  itemIDs.forEach((item, index) => { town.board[index] = { id: `fixture-${index}`, item }; });
  town.arc.cards = [card];
  const earned = transition(save, { type: "deliver", id: card.id }, now);
  assert.equal(earned.ticketsEarned, 2);
  assert.equal(earned.state.season!.balances[activeSeason.id], 2);
  assert.equal(earned.state.season!.guide?.[activeSeason.id]?.["first-ticket"], "pending");
  const gate = { ...card, purpose: "gate" as const, requirements: [{ item_id: itemIDs[0]!, quantity: 1 }] };
  town.arc.cards = [gate];
  const unlocked = transition(save, { type: "deliver", id: gate.id }, now);
  assert.equal(unlocked.kind, "reward");
  assert.equal(unlocked.ticketsEarned, undefined);
  assert.equal(unlocked.state.season!.balances[activeSeason.id], undefined);
});

test("eligible achievements award their tickets once and retain the shared balance after reload", () => {
  const save = activateSeason(activateOrderModel(fresh(now), false), seed);
  const arc = city(save).arc!;
  const options = cityAchievements(save.cityID).filter((achievement) => achievement.enabled);
  const first = options.find((achievement) => achievement.rank_id === "rank1")!;
  const second = options.find((achievement) =>
    achievement.rank_id !== "rank1" && achievement.rank_id !== "rank2" && (achievement.reward.gems ?? 0) >= 2)!;
  const none = options.find((achievement) =>
    achievement.rank_id !== "rank1" && achievement.rank_id !== "rank2" && (achievement.reward.gems ?? 0) < 2)!;
  assert.ok(first && second && none);
  arc.legacyReady = [first.id, second.id, none.id];
  const once = transition(save, { type: "claim-achievement", id: first.id }, now);
  assert.equal(once.state.season!.balances[activeSeason.id], 1);
  assert.equal(once.state.rewardQueue?.at(-1)?.tickets, 1);
  const twoMore = transition(once.state, { type: "claim-achievement", id: second.id }, now);
  assert.equal(twoMore.state.season!.balances[activeSeason.id], 3);
  assert.equal(twoMore.state.rewardQueue?.at(-1)?.tickets, 2);
  const noMore = transition(twoMore.state, { type: "claim-achievement", id: none.id }, now);
  assert.equal(noMore.kind, "reward");
  assert.equal(noMore.state.season!.balances[activeSeason.id], 3);
  const reloaded = JSON.parse(JSON.stringify(noMore.state));
  assert.ok(validateSave(reloaded));
  const repeat = transition(reloaded, { type: "claim-achievement", id: second.id }, now);
  assert.equal(repeat.kind, "blocked");
  assert.equal(repeat.state.season!.balances[activeSeason.id], 3);
});

test("first earned ticket queues the guide once and preserves seen steps through purchases", () => {
  const save = activateSeason(activateOrderModel(fresh(now), false), seed);
  save.season = earnSeasonTickets(save.season!, 1);
  const id = activeSeason.id;
  assert.equal(save.season.guide?.[id]?.["first-ticket"], "pending");
  const seen = transition(save, { type: "season-guide-seen", step: "first-ticket" }, now).state;
  assert.equal(seen.season?.guide?.[id]?.["first-ticket"], "seen");
  assert.equal(transition(seen, { type: "season-guide-seen", step: "first-ticket" }, now).kind, "blocked");
  const three = earnSeasonTickets(seen.season!, 2);
  assert.equal(nextSeasonGuide(three), null);
  const funded = earnSeasonTickets(three, 1);
  assert.equal(nextSeasonGuide(funded), "affordable");
  assert.equal(nextSeasonGuide({ ...funded, firstBoxGuidePending: undefined }), "affordable");
  assert.equal(nextSeasonGuide(earnSeasonTickets(save.season, 3)), "first-ticket");
  const fundedSave = { ...seen, season: funded };
  const affordableSeen = transition(fundedSave, { type: "season-guide-seen", step: "affordable" }, now).state;
  assert.equal(nextSeasonGuide(affordableSeen.season), null);
  const purchased = openSeasonBox(affordableSeen.season!, "ribbon")!;
  assert.equal(nextSeasonGuide(earnSeasonTickets(purchased, 4)), null);
  assert.equal(purchased.balances[id], 0);
  assert.equal(earnSeasonTickets(purchased, 1).guide?.[id]?.["first-ticket"], "seen");
  assert.ok(validateSave(JSON.parse(JSON.stringify({ ...seen, season: funded }))));
});
