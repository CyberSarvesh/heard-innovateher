import type { Log } from "./types";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();

export type Change = { name: string; now: number; before: number; kind: "new" | "gone" | "more" | "less"; text: string };

/** Days each symptom appeared in the last 30 days against the 30 before (anchored on the newest log). Moves of fewer than 3 days are ignored. */
export function symptomChanges(logs: Log[]): Change[] {
  if (!logs.length) return [];
  const last = Math.max(...logs.map((l) => t(l.date)));
  const count = (from: number, to: number) => {
    const m = new Map<string, Set<string>>();
    for (const l of logs) {
      const x = t(l.date);
      if (x > last - to * DAY && x <= last - from * DAY) for (const s of l.symptoms) m.set(s.name, (m.get(s.name) ?? new Set()).add(l.date));
    }
    return m;
  };
  const a = count(0, 30), b = count(30, 60);
  const out: Change[] = [];
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    const now = a.get(name)?.size ?? 0, before = b.get(name)?.size ?? 0, d = now - before;
    if (Math.abs(d) < 3) continue;
    const kind = before === 0 ? "new" : now === 0 ? "gone" : d > 0 ? "more" : "less";
    const text = kind === "new" ? `${name} is new: ${now} days, none before`
      : kind === "gone" ? `${name} did not show up (${before} days before)`
      : kind === "more" ? `${name} showed up more: ${now} days, up from ${before}`
      : `${name} showed up less: ${now} days, down from ${before}`;
    out.push({ name, now, before, kind, text });
  }
  return out.sort((x, y) => Math.abs(y.now - y.before) - Math.abs(x.now - x.before) || x.name.localeCompare(y.name)).slice(0, 5);
}
