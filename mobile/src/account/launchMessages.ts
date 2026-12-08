export type LaunchCopy = { tr: string; en: string };
export type LaunchAction = "atlas" | "cities" | "market";
export type LaunchMessage = {
  id: string;
  kind: "release" | "announcement" | "campaign" | "action";
  title: LaunchCopy;
  body: LaunchCopy;
  action?: { target: LaunchAction; label: LaunchCopy };
  startsAt?: string;
  endsAt?: string;
  appVersion?: string;
};

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function copy(value: unknown, max: number): value is LaunchCopy {
  const candidate = object(value);
  return !!candidate && [candidate.tr, candidate.en].every((text) =>
    typeof text === "string" && !!text.trim() && text.length <= max);
}

export function parseLaunchMessages(value: unknown): LaunchMessage[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.slice(0, 30).flatMap((entry): LaunchMessage[] => {
    const message = object(entry);
    if (!message || typeof message.id !== "string" || !/^[\w-]{1,80}$/.test(message.id) || seen.has(message.id) ||
        !["release", "announcement", "campaign", "action"].includes(String(message.kind)) ||
        !copy(message.title, 100) || !copy(message.body, 2500)) return [];
    const action = object(message.action);
    if (message.kind === "action" ? !action || !["atlas", "cities", "market"].includes(String(action.target)) ||
      !copy(action.label, 40) : message.action !== undefined) return [];
    const { startsAt, endsAt, appVersion } = message;
    if ([startsAt, endsAt].some((date) => date !== undefined &&
        (typeof date !== "string" || !Number.isFinite(Date.parse(date)))) ||
        (typeof startsAt === "string" && typeof endsAt === "string" && Date.parse(startsAt) >= Date.parse(endsAt)) ||
        (appVersion !== undefined && (typeof appVersion !== "string" || !/^\d+\.\d+\.\d+$/.test(appVersion)))) return [];
    seen.add(message.id);
    return [message as LaunchMessage];
  });
}

export function nextLaunchMessage(messages: LaunchMessage[], seen: ReadonlySet<string>, appVersion: string, now: number) {
  return messages.find((message) => !seen.has(message.id) &&
    (!message.appVersion || message.appVersion === appVersion) &&
    (!message.startsAt || Date.parse(message.startsAt) <= now) &&
    (!message.endsAt || Date.parse(message.endsAt) > now));
}
