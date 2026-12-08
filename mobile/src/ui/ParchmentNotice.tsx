import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { AppButton } from "./Controls";
import { ParchmentPanel } from "./Skin";
import { fonts } from "./theme";

type Props = {
  title: string;
  body: string;
  language: string;
  onClose: () => void;
  messageKey?: string;
  disabled?: boolean;
  illustration?: ImageSourcePropType;
  seal?: boolean;
  error?: string;
  onLater?: () => void;
  action?: { label: string; onPress: () => void };
};

export function ParchmentNotice({ title, body, language, onClose, messageKey, disabled, illustration, seal, error, onLater, action }: Props) {
  const [paper, setPaper] = useState<{ width: number; height: number }>();
  const tr = language === "tr";
  return (
    <View style={styles.shade} accessibilityViewIsModal>
      <View style={styles.sheet} testID="parchment-notice" onLayout={({ nativeEvent: { layout: { width, height } } }) =>
        setPaper((current) => current?.width === width && current.height === height ? current : { width, height })}>
        {paper && <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false}><ParchmentPanel {...paper} /></View>}
        <Pressable accessibilityLabel={tr ? "Kapat" : "Close"} accessibilityRole="button" disabled={disabled}
          onPress={onClose} style={styles.close}><Text style={styles.closeText}>×</Text></Pressable>
        <ScrollView key={messageKey} style={styles.scroll} contentContainerStyle={styles.content}>
          {illustration && <Image source={illustration} style={styles.portrait} resizeMode="contain" />}
          {seal && <Text accessible={false} style={styles.seal}>◆</Text>}
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          <View style={styles.rule} />
          <Text style={styles.body}>{body}</Text>
        </ScrollView>
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <View style={styles.actions}>
          {onLater && <AppButton text={tr ? "Daha sonra" : "Later"} tone="secondary" onPress={onLater} />}
          {action
            ? <AppButton text={action.label} disabled={disabled} onPress={action.onPress} />
            : <AppButton text={tr ? "Tamam" : "OK"} disabled={disabled} onPress={onClose} />}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, backgroundColor: "#160c079e", justifyContent: "center", alignItems: "center", paddingHorizontal: 17 },
  sheet: { width: "100%", maxWidth: 430, maxHeight: "78%", paddingHorizontal: 27, paddingTop: 37, paddingBottom: 25 },
  close: { position: "absolute", zIndex: 1, right: 14, top: 9, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  closeText: { color: "#64401f", fontSize: 29, lineHeight: 34 },
  scroll: { flexGrow: 0 },
  content: { alignItems: "center", gap: 11, paddingHorizontal: 5, paddingVertical: 4 },
  title: { color: "#492812", fontFamily: fonts.title, fontSize: 24, textAlign: "center" },
  rule: { width: 62, height: 1, backgroundColor: "#a46c37" },
  body: { color: "#4c2d1a", fontFamily: fonts.body, fontSize: 17, lineHeight: 25, textAlign: "center" },
  portrait: { height: 90, width: 90 },
  seal: { color: "#803650", fontSize: 25 },
  error: { color: "#842929", textAlign: "center", marginTop: 8 },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 12 },
});
