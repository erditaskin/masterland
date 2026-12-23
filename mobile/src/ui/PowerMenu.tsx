import Animated, { FadeInUp, useReducedMotion } from "react-native-reanimated";
import { glass } from "./BoardStyle";
import { Pressable, View } from "react-native";
import {
  energyCap,
  productionPlan,
  productionLock,
  productionMastery,
  productionPowerCosts,
  type Save,
  type Action,
  type Result,
  producerCatalog as producers,
} from "../game/engine";
import { Button, Label } from "./Controls";
import { StatusIcon } from "./StatusIcon";
import { accountText as tx } from "../i18n/locale";
import { colors } from "./theme";
export interface PowerAnchor {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}
/** Local anchored popover; never a native Modal or full-screen page. */
export function PowerMenu({
  anchor,
  width,
  height,
  save,
  dispatch,
  close,
  details,
}: {
  anchor: PowerAnchor;
  width: number;
  height: number;
  save: Save;
  dispatch: (a: Action) => Result | null;
  close: () => void;
  details: () => void;
}) {
  const p = producers[anchor.index]!,
    selected = productionPlan(save, p).selected;
  const reduced = useReducedMotion() || save.reducedMotion;
  const menuWidth = 144,
    menuHeight = 270;
  const right = anchor.x + anchor.width + 6 + menuWidth <= width - 8;
  const left = Math.max(
    8,
    Math.min(width - menuWidth - 8, right ? anchor.x + anchor.width + 6 : anchor.x - menuWidth - 6),
  );
  const top = Math.max(28, Math.min(anchor.y, height - menuHeight - 65));
  const mastery = productionMastery(save);
  const tones = ["#31506d", "#276c55", "#67488c", "#9b6519"];
  return (
    <>
      <Pressable
        testID="dismissPowerMenu"
        accessibilityLabel="Güç menüsünü kapat"
        onPress={close}
        style={{ position: "absolute", inset: 0 }}
      />
      <Animated.View
        entering={reduced ? undefined : FadeInUp.duration(170)}
        testID="producerPowerMenu"
        style={{
          ...glass,
          position: "absolute",
          left,
          top,
          width: menuWidth,
          padding: 6,
          borderRadius: 12,
          borderWidth: 1.2,
          borderColor: colors.gold,
          backgroundColor: "#152939f7",
          shadowColor: "#000",
          shadowOpacity: 0.35,
          shadowRadius: 7,
          shadowOffset: { width: 0, height: 3 },
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: Math.max(14, Math.min(menuHeight - 30, anchor.y + anchor.height / 2 - top - 7)),
            ...(right
              ? { left: -7, borderRightWidth: 7, borderRightColor: colors.gold }
              : {
                  right: -7,
                  borderLeftWidth: 7,
                  borderLeftColor: colors.gold,
                }),
            borderTopWidth: 6,
            borderBottomWidth: 6,
            borderTopColor: "transparent",
            borderBottomColor: "transparent",
            width: 0,
            height: 0,
          }}
        />
        <Label title size={10} color={colors.goldLight} style={{ textAlign: "center", marginBottom: 5 }}>
          {p.name}
        </Label>
        <Label size={8.5} color="#cad9e2" style={{ textAlign: "center", marginBottom: 5 }}>
          {tx("Üretim gücü", "Production power")}
        </Label>
        {[1, 2, 3, 4].map((mode) => {
          const locked = productionLock(save, p, mode);
          if (locked === "unavailable") return null;
          const reason =
            locked === "discovery"
              ? tx("Önce ürünü keşfet", "Discover item first")
              : locked === "mastery"
                ? (() => {
                    const pending = mastery.slice(0, mode - 1).find((rule) => !rule.unlocked);
                    return pending?.missing.length
                      ? tx(
                          `Ürün seviyeleri: ${pending.missing.join(", ")}`,
                          `Item levels: ${pending.missing.join(", ")}`,
                        )
                      : tx(`Ustalık veya ${energyCap(save)} üstü enerji`, `Mastery or >${energyCap(save)} energy`);
                  })()
                : locked === "energy"
                  ? tx("Enerji yetersiz", "Not enough energy")
                  : null;
          return (
            <Button
              key={mode}
              testID={`power-${mode}`}
              label={`${productionPowerCosts[mode - 1]}x, ${productionPowerCosts[mode - 1]} enerji${reason ? ", " + reason : ""}`}
              disabled={!!locked}
              onPress={() => {
                const r = dispatch({ type: "power", id: p.id, mode });
                if (r?.kind === "tap") close();
              }}
              style={{
                height: 44,
                marginBottom: 4,
                paddingHorizontal: 7,
                borderRadius: 8,
                borderWidth: selected === mode ? 1.5 : 0.5,
                borderColor: selected === mode ? colors.goldLight : "#6b7a87",
                backgroundColor: tones[mode - 1],
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "100%",
                  justifyContent: "space-between",
                }}
              >
                <View>
                  <Label title size={16} color={colors.goldLight}>
                    {productionPowerCosts[mode - 1]}x
                  </Label>
                  <Label size={9} color={colors.goldLight}>
                    {reason ??
                      tx(`${productionPowerCosts[mode - 1]} enerji`, `${productionPowerCosts[mode - 1]} energy`)}
                  </Label>
                </View>
                {locked ? (
                  <StatusIcon kind="lock" />
                ) : selected === mode ? (
                  <Label size={15} color={colors.goldLight}>
                    ✓
                  </Label>
                ) : null}
              </View>
            </Button>
          );
        })}
        <Button
          testID="powerProductDetails"
          label={tx("Ürün alanları", "Item chain")}
          onPress={details}
          style={{ height: 32, borderRadius: 6, backgroundColor: "#243d52" }}
        >
          <Label size={10} color={colors.goldLight}>
            {tx("Ürün alanları ›", "Item chain ›")}
          </Label>
        </Button>
      </Animated.View>
    </>
  );
}
