import { View } from "react-native";
import { accountText as tx } from "../i18n/locale";
import { cityProducers, name, productionMastery, type Save } from "../game/engine";
import { Item, Sprite } from "./Art";
import { Label } from "./Controls";
import { useCityTheme } from "./CityThemeProvider";

const citySuffix: Record<string, string> = {
  city1: "nin", city2: "ın", city3: "un", city4: "ın", city5: "nun", city6: "ın", city17: "ın", city7: "nın", city8: "nın", city9: "un",
};

export function HowToPlay({ save }: { save: Save }) {
  const theme = useCityTheme();
  const lessons = [
    { title: tx("Üret", "Produce"), copy: tx("Bir üreticiye dokun. Her üretim enerji harcar.", "Tap a producer. Each item costs energy."), icon: <Item id={cityProducers(save)[0]!.products[0]!.id} size={27} /> },
    { title: tx("Birleştir", "Merge"), copy: tx("Bir ürünü eşinin üzerine sürükle. İlk keşif 1 elmas verir.", "Drag an item onto its match. Every first discovery earns 1 gem."), icon: <Sprite kind="icons" index={7} size={24} /> },
    { title: tx("Teslim et", "Deliver"), copy: tx("Hazır siparişe dokun, XP kazan. Ödüllerini başarı rozetinden al.", "Tap a ready order to earn XP. Claim rewards from the achievement badge."), icon: <Sprite kind="icons" index={6} size={25} /> },
    { title: tx("Üretim gücünü seç", "Choose production power"), copy: tx("Üreticiye basılı tut. Şehir ustalığıyla 2×, 4× ve 8× modlarını düşük enerjide de kullan.", "Hold a producer. City mastery lets you use 2×, 4× and 8× at lower energy."), icon: <Sprite kind="icons" index={5} size={26} /> },
  ];
  return (
    <View testID="howToPlay" style={{ padding: 9, gap: 10 }}>
      {lessons.map(({ title, copy, icon }) => (
        <View key={title} style={{ padding: 9, gap: 9, flexDirection: "row", alignItems: "center", backgroundColor: theme.paper, borderColor: theme.edge, borderWidth: 1, borderRadius: 12 }}>
          <View style={{ width: 36, height: 36, justifyContent: "center", alignItems: "center" }}>{icon}</View>
          <View style={{ flex: 1, gap: 2 }}>
            <Label title size={16}>{title}</Label>
            <Label size={13}>{copy}</Label>
          </View>
        </View>
      ))}
      <Label title size={18} style={{ marginTop: 5 }}>{tx("Üretim ustalığı", "Production mastery")}</Label>
      {productionMastery(save).map(({ power, required, missing, unlocked }, index) => {
        const cityName = name(save.cityID);
        return (
          <View key={power} style={{ flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: theme.edge, borderRadius: 10, padding: 9 }}>
            <Label title size={17} tone={unlocked ? "success" : "default"} style={{ width: 30 }}>{power}×</Label>
            <View style={{ flex: 1, gap: 3 }}>
              <Label title size={13}>{tx(
                `${cityName}’${citySuffix[save.cityID] ?? "nın"} ${["Çalışkanı", "Ustası", "Üretim Üstadı"][index]}`,
                `${cityName} · ${["Hard Worker", "Master", "Production Virtuoso"][index]}`,
              )}</Label>
              <Label size={12} tone="muted">{unlocked ? tx("Kazanıldı", "Unlocked") : missing.length
                ? tx(`Eksik kademeler ${missing.join(", ")}`, `Missing tiers ${missing.join(", ")}`)
                : tx("Henüz kullanılamaz", "Unavailable")}</Label>
            </View>
            <Label size={13}>{required.length - missing.length}/{required.length}</Label>
          </View>
        );
      })}
    </View>
  );
}
