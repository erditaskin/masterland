import { accountClient } from "./client";
import { readCloudRow } from "./cloudProtocol";

export async function verifyApplePurchase(
  ownerID: string,
  signedTransaction: string,
) {
  if (!accountClient) throw Error("Purchase service unavailable");
  await accountClient.request("/v1/purchases/verify", {
    ownerID,
    method: "POST",
    body: { signed_transaction: signedTransaction },
  });
}

export async function settleApplePurchase(
  ownerID: string,
  transactionID: string,
  expectedRevision: number,
) {
  if (!accountClient) throw Error("Purchase service unavailable");
  const data = await accountClient.request("/v1/purchases/settle", {
    ownerID,
    method: "POST",
    body: {
      transaction_id: transactionID,
      expected_revision: expectedRevision,
    },
  });
  if (!data || typeof data !== "object" || !("kind" in data))
    throw Error("Invalid purchase response");
  if (data.kind === "conflict") return null;
  if (data.kind !== "credited") throw Error("Invalid purchase response");
  return readCloudRow(
    {
      ...data,
      user_id: ownerID,
      schema_version: 1,
      updated_at: new Date().toISOString(),
    },
    ownerID,
  );
}
