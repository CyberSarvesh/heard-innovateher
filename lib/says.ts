// A term right after "no", "not", "never", "without" or "n't" does not count: "no fever", "didn't faint".
const NEGATED = /\b(no|not|never|without)\b|n't\b/;

/** True if `re` appears at least once without a negation in the few words just before it. */
export function says(t: string, re: RegExp): boolean {
  for (const m of t.matchAll(new RegExp(re.source, "g"))) {
    const before = t.slice(0, m.index).split(/[.,;!?]|\bbut\b/).pop()!.trim().split(/\s+/).slice(-3).join(" ");
    if (!NEGATED.test(before)) return true;
  }
  return false;
}
