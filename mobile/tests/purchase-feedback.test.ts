import assert from "node:assert/strict";
import { test } from "node:test";
import { purchaseFeedback, type PurchaseStatus } from "../src/account/purchaseFeedback";
import { contentText } from "../src/i18n/locale";

test("purchase feedback has distinct, localized outcomes in both languages", () => {
  const statuses: PurchaseStatus[] = [
    "waiting", "credited", "cancelled", "unavailable", "pending", "deferred",
  ];
  for (const language of ["tr", "en"] as const) {
    const outcomes = [
      ...statuses.map((status) => purchaseFeedback(status, null, language)),
      ...(["connection", "product", "store"] as const)
        .map((failure) => purchaseFeedback("unavailable", failure, language)),
    ];
    assert.equal(new Set(outcomes).size, outcomes.length);
    for (const message of outcomes) assert.doesNotMatch(message, /^gem_purchase_|^$/);
    for (const key of ["progress_title", "progress_detail", "check_pending", "notice_success", "notice_cancelled", "notice_failed", "notice_close", "notice_gems_added"])
      assert.doesNotMatch(contentText(`gem_purchase_${key}`, language), /^gem_purchase_|^$/);
    assert.equal(purchaseFeedback("idle", "connection", language), "");
    assert.equal(
      purchaseFeedback("pending", "connection", language),
      purchaseFeedback("pending", null, language),
      "A delivery in progress must retain its pending message",
    );
  }
  assert.match(purchaseFeedback("credited", null, "tr"), /hesabına eklendi/);
  assert.match(purchaseFeedback("credited", null, "en"), /added to your account/);
});
