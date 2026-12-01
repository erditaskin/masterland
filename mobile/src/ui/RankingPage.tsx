import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentRef } from "react";
import { Image, ImageBackground, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { accountStore } from "../account/auth";
import { rankingBackendEnabled } from "../account/client";
import { readRankings, saveRankingProfile, type Rankings } from "../account/rankingRepository";
import { AccountAPIError } from "../account/sessionClient";
import { level, type Save } from "../game/engine";
import { rankingBreakdown } from "../game/ranking";
import { AppButton, Label } from "./Controls";
import { DesignSpace } from "./DesignSpace";
import { MaterialFrame, MaterialPlaque } from "./DesignMaterial";
import { fonts } from "./theme";

const buttonArt = require("../../assets/art/season/ticket-button.png");
const oak = require("../../assets/art/season/panel-oak.png");
const avatars = [
  require("../../assets/art/ranking/avatar-1.webp"),
  require("../../assets/art/ranking/avatar-2.webp"),
  require("../../assets/art/ranking/avatar-3.webp"),
  require("../../assets/art/ranking/avatar-4.webp"),
  require("../../assets/art/ranking/avatar-5.webp"),
  require("../../assets/art/ranking/avatar-6.webp"),
  require("../../assets/art/ranking/avatar-7.webp"),
  require("../../assets/art/ranking/avatar-8.webp"),
  require("../../assets/art/ranking/avatar-9.webp"),
];
const storageKey = "@masterland/ranking/profile-preview";
const pageSize = 50;
const parchment = "#ffedc7";
const gold = "#c59145";
const cream = "#fff0c5";
const teal = "#11534e";
const format = (value: number, language: string) => value.toLocaleString(language === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: 2 });

type Profile = { name: string; avatar: number };
type Score = ReturnType<typeof rankingBreakdown>;
type Player = Profile & { id: number; rank: number; score: Score };
type Screen = "ranking" | "ranking-mine" | "ranking-profile" | "ranking-edit";

function Avatar({ avatar, size }: { avatar: number; size: number }) {
  return <Image accessible={false} source={avatars[avatar]} style={{ width: size, height: size, borderRadius: size * .16 }} />;
}

function OakButton({ text, onPress, testID, disabled }: {
  text: string; onPress: () => void; testID?: string; disabled?: boolean;
}) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress} style={({ pressed }) => ({ opacity: disabled ? .55 : pressed ? .8 : 1 })}>
    <ImageBackground source={buttonArt} resizeMode="stretch" style={styles.oakButton}>
      <Label title size={13} color={cream}>{text}</Label>
    </ImageBackground>
  </Pressable>;
}

function OakInput({ name, setName, label, autoFocus }: { name: string; setName: (name: string) => void; label: string; autoFocus?: boolean }) {
  return <View style={styles.inputWell}>
    <Image pointerEvents="none" source={oak} resizeMode="cover" style={StyleSheet.absoluteFill} />
    <TextInput accessibilityLabel={label} testID="rankingUsername" autoFocus={autoFocus} value={name} onChangeText={setName}
      editable showSoftInputOnFocus autoCorrect={false} autoCapitalize="none" spellCheck={false} maxLength={20} returnKeyType="done"
      onSubmitEditing={Keyboard.dismiss}
      style={styles.input} />
  </View>;
}

export function RankingPage({ save, language, preview, initial, onCloseEditor }: { save: Save; language: string; preview?: string | null; initial?: string; onCloseEditor?: () => void }) {
  const tr = language === "tr";
  const t = (turkish: string, english: string) => tr ? turkish : english;
  const number = (value: number) => format(value, language);
  const { width, height } = useWindowDimensions();
  const screen = (preview?.startsWith("ranking") ? preview : "ranking") as Screen;
  const sample = !!preview?.startsWith("ranking");
  const startsEditing = initial === "edit" || initial === "edit-keyboard";
  const account = useSyncExternalStore(accountStore.subscribe, accountStore.get);
  const owner = rankingBackendEnabled && !sample ? account.user?.id : undefined;
  const onlineRanking = rankingBackendEnabled && !sample;
  const [remote, setRemote] = useState<{ owner: string; data: Rankings } | null>(null);
  const [networkError, setNetworkError] = useState(false);
  const [loading, setLoading] = useState(false);
  const requestVersion = useRef(0);
  const current = remote?.owner === owner ? remote?.data : undefined;
  const [profile, setProfile] = useState<Profile>({ name: "", avatar: 3 });
  const [page, setPage] = useState(screen === "ranking-mine" ? 2 : 0);
  const [selected, setSelected] = useState<number | null>(screen === "ranking-profile" || screen === "ranking-edit" ? 128 : null);
  const [editing, setEditing] = useState(screen === "ranking-edit");
  const [draft, setDraft] = useState<Profile>({ name: screen === "ranking-edit" ? t("Oyuncu128", "Player128") : "", avatar: 3 });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const jump = useRef(screen === "ranking-mine");
  const [listHeight, setListHeight] = useState(0);
  const rowHeight = listHeight > 0 ? Math.max(31, Math.floor(listHeight / 10)) : 33;
  const defaultName = t(sample ? "Oyuncu128" : "Oyuncu", sample ? "Player128" : "Player");
  const self: Player = current?.me ?? {
    id: sample ? 128 : 1,
    rank: sample ? 128 : 1,
    name: profile.name || defaultName,
    avatar: profile.avatar,
    score: sample ? { normal: 8200, support: 600, levels: 2400, towns: 1280, total: 12480 } : rankingBreakdown(save, level(save)),
  };
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(storageKey).then((raw) => {
      if (!active || !raw) return;
      const stored = JSON.parse(raw) as Profile;
      if (typeof stored.name === "string" && Number.isInteger(stored.avatar) && stored.avatar >= 0 && stored.avatar < avatars.length)
        setProfile(stored);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const totalPlayers = current?.count ?? (sample ? 150 : 1);
  const fetchPage = async (accountID: string, target = 0, near = false) => {
    const request = ++requestVersion.current;
    setLoading(true);
    setNetworkError(false);
    try {
      const data = await readRankings(accountID, target, near);
      if (request !== requestVersion.current) return;
      setRemote({ owner: accountID, data });
      jump.current = near;
      setPage(data.page);
      if (near && data.page === page) {
        list.current?.scrollTo({ y: Math.max(0, ((data.me.rank - 1) % pageSize - 4) * rowHeight), animated: true });
        jump.current = false;
      }
    } catch {
      if (request === requestVersion.current) setNetworkError(true);
    } finally {
      if (request === requestVersion.current) setLoading(false);
    }
  };
  useEffect(() => {
    if (owner) void fetchPage(owner, 0, initial === "mine");
    return () => { requestVersion.current++; };
  }, [owner, initial]);
  useEffect(() => {
    if (current && (initial === "profile" || startsEditing)) {
      setSelected(current.me.id);
      if (startsEditing) {
        setDraft({ name: current.me.name, avatar: current.me.avatar });
        setEditing(true);
      }
    }
  }, [current?.me.id, initial]);
  const player = (rank: number): Player => {
    if (rank === self.rank) return self;
    const total = rank <= 127 ? 98_750 - (rank - 1) * 670 : 12_480 - (rank - 128) * 130;
    const levels = Math.floor(total / 6);
    const towns = Math.floor(total / 8);
    const support = Math.floor(total / 20);
    return { id: rank, rank, name: t(`Oyuncu${rank}`, `Player${rank}`), avatar: (rank - 1) % avatars.length,
      score: { normal: total - levels - towns - support, support, levels, towns, total } };
  };
  const active = selected === null ? null : current
    ? (selected === self.id ? self : current.players.find((entry) => entry.id === selected))
    : player(selected);
  const pageStart = page * pageSize + 1;
  const pageEnd = Math.min(totalPlayers, pageStart + pageSize - 1);
  const pageCount = Math.ceil(totalPlayers / pageSize);
  const go = (target: number, own = false) => {
    if (owner) {
      void fetchPage(owner, target, own);
      return;
    }
    jump.current = own;
    if (target === page) {
      list.current?.scrollTo({ y: own ? Math.max(0, (self.rank - pageStart - 4) * rowHeight) : 0, animated: true });
      jump.current = false;
    } else setPage(target);
  };
  const openEdit = () => {
    setDraft({ name: self.name, avatar: self.avatar });
    setError("");
    setEditing(true);
  };
  const confirm = async () => {
    const name = draft.name.trim().normalize("NFKC");
    if (!/^[\p{L}\p{N}_-]{3,20}$/u.test(name)) {
      setError(t("3–20 harf, rakam, tire veya alt çizgi kullan.", "Use 3–20 letters, numbers, hyphens or underscores."));
      return;
    }
    const reserved = /^(?:oyuncu|player)(\d+)$/i.exec(name);
    if (sample && reserved && Number(reserved[1]) !== self.rank && Number(reserved[1]) <= totalPlayers) {
      setError(t("Bu kullanıcı adı alınmış.", "This username is taken."));
      return;
    }
    setSaving(true);
    try {
      const next = { name, avatar: draft.avatar };
      if (owner) {
        await saveRankingProfile(owner, next.name, next.avatar);
        if (accountStore.get().user?.id !== owner) return;
        setRemote((previous) => previous?.owner !== owner ? previous : {
          owner,
          data: { ...previous.data, me: { ...previous.data.me, ...next },
            players: previous.data.players.map((entry) => entry.id === previous.data.me.id ? { ...entry, ...next } : entry) },
        });
        void fetchPage(owner, page);
      } else {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
        setProfile(next);
      }
      Keyboard.dismiss();
      if (onCloseEditor) onCloseEditor();
      else setEditing(false);
    } catch (failure) {
      if (failure instanceof AccountAPIError && failure.status === 409) {
        setError(t("Bu kullanıcı adı alınmış.", "This username is taken."));
        return;
      }
      setError(t("Profil kaydedilemedi. Tekrar dene.", "Could not save the profile. Try again."));
    } finally {
      setSaving(false);
    }
  };
  const panelWidth = Math.min(width - 44, 420);
  const panelScale = panelWidth / 1000;
  const panelHeight = Math.min(height * .77, editing ? 516 : 382);
  const avatarSize = Math.min(72, Math.floor((panelWidth - 80) / 3));
  const closeProfile = () => {
    Keyboard.dismiss();
    if (onCloseEditor) onCloseEditor();
    else if (editing) setEditing(false);
    else setSelected(null);
  };
  const unavailable = <View style={styles.empty}>
    <Label title>{networkError ? t("Sıralama yüklenemedi.", "Could not load the leaderboard.")
      : owner ? t("Sıralama yükleniyor…", "Loading leaderboard…")
      : t("Sıralama için internet bağlantısı gerekiyor.", "Connect to see the leaderboard.")}</Label>
    <OakButton text={t("Tekrar dene", "Try again")} disabled={loading}
      onPress={() => owner ? void fetchPage(owner) : void accountStore.ensureGuest()} />
  </View>;
  if (onlineRanking && !current) return onCloseEditor
    ? <Modal transparent visible onRequestClose={closeProfile}>
        <View style={styles.overlay}>
          <View style={[styles.connectionCard, { width: panelWidth }]}>
            {unavailable}
            <AppButton text={t("Kapat", "Close")} tone="secondary" onPress={closeProfile} />
          </View>
        </View>
      </Modal>
    : unavailable;
  const visiblePlayers = current?.players ?? Array.from({ length: pageEnd - pageStart + 1 }, (_, i) => player(pageStart + i));
  return (
    <View style={onCloseEditor ? undefined : styles.container}>
      {!onCloseEditor && <>
      <View style={styles.header}>
        <Label title size={13}>{t("Sıra", "Rank")}</Label>
        <Label title size={13} style={styles.name}>{t("Oyuncu", "Player")}</Label>
        <Label title size={13}>{t("Puan", "Score")}</Label>
      </View>
      <ScrollView ref={list} key={page} showsVerticalScrollIndicator={false} style={{ flex: 1 }}
        onLayout={(event) => setListHeight(event.nativeEvent.layout.height)}
        onContentSizeChange={() => {
          if (!jump.current) return;
          jump.current = false;
          list.current?.scrollTo({ y: Math.max(0, (self.rank - pageStart - 4) * rowHeight), animated: false });
        }}>
        {visiblePlayers.map((entry) => {
          const own = entry.id === self.id;
          return <Pressable key={entry.id} testID={`rankingPlayer-${entry.rank}`} accessibilityRole="button"
            onPress={() => setSelected(entry.id)} style={[styles.row, { height: rowHeight }, own && styles.ownRow]}>
            <View style={[styles.rank, entry.rank <= 3 && { backgroundColor: ["#f4c75e", "#e0e2dd", "#dfad78"][entry.rank - 1] }]}>
              <Label title size={13}>{entry.rank}</Label>
            </View>
            <Avatar avatar={entry.avatar} size={rowHeight - 6} />
            <Label title size={13} numberOfLines={1} style={styles.name}>{entry.name}{own ? t(" · Sen", " · You") : ""}</Label>
            <Label title size={13}>{number(entry.score.total)}</Label>
          </Pressable>;
        })}
      </ScrollView>
      <View style={styles.paging}>
        <AppButton text="‹" disabled={loading || page === 0} onPress={() => go(page - 1)} />
        <Label title>{pageStart}–{pageEnd}</Label>
        <AppButton text="›" disabled={loading || page + 1 >= pageCount} onPress={() => go(page + 1)} />
        {page > 0 && <OakButton text={t("En üste dön", "Back to top")} onPress={() => go(0)} />}
      </View>
      {networkError && <Label size={11} color="#8c2c21">{t("Bağlantı yok · Son alınan sıralama", "Offline · Last loaded rankings")}</Label>}
      <View style={styles.me}>
        <Avatar avatar={self.avatar} size={33} />
        <Pressable accessibilityRole="button" style={styles.name} onPress={() => setSelected(self.id)}>
          <Label title color={cream}>{t("Sen", "You")} · #{self.rank}</Label>
          <Label color={cream} numberOfLines={1}>{self.name} · {number(self.score.total)}</Label>
        </Pressable>
        <OakButton text={t("Sırama git", "Go to my rank")} testID="jumpToRank"
          onPress={() => go(Math.floor((self.rank - 1) / pageSize), true)} />
      </View>
      </>}
      {active && <Modal visible transparent animationType="none" onRequestClose={closeProfile}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.overlay} accessibilityViewIsModal>
        <View style={{ width: panelWidth, height: panelHeight, maxHeight: "92%" }}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <DesignSpace scale={panelScale}>
            <MaterialFrame rect={[0, 60, 1000, panelHeight / panelScale - 60]} parchment />
            <MaterialPlaque rect={[70, 0, 860, 145]} title={editing ? t("Profilini düzenle", "Edit profile") : t("Oyuncu profili", "Player profile")} />
          </DesignSpace>
          </View>
          <Pressable style={styles.close} accessibilityRole="button" accessibilityLabel={t("Kapat", "Close")}
            testID="closeRankingProfile" onPress={closeProfile}><Label size={24} title>×</Label></Pressable>
          {editing && <View style={styles.usernameBlock}>
            <Label title size={17} style={styles.sectionLabel}>{t("Kullanıcı adı", "Username")}</Label>
            <OakInput name={draft.name} autoFocus={initial === "edit-keyboard"}
              setName={(name) => { setDraft((old) => ({ ...old, name })); setError(""); }} label={t("Kullanıcı adı", "Username")} />
            {error ? <Label size={12} color="#a32d23">{error}</Label> : null}
          </View>}
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
            style={[styles.modalBody, editing && styles.editorBody]} contentContainerStyle={styles.modalContents}>
            {editing ? <>
              <Label title size={17} style={styles.sectionLabel}>{t("Avatar seç", "Choose an avatar")}</Label>
              <View style={[styles.avatarGrid, { width: 3 * (avatarSize + 4) + 16 }]}>
                {avatars.map((_, index) => <Pressable key={index} accessibilityRole="button"
                  accessibilityLabel={`Avatar ${index + 1}`} accessibilityState={{ selected: index === draft.avatar }}
                  onPress={() => setDraft((old) => ({ ...old, avatar: index }))}
                  style={[styles.avatarCell, index === draft.avatar && styles.avatarSelected]}>
                  <Avatar avatar={index} size={avatarSize} />
                  {index === draft.avatar && <View style={styles.check}><Label title size={11} color={cream}>✓</Label></View>}
                </Pressable>)}
              </View>
              <View style={styles.modalAction}><OakButton text={t("Kaydet", "Save")} disabled={saving} testID="saveRankingProfile" onPress={() => void confirm()} /></View>
            </> : <>
              <View style={styles.profileHeader}>
                <Avatar avatar={active.avatar} size={70} />
                <View style={styles.name}>
                  <Label title size={22} numberOfLines={1}>{active.name}</Label>
                  <Label title>#{active.rank} · {number(active.score.total)} {t("puan", "points")}</Label>
                </View>
              </View>
              <Label title size={17}>{t("Puan dökümü", "Score breakdown")}</Label>
              <View style={styles.breakdown}>
                {[
                  [t("Siparişler", "Orders"), active.score.normal + active.score.support],
                  [t("Normal · ×1", "Regular · ×1"), active.score.normal],
                  [t("Isınma ve yan · ×0,25", "Warm-up and side · ×0.25"), active.score.support],
                  [t("Genel seviye", "General level"), active.score.levels],
                  [t("Açılan şehirler", "Unlocked towns"), active.score.towns],
                ].map(([label, score], index) => <View key={String(label)} style={styles.stat}>
                  <Label title={index !== 1 && index !== 2} style={index === 1 || index === 2 ? { paddingLeft: 12 } : undefined}>{label}</Label>
                  <Label title>{number(Number(score))}</Label>
                </View>)}
              </View>
              {active.id === self.id && <View style={styles.modalAction}><OakButton text={t("Profili düzenle", "Edit profile")} onPress={openEdit} /></View>}
            </>}
          </ScrollView>
        </View>
      </KeyboardAvoidingView></Modal>}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, gap: 12, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, paddingHorizontal: 6, paddingBottom: 8, paddingTop: 4 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 10, paddingBottom: 4, borderBottomWidth: 1, borderColor: gold },
  row: { backgroundColor: parchment, borderBottomWidth: 1, borderColor: "#e1ba78", borderRadius: 7, flexDirection: "row", alignItems: "center", paddingHorizontal: 6, gap: 7 },
  ownRow: { backgroundColor: "#dce9a8", borderWidth: 1, borderColor: "#63813b" },
  rank: { width: 28, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  name: { flex: 1, minWidth: 0 },
  paging: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 4 },
  me: { padding: 5, flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 10, borderColor: gold, borderWidth: 2, backgroundColor: teal },
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#101b20a6", zIndex: 10 },
  close: { position: "absolute", right: 3, top: 1, zIndex: 2, width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "#ffedc7", borderColor: "#bd8236", borderWidth: 2 },
  connectionCard: { minHeight: 190, borderColor: gold, borderWidth: 2, borderRadius: 15, backgroundColor: parchment, padding: 16 },
  sectionLabel: { textAlign: "center", marginTop: 2 },
  modalAction: { alignSelf: "center", width: "66%", marginTop: 6, marginBottom: 3 },
  modalBody: { marginHorizontal: 13, marginBottom: 13, marginTop: 56, flex: 1 },
  usernameBlock: { marginTop: 58, marginHorizontal: 17, gap: 8 },
  editorBody: { marginTop: 6 },
  modalContents: { padding: 4, alignItems: "stretch", gap: 8 },
  oakButton: { minHeight: 42, paddingHorizontal: 18, paddingVertical: 6, alignItems: "center", justifyContent: "center" },
  inputWell: { overflow: "hidden", borderRadius: 14, borderWidth: 2, borderColor: gold, padding: 4, backgroundColor: "#6b3518" },
  input: { borderWidth: 1, borderColor: "#c79251", borderRadius: 8, backgroundColor: parchment, fontSize: 17, fontFamily: fonts.body, color: "#573418", minHeight: 44, paddingHorizontal: 11, paddingVertical: 7, textAlignVertical: "center" },
  avatarGrid: { alignSelf: "center", flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  avatarCell: { borderWidth: 2, borderColor: "transparent", borderRadius: 13 },
  avatarSelected: { borderColor: "#459140", backgroundColor: "#459140" },
  check: { position: "absolute", right: 0, top: 0, backgroundColor: teal, borderRadius: 10, borderColor: gold, borderWidth: 1, paddingHorizontal: 3 },
  profileHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  breakdown: { backgroundColor: parchment, borderWidth: 1, borderColor: gold, borderRadius: 9, padding: 6 },
  stat: { flexDirection: "row", justifyContent: "space-between", gap: 4, padding: 5 },
});
