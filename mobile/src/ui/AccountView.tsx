import { startTransition, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Image, Linking, View } from "react-native";
import { reminders } from "../notifications/reminders";
import type { LoginProvider } from "../account/auth";
import { level, levelRange, type Save, type Action, type Result } from "../game/engine";
import { accountText as tx } from "../i18n/locale";
import { DesignContent } from "./DesignContent";
import { DesignBox, DesignSurface, DesignText, useDesignSpace } from "./DesignSpace";
import { AppButton, AppCheckbox, AppProgress, Label } from "./Controls";
import { usePlayerProfile } from "./usePlayerProfile";
import { pageInk, pageSurface } from "./pageTheme";
import { avatars } from "./profileAvatars";
import { PaperCard } from "./PagePrimitives";
import { ProviderButton } from "./ProviderButton";
import { producerHaptic } from "./producerHaptic";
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
  purchaseSignIn?: boolean;
  accountBusy: boolean;
  connectionEnabled: boolean;
  facebookEnabled: boolean;
  facebookVisible: boolean;
  ready: boolean;
  error: boolean;
  cloudSaved?: boolean;
  signOutError?: boolean;
}
export interface AccountViewActions {
  close: () => void;
  deletion: () => void;
  purchases?: () => void;
  editRankingProfile?: () => void;
  signOut: () => void;
  signIn: (provider: LoginProvider) => void;
  language: (code: "tr" | "en") => void;
}

// The design reserves the full scroll extent. Mount the lower controls on the
// next frame so the player card and sign-in controls can draw immediately.
function AccountSettings({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => startTransition(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready ? children : null;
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
  const notificationCardHeight = showPermission ? 405 : notifications.enabled ? 286 : 156;
  const notificationHeight = notificationCardHeight + 36 + (notifications.error ? 40 : 0);
  const profile = usePlayerProfile();
  const playerLevel = level(save);
  const [xpStart, xpEnd] = levelRange(save);
  const headerHeight = actions.editRankingProfile ? 595 : 420;
  const visibleProviders = (model.appleAvailable ? 1 : 0) + 1 + (model.facebookVisible ? 1 : 0);
  const providerTop = model.purchaseSignIn ? 1030 : 900;
  const providerStride = 180;
  const continueTop = providerTop + visibleProviders * providerStride + 8;
  const settingsY = model.registered ? (actions.purchases ? 1460 : 1300) : continueTop + 155;
  const notificationsY = settingsY + 740;
  const canDelete = model.registered || model.guestDeletionAvailable;
  const canReplay = true;
  const bodyEnd = notificationsY + notificationHeight + (canReplay && canDelete ? 486 : canReplay || canDelete ? 326 : 161);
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
      : model.cloudSaved
        ? tx("Cihazda ve bulutta kayıtlı", "Saved on this device and in the cloud")
        : tx("Cihazda kayıtlı", "Saved on this device");

  return (
    <DesignContent end={bodyEnd + headerHeight} testID="accountPanel">
      <DesignBox
        rect={[90, 730, 1026, 368]}
        style={{
          ...pageSurface.navy,
          borderRadius: 18,
          flexDirection: "row",
          paddingHorizontal: 36 * scale,
          gap: 35 * scale,
          alignItems: "center",
        }}
      >
        <Image
          accessible={false}
          source={profile.avatar ?? avatars[0]}
          fadeDuration={0}
          style={{ width: 252 * scale, height: 252 * scale, borderRadius: 14, borderWidth: 1.5, borderColor: pageInk.gold }}
        />
        <View style={{ flex: 1, gap: 12 * scale }}>
          <Label title size={58 * scale} numberOfLines={1} color="#fff7da">
            {profile.name || model.name || tx("Misafir", "Guest")}
          </Label>
          <Label title size={41 * scale} color="#ffce79">
            {tx(`Genel seviye ${playerLevel}`, `General level ${playerLevel}`)}
          </Label>
          <View testID="accountLevelProgress">
            <AppProgress value={save.xp - xpStart} total={xpEnd - xpStart} />
          </View>
          <Label size={36 * scale} color="#efffff">
            {tx(
              `Sonraki seviye için ${xpEnd - save.xp} XP kaldı.`,
              `${xpEnd - save.xp} XP to the next level.`,
            )}
          </Label>
        </View>
      </DesignBox>
      {actions.editRankingProfile && (
        <AppButton
          designRect={[216, 1135, 774, 116]}
          text={tx("Profili düzenle", "Edit profile")}
          testID="accountEditRankingProfile"
          onPress={actions.editRankingProfile}
        />
      )}
      <View
        style={{ height: (bodyEnd - 712) * scale, transform: [{ translateY: headerHeight * scale }] }}
        pointerEvents="box-none"
      >
        {model.registered ? (
          <>
            <PaperCard designRect={[90, 730, 1026, 345]} />
            {fields.map(([label, value], index) => {
              const y = 754 + index * 98;
              return (
                <DesignText key={label} rect={[130, y, 946, 90]} size={43} fit bold={index === 0}>
                  {`${label} · ${value ?? tx("Belirtilmedi", "Not provided")}`}
                </DesignText>
              );
            })}
            <AppButton
              designRect={[90, 1114, 1026, 108]}
              text={
                model.accountBusy
                  ? tx("Oturum işleniyor…", "Updating session…")
                  : tx("Oturumu kapat", "Sign out")
              }
              tone="secondary"
              testID="accountSignOut"
              disabled={model.accountBusy}
              onPress={actions.signOut}
            />
            {actions.purchases && (
              <AppButton
                designRect={[90, 1294, 1026, 108]}
                tone="secondary"
                text={tx("Satın Almalarım", "My purchases")}
                testID="openPurchaseHistory"
                disabled={model.blocked}
                onPress={actions.purchases}
              />
            )}
            {(model.signOutError || model.error) && (
              <DesignText rect={[90, 1237, 1026, 43]} size={32} fit align="center">
                {model.signOutError
                  ? tx(
                      "Çıkış yapılamadı. İlerlemen bu cihazda korunuyor.",
                      "Could not sign out. Your progress is safe on this device.",
                    )
                  : status}
              </DesignText>
            )}
          </>
        ) : (
          <>
            <DesignText rect={[90, 730, 1026, 66]} size={54} bold align="center">
              {tx("Giriş yap", "Sign in")}
            </DesignText>
            <DesignText
              rect={[110, 807, 986, 59]}
              size={36}
              fit
              align="center"
              testID="accountConnectionStatus"
            >
              {status}
            </DesignText>
            {model.purchaseSignIn && (
              <>
                <PaperCard designRect={[90, 881, 1026, 119]} />
                <DesignText
                  rect={[130, 897, 946, 86]}
                  size={39}
                  fit
                  bold
                  align="center"
                  testID="purchaseSignInMessage"
                >
                  {tx("Elmas satın almak için hesabınla oturum aç.", "Sign in to your account to buy gems.")}
                </DesignText>
              </>
            )}
            {providers
              .filter(
                ([id, , enabled]) =>
                  (id !== "facebook" || model.facebookVisible) && (id !== "apple" || enabled),
              )
              .map(([id, label, enabled], index) => (
                <DesignBox key={id} rect={[90, providerTop + index * providerStride, 1026, 140]}>
                  <ProviderButton
                    provider={id}
                    text={label}
                    disabled={!model.connectionEnabled || model.blocked || !enabled}
                    onPress={() => actions.signIn(id)}
                  />
                </DesignBox>
              ))}
            <AppButton
              designRect={[90, continueTop, 1026, 102]}
              text={tx("Giriş yapmadan devam et", "Continue without signing in")}
              tone="secondary"
              testID="closeAccount"
              onPress={actions.close}
            />
          </>
        )}
        <AccountSettings>
          <DesignSurface rect={[110, settingsY - 27, 986, 3]} fill={pageInk.rule} radius={1.5} />
          <PaperCard designRect={[90, settingsY, 1026, 365]} />
          <DesignText rect={[126, settingsY + 15, 950, 80]} size={54} bold>
            {tx("Ses ve titreşim", "Sound and vibration")}
          </DesignText>
          <AppCheckbox
            reduced={save.reducedMotion}
            designRect={[140, settingsY + 100, 910, 105]}
            label={tx("Ses", "Sound")}
            checked={save.sound}
            testID="setting-sound"
            onChange={() => dispatch({ type: "sound" })}
          />
          <AppCheckbox
            reduced={save.reducedMotion}
            designRect={[140, settingsY + 235, 910, 105]}
            label={tx("Titreşim", "Vibration")}
            checked={save.haptics !== false}
            testID="setting-haptics"
            onChange={() => {
              if (dispatch({ type: "haptics" })?.state.haptics) void producerHaptic();
            }}
          />
          <PaperCard designRect={[90, settingsY + 399, 1026, 307]} />
          <AppCheckbox
            reduced={save.reducedMotion}
            designRect={[140, settingsY + 420, 910, 105]}
            label={tx("Hareketi azalt", "Reduce motion")}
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
              designRect={[x, settingsY + 550, 440, 100]}
              text={(model.language === code ? "✓ " : "") + label}
              tone={model.language === code ? "primary" : "secondary"}
              testID={`language-${code}`}
              onPress={() => actions.language(code)}
            />
          ))}
          <PaperCard designRect={[90, notificationsY, 1026, notificationCardHeight]} />
          <AppCheckbox
            reduced={save.reducedMotion}
            designRect={[140, notificationsY + 18, 910, 105]}
            label={tx("Bildirimler", "Notifications")}
            checked={notifications.enabled}
            testID="setting-notifications"
            onChange={() => void reminders.setEnabled(!notifications.enabled)}
          />
          {notifications.enabled && (
            <>
              <AppCheckbox
                reduced={save.reducedMotion}
                designRect={[140, notificationsY + 141, 910, 105]}
                label={tx("48 saat sonra geri dönüş hatırlatması", "Remind me to return after 48 hours")}
                checked={notifications.returnEnabled}
                testID="setting-return-reminder"
                onChange={() => void reminders.setReturnEnabled(!notifications.returnEnabled)}
              />
              {showPermission && (
                <AppButton
                  designRect={[140, notificationsY + 266, 910, 100]}
                  text={
                    notifications.permission === "blocked"
                      ? tx("iOS bildirim ayarlarını aç", "Open iOS notification settings")
                      : tx("Bildirim izni ver", "Allow notifications")
                  }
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
            <DesignText rect={[120, notificationsY + 4 + notificationCardHeight, 966, 37]} size={28} fit>
              {tx("Bildirim ayarı kaydedilemedi.", "Could not update notification settings.")}
            </DesignText>
          )}
          <DesignBox rect={[90, notificationsY + 17 + notificationHeight, 1026, 112]}>
            <AdPrivacyControl />
          </DesignBox>
          {model.languageError && (
            <DesignText rect={[90, settingsY + 660, 1026, 38]} size={27} fit>
              Dil tercihi kaydedilemedi.
            </DesignText>
          )}
          {canDelete && (
            <AppButton
              designRect={[90, notificationsY + 171 + notificationHeight, 1026, 112]}
              text={tx("Hesabımı sil", "Delete my account")}
              tone="danger"
              testID="openAccountDeletion"
              disabled={model.blocked}
              onPress={actions.deletion}
            />
          )}
          {canReplay && (
            <AppButton
              designRect={[90, notificationsY + (canDelete ? 333 : 171) + notificationHeight, 1026, 112]}
              text={tx("Öğreticiyi yeniden aç", "Replay tutorial")}
              tone="secondary"
              testID="replayTutorial"
              disabled={model.blocked}
              onPress={() => {
                if (dispatch({ type: "onboarding-replay" })?.kind === "none") actions.close();
              }}
            />
          )}
        </AccountSettings>
      </View>
    </DesignContent>
  );
}
