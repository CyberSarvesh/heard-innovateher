import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

const css = readFileSync(path.resolve(__dirname, "../app/globals.css"), "utf8");
const block = (sel: RegExp) => {
  const m = css.match(sel)!;
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((x) => [x[1], x[2]]));
};
const light = block(/:root\s*\{([^}]*)\}/);
const dark = block(/\[data-theme="dark"\]\s*\{([^}]*)\}/);

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [text token, background token, minimum ratio, what it is]
const PAIRS: [string, string, number, string][] = [
  ["ink", "bg", 4.5, "body text on page"],
  ["ink", "surface", 4.5, "body text on cards"],
  ["ink-muted", "bg", 4.5, "secondary text on page"],
  ["ink-muted", "surface", 4.5, "secondary text on cards"],
  ["primary", "bg", 4.5, "links on page"],
  ["primary", "surface", 4.5, "links on cards"],
  ["bg", "primary", 4.5, "button text"],
  // Terracotta is the brand colour from the spec. It is used for graphics, icons and the wordmark dot, never for small body text.
  ["accent", "surface", 2.9, "accent graphics (not small text)"],
];

for (const [name, t] of [["light", light], ["dark", dark]] as const) {
  describe(`${name} theme contrast`, () => {
    it("defines every token", () => ["bg", "surface", "ink", "ink-muted", "primary", "accent", "calm", "sun", "line"].forEach((k) => expect(t[k], k).toBeTruthy()));
    PAIRS.forEach(([fg, bg, min, what]) => it(`${what} (${fg} on ${bg}) is at least ${min}:1`, () => expect(ratio(t[fg], t[bg]), `${t[fg]} on ${t[bg]}`).toBeGreaterThanOrEqual(min)));
  });
}
