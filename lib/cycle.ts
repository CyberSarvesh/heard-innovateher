import type { Cycle } from "./types";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();

export type Phase = "period" | "follicular" | "ovulation window" | "luteal";
export type CycleInfo = { day: number; length: number; phase: Phase; daysToNext: number; estimated: boolean };

/** Average cycle length from period start dates. Falls back to 28 and ignores odd gaps. */
export function averageLength(cycles: Cycle[]): { length: number; estimated: boolean } {
  const s = cycles.map((c) => t(c.startDate)).sort((a, b) => a - b);
  const gaps = s.slice(1).map((x, i) => Math.round((x - s[i]) / DAY)).filter((g) => g >= 18 && g <= 60);
  if (!gaps.length) return { length: 28, estimated: true };
  return { length: Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length), estimated: false };
}

/** Shortest and longest recent cycle, so the screen can show a range instead of one sure number. */
export function lengthRange(cycles: Cycle[]): { min: number; max: number } | null {
  const s = cycles.map((c) => t(c.startDate)).sort((a, b) => a - b);
  const gaps = s.slice(1).map((x, i) => Math.round((x - s[i]) / DAY)).filter((g) => g >= 18 && g <= 60);
  if (gaps.length < 2) return null;
  return { min: Math.min(...gaps), max: Math.max(...gaps) };
}

/** Phase for a cycle day (day 1 = first day of period). */
export function phaseForDay(day: number, length: number): Phase {
  const ovulation = length - 14;
  return day <= 5 ? "period" : day >= ovulation - 1 && day <= ovulation + 1 ? "ovulation window" : day < ovulation - 1 ? "follicular" : "luteal";
}

export function cycleInfo(cycles: Cycle[], today: string): CycleInfo | null {
  const starts = cycles.map((c) => t(c.startDate)).sort((a, b) => a - b);
  const now = t(today);
  const last = [...starts].reverse().find((s) => s <= now);
  if (last === undefined) return null;
  const { length, estimated } = averageLength(cycles);
  const day = Math.round((now - last) / DAY) + 1; // day 1 = first day of period
  const phase = phaseForDay(day, length);
  return { day, length, phase, daysToNext: length - day + 1, estimated };
}
