import { describe, it, expect } from "vitest";
import { renderToBuffer } from "@react-pdf/renderer";
import { buildDemoData } from "../lib/demoData";
import { buildBrief } from "../lib/brief";
import { BriefPdf } from "../components/BriefPdf";

describe("brief pdf", () => {
  it("renders a real PDF file", async () => {
    const { logs, cycles } = buildDemoData();
    const b = buildBrief(logs, cycles, { from: "2000-01-01", to: "2999-01-01", reason: "Painful periods", tried: "ibuprofen", concern: "Why so severe" });
    const buf = await renderToBuffer(<BriefPdf b={b} />);
    expect(buf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(buf.length).toBeGreaterThan(2000);
    expect((buf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length).toBe(1);
  });
});

