import type { Log, BodyArea } from "./types";

export type Spot = { key: string; area: BodyArea; side?: string; n: number; sev: number };

/** One spot per body area and side. `n` is days, so two entries or two symptoms on one day count once. */
export function collectSpots(logs: Log[]): Spot[] {
  const m = new Map<string, { area: BodyArea; side?: string; days: Map<string, number> }>();
  for (const l of logs) for (const s of l.symptoms) {
    if (!s.bodyArea) continue;
    const side = s.side && s.side !== "both" ? s.side : undefined;
    const key = `${s.bodyArea}-${side ?? ""}`;
    const cur = m.get(key) ?? { area: s.bodyArea, side, days: new Map<string, number>() };
    cur.days.set(l.date, Math.max(cur.days.get(l.date) ?? 0, s.severity ?? l.pain));
    m.set(key, cur);
  }
  return [...m.entries()]
    .map(([key, { area, side, days }]) => ({ key, area, side, n: days.size, sev: Math.round(([...days.values()].reduce((a, b) => a + b, 0) / days.size) * 10) / 10 }))
    .sort((a, b) => b.n - a.n);
}
