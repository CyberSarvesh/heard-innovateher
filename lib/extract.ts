import { z } from "zod";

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
  const t = note.toLowerCase();
  const side: "left" | "right" | undefined = /left/.test(t) ? "left" : /right/.test(t) ? "right" : undefined;
  const rules: [RegExp, string, (typeof BODY_AREAS)[number]][] = [
    [/cramp|pelvic|period pain/, "pelvic pain", "pelvis"],
    [/back/, "lower back pain", "lower_back"],
    [/bloat/, "bloating", "abdomen"],
    [/tired|fatigue|exhaust/, "fatigue", "mind"],
    [/headache|migraine/, "headache", "head"],
    [/nause/, "nausea", "abdomen"],
    [/mood|anxious|irritab|sad/, "mood changes", "mind"],
    [/breast/, "breast tenderness", "breasts"],
  ];
  const symptoms = rules.filter(([re]) => re.test(t)).map(([, name, bodyArea]) => ({
    name, bodyArea, side: name === "pelvic pain" ? side : undefined, severity: undefined, triggers: undefined, confidence: 0.6,
  }));
  return {
    symptoms,
    impact: { missedSchool: /skipped|missed (class|school|lecture)/.test(t) || undefined, missedWork: /missed work/.test(t) || undefined, cancelledPlans: /cancel/.test(t) || undefined },
  };
}
