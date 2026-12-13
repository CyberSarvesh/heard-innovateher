// Deterministic safety checks. No AI involved.
import type { Bleeding } from "./types";
import { says } from "./says";

export type RedFlagInput = { note?: string; pain: number; bleeding: Bleeding };

export const RED_FLAG_MESSAGES: Record<string, string> = {
  heavy_bleeding: "You may be bleeding very heavily. Please seek urgent medical care or call your local emergency number.",
  fainting: "Fainting can be serious. Please get urgent medical care or call your local emergency number.",
  sudden_severe_pain: "Sudden, severe pain needs urgent care. Please call your local emergency number or go to emergency care.",
  pain_fever: "Pain with a fever is worth urgent medical attention. Please contact a doctor or emergency service today.",
  pregnancy_severe_pain: "Severe pain with a possible pregnancy needs urgent care. Please call your local emergency number.",
  self_harm: "You are not alone. If you are thinking of harming yourself, please reach out to someone now. You can find a free helpline in your country at findahelpline.com.",
};

const SOAKED = /\bsoak(ed|ing|s)?\s+(through\s+)?((a|an|my|the|one|two|\d+)\s+)?(\w+\s+)?(pad|tampon)s?\b/;
const HOURLY = /\b(every|each|an|per)\s+(1\s*|one\s+|2\s*|two\s+)?(hour|hr)s?\b(?!\s+ago)|\bhourly\b/;
// "Hourly" only matters next to changing, soaking or filling a pad or tampon.
const CHANGING = /\b(soak\w*|chang\w*|fill\w*|go(ing|es)? through|went through|bleeding through)\b/;
const PRODUCT = /\b(pads?|tampons?|cups?|bleed(ing)?|blood)\b/;

export function checkRedFlags({ note = "", pain, bleeding }: RedFlagInput): string[] {
  // Phone keyboards type curly apostrophes, so "don’t" must read like "don't".
  const t = note.toLowerCase().replace(/[‘’]/g, "'");
  const flags: string[] = [];
  if (
    says(t, SOAKED) ||
    (says(t, HOURLY) && CHANGING.test(t) && PRODUCT.test(t)) ||
    (bleeding === "heavy" && says(t, /\b(soak\w*|flood\w*|clots?)\b/))
  ) flags.push("heavy_bleeding");
  if (says(t, /\b(faint(ed|ing)?|passed out|passing out|blacked out)\b/)) flags.push("fainting");
  if (pain >= 9 && says(t, /\bsudden(ly)?\b/)) flags.push("sudden_severe_pain");
  if (pain >= 6 && says(t, /\bfever(ish)?\b|\bhigh temperature\b/)) flags.push("pain_fever");
  if (pain >= 7 && (says(t, /\bpregnan(t|cy)\b/) || /missed (my )?period and (a )?positive test/.test(t))) flags.push("pregnancy_severe_pain");
  // Deliberately no negation check here: for self-harm, a false alarm is far cheaper than a miss.
  if (/(kill(ing)? myself|end(ing)? (my life|it all)|want(ed)? to die|wanna die|hurt(ing)? myself|harm(ing)? myself|suicid|self[- ]harm|don'?t want to (be here|live|wake up))/.test(t)) flags.push("self_harm");
  return flags;
}
