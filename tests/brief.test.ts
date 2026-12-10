import { describe, it, expect } from "vitest";
import { buildDemoData } from "../lib/demoData";
import { buildBrief, briefText, FOOTER } from "../lib/brief";

const { logs, cycles } = buildDemoData();
const all = { from: "2000-01-01", to: "2999-01-01", reason: "Painful periods", tried: "ibuprofen", concern: "Why so severe" };

describe("brief", () => {
  const b = buildBrief(logs, cycles, all);
  it("always carries the not-a-diagnosis footer", () => { expect(b.footer).toBe(FOOTER); expect(briefText(b)).toContain("Not a diagnosis"); });
  it("lists top symptoms with numbers from the logs", () => { expect(b.stats[0].name).toBe("pelvic pain"); expect(b.stats[0].days).toBeGreaterThan(10); });
  it("has between 3 and 8 questions", () => { expect(b.questions.length).toBeGreaterThanOrEqual(3); expect(b.questions.length).toBeLessThanOrEqual(8); });
  it("uses what the user has tried in a question", () => expect(b.questions.some((q) => q.includes("ibuprofen"))).toBe(true));
  it("reports 4 missed school days", () => expect(b.impact.school).toBe(4));
  it("only counts logs inside the date range", () => {
    const empty = buildBrief(logs, cycles, { ...all, from: "1990-01-01", to: "1990-02-01" });
    expect(empty.daysLogged).toBe(0);
    expect(empty.stats).toEqual([]);
  });
  it("adds saved advocate scripts as questions", () => expect(buildBrief(logs, cycles, all, ["d3"]).questions.length).toBe(b.questions.length + 1));
  it("does not crash on empty answers", () => expect(briefText(buildBrief(logs, cycles, { ...all, reason: "", tried: "", concern: "" }))).toContain("not provided"));
  it("never states a diagnosis", () => expect(briefText(b).toLowerCase()).not.toMatch(/you have (endometriosis|pcos)|diagnosed with/));
});
