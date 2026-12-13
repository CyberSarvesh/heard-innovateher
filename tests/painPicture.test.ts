import { describe, it, expect } from "vitest";
import { painDays, ownWords, painBars, PLOT } from "../lib/painPicture";
import type { Log } from "../lib/types";

const log = (date: string, pain: number, note?: string, redFlags: string[] = []): Log => ({
  id: date + pain + note, date, pain, note, redFlags, feeling: 3, energy: 3, bleeding: "none", symptoms: [], createdAt: 0,
});

describe("pain picture", () => {
  const days = painDays([log("2026-03-01", 2), log("2026-03-01", 8), log("2026-03-03", 0)], [{ id: "c", startDate: "2026-03-01" }], "2026-03-04");
  it("has one slot per day with the worst pain, and gaps stay empty", () => expect(days.map((d) => d.pain)).toEqual([8, null, 0, null]));
  it("marks period starts", () => expect(days.map((d) => d.periodStart)).toEqual([true, false, false, false]));
  it("shows pain 0 as a sliver and no log as nothing", () => expect(painBars(days).map((b) => b.h > 0)).toEqual([true, false, true, false]));
  it("stays inside the plot", () => painBars(days).forEach((b) => expect(b.x + b.w).toBeLessThanOrEqual(PLOT.w)));
});

describe("own words", () => {
  it("takes the worst days in date order, without repeats", () =>
    expect(ownWords([log("2026-03-01", 6, "sore"), log("2026-03-02", 9, "bad"), log("2026-03-03", 8, "bad"), log("2026-03-04", 2, "fine")]).map((q) => q.text)).toEqual(["sore", "bad"]));
  it("never prints a self-harm note", () => expect(ownWords([log("2026-03-01", 9, "x", ["self_harm"])])).toEqual([]));
});
