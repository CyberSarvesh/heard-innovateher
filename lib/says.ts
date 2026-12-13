// Only a plain denial right before a term counts: "no fever", "not pregnant", "didn't faint".
// "can't", "couldn't", "never" and "won't" are left out on purpose: "couldn't stop soaking" is an alarm.
const NEGATED = /\b(no|not|without|didn't|don't|doesn't|isn't|wasn't|haven't|hasn't)\b/;

/** True if `re` appears at least once without a negation in the two words just before it. */
export function says(t: string, re: RegExp): boolean {
  for (const m of t.matchAll(new RegExp(re.source, "g"))) {
    const before = t.slice(0, m.index).split(/[.,;!?]|\bbut\b/).pop()!.trim().split(/\s+/).slice(-2).join(" ");
    if (!NEGATED.test(before) || /\bstop(ped)?\b/.test(before)) return true;
  }
  return false;
}
