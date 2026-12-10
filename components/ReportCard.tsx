"use client";
import { motion } from "framer-motion";
import type { Card } from "@/lib/stats";

const BG: Record<Card["tone"], string> = { calm: "var(--calm)", sun: "var(--sun)", accent: "var(--accent)", berry: "#9e2a4f" };

export default function ReportCard({ cards }: { cards: Card[] }) {
  if (!cards.length) return null;
  return (
    <section aria-label="Report card" className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {cards.map((c, i) => (
        <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="card relative overflow-hidden p-4">
          <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: BG[c.tone] }} />
          <p className="num font-display text-3xl">{c.big}</p>
          <p className="mt-1 text-xs leading-snug text-muted">{c.small}</p>
        </motion.div>
      ))}
    </section>
  );
}
