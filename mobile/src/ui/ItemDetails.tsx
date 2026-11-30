import { product, producerCatalog as producers } from "../game/engine";
import { DesignContent } from "./DesignContent";
import { DesignText } from "./DesignSpace";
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
      <DesignItem id={itemID} rect={[350, 740, 506, 506]} />
      <DesignText rect={[90, 1280, 1026, 115]} size={70} bold align="center">
        {item.name}
      </DesignText>
      <DesignText rect={[90, 1410, 1026, 90]} size={42} align="center">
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
        tone="secondary"
        onPress={onProducer}
      />
    </DesignContent>
  );
}
