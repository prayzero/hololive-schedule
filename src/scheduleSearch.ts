import type { ScheduleEntry, Talent } from "./types";
import { normalizeSearch } from "./search.js";

export function indexBroadcastTalents(
  entries: Pick<ScheduleEntry, "name">[],
  talents: Talent[],
): Map<string, Talent> {
  const identities = talents.map((talent) => ({
    talent,
    names: [talent.name, talent.nameKo, talent.nativeName, ...talent.aliases]
      .map(normalizeSearch).filter(Boolean),
  }));
  const result = new Map<string, Talent>();
  for (const name of new Set(entries.map((entry) => entry.name))) {
    const channel = normalizeSearch(name);
    if (!channel) continue;
    const exact = identities.filter(({ names }) => names.includes(channel));
    // A shared alias (e.g. FUWAMOCO) belongs to the channel, not one member.
    const matches = exact.length > 0 ? exact : identities.filter(({ names }) =>
      names.some((value) =>
        (value.length >= 3 && channel.includes(value)) ||
        (channel.length >= 3 && value.includes(channel)),
      ),
    );
    if (matches.length === 1) result.set(name, matches[0].talent);
  }
  return result;
}

export function talentSearchValues(talent: Talent): string[] {
  return [
    talent.name,
    talent.nameKo,
    talent.nativeName,
    talent.branch,
    talent.generation,
    ...talent.aliases,
  ];
}

export function broadcastSearchValues(
  entry: Pick<ScheduleEntry, "name" | "title" | "branch">,
  talent?: Talent,
): Array<string | null | undefined> {
  return [
    entry.name,
    entry.title,
    ...(talent ? talentSearchValues(talent) : [entry.branch]),
  ];
}
