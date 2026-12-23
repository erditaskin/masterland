import { pageInk } from "./pageTheme";
import { boardCapacity } from "../game/grid";
import { Fragment } from "react";
import { accountText as tx } from "../i18n/locale";
import {
  achievementState,
  city,
  cityAchievements,
  cityOrderProgress,
  cityProducers,
  name,
  playableBoard,
  productionMastery,
  type Save,
} from "../game/engine";
import { DesignContent } from "./DesignContent";
import { DesignImage, DesignSurface, DesignText } from "./DesignSpace";
import { PaperCard } from "./PagePrimitives";
import { AppButton } from "./Controls";
import { panoramas } from "./boardArt";

export function CurrentCityPage({ save, onAchievements }: { save: Save; onAchievements: () => void }) {
  const current = city(save);
  const producers = cityProducers(save);
  const products = producers.flatMap(({ products }) => products);
  const discoveries = new Set(save.discoveries);
  const achievements = cityAchievements(save.cityID);
  const states = achievements.map((achievement) => achievementState(save, achievement));
  const stats = save.deliveryProgress?.[save.cityID];
  const deliveries = Object.values(stats?.ordersByProducerSet ?? {}).reduce((sum, count) => sum + count, 0);
  const progress = cityOrderProgress(save);
  const mastery = productionMastery(save);
  const locale = tx("tr-TR", "en-US");
  const xpLabel =
    progress.remaining === null
      ? tx("En yüksek şehir seviyesi", "Maximum town level")
      : progress.remaining === 0
        ? progress.needsVariety
          ? tx("XP hazır · üretim hedefi kaldı", "XP ready · production goal remaining")
          : tx("XP hazır", "XP goal reached")
        : tx(
            `Şehir seviyesi ${progress.stage + 1} için ${progress.remaining.toLocaleString(locale)} XP kaldı`,
            `${progress.remaining.toLocaleString(locale)} XP to town level ${progress.stage + 1}`,
          );
  const values = [
    [tx("Kayıtlı teslimatlar", "Recorded deliveries"), String(deliveries)],
    [
      tx("Açık üreticiler", "Producers opened"),
      `${producers.filter((producer) => current.owned.includes(producer.id)).length} / ${producers.length}`,
    ],
    [
      tx("Keşfedilen ürünler", "Items discovered"),
      `${products.filter(({ id }) => discoveries.has(id)).length} / ${products.length}`,
    ],
    [
      tx("Alınan başarılar", "Achievements claimed"),
      `${states.filter((state) => state === "claimed").length} / ${achievements.length}`,
    ],
    [tx("Alınabilir ödüller", "Rewards ready"), String(states.filter((state) => state === "ready").length)],
    [
      tx("Tahta doluluğu", "Board used"),
      `${playableBoard(save).filter(Boolean).length} / ${boardCapacity(save.cityID)}`,
    ],
  ] as const;
  const scene = panoramas[save.cityID]!;
  const xpFill = progress.remaining === null ? 1 : Math.min(1, progress.earned / progress.needed);
  return (
    <DesignContent end={2210} testID="current-city-overview">
      <DesignImage source={scene} rect={[90, 736, 1026, 302]} fit="cover" radius={28} />
      <DesignSurface rect={[104, 932, 998, 93]} fill="#0a1c3ce8" radius={18} />
      <DesignText rect={[130, 940, 715, 76]} size={55} bold color="#fff4d9" fit>
        {name(save.cityID)}
      </DesignText>
      <DesignSurface rect={[855, 948, 224, 61]} fill="#1c4369" end="#0b203f" stroke="#edb95c" radius={26} />
      <DesignText rect={[867, 948, 200, 61]} size={31} bold align="center" color={pageInk.gold} fit>
        {tx(`Şehir seviyesi ${progress.stage}`, `Town level ${progress.stage}`)}
      </DesignText>

      <DesignSurface rect={[90, 1058, 1026, 201]} fill="#254769" end="#0c1f40" stroke="#d9963f" radius={28} />
      <DesignText rect={[120, 1072, 966, 51]} size={40} bold color="#fff4d9" fit>
        {tx("Şehir XP’si", "Town XP")}
      </DesignText>
      <DesignText rect={[120, 1123, 966, 46]} size={34} color="#f8e8bd" fit>
        {xpLabel}
      </DesignText>
      <DesignSurface rect={[120, 1177, 966, 21]} fill="#041533" radius={11} />
      <DesignSurface rect={[120, 1177, 966 * xpFill, 21]} fill="#65ffcf" end="#09a88d" radius={11} />
      <DesignText rect={[120, 1201, 966, 44]} size={29} color="#f8e8bd" fit>
        {progress.nextProducer
          ? current.owned.includes(progress.nextProducer.id)
            ? tx(
                `${progress.nextProducer.name} ilk siparişini teslim et.`,
                `Deliver the first order for ${progress.nextProducer.name}.`,
              )
            : tx(
                `Sonraki şehir seviyesi için ${progress.nextProducer.name} açılmalı.`,
                `Open ${progress.nextProducer.name} for the next town level.`,
              )
          : progress.needsVariety && progress.remaining === 0
            ? tx(
                "Farklı üreticilerden ürün içeren siparişleri tamamla.",
                "Complete orders that use different producers.",
              )
            : tx(
                `Toplam ${progress.xp.toLocaleString(locale)} şehir XP’si`,
                `${progress.xp.toLocaleString(locale)} total town XP`,
              )}
      </DesignText>

      <DesignText rect={[93, 1275, 1023, 64]} size={43} bold fit>
        {tx("Üretim ustalığı", "Production mastery")}
      </DesignText>
      {mastery.map(({ power, required, missing, unlocked }, index) => {
        const x = 90 + 346 * index;
        const completed = required.length - missing.length;
        const usable = mastery.slice(0, index + 1).every((step) => step.unlocked);
        const status = !required.length
          ? tx("Bu şehirde yok", "Unavailable in this town")
          : usable
            ? tx("Kazanıldı", "Unlocked")
            : unlocked
              ? tx("Önceki aşamayı tamamla", "Complete the previous step")
              : tx(
                  `Eksik ürün seviyeleri · ${missing.join(", ")}`,
                  `Missing item levels · ${missing.join(", ")}`,
                );
        return (
          <Fragment key={power}>
            <PaperCard designRect={[x, 1349, 334, 209]} selected={usable} />
            <DesignSurface
              rect={[x + 18, 1366, 113, 70]}
              fill={usable ? "#057868" : "#26476a"}
              end={usable ? "#254f35" : "#294440"}
              radius={16}
            />
            <DesignText rect={[x + 20, 1366, 109, 70]} size={43} bold align="center" color="#fff2cc" fit>
              {power}×
            </DesignText>
            <DesignText rect={[x + 148, 1372, 164, 58]} size={37} bold align="center" fit>
              {completed} / {required.length}
            </DesignText>
            <DesignSurface rect={[x + 20, 1453, 294, 16]} fill="#071930" radius={8} />
            <DesignSurface
              rect={[x + 20, 1453, required.length ? (294 * completed) / required.length : 0, 16]}
              fill={usable ? pageInk.success : pageInk.gold}
              radius={8}
            />
            <DesignText rect={[x + 14, 1485, 306, 54]} size={29} fit align="center">
              {status}
            </DesignText>
          </Fragment>
        );
      })}

      <PaperCard designRect={[90, 1583, 1026, 444]} />
      <DesignText rect={[120, 1601, 966, 64]} size={41} bold fit>
        {tx("Şehir istatistikleri", "Town statistics")}
      </DesignText>
      <DesignSurface rect={[120, 1672, 966, 2]} fill={pageInk.rule} radius={1} />
      <DesignSurface rect={[601, 1688, 2, 307]} fill={pageInk.rule} radius={1} />
      {values.map(([label, value], index) => {
        const x = index % 2 === 0 ? 120 : 626;
        const y = 1685 + Math.floor(index / 2) * 108;
        return (
          <Fragment key={label}>
            <DesignText rect={[x, y + 5, 460, 43]} size={32} fit>
              {label}
            </DesignText>
            <DesignText rect={[x, y + 46, 460, 51]} size={42} bold fit>
              {value}
            </DesignText>
            {index < 4 && <DesignSurface rect={[x, y + 103, 460, 2]} fill={pageInk.rule} radius={1} />}
          </Fragment>
        );
      })}
      <AppButton
        designRect={[90, 2054, 1026, 118]}
        testID="town-achievements"
        text={tx("Şehir başarılarını aç", "View town achievements")}
        onPress={onAchievements}
      />
    </DesignContent>
  );
}
