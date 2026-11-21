import { useEffect, useState } from "react";
import { AppState } from "react-native";
import {
  energyPurchaseDay,
  energyPurchaseOffer,
  type Save,
} from "../game/engine";

export function useEnergyOffer(save: Save) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timeout = setTimeout(
      refresh,
      Math.max(1, (energyPurchaseDay(now) + 1) * 86_400_000 - Date.now()),
    );
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearTimeout(timeout);
      subscription.remove();
    };
  }, [now]);
  return energyPurchaseOffer(save, now);
}
