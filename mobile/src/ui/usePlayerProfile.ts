import { useEffect, useSyncExternalStore } from "react";
import { accountStore } from "../account/auth";
import { rankingBackendEnabled } from "../account/client";
import { rankingCache } from "../account/rankingRepository";
import { rankingPreviewEnabled } from "../game/testMode";
import { avatars, localRankingProfile } from "./profileAvatars";

export function usePlayerProfile() {
  const playerAccount = useSyncExternalStore(accountStore.subscribe, accountStore.get).user?.id;
  const ranking = useSyncExternalStore(rankingCache.subscribe, rankingCache.get);
  const local = useSyncExternalStore(localRankingProfile.subscribe, localRankingProfile.get);
  useEffect(() => {
    if (rankingPreviewEnabled) void localRankingProfile.load().catch(() => {});
  }, []);
  const rankedPlayer =
    rankingBackendEnabled && playerAccount && ranking?.owner === playerAccount ? ranking.value.me : undefined;
  const profile = rankedPlayer ?? (rankingPreviewEnabled ? local : undefined);
  return { playerAccount, rankedPlayer, name: profile?.name, avatar: profile && avatars[profile.avatar] };
}
