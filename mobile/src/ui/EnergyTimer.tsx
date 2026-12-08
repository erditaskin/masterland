import { useEffect, useState } from "react";
import { energyCap, energyCountdown, type Save } from "../game/engine";
import { Label } from "./Controls";
export function EnergyTimer({ save }: { save: Save }) {
  const [now, setNow] = useState(Date.now);
  const cap = energyCap(save);
  useEffect(() => {
    if (save.stamina >= cap) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [cap, save.stamina, save.energyAt]);
  const countdown = energyCountdown(save, now);
  return countdown ? (
    <Label size={9} color="#fff2ca" style={{ textAlign: "center" }}>
      {cap} · {countdown}
    </Label>
  ) : null;
}
