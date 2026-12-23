import { pageInk } from "./pageTheme";
import { accountText as tx, cityAchievementsTitle, languageStore } from "../i18n/locale";
import { DesignRewardAmounts } from "./RewardAmounts";
import { useMemo, useState, type ReactElement } from "react";
import { FlatList, View } from "react-native";
import { PaperCard } from "./PagePrimitives";
import {
  cityRule,
  cityRules,
  cityOrderProgress,
  meetsCityLevel,
  achievementName,
  cityAchievements,
  achievementProgress,
  achievementState,
  name,
  type Achievement,
  type Save,
} from "../game/engine";
import { ActionButton, AppButton, Button, Label } from "./Controls";
import { CityCard } from "./CityCard";
import { AtlasButton } from "./WorldAtlas";
import {
  DesignBox,
  DesignSpace,
  DesignText,
  useDesignSpace,
} from "./DesignSpace";
import { DesignProgress } from "./DesignProgress";
import { ChromeSprite } from "./GameChrome";

function RoutePin({
  a,
  save,
  press,
  claim,
}: {
  a: Achievement;
  save: Save;
  press: () => void;
  claim: () => void;
}) {
  const state = achievementState(save, a),
    progress = Math.min(a.target, achievementProgress(save, a));
  const status = {
    ready: tx("Ödül hazır", "Reward ready"),
    claimed: tx("✓ Alındı", "✓ Claimed"),
    locked: tx("Şehir kilitli", "City locked"),
    progress: tx("Devam ediyor", "In progress"),
  }[state];
  const { scale } = useDesignSpace();
  return (
    <View style={{ width: 1062 * scale, height: 355 * scale }}>
      <DesignSpace scale={scale} x={72} y={712}>
        <PaperCard
          designRect={[90, 730, 1026, 320]}
          selected={state === "ready"}
        />
        <ChromeSprite index={6} rect={[127, 804, 150, 150]} />
        <DesignText rect={[312, 748, 752, 89]} size={52} bold fit>
          {achievementName(a)}
        </DesignText>
        <DesignProgress
          rect={[312, 842, 752, 44]}
          value={progress}
          total={a.target}
        />
        <DesignText
          rect={[312, 897, 434, 53]}
          size={39}
          bold
          color={
            state === "ready" || state === "claimed" ? pageInk.success : undefined
          }
        >
          {status}
        </DesignText>
        <DesignRewardAmounts rect={[312, 957, 400, 64]} size={38} reward={a.reward} align="start" />
        {state === "ready" && (
          <ActionButton
            testID={`claim-list-${a.id}`}
            designRect={[778, 922, 294, 104]}
            text={tx("Ödülü al", "Claim reward")}
            onPress={claim}
          />
        )}
        <DesignBox rect={[90, 730, 1026, 163]}>
          <Button
            testID={"achievement-" + a.id}
            label={`${achievementName(a)}, ${status}`}
            onPress={press}
            style={{ flex: 1 }}
          >
            <View />
          </Button>
        </DesignBox>
      </DesignSpace>
    </View>
  );
}

export function CityAchievementsList({
  cityID,
  save,
  onAchievement,
  onClaim,
  footer,
  legacyFirst = false,
}: {
  cityID: string;
  save: Save;
  onAchievement: (id: string) => void;
  onClaim: (id: string) => void;
  footer?: ReactElement;
  legacyFirst?: boolean;
}) {
  const { scale } = useDesignSpace();
  const nodes = useMemo(() => {
    const priority: Record<string, number> = { ready: 0, progress: 1, locked: 1, claimed: 2 };
    return cityAchievements(cityID)
      .map((entry) => ({ entry, state: achievementState(save, entry) }))
      .sort((a, b) =>
        (priority[a.state] ?? 1) - (priority[b.state] ?? 1) ||
        (legacyFirst ? 0 : Number(b.entry.metric.startsWith("city_mastery_")) -
          Number(a.entry.metric.startsWith("city_mastery_"))) ||
        (a.entry.metric === b.entry.metric ? a.entry.target - b.entry.target : 0),
      )
      .map(({ entry }) => entry);
  }, [cityID, legacyFirst, save]);
  return (
    <FlatList
      testID="cityAchievementList"
      data={nodes}
      initialNumToRender={5}
      maxToRenderPerBatch={4}
      windowSize={4}
      keyExtractor={(a) => a.id}
      ItemSeparatorComponent={() => <View style={{ height: 20 * scale }} />}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <RoutePin a={item} save={save} press={() => onAchievement(item.id)} claim={() => onClaim(item.id)} />
      )}
      ListFooterComponent={footer}
    />
  );
}

const goldFormats: Partial<Record<"tr" | "en", Intl.NumberFormat>> = {};
function goldAmount(value: number) {
  const language = languageStore.get();
  const format = goldFormats[language] ??= new Intl.NumberFormat(language === "tr" ? "tr-TR" : "en-US");
  return format.format(value) + tx(" altın", " gold");
}
function cityRequirements(rule: NonNullable<ReturnType<typeof cityRule>>) {
  if (rule.route?.completed) return `✓ ${name(rule.route.from)} 10/10 · ${goldAmount(rule.gold)}`;
  return tx("Genel seviye ", "General level ") + rule.level + " · " + goldAmount(rule.gold);
}
function cityLockText(save: Save, rule: NonNullable<ReturnType<typeof cityRule>>) {
  if (!rule.enabled) return tx("Yakında", "Coming soon");
  if (rule.route && !rule.route.completed && (!meetsCityLevel(save, rule) || save.gold < rule.gold)) {
    const city = name(rule.route.from);
    return tx(`${city} 10/10 ile `, `Finish ${city} for `) + goldAmount(rule.route.fare);
  }
  if (!meetsCityLevel(save, rule)) return tx(`Genel seviye ${rule.level} gerekiyor`, `Requires general level ${rule.level}`);
  if (save.gold < rule.gold) return goldAmount(rule.gold - save.gold) + tx(" eksik", " short");
  return tx("Açılmaya hazır", "Ready to unlock");
}

const stops = cityRules.map(({ id }) => id);

/** City selection is explicit; scrolling achievements never changes the selected city. */
export function CityMap({
  currentCity,
  save,
  onAchievement,
  onClaim,
  onReturn,
  onTravel,
  onInteract,
  initialOffset,
  onOffsetChange,
  initialView,
  onViewChange,
  onOpenAtlas,
}: {
  currentCity: string;
  save: Save;
  onAchievement: (id: string) => void;
  onClaim: (id: string) => void;
  initialOffset?: () => number;
  initialView?: () => { cityID: string; achievements: boolean };
  onViewChange?: (cityID: string, achievements: boolean) => void;
  onOpenAtlas: () => void;
  onOffsetChange: (y: number) => void;
  onReturn: () => void;
  onTravel: (id: string) => void;
  onInteract: () => void;
}) {
  const { scale } = useDesignSpace();
  const [active, setActive] = useState(
    () => initialView?.().cityID ?? currentCity,
  );
  const [showAchievements, setShowAchievements] = useState(
    () => initialView?.().achievements ?? false,
  );
  const rule = cityRule(active, save)!,
    here = active === currentCity,
    visited = !!save.cities[active];
  const travelText = here ? tx("Tahtaya dön", "Back to board")
    : visited ? tx("Bu şehre geç", "Visit city")
    : save.gold >= rule.gold && meetsCityLevel(save, rule)
      ? tx("Aç · ", "Unlock · ") + goldAmount(rule.gold)
      : cityLockText(save, rule);
  return (
    <View style={{ flex: 1 }}>
      {showAchievements ? (
        <CityAchievementsList
          cityID={active}
          legacyFirst
          save={save}
          onAchievement={onAchievement}
          onClaim={onClaim}
          footer={
            <AppButton
              text={tx("Şehirlere dön", "Back to cities")}
              tone="secondary"
              onPress={() => {
                setShowAchievements(false);
                onViewChange?.(active, false);
                onOffsetChange(0);
              }}
            />
          }
        />
      ) : (
        <FlatList
          key="cities"
          testID="cityRouteScroll"
          data={stops}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          updateCellsBatchingPeriod={32}
          windowSize={3}
          ListHeaderComponent={
            <View style={{ marginBottom: 12 }}>
              <AtlasButton entry label={tx("Dünya Atlası", "World Atlas")} testID="open-world-atlas" onPress={onOpenAtlas} />
            </View>
          }
          ItemSeparatorComponent={() => <View style={{ height: 22 * scale }} />}
          keyExtractor={(id) => id}
          contentOffset={{ x: 0, y: initialOffset?.() ?? 0 }}
          onScroll={(e) => onOffsetChange(e.nativeEvent.contentOffset.y)}
          scrollEventThrottle={32}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: id }) => {
            const r = cityRule(id, save)!,
              current = id === currentCity,
              open = !!save.cities[id];
            const canUnlock =
              r.enabled && meetsCityLevel(save, r) && save.gold >= r.gold;
            const progress = open && save.orderModelVersion === 1 ? cityOrderProgress({ ...save, cityID: id }) : null;
            return (
              <CityCard
                id={id}
                title={name(id)}
                status={current ? tx("Mevcut Şehir", "Current city")
                  : open ? tx("Açık", "Unlocked") : cityLockText(save, r)}
                cityProgress={progress ? {
                  label: progress.stage === 10 ? tx("10/10 · Tamamlandı", "10/10 · Complete")
                    : tx(`${progress.stage}/10 · Devam ediyor`, `${progress.stage}/10 · In progress`),
                  fill: progress.stage === 10 ? 1 : Math.min(1, progress.earned / Math.max(1, progress.needed)),
                } : undefined}
                requirement={!open && r.enabled ? cityRequirements(r) : undefined}
                current={current}
                selected={active === id}
                action={current ? tx("✓ Buradasın", "✓ You’re here") : open ? tx("Git", "Visit")
                  : canUnlock ? tx("Şehri aç", "Unlock city") : tx("Kilitli", "Locked")}
                disabled={!current && !open && !canUnlock}
                onSelect={() => {
                  onInteract();
                  setActive(id);
                  onViewChange?.(id, false);
                }}
                onAction={() => {
                  onInteract();
                  if (current) onReturn();
                  else onTravel(id);
                }}
              />
            );
          }}
          ListFooterComponent={
            <View>
              <AppButton
                testID="openCityAchievements"
                text={cityAchievementsTitle(name(active))}
                tone="secondary"
                onPress={() => {
                  setShowAchievements(true);
                  onViewChange?.(active, true);
                  onOffsetChange(0);
                }}
              />
              {!here && !visited && (
                <View testID={`map-lock-${active}`}>
                  <Label color="#fff2d7" size={12}>{cityRequirements(rule)} · {cityLockText(save, rule)}</Label>
                </View>
              )}
              <AppButton
                testID="travelCity"
                text={travelText}
                disabled={!here && !visited && (!rule.enabled || !meetsCityLevel(save, rule) || save.gold < rule.gold)}
                onPress={() => {
                  onInteract();
                  if (here) onReturn();
                  else onTravel(active);
                }}
              />
            </View>
          }
        />
      )}
    </View>
  );
}
