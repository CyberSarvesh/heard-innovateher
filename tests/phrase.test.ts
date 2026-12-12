import { describe, it, expect } from "vitest";
import { safeRewrite } from "../lib/phrase";

const fact = "Pelvic pain was on the left side in 5 of 6 entries that noted a side.";
const names = ["pelvic pain", "bloating"];
const keep = (r: string) => safeRewrite(fact, r, names);

describe("AI rewording guard", () => {
  it("accepts a faithful rewrite", () => {
    const r = "Your pelvic pain was on the left in 5 of 6 entries with a side.";
    expect(keep(r)).toBe(r);
  });
  it("rejects a changed number", () => expect(keep("Pelvic pain was on the left in 5 of 16 entries.")).toBe(fact));
  it("rejects an added number", () => expect(keep("Pelvic pain was on the left in 5 of 6 entries, a 90% rate.")).toBe(fact));
  it("rejects a switched side", () => expect(keep("Pelvic pain was on the right in 5 of 6 entries.")).toBe(fact));
  it("rejects a dropped symptom", () => expect(keep("It was on the left in 5 of 6 entries.")).toBe(fact));
  it("rejects a new symptom", () => expect(keep("Pelvic pain and bloating were on the left in 5 of 6 entries.")).toBe(fact));
  it("rejects junk", () => expect(keep(undefined as unknown as string)).toBe(fact));
});
