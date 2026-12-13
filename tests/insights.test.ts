import { describe, it, expect } from "vitest";
import { buildDemoData } from "../lib/demoData";
import { computeFacts, symptomStats, daysAffected, cycleAlignment } from "../lib/insights";

const { logs, cycles } = buildDemoData();

describe("demo data", () => {
  it("has about 70 logs over 3 cycles", () => {
    expect(cycles).toHaveLength(3);
    expect(logs.length).toBeGreaterThan(55);
    expect(logs.length).toBeLessThan(95);
  });
  it("has exactly 4 missed school days", () => expect(daysAffected(logs).school).toBe(4));
  it("has pain 7+ around period start", () => expect(logs.filter((l) => l.pain >= 7).length).toBeGreaterThan(8));
  it("log dates are valid and unique ids", () => {
    expect(new Set(logs.map((l) => l.id)).size).toBe(logs.length);
    logs.forEach((l) => expect(l.date).toMatch(/^\d{4}-\d{2}-\d{2}$/));
  });
});

describe("insights", () => {
  it("pelvic pain is the top symptom", () => expect(symptomStats(logs)[0].name).toBe("pelvic pain"));
  it("pelvic pain lines up with the cycle", () => {
    const a = cycleAlignment(logs, cycles, "pelvic pain");
    expect(a.total).toBeGreaterThanOrEqual(2);
    expect(a.hit / a.total).toBeGreaterThanOrEqual(0.6);
  });
  it("makes 3 to 5 facts", () => {
    const n = computeFacts(logs, cycles).length;
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(5);
  });
  it("makes no facts with no logs", () => expect(computeFacts([], [])).toEqual([]));
  it("does not claim a cycle pattern for a rare symptom", () => {
    const rare = logs.map((l) => ({ ...l, symptoms: [] }));
    expect(computeFacts(rare, cycles).some((f) => f.id.startsWith("align"))).toBe(false);
  });
});

describe("counts are days, not entries", () => {
  const entry = (id: string, pain: number) => ({
    id, date: "2026-03-01", feeling: 3 as const, pain, energy: 3 as const, bleeding: "none" as const,
    symptoms: [{ name: "pelvic pain", severity: pain, confidence: 1 }], impact: { missedSchool: true }, redFlags: [], createdAt: 1,
  });
  const two = [entry("a", 8), entry("b", 9)];

  it("counts one symptom day and keeps the worst severity", () =>
    expect(symptomStats(two)[0]).toMatchObject({ days: 1, maxSeverity: 9, avgSeverity: 9 }));
  it("counts one missed school day", () => expect(daysAffected(two).school).toBe(1));
  it("says 1 of 1 logged days", () => expect(computeFacts(two, []).find((f) => f.id === "high")?.text).toContain("on 1 of 1 logged days"));
});
