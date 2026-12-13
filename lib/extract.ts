import { z } from "zod";
import { says } from "./says";

export const BODY_AREAS = ["head", "chest", "abdomen", "pelvis", "lower_back", "breasts", "legs", "joints", "skin", "mind"] as const;

export const ExtractSchema = z.object({
  symptoms: z.array(z.object({
    name: z.string().min(1),
    bodyArea: z.enum(BODY_AREAS).optional().nullable().transform((v) => v ?? undefined),
    side: z.enum(["left", "right", "both"]).optional().nullable().transform((v) => v ?? undefined),
    severity: z.number().min(0).max(10).optional().nullable().transform((v) => v ?? undefined),
    triggers: z.array(z.string()).optional().nullable().transform((v) => v ?? undefined),
    confidence: z.number().min(0).max(1).default(0.7),
  })),
  impact: z.object({
    missedSchool: z.boolean().optional(), missedWork: z.boolean().optional(), cancelledPlans: z.boolean().optional(),
  }).optional(),
  clinicalSummary: z.string().optional(),
});
export type Extracted = z.infer<typeof ExtractSchema>;

export const PROMPT = (note: string) => `You are a careful medical-intake assistant. Extract symptoms from a patient's own words. Do NOT diagnose. Do NOT add symptoms that were not mentioned.
Return ONLY JSON matching this schema:
{ "symptoms": [{ "name", "bodyArea", "side", "severity", "triggers", "confidence" }],
  "impact": { "missedSchool", "missedWork", "cancelledPlans" },
  "clinicalSummary": "one sentence in neutral clinical language" }
bodyArea must be one of: ${BODY_AREAS.join(", ")}. side is left, right or both. severity is 0-10. confidence is 0-1.
Normalize names to common clinical terms (e.g., "cramps" -> "pelvic pain").
Patient text: """${note}"""`;

/** Offline keyword fallback so the demo still works with no API key. */
export function localExtract(note: string): Extracted {
  const t = note.toLowerCase().replace(/[‘’]/g, "'");
  // "left class early" and "came back" are not body sides or back pain, so both need context.
  const at = (side: string) => says(t, new RegExp(`\\b(on (the|my) ${side}|${side}[- ](side|sided|ovary|hip|pelvi\\w*|abdomen|lower)|(worse|pain|ache|hurts) ${side})\\b`));
  const side = at("left") && at("right") ? "both" : at("left") ? "left" : at("right") ? "right" : undefined;
  const rules: [RegExp, string, (typeof BODY_AREAS)[number]][] = [
    [/cramp|pelvi|period pain/, "pelvic pain", "pelvis"],
    [/backache|\b(lower|my) back\b|\bback (pain|ache|hurts|is (killing|sore|aching))/, "lower back pain", "lower_back"],
    [/bloat/, "bloating", "abdomen"],
    [/\btired\b|fatigue|exhaust|\bdrained\b/, "fatigue", "mind"],
    [/headache|migraine/, "headache", "head"],
    [/nause|\bthrow(ing)? up\b|\bvomit/, "nausea", "abdomen"],
    [/\bmood|anxious|anxiety|irritab|\bsad\b|\bcrying\b/, "mood changes", "mind"],
    [/breasts? (is |are |feel |feels )?(sore|tender|hurt)|(sore|tender) breast/, "breast tenderness", "breasts"],
    [/\bdizz/, "dizziness", "head"],
  ];
  const symptoms = rules.filter(([re]) => says(t, re)).map(([, name, bodyArea]) => ({
    name, bodyArea, side: name === "pelvic pain" ? (side as "left" | "right" | "both" | undefined) : undefined, severity: undefined, triggers: undefined, confidence: 0.6,
  }));
  return {
    symptoms,
    impact: {
      missedSchool: says(t, /\b(skipped|missed)\b[^.,;]{0,20}\b(class|school|lecture|lab|exam)\b/) || undefined,
      missedWork: says(t, /\b(missed|skipped|left) (my )?(work|shift)\b|called in sick/) || undefined,
      cancelledPlans: says(t, /\bcancel(l?ed)?\b/) || undefined,
    },
  };
}
