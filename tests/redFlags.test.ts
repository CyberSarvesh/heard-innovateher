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

describe("red flags: negations and everyday phrasing", () => {
  it("period started hours ago is not heavy bleeding", () => expect(f("my period started 2 hours ago")).toEqual([]));
  it("long nap on period is not heavy bleeding", () => expect(f("slept 12 hours, period cramps all day")).toEqual([]));
  it("no fever", () => expect(f("bad cramps but no fever", 7)).toEqual([]));
  it("definitely not pregnant", () => expect(f("definitely not pregnant, just cramps", 8)).toEqual([]));
  it("didn't faint", () => expect(f("felt awful but didn't faint")).toEqual([]));
  it("still catches a later, real mention", () => expect(f("no fever yesterday. today I have a fever", 7)).toContain("pain_fever"));
  it("changing hourly", () => expect(f("changing my tampon every hour")).toContain("heavy_bleeding"));
  it("going through a pad an hour", () => expect(f("going through a pad an hour")).toContain("heavy_bleeding"));
  it("curly apostrophe from a phone", () => expect(f("I don’t want to be here")).toContain("self_harm"));
});

describe("red flags: words that only look like negation", () => {
  it("couldn't stop soaking", () => expect(f("couldn't stop soaking through pads")).toContain("heavy_bleeding"));
  it("would not stop soaking", () => expect(f("it would not stop soaking through my pad")).toContain("heavy_bleeding"));
  it("can't stop passing out", () => expect(f("can't stop passing out")).toContain("fainting"));
  it("not sure I fainted", () => expect(f("not sure I fainted")).toContain("fainting"));
  it("never soaked this fast", () => expect(f("I've never soaked through a pad this fast")).toContain("heavy_bleeding"));
  it("an hour ago is a time, not a rate", () => expect(f("period started an hour ago, changed my pad")).toEqual([]));
});
