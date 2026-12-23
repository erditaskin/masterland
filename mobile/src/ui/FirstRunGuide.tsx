import { Image, useWindowDimensions, View } from "react-native";
import { GuideSpotlight, type FocusRect } from "./GuideSpotlight";
import Animated, { FadeIn, SlideInLeft } from "react-native-reanimated";
import { accountText as tx } from "../i18n/locale";
import { name, startingCityID, type Action, type Save } from "../game/engine";
import { ModalCard } from "./ModalCard";
import { ActionButton, Button, Label } from "./Controls";

export function FirstRunGuide({
  cityID,
  step,
  canFinish,
  gift,
  powerHint,
  top,
  dispatch,
  openEnergy,
  openAccount,
  reduced,
  focus,
  waitingForPair,
  waitingForOrder,
  orderNeedsWheat,
  frostpineLesson,
  practice,
}: {
  cityID: string;
  step: Save["onboarding"];
  canFinish: boolean;
  gift?: "welcome" | "christmas";
  powerHint: boolean;
  top: number;
  reduced: boolean;
  focus: readonly FocusRect[];
  practice: boolean;
  waitingForPair: boolean;
  waitingForOrder: boolean;
  orderNeedsWheat: boolean;
  frostpineLesson?: "unlock" | "spice" | "deliver" | "pair";
  dispatch: (action: Action) => unknown;
  openEnergy: () => void;
  openAccount: () => void;
}) {
  const { width, height } = useWindowDimensions();
  if (!gift && !powerHint && (!step || step === "done")) return null;
  const modal = gift || step === "welcome" || step === "energy";
  const lessons = {
    produce: tx(
      "İlk ürününü çıkarmak için ilk üreticiye dokun.",
      "Tap the first producer to produce your first item.",
    ),
    merge: waitingForPair
      ? tx(
          "Eşini çıkarmak için ilk üreticiye tekrar dokun.",
          "Tap the first producer again to make a matching item.",
        )
      : tx(
          "Aydınlatılan iki üründen birini eşine sürükle.",
          "Drag one highlighted item onto its match.",
        ),
    deliver: waitingForOrder
      ? orderNeedsWheat
        ? tx(
            "Sipariş için bir ürün daha üret.",
            "Produce one more item to fill the order.",
          )
        : tx(
            "Bir sipariş seç. Eksik ürünleri üret veya birleştir.",
            "Choose an order. Produce or merge the missing items.",
          )
      : tx(
          "Yeşil sipariş kartına dokun ve ödülünü kazan.",
          "Tap a green order card to collect your reward.",
        ),
  };
  const frostpineLessons = {
    unlock: tx("Zencefilli Fırın’a dokun ve kazandığın altınla aç.", "Tap the Gingerbread Bakery and unlock it with your gold."),
    spice: tx("Fırına dokunup baharat karışımı üret.", "Tap the bakery to make a spice mix."),
    deliver: tx("Baharatı teslim et ve fırını siparişlerine kat.", "Deliver the spice mix to bring the bakery into your orders."),
    pair: tx("Bu sipariş için iki kar topu üret ve ikisini de olduğu gibi teslim et.", "Make two snowballs and deliver them as they are."),
  };
  const portrait = !gift && !powerHint;
  const compact = !modal;
  const canSkip = practice || cityID !== startingCityID;
  const title = gift
    ? gift === "christmas" ? tx("Yılbaşı hediyen!", "Your Christmas gift!") : tx("Durma, bu bizden!", "Keep going, this one's on us!")
    : step === "welcome"
      ? tx(`Şehrine hoş geldin, ${name(cityID)} seni bekliyor!`, `Welcome to ${name(cityID)}!`)
      : step === "energy"
        ? tx("Enerjini takip et", "Keep an eye on energy")
        : null;
  return (
    <View
      pointerEvents={modal ? "auto" : "box-none"}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 45,
        alignItems: "center",
        justifyContent: modal ? "center" : "flex-start",
        paddingTop: modal ? 0 : top,
        backgroundColor: modal ? "#04132bc9" : "transparent",
      }}
    >
      {!modal && focus.length > 0 && (
        <GuideSpotlight
          rects={focus}
          width={width}
          height={height}
          reduced={reduced}
        />
      )}
      <View style={{ width: "92%", maxWidth: 390 }}>
        {portrait && modal && (
          <Animated.View
            pointerEvents="none"
            entering={reduced ? undefined : SlideInLeft.duration(300)}
            style={{ height: 132, marginBottom: -15, alignSelf: "center" }}
          >
            <Image
              source={require("../../assets/art/tutorial/belenyaka-guide.png")}
              style={{ width: 150, height: 136 }}
              resizeMode="contain"
            />
          </Animated.View>
        )}
        <ModalCard
          key={gift ? "energy-gift" : powerHint ? "power-hint" : step}
          compact={compact}
          reduced={reduced}
        >
          {title && (
            <Label color="#ffda8e" title size={24} style={{ textAlign: "center" }}>
              {title}
            </Label>
          )}
          {gift === "christmas" && (
            <Image source={require("../../assets/art/season/box-0.png")}
              accessible={false} resizeMode="contain"
              style={{ width: 72, height: 60, alignSelf: "center" }} />
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {portrait && compact && (
              <Animated.View
                entering={reduced ? undefined : FadeIn.duration(180)}
                pointerEvents="none"
              >
                <Image
                  source={require("../../assets/art/tutorial/belenyaka-guide.png")}
                  style={{ width: 48, height: 46 }}
                  resizeMode="contain"
                />
              </Animated.View>
            )}
            <View style={{ flex: 1 }}>
              <Label color="#fff7e6" size={15}>
                {gift
                  ? gift === "christmas"
                    ? tx("Bizden sana son bir destek daha. Panayırın tadını çıkar! +100 enerji", "One last boost from us. Enjoy the Christmas Market! +100 energy")
                    : tx("+100 ücretsiz enerji", "+100 free energy")
                  : step === "welcome"
                    ? tx(
                        "İlk siparişimizi bir kar topuyla hazırlayalım.",
                        "Let’s fill our first order with a snowball.",
                      )
                    : step === "energy"
                      ? tx(
                          "Enerji zamanla dolar. Enerji ekranından elmasla enerji de alabilirsin.",
                          "Energy refills over time. You can also exchange gems for energy.",
                        )
                      : powerHint
                        ? tx(
                            "Güç menüsü için ilk üreticiye basılı tut. Ustalıkla yüksek güçleri dolum tavanının altında da kullanabilirsin.",
                            "Hold the first producer to open its power menu. Complete city mastery to use higher modes below your energy refill cap.",
                          )
                        : step && step !== "done"
                          ? frostpineLesson ? frostpineLessons[frostpineLesson] : lessons[step]
                          : ""}
              </Label>
            </View>
            {canFinish && canSkip && compact && portrait && (
              <Button
                testID="tutorialFinish"
                label={tx("Geç", "Skip")}
                style={{ minWidth: 44, minHeight: 44 }}
                onPress={() => dispatch({ type: "onboarding-finish" })}
              >
                <Label color="#ffda8e" size={14} title>
                  {tx("Geç", "Skip")}
                </Label>
              </Button>
            )}
          </View>
          {gift ? (
            <ActionButton
              text={tx("100 enerji al", "Claim 100 energy")}
              onPress={() => dispatch({ type: gift === "christmas" ? "christmas-energy" : "welcome-energy" })}
            />
          ) : powerHint ? (
            <ActionButton
              text={tx("Geç", "Skip")}
              onPress={() => dispatch({ type: "power-hint-seen" })}
            />
          ) : (
            <>
              {step === "welcome" && (
                <ActionButton
                  testID="tutorialStart"
                  text={tx("Başla", "Start")}
                  onPress={() => dispatch({ type: "onboarding-start" })}
                />
              )}
              {step === "energy" && !practice && (
                <ActionButton
                  tone="secondary"
                  text={tx("Enerji seçenekleri", "Energy options")}
                  onPress={openEnergy}
                />
              )}
              {step === "energy" && !practice && (
                <ActionButton
                  tone="secondary"
                  text={tx(
                    "Hesabını bağla (isteğe bağlı)",
                    "Connect your account (optional)",
                  )}
                  onPress={() => {
                    dispatch({ type: "onboarding-finish" });
                    openAccount();
                  }}
                />
              )}
              {canFinish && !compact && (canSkip || step === "energy") && (
                <ActionButton
                  testID="tutorialFinish"
                  tone="secondary"
                  text={
                    step === "energy"
                      ? tx("Tamamla", "Finish")
                      : tx("Geç", "Skip")
                  }
                  onPress={() => dispatch({ type: "onboarding-finish" })}
                />
              )}
            </>
          )}
        </ModalCard>
      </View>
    </View>
  );
}
