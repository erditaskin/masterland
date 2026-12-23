import { Fragment, useState } from "react";
import {
  count,
  orders,
  producerCatalog as producers,
  product,
  type Order,
  type Save,
} from "../game/engine";
import { AppButton, Button, Label } from "./Controls";
import { DesignContent } from "./DesignContent";
import { DesignBox, DesignText } from "./DesignSpace";
import { DesignItem, ProducerArt } from "./BoardChrome";
import { PaperCard } from "./PagePrimitives";

export function OrderGuide({
  id,
  save,
  onBoard,
  targetOrder,
  itemID,
}: {
  id: string;
  save: Save;
  onBoard: () => void;
  targetOrder?: Order;
  itemID?: string;
}) {
  const order = targetOrder ?? orders(save).find((o) => o.id === id);
  const options = order?.requirements ?? [];
  const [selected, setSelected] = useState(() => itemID ??
    options.find((r) => count(save, r.item_id) < r.quantity)?.item_id ?? options[0]?.item_id);
  if (!selected || (!order && !itemID)) return <Label>Bu ilan teslim edildi.</Label>;
  const target = product(selected),
    producer = producers[target.producer]!;
  const steps = producer.products.slice(1, target.tier);
  const tabs = options.length > 1 ? 170 : 0;
  const extra = Math.max(0, steps.length - 1) * 420;
  return (
    <DesignContent
      end={2220 + extra + tabs}
      testID="orderGuide"
    >
      {tabs > 0 && options.map(({ item_id }, i) => {
        const width = 1026 / options.length;
        const x = 90 + i * width;
        const active = item_id === selected;
        return (
          <Fragment key={item_id}>
            <PaperCard designRect={[x + 6, 730, width - 12, 146]} selected={active} />
            <DesignItem id={item_id} rect={[x + width / 2 - 60, 741, 120, 120]} />
            <DesignBox rect={[x, 730, width, 150]}>
              <Button label={product(item_id).name} testID={"guide-item-" + item_id}
                selected={active} style={{ flex: 1 }} onPress={() => setSelected(item_id)}>
                {null}
              </Button>
            </DesignBox>
          </Fragment>
        );
      })}
      <PaperCard designRect={[90, 730 + tabs, 1026, 250]} selected />
      <DesignItem id={target.id} rect={[120, 760 + tabs, 195, 195]} />
      <DesignText rect={[350, 750 + tabs, 700, 78]} size={39}>
        Hedef ürün
      </DesignText>
      <DesignText rect={[350, 835 + tabs, 700, 103]} size={59} bold>
        {target.name}
      </DesignText>
      <ProducerArt index={target.producer} rect={[90, 1020 + tabs, 440, 270]} />
      <DesignText rect={[570, 1030 + tabs, 510, 120]} size={48} bold>
        {producer.name}
      </DesignText>
      <DesignText rect={[570, 1165 + tabs, 510, 130]} size={39}>
        Dokunarak ilk ürünü çıkar.
      </DesignText>
      {steps.map((item, i) => {
        const y = 1360 + tabs + i * 420,
          previous = producer.products[item.tier - 2]!;
        return (
          <Fragment key={item.id}>
            <PaperCard designRect={[90, y, 1026, 370]} />
            <DesignItem id={previous.id} rect={[135, y + 70, 230, 230]} />
            <DesignText
              rect={[380, y + 110, 105, 120]}
              size={66}
              bold
              align="center"
            >
              +
            </DesignText>
            <DesignItem id={previous.id} rect={[490, y + 70, 230, 230]} />
            <DesignText
              rect={[728, y + 110, 105, 120]}
              size={66}
              bold
              align="center"
            >
              =
            </DesignText>
            <DesignItem id={item.id} rect={[850, y + 70, 230, 230]} />
          </Fragment>
        );
      })}
      {!steps.length && (
        <DesignItem id={target.id} rect={[400, 1390 + tabs, 406, 306]} />
      )}
      <DesignText rect={[90, 1810 + tabs + extra, 1026, 110]} size={43} align="center">
        {target.tier === 1
          ? "Bu ürünü doğrudan üreticiden çıkar."
          : "Yalnız iki aynı ürün birleşir."}
      </DesignText>
      <AppButton
        designRect={[90, 2040 + tabs + extra, 1026, 132]}
        text="Tahtaya dön"
        onPress={onBoard}
      />
    </DesignContent>
  );
}
