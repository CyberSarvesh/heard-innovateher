import { describe, it, expect } from "vitest";
import { localISO, daysAgo } from "../lib/date";

describe("local calendar dates", () => {
  it("keeps the local day just after midnight", () => expect(localISO(new Date(2026, 11, 12, 0, 30))).toBe("2026-12-12"));
  it("keeps the local day just before midnight", () => expect(localISO(new Date(2026, 11, 12, 23, 30))).toBe("2026-12-12"));
  it("counts back across a month", () => expect(daysAgo(6, new Date(2026, 2, 3, 1, 0))).toBe("2026-02-25"));
});
