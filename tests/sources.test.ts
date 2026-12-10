import { describe, it, expect } from "vitest";
import { FACTS } from "../components/WhyItMatters";

describe("landing facts", () => {
  it("every fact has an https source link", () => FACTS.forEach((f) => { expect(f.href).toMatch(/^https:\/\//); expect(f.src.length).toBeGreaterThan(10); }));
  it("has three facts", () => expect(FACTS).toHaveLength(3));
});

