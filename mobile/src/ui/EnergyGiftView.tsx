import type { energyPurchaseOffer } from "../game/engine";
import { accountText as tx } from "../i18n/locale";
import { DesignContent } from "./DesignContent";
import { DesignSurface, DesignText } from "./DesignSpace";
import { ChromeSprite } from "./GameChrome";
import { PaperCard } from "./PagePrimitives";
import { AppButton } from "./Controls";

/** The ad controller supplies facts and actions; this view never grants a reward. */
export function EnergyGiftView({
  used,
  text,
  disabled,
  message,
  onWatch,
  onCancel,
  purchase,
  boost,
}: {
  used: number;
  text: string;
  disabled: boolean;
  message?: string;
  onWatch: () => void;
  onCancel: () => void;
  boost?: { active: boolean; status: string; text: string; disabled: boolean; onWatch: () => void; onInfo: () => void };
  purchase?: ReturnType<typeof energyPurchaseOffer> & {
    balance: number;
    onPress: () => void;
  };
}) {
  const offer = purchase?.offer;
  const boostTop = 1160 + (message ? 155 : 0);
  const purchaseTop = boostTop + (boost ? 438 : 0);
  const closeTop = purchaseTop + (purchase ? 226 : 0);
  return (
    <DesignContent end={closeTop + 270}>
      <PaperCard designRect={[90, 716, 1026, 420]} />
      <ChromeSprite index={5} rect={[122, 752, 156, 156]} />
      <DesignText rect={[300, 747, 750, 62]} size={34} bold>
        {tx("Ödüllü reklam", "REWARDED AD")}
      </DesignText>
      <DesignText rect={[300, 815, 750, 85]} size={68} bold>
        {tx("+25 enerji", "+25 energy")}
      </DesignText>
      <DesignText rect={[130, 910, 946, 54]} size={38}>
        {tx(`Bugün ${Math.max(0, 4 - used)}/4 ödül kaldı`, `${Math.max(0, 4 - used)}/4 rewards left today`)}
      </DesignText>
      <AppButton designRect={[130, 977, 946, 125]} text={text}
        disabled={disabled} testID="watchEnergyAd" onPress={onWatch} />
      {message && (
        <DesignText rect={[110, 1147, 986, 150]} size={38} align="center">
          {message}
        </DesignText>
      )}
      {boost && (
        <>
          <PaperCard designRect={[90, boostTop, 1026, 412]} />
          {boost.active && (
            <DesignSurface rect={[108, boostTop + 14, 990, 121]} fill="#8B2E20" end="#A9401B"
              stroke="#FFCF55" radius={25} line={4} />
          )}
          <DesignText rect={[130, boostTop + 21, 786, 96]} size={54} bold
            color={boost.active ? "#FFF0B0" : undefined}>
            {boost.active ? tx("3× Boost aktif", "3× Boost active") : tx("3× Enerji Boost", "3× Energy Boost")}
          </DesignText>
          <AppButton designRect={[949, boostTop + 12, 124, 124]} text="i"
            testID="energyBoostInfo" onPress={boost.onInfo} tone="secondary" />
          <DesignText rect={[130, boostTop + 139, 946, 57]} size={40} bold>
            {tx("20 saniyede +1 enerji", "+1 energy every 20 seconds")}
          </DesignText>
          <DesignText rect={[130, boostTop + 199, 946, 54]} size={38}>
            {boost.status}
          </DesignText>
          <AppButton designRect={[130, boostTop + 267, 946, 115]} text={boost.text}
            testID="watchEnergyBoost" disabled={boost.disabled} onPress={boost.onWatch} />
        </>
      )}
      {purchase && offer && (
        <>
          <DesignText rect={[130, purchaseTop, 946, 55]} size={36} align="center">
            {tx("Elmasla enerji al", "Buy energy with gems")}
          </DesignText>
          <AppButton designRect={[130, purchaseTop + 62, 946, 122]}
            text={tx(`${offer.gems} elmas · +${offer.energy} enerji`, `${offer.gems} gems · +${offer.energy} energy`)}
            tone="secondary" disabled={purchase.balance < offer.gems}
            testID="buyEnergyGems" onPress={purchase.onPress} />
        </>
      )}
      <AppButton designRect={[240, closeTop, 726, 120]} text={tx("Kapat", "Close")}
        tone="secondary" onPress={onCancel} />
      <DesignText rect={[110, closeTop + 136, 986, 95]} size={34} align="center">
        {tx("Ödül, reklam tamamlanınca verilir.", "Rewards are granted after the ad finishes.")}
      </DesignText>
    </DesignContent>
  );
}
