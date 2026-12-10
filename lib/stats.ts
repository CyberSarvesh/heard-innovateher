import type { Log } from "./types";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();

export type Card = { id: string; big: string; small: string; tone: "calm" | "sun" | "accent" | "berry" };

/** Numbers for the Insights report card. All computed in code. */
export function reportCard(logs: Log[]): Card[] {
  if (!logs.length) return [];
  const days = new Map<string, number>(); // date -> highest pain that day
  logs.forEach((l) => days.set(l.date, Math.max(days.get(l.date) ?? 0, l.pain)));
  const vals = [...days.values()];
  const high = vals.filter((p) => p >= 7).length;
  const good = vals.filter((p) => p <= 2).length;
  const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
  const worst = [...days.entries()].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0];
  const cards: Card[] = [
    { id: "high", big: `${high}`, small: `of ${vals.length} logged days had pain of 7 or more`, tone: high ? "berry" : "calm" },
    { id: "good", big: `${good}`, small: `good days with pain of 2 or less`, tone: "calm" },
    { id: "avg", big: `${avg}/10`, small: "average pain on logged days", tone: avg >= 5 ? "accent" : "sun" },
    { id: "worst", big: `${worst[1]}/10`, small: `worst day: ${new Date(worst[0] + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}`, tone: "accent" },
  ];
  // Trend: last 30 days against the 30 before, only when both have 5+ logged days.
  const last = t([...days.keys()].sort().at(-1)!);
  const inRange = (from: number, to: number) => [...days.entries()].filter(([d]) => { const x = t(d); return x > last - to * DAY && x <= last - from * DAY; }).map(([, p]) => p);
  const a = inRange(0, 30), b = inRange(30, 60);
  if (a.length >= 5 && b.length >= 5) {
    const m = (x: number[]) => x.reduce((p, c) => p + c, 0) / x.length;
    const diff = Math.round((m(a) - m(b)) * 10) / 10;
    cards.push({ id: "trend", big: diff === 0 ? "Same" : `${diff > 0 ? "+" : ""}${diff}`, small: diff === 0 ? "average pain, last 30 days vs the 30 before" : `average pain, last 30 days vs the 30 before`, tone: diff > 0.5 ? "accent" : "calm" });
  }
  return cards;
}

/** Gentle streak: days in a row with a log, ending today or yesterday. No guilt: a missed day never shows a zero. */
export function streak(logs: Log[], today: string): { run: number; thisWeek: number; goodThisMonth: number } {
  const dates = new Set(logs.map((l) => l.date));
  let cursor = t(today);
  if (!dates.has(today)) cursor -= DAY; // today is not over yet
  let run = 0;
  while (dates.has(new Date(cursor).toISOString().slice(0, 10))) { run++; cursor -= DAY; }
  const now = t(today);
  const thisWeek = [...dates].filter((d) => t(d) > now - 7 * DAY && t(d) <= now).length;
  const month = new Map<string, number>();
  logs.filter((l) => t(l.date) > now - 30 * DAY && t(l.date) <= now).forEach((l) => month.set(l.date, Math.max(month.get(l.date) ?? 0, l.pain)));
  const goodThisMonth = [...month.values()].filter((p) => p <= 2).length;
  return { run, thisWeek, goodThisMonth };
}
