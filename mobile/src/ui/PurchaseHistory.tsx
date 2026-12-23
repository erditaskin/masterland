import { pageSurface } from "./pageTheme";
import { useEffect, useState, useSyncExternalStore } from "react";
import { View } from "react-native";
import { accountStore } from "../account/auth";
import { useStorePurchases } from "../account/StorePurchases";
import { accountClient } from "../account/client";
import { accountText as tx } from "../i18n/locale";
import { ActionButton, Label } from "./Controls";
import { DesignContent } from "./DesignContent";
import { DesignBox } from "./DesignSpace";

type Entry = {
  transaction_id: string;
  gems: number;
  purchased_at: string;
  status: "pending" | "credited" | "refunded";
};
const isEntry = (value: unknown): value is Entry =>
  !!value &&
  typeof value === "object" &&
  "transaction_id" in value &&
  typeof value.transaction_id === "string" &&
  "gems" in value &&
  typeof value.gems === "number" &&
  [100, 250, 600, 1500].includes(value.gems) &&
  "purchased_at" in value &&
  typeof value.purchased_at === "string" &&
  Number.isFinite(Date.parse(value.purchased_at)) &&
  "status" in value &&
  (value.status === "pending" ||
    value.status === "credited" ||
    value.status === "refunded");

export function PurchaseHistory({
  language,
  onBack,
}: {
  language: string;
  onBack: () => void;
}) {
  const { user } = useSyncExternalStore(
    accountStore.subscribe,
    accountStore.get,
  );
  const owner = user && !user.is_anonymous ? user.id : null;
  const store = useStorePurchases();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    owner: string;
    attempt: number;
    entries: Entry[] | null;
  }>();
  useEffect(() => {
    if (!owner || !accountClient) return;
    let active = true;
    const commit = (entries: Entry[] | null) => {
      if (active) setResult({ owner, attempt, entries });
    };
    void accountClient
      .request("/v1/purchases", { ownerID: owner })
      .then((data) =>
        commit(Array.isArray(data) && data.every(isEntry) ? data : null),
      )
      .catch(() => commit(null));
    return () => {
      active = false;
    };
  }, [attempt, owner]);
  const history =
    result?.owner === owner && result?.attempt === attempt
      ? result.entries
      : undefined;
  const unavailable = history === null || !accountClient;
  const date = new Intl.DateTimeFormat(language === "tr" ? "tr-TR" : "en-US", {
    dateStyle: "medium",
  });
  return (
    <DesignContent end={1250 + (history?.length ?? 0) * 200}>
      <DesignBox rect={[90, 750, 1026, 470 + (history?.length ?? 0) * 200]}>
        <View style={{ gap: 12 }}>
          <ActionButton
            tone="secondary"
            text={tx("Hesaba dön", "Back to account")}
            onPress={onBack}
          />
          {owner && store && (
            <ActionButton
              tone="secondary"
              text={tx(
                "Bekleyen işlemleri kontrol et",
                "Check pending purchases",
              )}
              onPress={() => {
                void store.recover().then(() => setAttempt((n) => n + 1));
              }}
            />
          )}
          {!owner ? (
            <Label>
              {tx(
                "Geçmişi görmek için oturum aç.",
                "Sign in to view your purchase history.",
              )}
            </Label>
          ) : unavailable ? (
            <>
              <Label>
                {tx(
                  "Satın alma geçmişi yüklenemedi.",
                  "Could not load purchase history.",
                )}
              </Label>
              <ActionButton
                text={tx("Tekrar dene", "Try again")}
                onPress={() => setAttempt((n) => n + 1)}
              />
            </>
          ) : !history ? (
            <Label>{tx("Geçmiş yükleniyor…", "Loading history…")}</Label>
          ) : history.length === 0 ? (
            <Label>{tx("Henüz satın alma yok.", "No purchases yet.")}</Label>
          ) : (
            history.map((entry) => (
              <View
                key={entry.transaction_id}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  ...pageSurface.card,
                }}
              >
                <Label title size={18}>
                  {tx(`${entry.gems} elmas`, `${entry.gems} gems`)}
                </Label>
                <Label size={13}>
                  {date.format(new Date(entry.purchased_at))} ·{" "}
                  {entry.status === "credited"
                    ? tx("Tamamlandı", "Completed")
                    : entry.status === "refunded"
                      ? tx("İade edildi", "Refunded")
                      : tx("Bekliyor", "Pending")}
                </Label>
              </View>
            ))
          )}
        </View>
      </DesignBox>
    </DesignContent>
  );
}
