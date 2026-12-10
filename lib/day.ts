import type { Log, Cycle } from "./types";
import { cycleDay } from "./insights";

export type DayDetail = {
  date: string;
  cycleDay?: number; // 1 = first day of period
  logs: Log[];
  maxPain: number | null;
  symptoms: string[];
  bleeding: string | null;
};

const ORDER = ["none", "spotting", "light", "medium", "heavy"];

export function dayDetail(logs: Log[], cycles: Cycle[], date: string): DayDetail {
  const day = logs.filter((l) => l.date === date).sort((a, b) => a.createdAt - b.createdAt);
  const cd = cycleDay(date, cycles);
  return {
    date,
    cycleDay: cd == null ? undefined : cd + 1,
    logs: day,
    maxPain: day.length ? Math.max(...day.map((l) => l.pain)) : null,
    symptoms: [...new Set(day.flatMap((l) => l.symptoms.map((s) => s.name)))],
    bleeding: day.length ? day.map((l) => l.bleeding).sort((a, b) => ORDER.indexOf(b) - ORDER.indexOf(a))[0] : null,
  };
}
