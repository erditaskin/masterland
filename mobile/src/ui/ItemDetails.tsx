import { product, producerCatalog as producers } from "../game/engine";
import { DesignContent } from "./DesignContent";
import { DesignSurface, DesignText } from "./DesignSpace";
import { DesignItem } from "./BoardChrome";
import { accountText as tx } from "../i18n/locale";
import { AppButton } from "./Controls";

export function ItemDetails({
  itemID,
  onDiscard,
  onProducer,
}: {
  itemID: string;
  onDiscard?: () => void;
  onProducer: () => void;
}) {
  const item = product(itemID),
    producer = producers[item.producer]!;
  return (
    <DesignContent end={2080}>
      <DesignSurface rect={[90, 730, 1026, 532]} fill="#27466f" end="#0d203f" stroke="#dda451" radius={44} line={5} />
      <DesignSurface rect={[371, 764, 464, 464]} fill="#ffffff22" end="#ffffff06" stroke="#ffd49875" radius={232} />
      <DesignItem id={itemID} rect={[392, 785, 422, 422]} />
      <DesignText rect={[90, 1280, 1026, 115]} size={70} bold fit align="center">
        {item.name}
      </DesignText>
      <DesignText rect={[90, 1410, 1026, 90]} size={42} fit align="center">
        {tx(`Basamak ${item.tier}`, `Tier ${item.tier}`)} · {producer.name}
      </DesignText>
      <DesignText rect={[130, 1530, 946, 150]} size={43} align="center">
        {onDiscard
          ? tx("Tahta dolu. Bu ürünü kaldırarak yer açabilirsin.", "The board is full. Remove this item to make space.")
          : tx("Bu ürünü siparişte kullanabilir veya eşiyle birleştirebilirsin.", "Use this item in an order or merge it with its match.")}
      </DesignText>
      {onDiscard && <AppButton
        designRect={[90, 1740, 1026, 132]}
        text={tx("Ürünü kaldır ve yer aç", "Remove item and make space")}
        tone="danger"
        testID="emergencyDiscard"
        onPress={onDiscard}
      />}
      <AppButton
        designRect={[90, onDiscard ? 1910 : 1740, 1026, 132]}
        text={tx("Üreticiyi gör", "View producer")}
        tone="primary"
        onPress={onProducer}
      />
    </DesignContent>
  );
}
