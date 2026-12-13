import type { Log, Cycle } from "./types";
import { checkRedFlags } from "./redFlags";

const DAY = 86400000;
const t = (s: string) => Date.parse(s + "T00:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10); // UTC in, UTC out

export type PainDay = { date: string; pain: number | null; periodStart: boolean };
export type Quote = { date: string; pain: number; text: string };

/** One slot per calendar day, from the first log in the range to `to`, so gaps stay visible. */
export function painDays(logs: Log[], cycles: Cycle[], to: string): PainDay[] {
  if (!logs.length) return [];
  const worst = new Map<string, number>();
  for (const l of logs) worst.set(l.date, Math.max(worst.get(l.date) ?? 0, l.pain));
  const starts = new Set(cycles.map((c) => c.startDate));
  const out: PainDay[] = [];
  for (let d = t([...worst.keys()].sort()[0]); d <= t(to); d += DAY) {
    const date = iso(d);
    out.push({ date, pain: worst.get(date) ?? null, periodStart: starts.has(date) });
  }
  return out;
}

/** Up to three notes from the worst days, in the patient's own words. Never a self-harm note: that is for them, not for a printout. */
export function ownWords(logs: Log[], n = 3): Quote[] {
  const seenDate = new Set<string>(), seenText = new Set<string>(), out: Quote[] = [];
  for (const l of [...logs].sort((a, b) => b.pain - a.pain || b.date.localeCompare(a.date))) {
    const text = l.note?.trim();
    if (!text || l.pain < 5 || l.redFlags.includes("self_harm") || checkRedFlags(l).includes("self_harm") || seenDate.has(l.date) || seenText.has(text.toLowerCase())) continue;
    seenDate.add(l.date); seenText.add(text.toLowerCase());
    out.push({ date: l.date, pain: l.pain, text: text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text });
    if (out.length === n) break;
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export const PLOT = { w: 480, left: 0, base: 70, top: 6 };
export type Bar = { x: number; y: number; w: number; h: number; day: PainDay };

/** Shared geometry, so the screen and the PDF draw the same picture. Pain 0 is a sliver; an unlogged day is empty. */
export function painBars(days: PainDay[]): Bar[] {
  const slot = (PLOT.w - PLOT.left) / Math.max(days.length, 30);
  return days.map((day, i) => {
    const h = day.pain == null ? 0 : Math.max(1.5, (day.pain / 10) * (PLOT.base - PLOT.top));
    return { day, x: PLOT.left + i * slot, y: PLOT.base - h, w: Math.max(1, slot - 2), h };
  });
}
