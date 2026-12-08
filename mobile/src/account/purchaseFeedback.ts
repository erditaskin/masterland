import { contentText, type Language } from "../i18n/locale";

export type PurchaseStatus =
  | "idle"
  | "waiting"
  | "credited"
  | "cancelled"
  | "unavailable"
  | "pending"
  | "deferred";

export type PurchaseFailure = "connection" | "product" | "store";

export function purchaseFeedback(
  status: PurchaseStatus,
  failure: PurchaseFailure | null,
  language: Language,
) {
  if (status === "idle") return "";
  const outcome =
    status === "unavailable" && failure ? `failure_${failure}` : status;
  return contentText(`gem_purchase_${outcome}`, language);
}
