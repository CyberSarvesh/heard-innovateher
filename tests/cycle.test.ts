import { describe, it, expect } from "vitest";
import { averageLength, cycleInfo } from "../lib/cycle";

const cy = (d: string) => ({ id: d, startDate: d });

describe("cycle", () => {
  it("defaults to 28 with one cycle", () => expect(averageLength([cy("2026-01-01")])).toEqual({ length: 28, estimated: true }));
  it("averages gaps", () => expect(averageLength([cy("2026-01-01"), cy("2026-01-30"), cy("2026-02-27")]).length).toBe(29));
  it("ignores impossible gaps", () => expect(averageLength([cy("2026-01-01"), cy("2026-01-05"), cy("2026-02-02")]).length).toBe(28));
  it("day 1 is the start day", () => expect(cycleInfo([cy("2026-03-01")], "2026-03-01")?.day).toBe(1));
  it("labels the first days as period", () => expect(cycleInfo([cy("2026-03-01")], "2026-03-03")?.phase).toBe("period"));
  it("labels late days as luteal", () => expect(cycleInfo([cy("2026-03-01")], "2026-03-24")?.phase).toBe("luteal"));
  it("counts days to next period", () => expect(cycleInfo([cy("2026-03-01")], "2026-03-20")?.daysToNext).toBe(9));
  it("returns null before any cycle", () => expect(cycleInfo([cy("2026-03-10")], "2026-03-01")).toBeNull());
  it("returns null with no cycles", () => expect(cycleInfo([], "2026-03-01")).toBeNull());
});
