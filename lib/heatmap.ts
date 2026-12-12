import type { Cycle, Log } from "./types";
import { averageLength, phaseForDay, type Phase } from "./cycle";

export type PainBand = { key: "none" | "calm" | "mild" | "hard" | "severe"; label: string; color: string };
export const BANDS: PainBand[] = [
  { key: "none", label: "No log", color: "var(--line)" },
  { key: "calm", label: "Calm (0-1)", color: "#81b29a" },
  { key: "mild", label: "Mild (2-3)", color: "#f2cc8f" },
  { key: "hard", label: "Hard (4-7)", color: "#e07a5f" },
  { key: "severe", label: "Severe (8-10)", color: "#9e2a4f" },
];
export function band(p: number | undefined): PainBand {
  return p == null ? BANDS[0] : p >= 8 ? BANDS[4] : p >= 4 ? BANDS[3] : p >= 2 ? BANDS[2] : BANDS[1];
}

/** How many day squares a row needs: the longest cycle seen, so long cycles (common with PCOS) are not cut off. */
export function cycleColumns(logs: Log[], cycles: Cycle[]): number {
  const starts = cycles.map((c) => c.startDate).sort();
  const lengths = starts.slice(1).map((s, i) => Math.round((Date.parse(s) - Date.parse(starts[i])) / 86400000));
  const last = starts.at(-1);
  if (last) lengths.push(...logs.filter((l) => l.date >= last).map((l) => Math.round((Date.parse(l.date) - Date.parse(last)) / 86400000) + 1));
  // A gap over 45 days usually means a period start was not recorded, so it is not stretched to fit.
  return Math.max(21, averageLength(cycles).length, ...lengths.filter((n) => n <= 45));
}

export type HeatSummary = { peakDay: number; avg: number; phase: Phase; text: string } | null;

/** One plain sentence: on which cycle day pain is usually highest. Needs at least one logged day with pain 2 or more. */
export function heatSummary(logs: Log[], cycles: Cycle[]): HeatSummary {
  const starts = cycles.map((c) => c.startDate).sort();
  if (!starts.length) return null;
  const { length } = averageLength(cycles);
  const cols = cycleColumns(logs, cycles);
  const byDay = new Map<number, number[]>();
  for (const l of logs) {
    const idx = starts.filter((s) => s <= l.date).length - 1;
    if (idx < 0) continue;
    const day = Math.round((Date.parse(l.date) - Date.parse(starts[idx])) / 86400000) + 1;
    if (day < 1 || day > cols) continue;
    byDay.set(day, [...(byDay.get(day) ?? []), l.pain]);
  }
  let best: { day: number; avg: number } | null = null;
  for (const [day, ps] of byDay) {
    const avg = ps.reduce((a, b) => a + b, 0) / ps.length;
    if (!best || avg > best.avg || (avg === best.avg && day < best.day)) best = { day, avg };
  }
  if (!best || best.avg < 2) return null;
  const phase = phaseForDay(best.day, length);
  const avg = Math.round(best.avg * 10) / 10;
  return { peakDay: best.day, avg, phase, text: `Your pain is usually highest around day ${best.day} (${phase}), about ${avg} out of 10.` };
}
