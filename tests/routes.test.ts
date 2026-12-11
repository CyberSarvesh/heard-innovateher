import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "..", "app", "app");
const routes = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

describe("routes", () => {
  it("finds the app pages", () => expect(routes.length).toBeGreaterThanOrEqual(7));
  for (const r of routes) {
    it(`${r} has its own title`, () => {
      const f = join(root, r, "layout.tsx");
      expect(existsSync(f)).toBe(true);
      expect(readFileSync(f, "utf8")).toMatch(/title: ".+ \| Heard"/);
    });
  }
  it("offline shell lists every page", () => {
    const sw = readFileSync(join(__dirname, "..", "public", "sw.js"), "utf8");
    for (const r of routes) expect(sw).toContain(`"/app/${r}"`);
  });
});
