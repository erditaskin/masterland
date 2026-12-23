/** A theme-only inspection never unlocks a city or mutates the selected save. */
export function visualReviewCity(
  url: string | null | undefined,
  testMode: boolean,
  channel: string | undefined,
): string | null {
  if (!testMode || channel !== "local" || !url) return null;
  return (
    /^masterland:\/\/city-theme-review\/(city[1-6])$/.exec(url)?.[1] ?? null
  );
}

export function presentationReview(
  url: string | null | undefined,
  testMode: boolean,
  channel: string | undefined,
): string | null {
  if (!testMode || channel !== "local" || !url) return null;
  const boardProfile = /^masterland-reveal:\/\/presentation-review\/reveal-create-profile-(quiet|animation|disk|no-snow|no-sparks|no-grow)$/.exec(url);
  if (boardProfile) return "reveal-create-profile-" + boardProfile[1];
  const reveal = /^masterland-reveal:\/\/presentation-review\/(reveal-workbench(?:-still|-input|-tour|-delivery|-series)?|reveal-create-sparks-off|reveal-create|reveal-merge|reveal-orders|reveal-explore)(?:\?lang=en)?$/.exec(url);
  if (reveal) return reveal[1]!;
  if (url === "masterland-manespring://presentation-review/manespring") return "manespring";
  if (url === "masterland-stargate://presentation-review/stargate") return "stargate";
  if (/^masterland-undercity:\/\/presentation-review\/treasurebay(?:\?lang=en)?$/.test(url)) return "treasurebay";
  if (/^masterland-undercity:\/\/presentation-review\/undercity(?:\?lang=en)?$/.test(url)) return "undercity";
  return (
    /^masterland:\/\/presentation-review\/(board|board-two|board-mixed|badinca|yalikoru|demirdere|ipekyolu|manespring|stargate|undercity|collection|collection-chain|storage|storage-board-full|market|item|cities|account-guest|account-error|account-registered|account-deletion|cloud-choice|ranking|ranking-board|ranking-mine|ranking-profile|ranking-edit|energy|producer-cooldown|orders|order-guide|achievements|achievement)$/.exec(
      url,
    )?.[1] ?? null
  );
}
