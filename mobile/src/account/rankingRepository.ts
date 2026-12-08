import { accountClient } from "./client";
import { accountStore } from "./auth";

export type RankingScore = { normal: number; support: number; levels: number; towns: number; total: number };
export type RankedPlayer = { id: number; name: string; nameRevision?: number; reportedByMe?: boolean; avatar: number; rank: number; score: RankingScore };
export type Rankings = { page: number; count: number; me: RankedPlayer; players: RankedPlayer[] };

const index = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const player = (value: unknown): value is RankedPlayer =>
  object(value) && index(value.id) && typeof value.name === "string" &&
  (value.nameRevision === undefined || index(value.nameRevision)) &&
  (value.reportedByMe === undefined || typeof value.reportedByMe === "boolean") &&
  index(value.avatar) && value.avatar < 9 && index(value.rank) && value.rank > 0 &&
  object(value.score) && Object.values(value.score).every((amount) => typeof amount === "number" && Number.isFinite(amount)) &&
  ["normal", "support", "levels", "towns", "total"].every((key) => typeof (value.score as Record<string, unknown>)[key] === "number");

let profileVersion = 0;
let requested = 0;
let published = 0;
let cached: { owner: string; value: Rankings } | null = null;
const listeners = new Set<() => void>();
export const rankingCache = {
  get: () => cached,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};
export async function readRankings(owner: string, page = 0, near = false): Promise<Rankings> {
  const version = profileVersion;
  const request = ++requested;
  const value = await accountClient?.request(`/v1/ranking?page=${page}${near ? "&near=me" : ""}`, { ownerID: owner });
  if (!object(value) || !index(value.page) || !index(value.count) || !player(value.me) ||
      !Array.isArray(value.players) || !value.players.every(player))
    throw Error("Invalid ranking response");
  const result = { page: value.page, count: value.count, me: value.me, players: value.players };
  if (version === profileVersion && request > published && accountStore.get().user?.id === owner) {
    published = request;
    cached = { owner, value: result };
    listeners.forEach((listener) => listener());
  }
  return result;
}
export async function saveRankingProfile(owner: string, name: string, avatar: number) {
  await accountClient?.request("/v1/ranking/profile", { method: "PUT", ownerID: owner, body: { name, avatar } });
  profileVersion++;
  if (cached?.owner !== owner) return;
  const { value } = cached;
  const me = { ...value.me, name, avatar };
  cached = { owner, value: { ...value, me, players: value.players.map((entry) => entry.id === me.id ? me : entry) } };
  listeners.forEach((listener) => listener());
}

export async function reportRankingUsername(owner: string, target: RankedPlayer) {
  if (!accountClient || target.nameRevision === undefined) throw Error("Reporting is unavailable");
  await accountClient.request("/v1/ranking/reports", {
    method: "POST", ownerID: owner, body: { player: target.id, revision: target.nameRevision },
  });
}
