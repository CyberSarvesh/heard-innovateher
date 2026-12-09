// Deterministic insight computation. AI may only rephrase these facts.
import type { Log, Cycle } from "./types";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();

export type SymptomStat = { name: string; days: number; avgSeverity: number; maxSeverity: number };
export type Fact = { id: string; text: string; stat: string };

export function symptomStats(logs: Log[]): SymptomStat[] {
  const m = new Map<string, number[]>();
  for (const l of logs) {
    const seen = new Set<string>();
    for (const s of l.symptoms) {
      if (seen.has(s.name)) continue;
      seen.add(s.name);
      m.set(s.name, [...(m.get(s.name) ?? []), s.severity ?? l.pain]);
    }
  }
  return [...m.entries()]
    .map(([name, v]) => ({
      name, days: v.length,
      avgSeverity: Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10,
      maxSeverity: Math.max(...v),
    }))
    .sort((a, b) => b.days - a.days);
}

export function daysAffected(logs: Log[]) {
  return {
    school: logs.filter((l) => l.impact?.missedSchool).length,
    work: logs.filter((l) => l.impact?.missedWork).length,
    cancelled: logs.filter((l) => l.impact?.cancelledPlans).length,
  };
}

/** cycle day of a date: 0 = period start. Negative = days before next period. */
export function cycleDay(date: string, cycles: Cycle[]): number | undefined {
  const starts = [...cycles].map((c) => t(c.startDate)).sort((a, b) => a - b);
  const x = t(date);
  const prev = [...starts].reverse().find((s) => s <= x);
  if (prev === undefined) return undefined;
  return Math.round((x - prev) / DAY);
}

/** Does a symptom show in days -3..+2 of the cycle start, in how many cycles? */
export function cycleAlignment(logs: Log[], cycles: Cycle[], name: string) {
  const sorted = [...cycles].sort((a, b) => a.startDate.localeCompare(b.startDate));
  let hit = 0, total = 0;
  for (const c of sorted) {
    const s = t(c.startDate);
    const window = logs.filter((l) => {
      const diff = Math.round((t(l.date) - s) / DAY);
      return diff >= -3 && diff <= 2;
    });
    if (window.length === 0) continue;
    total++;
    if (window.some((l) => l.symptoms.some((x) => x.name === name))) hit++;
  }
  return { hit, total };
}

export function computeFacts(logs: Log[], cycles: Cycle[]): Fact[] {
  if (logs.length === 0) return [];
  const facts: Fact[] = [];
  const stats = symptomStats(logs);
  const top = stats[0];
  if (top) facts.push({ id: "top", text: `${cap(top.name)} is your most logged symptom, on ${top.days} days, averaging ${top.avgSeverity}/10.`, stat: `${top.days} days` });
  for (const s of stats.slice(0, 4)) {
    const a = cycleAlignment(logs, cycles, s.name);
    if (a.total >= 2 && a.hit / a.total >= 0.6) {
      facts.push({ id: `align-${s.name}`, text: `${cap(s.name)} appeared within 3 days before to 2 days after your period starting in ${a.hit} of ${a.total} cycles.`, stat: `${a.hit} of ${a.total} cycles` });
    }
  }
  const sides = logs.flatMap((l) => l.symptoms).filter((s) => s.side && s.name === top?.name);
  const left = sides.filter((s) => s.side === "left").length;
  if (sides.length >= 5 && left / sides.length >= 0.7) {
    facts.push({ id: "side", text: `${cap(top!.name)} was on the left side in ${left} of ${sides.length} entries that noted a side.`, stat: `${left} of ${sides.length}` });
  }
  const d = daysAffected(logs);
  if (d.school + d.work > 0) facts.push({ id: "impact", text: `You missed ${d.school} school day(s) and ${d.work} work day(s) because of symptoms.`, stat: `${d.school + d.work} days` });
  const highPain = logs.filter((l) => l.pain >= 7).length;
  if (highPain) facts.push({ id: "high", text: `Pain was 7/10 or higher on ${highPain} of ${logs.length} logged days.`, stat: `${highPain} days` });
  return facts.slice(0, 5);
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
