// Deterministic safety checks. No AI involved.
import type { Bleeding } from "./types";

export type RedFlagInput = { note?: string; pain: number; bleeding: Bleeding };

export const RED_FLAG_MESSAGES: Record<string, string> = {
  heavy_bleeding: "You may be bleeding very heavily. Please seek urgent medical care or call your local emergency number.",
  fainting: "Fainting can be serious. Please get urgent medical care or call your local emergency number.",
  sudden_severe_pain: "Sudden, severe pain needs urgent care. Please call your local emergency number or go to emergency care.",
  pain_fever: "Pain with a fever is worth urgent medical attention. Please contact a doctor or emergency service today.",
  pregnancy_severe_pain: "Severe pain with a possible pregnancy needs urgent care. Please call your local emergency number.",
  self_harm: "You are not alone. If you are thinking of harming yourself, please reach out to someone now. You can find a free helpline in your country at findahelpline.com.",
};

const has = (t: string, re: RegExp) => re.test(t);

export function checkRedFlags({ note = "", pain, bleeding }: RedFlagInput): string[] {
  const t = note.toLowerCase();
  const flags: string[] = [];
  const hourly = /(every|each)\s+(hour|1\s*hour|hr)|hourly|(1|one|2|two)\+?\s*hours?/;
  const bleedWord = /\b(pad|pads|tampon|tampons|bleed(ing)?|period|flow|blood)\b/;
  if (
    has(t, /soak(ed|ing)?\s+(through\s+)?(a\s+|my\s+)?(pad|tampon)/) ||
    (has(t, hourly) && has(t, bleedWord)) ||
    (bleeding === "heavy" && has(t, /soak|flood|clots/))
  ) flags.push("heavy_bleeding");
  if (has(t, /\b(faint(ed|ing)?|passed out|blacked out)\b/)) flags.push("fainting");
  if (pain >= 9 && has(t, /\bsudden(ly)?\b/)) flags.push("sudden_severe_pain");
  if (pain >= 6 && has(t, /\bfever\b|high temperature/)) flags.push("pain_fever");
  if (pain >= 7 && has(t, /pregnan|missed (my )?period and (a )?positive test/)) flags.push("pregnancy_severe_pain");
  if (has(t, /(kill myself|end my life|want to die|hurt myself|harm myself|suicid|self[- ]harm|don'?t want to be here)/)) flags.push("self_harm");
  return flags;
}
