import { cycleColumns } from "../lib/heatmap";
import { describe, it, expect } from "vitest";
import { band, heatSummary } from "../lib/heatmap";
import { phaseForDay } from "../lib/cycle";
import type { Log } from "../lib/types";

const cy = (d: string) => ({ id: d, startDate: d });
const log = (date: string, pain: number) => ({ id: date, date, pain, feeling: 3, energy: 3, bleeding: "none", symptoms: [], redFlags: [], createdAt: 0 }) as unknown as Log;

describe("heatmap bands", () => {
  it("no log", () => expect(band(undefined).key).toBe("none"));
  it("pain 0 and 1 are calm", () => { expect(band(0).key).toBe("calm"); expect(band(1).key).toBe("calm"); });
  it("2 and 3 are mild", () => { expect(band(2).key).toBe("mild"); expect(band(3).key).toBe("mild"); });
  it("4 to 7 are hard", () => { expect(band(4).key).toBe("hard"); expect(band(7).key).toBe("hard"); });
  it("8 and up are severe", () => expect(band(8).key).toBe("severe"));
});

describe("phaseForDay", () => {
  it("first days are period", () => expect(phaseForDay(3, 28)).toBe("period"));
  it("day 14 of 28 is the ovulation window", () => expect(phaseForDay(14, 28)).toBe("ovulation window"));
  it("day 25 of 28 is luteal", () => expect(phaseForDay(25, 28)).toBe("luteal"));
});

describe("heatSummary", () => {
  const cycles = [cy("2026-01-01"), cy("2026-01-29")];
  it("returns null with no cycles", () => expect(heatSummary([log("2026-01-02", 6)], [])).toBeNull());
  it("returns null when pain is always low", () => expect(heatSummary([log("2026-01-02", 1)], cycles)).toBeNull());
  it("finds the worst day across cycles", () => {
    const s = heatSummary([log("2026-01-02", 4), log("2026-01-30", 8), log("2026-01-05", 3)], cycles);
    expect(s?.peakDay).toBe(2);
    expect(s?.avg).toBe(6);
    expect(s?.phase).toBe("period");
  });
  it("ignores logs before the first cycle", () => expect(heatSummary([log("2025-12-30", 9)], cycles)).toBeNull());
});

describe("heatmap width", () => {
  const at = (...d: string[]) => d.map((startDate, i) => ({ id: `${i}`, startDate }));
  it("fits a 35-day cycle", () => expect(cycleColumns([], at("2026-01-01", "2026-02-05"))).toBe(35));
  it("does not stretch for a missed period entry", () => expect(cycleColumns([], at("2026-01-01", "2026-03-20"))).toBe(28));
});
