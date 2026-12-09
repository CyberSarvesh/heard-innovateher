import { describe, it, expect } from "vitest";
import { checkRedFlags } from "../lib/redFlags";

const f = (note: string, pain = 3, bleeding: "none" | "heavy" = "none") => checkRedFlags({ note, pain, bleeding });

describe("red flags: must catch", () => {
  it("heavy bleeding", () => expect(f("soaking a pad every hour", 5, "heavy")).toContain("heavy_bleeding"));
  it("fainting", () => expect(f("I fainted in the bathroom")).toContain("fainting"));
  it("passed out", () => expect(f("nearly passed out")).toContain("fainting"));
  it("sudden severe pain", () => expect(f("sudden stabbing pain", 9)).toContain("sudden_severe_pain"));
  it("pain with fever", () => expect(f("pain and a fever", 6)).toContain("pain_fever"));
  it("pregnancy with severe pain", () => expect(f("could be pregnant, terrible pain", 8)).toContain("pregnancy_severe_pain"));
  it("self harm", () => expect(f("i want to die")).toContain("self_harm"));
});

describe("red flags: must NOT catch", () => {
  it("normal cramps", () => expect(f("cramps again, worse on the left, skipped chem lab", 7)).toEqual([]));
  it("sudden but mild pain", () => expect(f("sudden twinge", 3)).toEqual([]));
  it("fever without pain", () => expect(f("had a fever last week, fine now", 2)).toEqual([]));
  it("hourly class, not bleeding", () => expect(f("had class every hour today", 2)).not.toContain("heavy_bleeding"));
  it("dying of embarrassment", () => expect(f("I was dying of laughter at lunch")).toEqual([]));
  it("pad mentioned lightly", () => expect(f("changed my pad, light flow", 2, "none")).toEqual([]));
  it("feeling faint-hearted phrase", () => expect(f("not for the fainthearted, but ok today")).toEqual([]));
});
