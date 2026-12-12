import { describe, it, expect } from "vitest";
import { parseBackup } from "../lib/backup";
import { buildDemoData } from "../lib/demoData";

describe("backup files", () => {
  it("reads back what export writes", () => {
    const data = buildDemoData();
    expect(parseBackup(JSON.stringify({ ...data, savedScripts: ["d1"] }))?.logs).toHaveLength(data.logs.length);
  });
  it("accepts an older export with no saved scripts", () => expect(parseBackup('{"logs":[],"cycles":[]}')?.savedScripts).toEqual([]));
  it("rejects other files", () => {
    expect(parseBackup("not json")).toBeNull();
    expect(parseBackup('{"logs":[{"id":1}],"cycles":[]}')).toBeNull();
  });
});
