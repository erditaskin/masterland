export const NORMAL_SAVE_KEY = "@masterland/save/v3";
export const CONTROLLED_SAVE_KEY = "@masterland/save/controlled-testflight/v2";
export const LOCAL_RANKING_SAVE_KEY = "@masterland/save/ranking-local";
export function resolveSaveNamespace(input: {
  channel?: string;
  testMode?: string;
  controlled?: string;
  rankingLocal?: boolean;
  appleSandboxRelease?: boolean;
}) {
  const controlled = input.appleSandboxRelease === true || (
    input.controlled === "true" &&
    input.channel === "testflight" &&
    input.testMode !== "true");
  return {
    controlled,
    key: input.rankingLocal ? LOCAL_RANKING_SAVE_KEY : controlled ? CONTROLLED_SAVE_KEY : NORMAL_SAVE_KEY,
  };
}
