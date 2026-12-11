import { describe, it, expect } from "vitest";
import { dictForTest, tr } from "../lib/i18n";

describe("i18n", () => {
  it("Hindi has every English key", () => expect(Object.keys(dictForTest.hi).sort()).toEqual(Object.keys(dictForTest.en).sort()));
  it("no Hindi string is empty except the allowed prefix", () => {
    for (const [k, v] of Object.entries(dictForTest.hi)) if (k !== "today.pre") expect(v.length, k).toBeGreaterThan(0);
  });
  it("looks up each language", () => { expect(tr("today.save", "en")).toBe("Save log"); expect(tr("today.save", "hi")).toBe("लॉग सहेजें"); });
});
