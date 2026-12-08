import assert from "node:assert/strict";
import test from "node:test";
import { nextLaunchMessage, parseLaunchMessages } from "../src/account/launchMessages";

const copy = { tr: "Şehirlere git", en: "Go to cities" };
const action = {
  id: "new-cities",
  kind: "action",
  title: copy,
  body: copy,
  action: { target: "cities", label: copy },
};
const campaign = {
  id: "market",
  kind: "campaign",
  title: copy,
  body: copy,
  startsAt: "2026-12-07T10:00:00Z",
  endsAt: "2026-12-07T11:00:00Z",
  appVersion: "1.0.11",
};

test("launch messages keep publication order and skip read or ineligible entries", () => {
  const messages = parseLaunchMessages([action, campaign]);
  const now = Date.parse("2026-12-07T10:00:00Z");
  assert.equal(nextLaunchMessage(messages, new Set(), "1.0.11", now)?.id, action.id);
  const read = new Set([action.id]);
  assert.equal(nextLaunchMessage(messages, read, "1.0.11", now)?.id, campaign.id);
  assert.equal(nextLaunchMessage(messages, read, "1.0.10", now), undefined);
  assert.equal(nextLaunchMessage(messages, read, "1.0.11", now - 1), undefined);
  assert.equal(nextLaunchMessage(messages, read, "1.0.11", Date.parse(campaign.endsAt)), undefined);
});

test("malformed translations, unsupported actions and duplicate IDs are ignored", () => {
  const messages = parseLaunchMessages([
    { ...action, action: { target: "https://example.com", label: copy } },
    { ...action, body: { tr: " ", en: "Message" } },
    action,
    { ...campaign, id: action.id },
    { ...campaign, endsAt: campaign.startsAt },
    campaign,
  ]);
  assert.deepEqual(messages.map(({ id }) => id), [action.id, campaign.id]);
});
