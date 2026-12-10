import { describe, it, expect } from "vitest";
import { dayDetail } from "../lib/day";
import { buildDemoData } from "../lib/demoData";

const { logs, cycles } = buildDemoData();

describe("day detail", () => {
  const worst = [...logs].sort((a, b) => b.pain - a.pain)[0];
  const d = dayDetail(logs, cycles, worst.date);
  it("finds the logs for that date", () => { expect(d.logs.length).toBeGreaterThan(0); d.logs.forEach((l) => expect(l.date).toBe(worst.date)); });
  it("reports the highest pain of the day", () => expect(d.maxPain).toBe(worst.pain));
  it("lists each symptom once", () => expect(new Set(d.symptoms).size).toBe(d.symptoms.length));
  it("gives a cycle day of 1 or more", () => expect(d.cycleDay).toBeGreaterThanOrEqual(1));
  it("handles a day with no logs", () => {
    const e = dayDetail(logs, cycles, "1999-01-01");
    expect(e.logs).toEqual([]);
    expect(e.maxPain).toBeNull();
    expect(e.bleeding).toBeNull();
    expect(e.cycleDay).toBeUndefined();
  });
  it("picks the heaviest bleeding of the day", () => {
    const l = { ...logs[0], id: "a", bleeding: "light" as const }, m = { ...logs[0], id: "b", bleeding: "heavy" as const };
    expect(dayDetail([l, m], cycles, logs[0].date).bleeding).toBe("heavy");
  });
});
