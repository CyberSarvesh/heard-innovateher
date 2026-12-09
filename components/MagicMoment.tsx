"use client";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { Symptom } from "@/lib/types";
import { label } from "./Chips";

// Words in the note that "became" symptoms get a terracotta highlight, then chips fall in.
const CUES = /(cramp\w*|pain\w*|ache\w*|aching|bloat\w*|tired|exhaust\w*|fatigue\w*|back|left|right|nause\w*|headache\w*|migraine\w*|dizzy|stabbing|sharp|dull|skipped|missed|cancel\w*)/i;

export default function MagicMoment({ note, symptoms, onRemove }: { note: string; symptoms: Symptom[]; onRemove?: (i: number) => void }) {
  const words = note.split(/(\s+)/);
  let hit = 0;
  return (
    <div className="rounded-2xl bg-bg p-4">
      <p className="font-display text-lg italic leading-relaxed" aria-label={note}>
        “{words.map((w, i) => {
          if (!CUES.test(w)) return <span key={i}>{w}</span>;
          const d = 0.3 + hit++ * 0.12;
          return (
            <motion.mark key={i} initial={{ backgroundColor: "rgba(224,122,95,0)", color: "var(--ink)" }} animate={{ backgroundColor: "rgba(224,122,95,0.28)" }} transition={{ delay: d, duration: 0.4 }}
              className="rounded px-0.5" style={{ color: "inherit" }}>{w}</motion.mark>
          );
        })}”
      </p>
      {symptoms.length > 0 && (<>
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + hit * 0.12 }} className="my-2 flex justify-center text-accent" aria-hidden><ArrowDown size={20} /></motion.div>
        <ul className="flex flex-wrap gap-2" aria-label="Symptoms found">
          {symptoms.map((s, i) => (
            <motion.li key={`${s.name}-${i}`} className="chip" initial={{ opacity: 0, y: -40, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.5 + hit * 0.12 + i * 0.04, type: "spring", stiffness: 320, damping: 18 }}>
              {label(s)}
              {onRemove && <button aria-label={`Remove ${s.name}`} onClick={() => onRemove(i)} className="opacity-60 hover:opacity-100">×</button>}
            </motion.li>
          ))}
        </ul>
      </>)}
    </div>
  );
}
