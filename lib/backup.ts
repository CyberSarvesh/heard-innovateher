import { z } from "zod";
import { BODY_AREAS } from "./extract";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const scale = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);

const Backup = z.object({
  logs: z.array(z.object({
    id: z.string(), date: day, feeling: scale, pain: z.number().min(0).max(10), energy: scale,
    bleeding: z.enum(["none", "spotting", "light", "medium", "heavy"]), note: z.string().optional(),
    symptoms: z.array(z.object({
      name: z.string(), bodyArea: z.enum(BODY_AREAS).optional(), side: z.enum(["left", "right", "both"]).optional(),
      severity: z.number().optional(), triggers: z.array(z.string()).optional(), confidence: z.number(),
    })),
    impact: z.object({ missedSchool: z.boolean().optional(), missedWork: z.boolean().optional(), cancelledPlans: z.boolean().optional() }).optional(),
    redFlags: z.array(z.string()).default([]), createdAt: z.number(), pendingAI: z.boolean().optional(),
  })),
  cycles: z.array(z.object({ id: z.string(), startDate: day, endDate: day.optional() })),
  savedScripts: z.array(z.string()).default([]),
});
export type BackupData = z.infer<typeof Backup>;

/** Reads a Heard export. Returns null for anything else, so a wrong file changes nothing. */
export function parseBackup(text: string): BackupData | null {
  try { return Backup.parse(JSON.parse(text)); } catch { return null; }
}
