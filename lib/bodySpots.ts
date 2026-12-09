import type { Log, BodyArea } from "./types";

export type Spot = { key: string; area: BodyArea; side?: string; n: number; sev: number };

export function collectSpots(logs: Log[]): Spot[] {
  const m = new Map<string, Spot & { total: number }>();
  for (const l of logs) for (const s of l.symptoms) {
    if (!s.bodyArea) continue;
    const key = `${s.bodyArea}-${s.side && s.side !== "both" ? s.side : ""}`;
    const cur = m.get(key) ?? { key, area: s.bodyArea, side: s.side && s.side !== "both" ? s.side : undefined, n: 0, sev: 0, total: 0 };
    cur.n++; cur.total += s.severity ?? l.pain; m.set(key, cur);
  }
  return [...m.values()].map((s) => ({ ...s, sev: Math.round((s.total / s.n) * 10) / 10 })).sort((a, b) => b.n - a.n);
}

