// Deterministic insight computation. AI may only rephrase these facts.
import type { Log, Cycle } from "./types";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();

export type SymptomStat = { name: string; days: number; avgSeverity: number; maxSeverity: number };
export type Fact = { id: string; text: string; stat: string };

/** One row per symptom. Counts days, so two entries on the same day count once. */
export function symptomStats(logs: Log[]): SymptomStat[] {
  const m = new Map<string, Map<string, number>>(); // name -> date -> worst severity that day
  for (const l of logs) {
    for (const s of l.symptoms) {
      const days = m.get(s.name) ?? new Map<string, number>();
      days.set(l.date, Math.max(days.get(l.date) ?? 0, s.severity ?? l.pain));
      m.set(s.name, days);
    }
  }
  return [...m.entries()]
    .map(([name, days]) => {
      const v = [...days.values()];
      return { name, days: v.length, avgSeverity: Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10, maxSeverity: Math.max(...v) };
    })
    .sort((a, b) => b.days - a.days);
}

export function daysAffected(logs: Log[]) {
  const count = (keep: (l: Log) => boolean | undefined) => new Set(logs.filter(keep).map((l) => l.date)).size;
  return {
    school: count((l) => l.impact?.missedSchool),
    work: count((l) => l.impact?.missedWork),
    cancelled: count((l) => l.impact?.cancelledPlans),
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
  const loggedDays = new Set(logs.map((l) => l.date)).size;
  const highPain = new Set(logs.filter((l) => l.pain >= 7).map((l) => l.date)).size;
  if (highPain) facts.push({ id: "high", text: `Pain was 7/10 or higher on ${highPain} of ${loggedDays} logged days.`, stat: `${highPain} days` });
  return facts.slice(0, 5);
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
