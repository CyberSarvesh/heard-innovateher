import { describe, it, expect } from "vitest";
import { SCENARIOS, score, maxScore, verdict, strongLines } from "../lib/practice";

describe("practice scenarios", () => {
  it("has 3 scenarios of 3 rounds", () => { expect(SCENARIOS).toHaveLength(3); SCENARIOS.forEach((s) => expect(s.rounds).toHaveLength(3)); });
  it("every round has exactly one strong, one ok and one weak option", () => {
    SCENARIOS.forEach((s) => s.rounds.forEach((r) => {
      expect(r.options).toHaveLength(3);
      expect(r.options.filter((x) => x.q === "strong")).toHaveLength(1);
      expect(r.options.filter((x) => x.q === "ok")).toHaveLength(1);
      expect(r.options.filter((x) => x.q === "weak")).toHaveLength(1);
    }));
  });
  it("every option explains itself", () => SCENARIOS.forEach((s) => s.rounds.forEach((r) => r.options.forEach((x) => expect(x.why.length).toBeGreaterThan(15)))));
  it("the strong answer is not always in the same slot", () => {
    const slots = new Set(SCENARIOS.flatMap((s) => s.rounds.map((r) => r.options.findIndex((x) => x.q === "strong"))));
    expect(slots.size).toBeGreaterThan(1);
  });
  it("no scenario gives medical diagnoses", () => {
    const all = JSON.stringify(SCENARIOS).toLowerCase();
    expect(all).not.toMatch(/you have (endometriosis|pcos)|diagnos(e|ed) (you|me) with/);
  });
});

describe("scoring", () => {
  it("scores 2, 1, 0", () => expect(score(["strong", "ok", "weak"])).toBe(3));
  it("max is 2 per round", () => expect(maxScore(SCENARIOS[0])).toBe(6));
  it("top score is Ready, bottom is Keep practising", () => {
    expect(verdict(6, 6).title).toBe("Ready to be heard");
    expect(verdict(0, 6).title).toBe("Keep practising");
    expect(verdict(4, 6).title).toBe("Getting there");
  });
  it("does not divide by zero", () => expect(verdict(0, 0).title).toBe("Keep practising"));
  it("returns one strong line per round", () => expect(strongLines(SCENARIOS[1])).toHaveLength(3));
});
