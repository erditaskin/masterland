import { DesignRewardAmounts } from "./RewardAmounts";
import { Fragment } from "react";
import { accountText } from "../i18n/locale";
import { orders, name, type Order, type Save } from "../game/engine";
import { DesignContent } from "./DesignContent";
import { DesignBox, DesignSurface, DesignText } from "./DesignSpace";
import { DesignItem } from "./BoardChrome";
import { Caption, ui } from "./BoardStyle";
import { PaperCard } from "./PagePrimitives";
import { cardFace, pageInk } from "./pageTheme";
import { AppButton, Button } from "./Controls";
import { ordersByProgress } from "./orderRail";

export function OrdersPage({
  save,
  onDeliver,
  onGuide,
  items,
}: {
  save: Save;
  onDeliver: (id: string) => void;
  onGuide: (id: string, itemID?: string) => void;
  items?: (Order & { title?: string })[];
}) {
  const list = ordersByProgress<Order & { title?: string }>(items ?? orders(save), save);
  return (
    <DesignContent end={750 + list.length * 600}>
      {list.map(({ order, ready, requirements, lockedProducer }, index) => {
        const y = 730 + index * 600;
        const step = 880 / Math.max(1, order.requirements.length);
        const orderName = name(order.id);
        const title =
          order.title ??
          (orderName === `${order.id}_name` ? accountText(`İlan ${index + 1}`, `Order ${index + 1}`) : orderName);
        return (
          <Fragment key={order.id}>
            <PaperCard variant="order" designRect={[90, y, 1026, 570]} selected={ready} />
            <DesignBox rect={[125, y + 20, 950, 90]} style={ui.center}>
              <Caption style={[ui.ink, { color: pageInk.gold, fontSize: 17 }]}>{title}</Caption>
            </DesignBox>
            {requirements.map(({ item_id, quantity, available }, i) => {
              const x = 603 - 85 + (i + 0.5 - requirements.length / 2) * step;
              const left = i === 0 ? 90 : 163 + i * step;
              const right = i === requirements.length - 1 ? 1116 : 163 + (i + 1) * step;
              return (
                <Fragment key={item_id}>
                  {!ready && available === quantity && (
                    <DesignSurface
                      rect={[x - 8, y + 109, 186, 240]}
                      radius={24}
                      fill={cardFace.selected.top}
                      end={cardFace.selected.base}
                      stroke={cardFace.selected.edge}
                      line={2}
                    />
                  )}
                  <DesignItem id={item_id} rect={[x, y + 115, 170, 170]} />
                  <DesignText
                    rect={[x, y + 292, 170, 60]}
                    size={40}
                    bold
                    color={available >= quantity ? pageInk.success : pageInk.warning}
                    align="center"
                  >
                    {available}/{quantity}
                  </DesignText>
                  <DesignBox rect={[left, y + 95, right - left, 257]}>
                    <Button
                      label={name(item_id)}
                      testID={`order-item-${order.id}-${item_id}`}
                      style={{ flex: 1 }}
                      onPress={() => (ready ? onDeliver(order.id) : onGuide(order.id, item_id))}
                    >
                      {null}
                    </Button>
                  </DesignBox>
                </Fragment>
              );
            })}
            <DesignRewardAmounts rect={[120, y + 352, 956, 58]} size={39} reward={order} />
            <AppButton
              designRect={[120, y + 410, 966, 132]}
              text={
                ready
                  ? accountText("✓ Teslim et", "✓ Deliver")
                  : lockedProducer
                    ? accountText(`${lockedProducer.name} · Aç`, `Open ${lockedProducer.name}`)
                    : accountText("Nasıl elde edilir?", "How to get it?")
              }
              tone={ready ? "primary" : "secondary"}
              testID={"order-detail-" + order.id}
              onPress={() => (ready ? onDeliver(order.id) : onGuide(order.id))}
            />
          </Fragment>
        );
      })}
    </DesignContent>
  );
}
