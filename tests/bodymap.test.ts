import { describe, it, expect } from "vitest";
import { buildDemoData } from "../lib/demoData";
import { collectSpots } from "../lib/bodySpots";

describe("body map spots", () => {
  const { logs } = buildDemoData();
  const spots = collectSpots(logs);
  it("ranks left pelvis first", () => {
    expect(spots[0].area).toBe("pelvis");
    expect(spots[0].side).toBe("left");
  });
  it("counts days and averages severity", () => {
    spots.forEach((s) => { expect(s.n).toBeGreaterThan(0); expect(s.sev).toBeGreaterThanOrEqual(0); expect(s.sev).toBeLessThanOrEqual(10); });
  });
  it("keeps lower back on its own spot", () => expect(spots.some((s) => s.area === "lower_back")).toBe(true));
  it("returns nothing for no logs", () => expect(collectSpots([])).toEqual([]));
  it("treats side 'both' as no side", () => expect(spots.find((s) => s.area === "lower_back")?.side).toBeUndefined());
});

describe("body map counts days", () => {
  it("counts one day once, even with two symptoms or two entries in the same spot", () => {
    const entry = (id: string, severity: number) => ({
      id, date: "2026-03-01", feeling: 3 as const, pain: severity, energy: 3 as const, bleeding: "none" as const, redFlags: [], createdAt: 0,
      symptoms: [{ name: "pelvic pain", bodyArea: "pelvis" as const, severity, confidence: 1 }, { name: "pain during exercise", bodyArea: "pelvis" as const, severity: 4, confidence: 1 }],
    });
    expect(collectSpots([entry("a", 8), entry("b", 6)])[0]).toMatchObject({ n: 1, sev: 8 });
  });
});
