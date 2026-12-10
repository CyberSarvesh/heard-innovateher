import { describe, it, expect } from "vitest";
import { reportCard, streak } from "../lib/stats";
import type { Log } from "../lib/types";

const L = (date: string, pain: number): Log => ({ id: date + pain, date, feeling: 3, pain, energy: 3, bleeding: "none", symptoms: [], redFlags: [], createdAt: 0 });
const days = (from: string, n: number, pain: (i: number) => number) =>
  Array.from({ length: n }, (_, i) => L(new Date(Date.parse(from + "T00:00:00Z") + i * 86400000).toISOString().slice(0, 10), pain(i)));

describe("report card", () => {
  it("is empty with no logs", () => expect(reportCard([])).toEqual([]));
  it("counts high pain days once per day", () => {
    const logs = [L("2026-03-01", 8), L("2026-03-01", 9), L("2026-03-02", 3)];
    const c = reportCard(logs);
    expect(c.find((x) => x.id === "high")?.big).toBe("1");
    expect(c.find((x) => x.id === "worst")?.big).toBe("9/10");
  });
  it("counts good days", () => expect(reportCard([L("2026-03-01", 0), L("2026-03-02", 2), L("2026-03-03", 3)]).find((x) => x.id === "good")?.big).toBe("2"));
  it("shows a trend only with enough days in both windows", () => {
    expect(reportCard(days("2026-01-01", 10, () => 3)).some((x) => x.id === "trend")).toBe(false);
    expect(reportCard(days("2026-01-01", 60, (i) => (i < 30 ? 2 : 6))).find((x) => x.id === "trend")?.big).toBe("+4");
  });
});

describe("streak", () => {
  it("counts a run ending today", () => expect(streak(days("2026-03-08", 3, () => 3), "2026-03-10").run).toBe(3));
  it("keeps the run alive if today is not logged yet", () => expect(streak(days("2026-03-08", 2, () => 3), "2026-03-10").run).toBe(2));
  it("resets after a missed day", () => expect(streak([L("2026-03-05", 3)], "2026-03-10").run).toBe(0));
  it("counts logged days this week", () => expect(streak(days("2026-03-01", 10, () => 3), "2026-03-10").thisWeek).toBe(7));
  it("counts good days this month", () => expect(streak([L("2026-03-09", 1), L("2026-03-10", 6)], "2026-03-10").goodThisMonth).toBe(1));
});
