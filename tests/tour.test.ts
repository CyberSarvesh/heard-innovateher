import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { TOUR, readStep, isValidStep } from "../lib/tour";

describe("tour", () => {
  it("has 6 steps with unique ids", () => { expect(TOUR).toHaveLength(6); expect(new Set(TOUR.map((s) => s.id)).size).toBe(6); });
  it("every step points at a real page", () => TOUR.forEach((s) => {
    const rel = s.href === "/app" ? "app/app/page.tsx" : `app${s.href}/page.tsx`;
    expect(existsSync(path.resolve(__dirname, "..", rel)), s.href).toBe(true);
  }));
  it("keeps text short enough to read in a few seconds", () => TOUR.forEach((s) => { expect(s.text.length).toBeLessThan(260); expect(s.title.length).toBeLessThan(45); }));
  it("never claims a diagnosis", () => expect(JSON.stringify(TOUR).toLowerCase()).not.toMatch(/diagnos(e|es|ed) you|you have /));
  it("reads a saved step safely", () => {
    expect(readStep("0")).toBe(0);
    expect(readStep("5")).toBe(5);
    expect(readStep("6")).toBeNull();
    expect(readStep("-1")).toBeNull();
    expect(readStep("abc")).toBeNull();
    expect(readStep("1.5")).toBeNull();
    expect(readStep(null)).toBeNull();
  });
  it("validates step numbers", () => { expect(isValidStep(2)).toBe(true); expect(isValidStep(99)).toBe(false); });
});
