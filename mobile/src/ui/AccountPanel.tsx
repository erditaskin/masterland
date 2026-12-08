import { AccountView } from "./AccountView";
import { type Save, type Action, type Result } from "../game/engine";
import { accountDeletionEnabled, deletionStore } from "../account/deletion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ActivityIndicator, View } from "react-native";
import * as Apple from "expo-apple-authentication";
import { accountStore, type LoginProvider } from "../account/auth";
import { accountConfig, facebookLoginVisible } from "../account/client";
import { languageStore, accountText as tx } from "../i18n/locale";
import { setLanguage } from "../i18n/preferences";
import { cloudSync, signOutWithSyncedProgress } from "../account/cloudSync";
import { Label } from "./Controls";

export function AccountPanel({
  accountDeleted,
  purchaseSignIn,
  onClose,
  save,
  dispatch,
  onDeletion,
  onPurchases,
  onEditRankingProfile,
}: {
  accountDeleted?: boolean;
  purchaseSignIn?: boolean;
  onClose: () => void;
  save: Save;
  dispatch: (action: Action) => Result | null;
  onDeletion: () => void;
  onPurchases: () => void;
  onEditRankingProfile?: () => void;
}) {
  const deleting = useSyncExternalStore(
    deletionStore.subscribe,
    deletionStore.get,
  );
  const account = useSyncExternalStore(
    accountStore.subscribe,
    accountStore.get,
  );
  const language = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.get,
  );
  const sync = useSyncExternalStore(cloudSync.subscribe, cloudSync.get);
  const [signOutError, setSignOutError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [languageError, setLanguageError] = useState(false);
  useEffect(() => {
    void accountStore.start();
    void Apple.isAvailableAsync()
      .then(setAppleAvailable)
      .catch(() => setAppleAvailable(false));
  }, []);
  const registered = !!account.user && !account.user.is_anonymous;
  const metadata = account.user?.user_metadata;
  const name = [metadata?.full_name, metadata?.name].find(
    (value) => typeof value === "string" && value.trim(),
  );
  const providers = account.user?.identities
    ?.map(
      (identity) =>
        (
          ({
            apple: "Apple",
            google: "Google",
            facebook: "Facebook",
          }) as Record<string, string>
        )[identity.provider] ?? identity.provider,
    )
    .join(", ");
  const signIn = async (provider: LoginProvider) => {
    setSigningIn(true);
    try {
      await accountStore.signIn(provider);
    } finally {
      setSigningIn(false);
    }
  };
  if (signingIn) {
    return (
      <View
        testID="accountSigningIn"
        style={{ paddingVertical: 24, alignItems: "center", gap: 14 }}
      >
        <ActivityIndicator color="#315b31" />
        <Label title size={20} style={{ textAlign: "center" }}>
          {tx("Giriş yapılıyor…", "Signing in…")}
        </Label>
      </View>
    );
  }
  return (
    <AccountView
      save={save}
      dispatch={dispatch}
      model={{
        registered,
        guestDeletionAvailable:
          accountDeletionEnabled && account.user?.is_anonymous === true,
        name: typeof name === "string" ? name : undefined,
        providers,
        email: account.user?.email ?? undefined,
        appleAvailable,
        language,
        languageError,
        blocked: account.busy || deleting || signingOut,
        accountDeleted,
        purchaseSignIn,
        accountBusy: account.busy || deleting || signingOut,
        cloudSaved: sync.ownerID === account.user?.id && sync.phase === "synced",
        signOutError,
        connectionEnabled: accountConfig.enabled,
        facebookEnabled: accountConfig.facebookEnabled,
        facebookVisible: facebookLoginVisible,
        ready: account.ready,
        error: !!account.error,
      }}
      actions={{
        close: onClose,
        deletion: onDeletion,
        purchases: onPurchases,
        editRankingProfile: onEditRankingProfile,
        signIn: (provider) => {
          void signIn(provider);
        },
        signOut: () => {
          setSignOutError(false);
          setSigningOut(true);
          void signOutWithSyncedProgress()
            .then((ok) => { if (ok) onClose(); else setSignOutError(true); })
            .catch(() => setSignOutError(true))
            .finally(() => setSigningOut(false));
        },
        language: (code) => {
          void setLanguage(code)
            .then(() => setLanguageError(false))
            .catch(() => setLanguageError(true));
        },
      }}
    />
  );
}
