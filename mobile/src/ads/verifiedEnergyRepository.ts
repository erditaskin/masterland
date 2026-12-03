import * as Crypto from "expo-crypto";
import { accountClient } from "../account/client";
import type { Save } from "../game/engine";
import { readPreparedEnergyAd, readEnergyRedemption } from "./verifiedEnergy";
/** Prepared for SSV acceptance. Live ad loading remains closed in ads/config.ts. */
export async function prepareVerifiedEnergyAd(
  ownerID: string,
  target?: { cityID: string; producerID: string },
  boost = false,
) {
  if (!accountClient) throw Error("Account unavailable");
  const data = await accountClient.request("/v1/rewards/prepare", {
    method: "POST",
    ownerID,
    body: {
      request_id: Crypto.randomUUID(),
      local_delivery: true,
      ...(boost ? { energy_boost: true } : {}),
      ...(target
        ? { target: { city_id: target.cityID, producer_id: target.producerID } }
        : {}),
    },
  });
  return readPreparedEnergyAd(data, boost ? "energy_boost" : target ? "producer" : "energy");
}
export async function redeemVerifiedEnergyAd(
  ownerID: string,
  intentID: string,
  save: Save,
  expectedRevision: number,
) {
  if (!accountClient || save.testOnly)
    throw Error("Test progress cannot receive live rewards");
  const data = await accountClient.request("/v1/rewards/redeem", {
    method: "POST",
    ownerID,
    body: {
      intent_id: intentID,
      expected_revision: expectedRevision,
      save_payload: save,
    },
  });
  return readEnergyRedemption(data, intentID, save, expectedRevision);
}
export async function verifiedRewardUsage(ownerID: string) {
  if (!accountClient) throw Error("Account unavailable");
  const data = await accountClient.request("/v1/rewards/usage", { ownerID });
  if (!data || typeof data !== "object") throw Error("Invalid reward usage");
  const { regular, boost } = data as Record<string, unknown>;
  if (typeof regular !== "number" || !Number.isInteger(regular) || regular < 0 || regular > 4 ||
      typeof boost !== "number" || !Number.isInteger(boost) || boost < 0 || boost > 2)
    throw Error("Invalid reward usage");
  return { regular, boost };
}
export async function pendingVerifiedEnergyAds(ownerID: string) {
  if (!accountClient) throw Error("Account unavailable");
  const data = await accountClient.request("/v1/rewards/device?energy_boost=true", { ownerID });
  if (!Array.isArray(data)) throw Error("Invalid pending rewards");
  return data.map((row: unknown) => {
    if (!row || typeof row !== "object") throw Error("Invalid pending reward");
    const { intent_id, amount, city_id, producer_id, reward_day } = row as Record<string, unknown>;
    if (typeof intent_id !== "string" || !/^[0-9a-f-]{36}$/i.test(intent_id))
      throw Error("Invalid reward ID");
    if (amount === 120 && city_id === null && producer_id === null &&
        typeof reward_day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(reward_day))
      return { intentID: intent_id, boostDay: reward_day, target: undefined };
    if (amount === 25 && city_id === null && producer_id === null)
      return { intentID: intent_id, target: undefined };
    if (amount === 1 && typeof city_id === "string" && typeof producer_id === "string")
      return { intentID: intent_id, target: { cityID: city_id, producerID: producer_id } };
    throw Error("Invalid reward target");
  });
}
export async function acknowledgeVerifiedEnergyAd(ownerID: string, intentID: string) {
  if (!accountClient) throw Error("Account unavailable");
  const data = await accountClient.request(`/v1/rewards/device/${intentID}`, {
    method: "POST", ownerID,
  });
  if (!data || typeof data !== "object" || !("redeemed" in data) || data.redeemed !== true)
    throw Error("Reward acknowledgement failed");
}

export async function verifiedIntentWasRedeemed(
  ownerID: string,
  intentID: string,
): Promise<boolean> {
  if (!accountClient || !/^[0-9a-f-]{36}$/i.test(intentID))
    throw Error("Account unavailable");
  const data = await accountClient.request(`/v1/rewards/${intentID}`, {
    ownerID,
  });
  if (
    !data ||
    typeof data !== "object" ||
    !("redeemed" in data) ||
    typeof data.redeemed !== "boolean"
  )
    throw Error("Invalid reward receipt");
  return data.redeemed;
}

/** Cancelling only frees the reservation; a delayed signed reward is still recoverable. */
export async function cancelVerifiedEnergyAd(
  ownerID: string,
  intentID: string,
) {
  if (!accountClient) return;
  await accountClient.request(`/v1/rewards/${intentID}/cancel`, {
    method: "POST",
    ownerID,
  });
}
