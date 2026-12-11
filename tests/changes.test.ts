import { describe, it, expect } from "vitest";
import { symptomChanges } from "../lib/changes";
import type { Log } from "../lib/types";

const day = (n: number) => new Date(Date.UTC(2026, 5, 1) + n * 86400000).toISOString().slice(0, 10);
const log = (n: number, names: string[]) => ({ id: String(n), date: day(n), pain: 3, feeling: 3, energy: 3, bleeding: "none", symptoms: names.map((name) => ({ name, confidence: 1 })), redFlags: [], createdAt: 0 }) as unknown as Log;

describe("symptomChanges", () => {
  it("is empty without logs", () => expect(symptomChanges([])).toEqual([]));
  it("finds a new symptom", () => {
    const logs = [log(0, ["fatigue"]), ...[60, 61, 62, 63].map((n) => log(n, ["headache"]))];
    expect(symptomChanges(logs)[0]).toMatchObject({ name: "headache", kind: "new", now: 4, before: 0 });
  });
  it("finds a symptom that went away", () => {
    const logs = [...[0, 1, 2, 3].map((n) => log(n, ["cramps"])), log(60, ["fatigue"])];
    expect(symptomChanges(logs).find((c) => c.name === "cramps")?.kind).toBe("gone");
  });
  it("ignores small moves", () => {
    const logs = [log(0, ["cramps"]), log(1, ["cramps"]), log(60, ["cramps"])];
    expect(symptomChanges(logs)).toEqual([]);
  });
  it("says more and less", () => {
    const logs = [log(10, ["nausea"]), ...[4, 5, 6, 7, 8].map((n) => log(n, ["bloating"])), ...[35, 36, 37, 38, 39].map((n) => log(n, ["nausea"])), log(40, ["bloating"]), log(62, [])];
    const c = symptomChanges(logs);
    expect(c.find((x) => x.name === "nausea")?.kind).toBe("more");
    expect(c.find((x) => x.name === "bloating")?.kind).toBe("less");
  });
});