// Guard for AI rewording: a rewrite is kept only if every fact in it is unchanged.
const numbers = (t: string) => (t.match(/\d+(\.\d+)?/g) ?? []).sort().join(",");
const SIDES = ["left", "right"];

export function safeRewrite(original: string, rewrite: unknown, symptomNames: string[] = []): string {
  if (typeof rewrite !== "string" || !rewrite.trim() || rewrite.length > original.length * 2 + 80) return original;
  const a = original.toLowerCase(), b = rewrite.toLowerCase();
  if (numbers(original) !== numbers(rewrite)) return original; // none changed, dropped or added
  const kept = [...SIDES, ...symptomNames].every((w) => a.includes(w.toLowerCase()) === b.includes(w.toLowerCase()));
  return kept ? rewrite : original;
}
