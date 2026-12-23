import { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { AppButton } from "./Controls";
import { panoramas } from "./boardArt";
import { useDesignSpace } from "./DesignSpace";

/** Selection and travel are separate actions; an illustrated stamp is never a fake button. */
export const CityCard = memo(function CityCard({
  id,
  title,
  status,
  requirement,
  cityProgress,
  current,
  selected,
  action,
  disabled,
  onSelect,
  onAction,
}: {
  id: string;
  title: string;
  status: string;
  requirement?: string;
  cityProgress?: { label: string; fill: number };
  current: boolean;
  selected: boolean;
  action: string;
  disabled: boolean;
  onSelect: () => void;
  onAction: () => void;
}) {
  const { scale } = useDesignSpace();
  return (
    <View style={[styles.card, { height: 356 * scale }, selected && styles.selected]}>
      <Image
        accessible={false}
        source={panoramas[id]}
        style={styles.scene}
        fadeDuration={0}
        resizeMode="cover"
      />
      <View style={styles.tint} pointerEvents="none" />
      <Pressable
        testID={"jump-" + id}
        accessibilityLabel={title}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onSelect}
        style={({ pressed }) => [styles.details, { opacity: pressed ? 0.8 : 1 }]}
      >
        <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
          {title}
        </Text>
        <Text style={[styles.status, current && styles.here]} numberOfLines={1} adjustsFontSizeToFit>
          {status}
        </Text>
        {requirement && (
          <Text style={styles.info} numberOfLines={1} adjustsFontSizeToFit>
            {requirement}
          </Text>
        )}
        {cityProgress && (
          <>
            <Text style={styles.info} numberOfLines={1}>
              {cityProgress.label}
            </Text>
            <View style={styles.meter}>
              <View style={[styles.fill, { width: (100 * cityProgress.fill + "%") as `${number}%` }]} />
            </View>
          </>
        )}
      </Pressable>
      <View style={styles.action}>
        <AppButton
          text={action}
          testID={"travel-" + id}
          onPress={onAction}
          disabled={disabled}
          tone={current ? "secondary" : "primary"}
          style={styles.cta}
        />
      </View>
    </View>
  );
});
const styles = StyleSheet.create({
  card: {
    marginHorizontal: 2,
    backgroundColor: "#112946",
    borderWidth: 1.25,
    borderColor: "#97724d",
    borderRadius: 15,
    overflow: "hidden",
  },
  selected: { borderColor: "#ffcb69", borderWidth: 2 },
  scene: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  tint: {
    ...StyleSheet.absoluteFill,
    backgroundImage:
      "linear-gradient(95deg,#051128ef 0%,#07142bbd 33%,#09183300 81%),linear-gradient(180deg,#05183200 24%,#03122bd6 100%)",
  },
  details: { flex: 1, paddingLeft: 14, paddingRight: "38%", justifyContent: "center", gap: 4 },
  name: {
    color: "#fff3d1",
    fontSize: 22,
    fontWeight: "900",
    textShadowColor: "#080d18",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  status: { color: "#ffdb8d", fontSize: 13, fontWeight: "700" },
  here: { color: "#72f1c5" },
  info: { color: "#fff7e9", fontSize: 11, fontWeight: "600" },
  meter: {
    height: 6,
    backgroundColor: "#060f26",
    borderRadius: 4,
    overflow: "hidden",
    borderColor: "#deb570",
    borderWidth: 0.6,
  },
  fill: { height: "100%", backgroundColor: "#55e6c1", borderRadius: 4 },
  action: { position: "absolute", bottom: 8, right: 9, width: "33%" },
  cta: { paddingHorizontal: 4, paddingVertical: 5, marginVertical: 0, borderRadius: 24 },
});
