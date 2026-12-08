import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Modal } from "react-native";
import { accountStore } from "../account/auth";
import { useAppConfig } from "../account/appConfig";
import { accountClient, accountConfig } from "../account/client";
import { nextLaunchMessage, type LaunchAction } from "../account/launchMessages";
import { ParchmentNotice } from "./ParchmentNotice";

const portrait = require("../../assets/art/tutorial/belenyaka-guide.png");
const receiptPrefix = `masterland.launch-message.${accountConfig.environment}.`;
export type LaunchTarget = LaunchAction | "ranking-profile";
type Inbox = { owner: string; ids: string[] };
const noticeID = /^[0-9a-f-]{36}$/i;

export const LaunchMessageModal = memo(function LaunchMessageModal({ enabled, language, navigate }: {
  enabled: boolean;
  language: string;
  navigate: (target: LaunchTarget) => void;
}) {
  const { launchMessages } = useAppConfig();
  const account = useSyncExternalStore(accountStore.subscribe, accountStore.get);
  const owner = account.user?.id;
  const [inbox, setInbox] = useState<Inbox>();
  const [seen, setSeen] = useState<Set<string>>();
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const lang = language === "tr" ? "tr" : "en";
  const tr = lang === "tr";

  useEffect(() => {
    let live = true;
    void AsyncStorage.getAllKeys().then((keys) => {
      if (live) setSeen(new Set(keys.filter((key) => key.startsWith(receiptPrefix)).map((key) => key.slice(receiptPrefix.length))));
    }, () => undefined);
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!owner || !accountClient) return;
    let live = true;
    void accountClient.request("/v1/ranking/notices", { ownerID: owner, timeoutMs: 3000 }).then((response) => {
      if (live && Array.isArray(response)) {
        setInbox({ owner, ids: response.filter((id): id is string => typeof id === "string" && noticeID.test(id)) });
      }
    }, () => undefined);
    return () => { live = false; };
  }, [owner]);

  const notice = inbox?.owner === owner ? inbox?.ids[0] : undefined;
  const message = seen && nextLaunchMessage(launchMessages, seen, Constants.expoConfig?.version ?? "", Date.now());
  const moderation = Boolean(notice);
  if (!enabled || paused || (!notice && !message)) return null;

  const title = moderation
    ? tr ? "Kullanıcı adınız sıfırlandı" : "Your username was reset"
    : message!.title[lang];
  const body = moderation
    ? tr
      ? "Kullanıcı adınız, topluluk kurallarımıza aykırı bulunduğu için sıfırlandı. Lütfen küfür, hakaret, ırkçılık veya ayrımcılık içermeyen yeni bir kullanıcı adı seçin. Puanlarınız ve oyun ilerlemeniz korunuyor."
      : "Your username was reset because it violated our Community Guidelines. Please choose a new username that does not contain profanity, insults, racism, or discriminatory language. Your scores and game progress are unchanged."
    : message!.body[lang];
  const action = moderation
    ? { target: "ranking-profile" as const, label: tr ? "Profilime git" : "Go to my profile" }
    : message!.action && { target: message!.action.target, label: message!.action.label[lang] };

  async function dismiss(target?: LaunchTarget) {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setFailed(false);
    try {
      if (notice && owner) {
        await accountClient!.request(`/v1/ranking/notices/${notice}/read`, { method: "POST", ownerID: owner, timeoutMs: 3000 });
        setInbox((current) => current?.owner === owner
          ? { ...current, ids: current.ids.filter((id) => id !== notice) } : current);
        if (accountStore.get().user?.id !== owner) return;
      } else if (message) {
        await AsyncStorage.setItem(receiptPrefix + message.id, "1");
        setSeen((current) => new Set([...(current ?? []), message.id]));
      }
      if (target) {
        setPaused(true);
        navigate(target);
      }
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => void dismiss()}>
      <ParchmentNotice title={title} body={body} language={language} messageKey={notice ?? message?.id}
        onClose={() => void dismiss()} disabled={saving}
        illustration={!moderation && message?.kind === "release" ? portrait : undefined}
        seal={!moderation && message?.kind === "campaign"}
        error={failed ? tr ? "Okundu kaydedilemedi. Tekrar deneyin." : "Could not mark as read. Try again." : undefined}
        onLater={failed ? () => setPaused(true) : undefined}
        action={action && { label: action.label, onPress: () => void dismiss(action.target) }} />
    </Modal>
  );
});
