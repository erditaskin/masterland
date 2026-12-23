import { pageInk } from "./pageTheme";
import { useState, useSyncExternalStore } from "react";
import { View } from "react-native";
import { cloudSync, cloudSyncEnabled } from "../account/cloudSync";
import { level, type Save } from "../game/engine";
import { gameStore } from "../state/store";
import { AppButton, Button } from "./Controls";
import { DesignContent } from "./DesignContent";
import { DesignBox, DesignImage, DesignText } from "./DesignSpace";
import { PaperCard } from "./PagePrimitives";
import { panoramas } from "./boardArt";

export function SaveChoiceView({
  local,
  remote,
  choice,
  busy,
  onSelect,
  onConfirm,
  onCancel,
}: {
  local: Save;
  remote?: Save;
  choice: "device" | "cloud" | null;
  busy: boolean;
  onSelect: (choice: "device" | "cloud") => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <DesignContent end={1900} testID="cloudSyncPanel">
      <DesignText rect={[120, 738, 966, 82]} size={49} bold align="center">
        İlerleme kaydı seç
      </DesignText>
      <DesignText rect={[120, 821, 966, 56]} size={36} align="center">
        {remote ? "Bu hesapta başka bir oyun kaydı var." : "Bu cihazdaki ilerlemeni buluta kaydet."}
      </DesignText>
      {(
        [
          { key: "device", title: "Bu cihazdaki kayıt", save: local },
          { key: "cloud", title: "Bulut kaydı", save: remote },
        ] as const
      ).map(({ key, title, save }, index) => {
        const y = 905 + index * 306;
        return (
          <View key={key} pointerEvents="box-none">
            <PaperCard
              designRect={[90, y, 1026, 285]}
              selected={choice === key}
            />
            {save && (
              <DesignImage
                source={panoramas[save.cityID] ?? panoramas.city1!}
                rect={[110, y + 20, 294, 245]}
                fit="cover"
                radius={25}
              />
            )}
            <DesignText rect={[436, y + 21, 620, 74]} size={47} bold>
              {title}
            </DesignText>
            <DesignText rect={[436, y + 100, 620, 82]} size={39}>
              {save
                ? `Seviye ${level(save)} · ${Object.keys(save.cities).length} şehir`
                : "Bu hesapta henüz bulut kaydı yok."}
            </DesignText>
            <DesignText rect={[436, y + 178, 615, 66]} size={36} bold color={pageInk.success}>
              {choice === key ? "✓ Seçildi" : key === "device" ? "Cihaz kaydını seç" : save ? "Bulut kaydını seç" : ""}
            </DesignText>
            <DesignBox rect={[90, y, 1026, 285]}>
              <Button
                label={title}
                testID={
                  key === "device" ? "cloudChooseDevice" : "cloudChooseRemote"
                }
                selected={choice === key}
                disabled={busy || !save}
                onPress={() => onSelect(key)}
                style={{ flex: 1 }}
              >
                <View />
              </Button>
            </DesignBox>
          </View>
        );
      })}
      <DesignText rect={[120, 1515, 966, 94]} size={35} align="center">
        {choice === "cloud"
          ? "Bu cihazdaki oyun bulut kaydıyla değiştirilecek. Önce yerel güvenlik yedeği tutulur."
          : choice === "device" ? "Bu cihazdaki ilerleme buluta kaydedilecek." : ""}
      </DesignText>
      <AppButton
        designRect={[186, 1620, 834, 114]}
        text="Seçimimi onayla"
        testID="cloudConfirmChoice"
        disabled={busy || !choice}
        onPress={onConfirm}
      />
      <AppButton
        designRect={[290, 1756, 626, 96]}
        text="Şimdi değil"
        tone="secondary"
        disabled={busy}
        onPress={onCancel}
      />
    </DesignContent>
  );
}

export function CloudSyncPanel({
  onCancel = () => {},
}: {
  onCancel?: () => void;
}) {
  const state = useSyncExternalStore(cloudSync.subscribe, cloudSync.get);
  const local = useSyncExternalStore(gameStore.subscribe, gameStore.get);
  const [choice, setChoice] = useState<"device" | "cloud" | null>(null);
  if (state.phase === "choice" && cloudSyncEnabled && state.ownerID)
    return (
      <SaveChoiceView
        local={local.save}
        remote={state.remote?.payload}
        choice={choice}
        busy={state.busy}
        onSelect={setChoice}
        onCancel={() => {
          setChoice(null);
          onCancel();
        }}
        onConfirm={() => {
          if (!choice || state.busy) return;
          setChoice(null);
          void cloudSync.choose(choice);
        }}
      />
    );
  return (
    <DesignContent end={1650}>
      <PaperCard
        designRect={[90, 730, 1026, 570]}
        selected={state.phase === "synced"}
      />
      <DesignText rect={[126, 770, 954, 280]} size={58} bold align="center">
        {!cloudSyncEnabled || !state.ownerID
          ? "Bulut kaydı için hesabını bağla."
          : state.phase === "synced"
            ? "İlerlemen buluta kaydedildi."
            : state.phase === "pending"
              ? "Eşitleme bekliyor. İlerlemen bu cihazda korunuyor."
              : "Bulut kaydı kontrol ediliyor…"}
      </DesignText>
      <AppButton
        designRect={[126, 1100, 954, 132]}
        text="Şimdi eşitle"
        testID="cloudRetry"
        tone="secondary"
        disabled={state.busy || !cloudSyncEnabled || !state.ownerID}
        onPress={() => {
          void cloudSync.retry();
        }}
      />
      <AppButton
        designRect={[90, 1400, 1026, 132]}
        text="Vazgeç"
        tone="secondary"
        onPress={onCancel}
      />
    </DesignContent>
  );
}
