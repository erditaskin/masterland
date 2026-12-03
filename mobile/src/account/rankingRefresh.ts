const refreshDelay = 15_000;

export function createRankingRefresh(
  currentOwner: () => string | undefined,
  cachedScore: (owner: string) => number | undefined,
  refresh: (owner: string) => Promise<unknown>,
) {
  let pending: { owner: string; score: number } | undefined;
  let lastSaved: typeof pending;

  return (owner: string, score: number) => {
    if (owner !== currentOwner()) return;
    if (lastSaved?.owner === owner && lastSaved.score === score) return;
    lastSaved = { owner, score };
    if (pending) {
      pending = lastSaved;
      return;
    }
    if (score === cachedScore(owner)) return;

    pending = lastSaved;
    setTimeout(() => {
      const latest = pending;
      pending = undefined;
      if (latest && latest.owner === currentOwner() && latest.score !== cachedScore(latest.owner))
        void refresh(latest.owner).catch(() => {});
    }, refreshDelay);
  };
}
