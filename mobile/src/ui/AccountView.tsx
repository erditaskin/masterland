import { useSyncExternalStore } from "react";
import { Linking, View } from "react-native";
import { reminders } from "../notifications/reminders";
import type { LoginProvider } from "../account/auth";
import { level, levelRange, type Save, type Action, type Result } from "../game/engine";
import { accountText as tx } from "../i18n/locale";
import { DesignContent } from "./DesignContent";
import { DesignBox, DesignImage, DesignSurface, DesignText, useDesignSpace } from "./DesignSpace";
import { AppButton, AppCheckbox, AppProgress } from "./Controls";
import { PaperCard } from "./PagePrimitives";
import { ProviderButton } from "./ProviderButton";
import { AdPrivacyControl } from "./EnergyAdPanel";

export interface AccountViewModel {
  registered: boolean;
  guestDeletionAvailable: boolean;
  name?: string;
  providers?: string;
  email?: string;
  appleAvailable: boolean;
  language: "tr" | "en";
  languageError: boolean;
  blocked: boolean;
  accountDeleted?: boolean;
  accountBusy: boolean;
  connectionEnabled: boolean;
  facebookEnabled: boolean;
  facebookVisible: boolean;
  ready: boolean;
  error: boolean;
}
export interface AccountViewActions {
  close: () => void;
  deletion: () => void;
  purchases?: () => void;
  signOut: () => void;
  signIn: (provider: LoginProvider) => void;
  language: (code: "tr" | "en") => void;
}

export function AccountView({
  save,
  dispatch,
  model,
  actions,
}: {
  save: Save;
  dispatch: (action: Action) => Result | null;
  model: AccountViewModel;
  actions: AccountViewActions;
}) {
  const { scale } = useDesignSpace();
  const notifications = useSyncExternalStore(reminders.subscribe, reminders.get);
  const showPermission = notifications.enabled && notifications.permission !== "allowed";
  const notificationCardHeight = showPermission ? 368 : notifications.enabled ? 258 : 136;
  const notificationHeight = notificationCardHeight + 24 + (notifications.error ? 40 : 0);
  const playerLevel = level(save);
  const [xpStart, xpEnd] = levelRange(save);
  const headerHeight = 390;
  const settingsY = model.registered ? (actions.purchases ? 1395 : 1250) : 1498;
  const canDelete = model.registered || model.guestDeletionAvailable;
  const canReplay = true;
  const bodyEnd = settingsY + notificationHeight + (canReplay && canDelete ? 1010 : canReplay || canDelete ? 858 : 696);
  const fields = [
    [tx("Ad soyad", "Full name"), model.name],
    [tx("E-posta", "Email"), model.email],
    [tx("Oturum yöntemi", "Sign-in method"), model.providers],
  ] as const;
  const providers = [
    [
      "apple",
      tx("Apple ile devam et", "Continue with Apple"),
      model.appleAvailable,
    ],
    [
      "google",
      tx("Google ile devam et", "Continue with Google"),
      true,
    ],
    [
      "facebook",
      tx("Facebook ile devam et", "Continue with Facebook"),
      model.facebookEnabled,
    ],
  ] as const;
  const status = model.accountDeleted
    ? tx("Hesabın başarıyla silindi.", "Your account was deleted.")
    : model.error
    ? tx(
        "Bağlantı tamamlanamadı. Tekrar deneyebilirsin.",
        "Could not connect. Try again.",
      )
    : !model.ready
      ? tx("Oturum kontrol ediliyor…", "Checking your session…")
      : tx("Cihazda kayıtlı", "Saved on this device");

  return (
    <DesignContent end={bodyEnd + headerHeight} testID="accountPanel">
      <PaperCard designRect={[90, 853, 1026, 242]} />
      <DesignImage source={require("../../assets/art/tutorial/reward-celebration-duo.png")} rect={[350, 755, 506, 176]} fit />
      <DesignImage source={require("../../assets/art/level-shield-v11.png")} crop={[161, 85, 930, 1050]} rect={[545, 866, 116, 120]} fit />
      <DesignText rect={[545, 866, 116, 120]} size={48} bold align="center" color="#fff2bf">{playerLevel}</DesignText>
      <DesignBox rect={[135, 993, 936, 34]} testID="accountLevelProgress">
        <AppProgress value={save.xp - xpStart} total={xpEnd - xpStart} />
      </DesignBox>
      <DesignText rect={[110, 1031, 986, 53]} size={36} align="center">
        {tx(`Genel seviye ${playerLevel + 1} için ${xpEnd - save.xp} XP kaldı.`, `${xpEnd - save.xp} XP to general level ${playerLevel + 1}.`)}
      </DesignText>
      <View style={{ height: (bodyEnd - 712) * scale, transform: [{ translateY: headerHeight * scale }] }} pointerEvents="box-none">
      {model.registered ? (
        <>
          <PaperCard designRect={[90, 730, 1026, 345]} />
          {fields.map(([label, value], index) => {
            const y = 754 + index * 98;
            return (
              <DesignText
                key={label}
                rect={[130, y, 946, 90]}
                size={43}
                fit
                bold={index === 0}
              >
                {`${label} · ${value ?? tx("Belirtilmedi", "Not provided")}`}
              </DesignText>
            );
          })}
          <AppButton
            designRect={[90, 1092, 1026, 108]}
            text={model.accountBusy
              ? tx("Oturum işleniyor…", "Updating session…")
              : tx("Oturumu kapat", "Sign out")}
            tone="secondary"
            testID="accountSignOut"
            disabled={model.accountBusy}
            onPress={actions.signOut}
          />
          {actions.purchases && (
            <AppButton designRect={[90, 1250, 1026, 108]} tone="secondary"
              text={tx("Satın Almalarım", "My purchases")} testID="openPurchaseHistory"
              disabled={model.blocked} onPress={actions.purchases} />
          )}
          {model.error && (
            <DesignText rect={[90, 1203, 1026, 43]} size={32} fit align="center">
              {status}
            </DesignText>
          )}
        </>
      ) : (
        <>
          <DesignText rect={[90, 730, 1026, 66]} size={54} bold align="center">
            {tx("Giriş yap", "Sign in")}
          </DesignText>
          <DesignText
            rect={[110, 796, 986, 56]}
            size={36}
            fit
            align="center"
            testID="accountConnectionStatus"
          >
            {status}
          </DesignText>
          {providers.filter(([id]) => id !== "facebook" || model.facebookVisible).map(([id, label, enabled], index) => (
            (id !== "apple" || enabled) && <DesignBox key={id} rect={[90, 867 + index * 160, 1026, 146]}>
              <ProviderButton
                provider={id}
                text={label}
                disabled={!model.connectionEnabled || model.blocked || !enabled}
                onPress={() => actions.signIn(id)}
              />
            </DesignBox>
          ))}
          <AppButton
            designRect={[90, 1355, 1026, 96]}
            text={tx("Giriş yapmadan devam et", "Continue without signing in")}
            tone="secondary"
            testID="closeAccount"
            onPress={actions.close}
          />
        </>
      )}
      <DesignSurface
        rect={[110, settingsY - 27, 986, 3]}
        fill="#b78452"
        radius={1.5}
      />
      <PaperCard designRect={[90, settingsY, 1026, 514]} />
      <DesignText rect={[126, settingsY + 15, 950, 80]} size={54} bold>
        {tx("Ayarlar", "Settings")}
      </DesignText>
      <AppCheckbox
        designRect={[140, settingsY + 100, 910, 105]}
        label="Ses"
        checked={save.sound}
        testID="setting-sound"
        onChange={() => dispatch({ type: "sound" })}
      />
      <AppCheckbox
        designRect={[140, settingsY + 224, 910, 105]}
        label="Hareketi azalt"
        checked={save.reducedMotion}
        testID="setting-motion"
        onChange={() => dispatch({ type: "motion" })}
      />
      {(
        [
          ["tr", "Türkçe", 140],
          ["en", "English", 617],
        ] as const
      ).map(([code, label, x]) => (
        <AppButton
          key={code}
          designRect={[x, settingsY + 359, 440, 100]}
          text={(model.language === code ? "✓ " : "") + label}
          tone={model.language === code ? "primary" : "secondary"}
          testID={`language-${code}`}
          onPress={() => actions.language(code)}
        />
      ))}
      <PaperCard designRect={[90, settingsY + 535, 1026, notificationCardHeight]} />
      <AppCheckbox
        designRect={[140, settingsY + 550, 910, 105]}
        label={tx("Bildirimler", "Notifications")}
        checked={notifications.enabled}
        testID="setting-notifications"
        onChange={() => void reminders.setEnabled(!notifications.enabled)}
      />
      {notifications.enabled && (
        <>
          <AppCheckbox
            designRect={[140, settingsY + 660, 910, 105]}
            label={tx("48 saat sonra geri dönüş hatırlatması", "Remind me to return after 48 hours")}
            checked={notifications.returnEnabled}
            testID="setting-return-reminder"
            onChange={() => void reminders.setReturnEnabled(!notifications.returnEnabled)}
          />
          {showPermission && (
            <AppButton
              designRect={[140, settingsY + 785, 910, 100]}
              text={notifications.permission === "blocked"
                ? tx("iOS bildirim ayarlarını aç", "Open iOS notification settings")
                : tx("Bildirim izni ver", "Allow notifications")}
              tone="secondary"
              disabled={notifications.busy || notifications.permission === "unknown"}
              testID="request-notification-permission"
              onPress={() => {
                if (notifications.permission === "blocked") void Linking.openSettings();
                else void reminders.requestPermission();
              }}
            />
          )}
        </>
      )}
      {notifications.error && (
        <DesignText rect={[120, settingsY + 537 + notificationCardHeight, 966, 37]} size={28} fit>
          {tx("Bildirim ayarı kaydedilemedi.", "Could not update notification settings.")}
        </DesignText>
      )}
      <DesignBox rect={[90, settingsY + 548 + notificationHeight, 1026, 112]}>
        <AdPrivacyControl />

      </DesignBox>
      {model.languageError && <DesignText rect={[90, settingsY + 472, 1026, 38]} size={27} fit>
        Dil tercihi kaydedilemedi.
      </DesignText>}
      {canDelete && (
        <AppButton
          designRect={[90, settingsY + 700 + notificationHeight, 1026, 112]}
          text={tx("Hesabımı sil", "Delete my account")}
          tone="danger"
          testID="openAccountDeletion"
          disabled={model.blocked}
          onPress={actions.deletion}
        />
      )}
      {canReplay && (
        <AppButton
          designRect={[90, settingsY + (canDelete ? 852 : 700) + notificationHeight, 1026, 112]}
          text={tx("Öğreticiyi yeniden aç", "Replay tutorial")}
          tone="secondary"
          testID="replayTutorial"
          disabled={model.blocked}
          onPress={() => {
            if (dispatch({ type: "onboarding-replay" })?.kind === "none") actions.close();
          }}
        />
      )}
      </View>
    </DesignContent>
  );
}
