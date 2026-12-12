import { describe, it, expect } from "vitest";
import { localExtract } from "../lib/extract";

const names = (n: string) => localExtract(n).symptoms.map((s) => s.name);
const side = (n: string) => localExtract(n).symptoms.find((s) => s.name === "pelvic pain")?.side;

describe("offline tagging", () => {
  it("tags a typical note", () => {
    const x = localExtract("cramps again, worse on the left, skipped chem lab");
    expect(x.symptoms).toMatchObject([{ name: "pelvic pain", side: "left" }]);
    expect(x.impact?.missedSchool).toBe(true);
  });
  it("respects no and not", () => expect(names("no cramps today, not tired at all")).toEqual([]));
  it("does not read 'came back' as back pain", () => expect(names("came back from class, fine")).toEqual([]));
  it("finds real back pain", () => expect(names("my lower back is killing me")).toEqual(["lower back pain"]));
  it("does not read 'left early' as a side", () => expect(side("cramps, left class early")).toBeUndefined());
  it("finds the right side", () => expect(side("cramping on my right")).toBe("right"));
});
