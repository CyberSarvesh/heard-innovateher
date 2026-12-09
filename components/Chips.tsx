"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { Symptom } from "@/lib/types";

export const label = (s: Symptom) =>
  [s.name, s.side, s.severity != null ? `${s.severity}/10` : null].filter(Boolean).join(" · ");

export default function Chips({ symptoms, onRemove }: { symptoms: Symptom[]; onRemove?: (i: number) => void }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Symptoms">
      {symptoms.map((s, i) => (
        <motion.li key={`${s.name}-${i}`} className="chip" initial={{ opacity: 0, scale: 0.8, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: i * 0.04, type: "spring", stiffness: 380, damping: 22 }}>
          {label(s)}
          {onRemove && <button aria-label={`Remove ${s.name}`} onClick={() => onRemove(i)} className="opacity-60 hover:opacity-100"><X size={14} /></button>}
        </motion.li>
      ))}
    </ul>
  );
}
