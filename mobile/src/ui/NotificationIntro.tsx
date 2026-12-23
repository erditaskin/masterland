import { useRef, useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { accountText as tx } from "../i18n/locale";
import { AppButton, Label } from "./Controls";
import { ModalCard } from "./ModalCard";

export function NotificationIntro({
  reduced,
  error,
  onChoose,
}: {
  reduced: boolean;
  error: boolean;
  onChoose: (enabled: boolean) => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const title = tx("Oyun hatırlatmaları", "Game reminders");
  const choosing = useRef(false);
  const [busy, setBusy] = useState(false);
  const choose = (enabled: boolean) => {
    if (choosing.current) return;
    choosing.current = true;
    setBusy(true);
    void onChoose(enabled).finally(() => {
      choosing.current = false;
      setBusy(false);
    });
  };

  return (
    <Modal transparent onRequestClose={() => choose(false)}>
      <ScrollView
        style={{ flex: 1, backgroundColor: "#04132bdc" }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 20,
        }}
      >
        <View accessibilityViewIsModal style={{ width: "100%", maxWidth: 390 }}>
          <ModalCard reduced={reduced}>
            <View accessible accessibilityRole="header" accessibilityLabel={title}>
              <Label color="#ffda8e" title size={25} style={{ textAlign: "center" }}>
                {title}
              </Label>
            </View>
            <Label color="#fff7e6" size={16} style={{ textAlign: "center", lineHeight: 23 }}>
              {tx("Masterland, enerjin dolduğunda veya bir üretici hazır olduğunda sana haber verebilir.",
                "Masterland can let you know when your energy is full or a producer is ready.")}
            </Label>
            <View>
              <AppButton
                text={tx("Bildirimleri aç", "Enable notifications")}
                testID="firstRunEnableNotifications"
                disabled={busy}
                onPress={() => choose(true)}
              />
              <AppButton
                text={tx("Şimdi değil", "Not now")}
                testID="firstRunSkipNotifications"
                tone="secondary"
                disabled={busy}
                onPress={() => choose(false)}
              />
            </View>
            <Label color="#c2d8ee" tone="muted" size={13} style={{ textAlign: "center" }}>
              {tx("Bu tercihi Hesap ayarlarından değiştirebilirsin.",
                "You can change this in Account settings.")}
            </Label>
            {error && (
              <View accessibilityLiveRegion="polite">
                <Label color="#fff7e6">{tx("Seçim kaydedilemedi. Tekrar deneyebilirsin.", "Could not save your choice. Try again.")}</Label>
              </View>
            )}
          </ModalCard>
        </View>
      </ScrollView>
    </Modal>
  );
}
