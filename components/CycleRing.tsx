"use client";
import { motion } from "framer-motion";
import type { CycleInfo } from "@/lib/cycle";

const COLOR: Record<string, string> = { period: "#9e2a4f", follicular: "#81b29a", "ovulation window": "#f2cc8f", luteal: "#e07a5f" };

export default function CycleRing({ info, range }: { info: CycleInfo; range?: { min: number; max: number } | null }) {
  const R = 52, C = 2 * Math.PI * R;
  const frac = Math.min(1, info.day / info.length);
  return (
    <div className="card flex items-center gap-5 p-5" role="group" aria-label={`Cycle day ${info.day} of about ${info.length}, ${info.phase} phase`}>
      <svg width="124" height="124" viewBox="0 0 124 124" aria-hidden>
        <circle cx="62" cy="62" r={R} fill="none" stroke="var(--line)" strokeWidth="10" />
        <motion.circle cx="62" cy="62" r={R} fill="none" stroke={COLOR[info.phase]} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - frac) }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          transform="rotate(-90 62 62)" />
        <text x="62" y="62" textAnchor="middle" fontSize="12" fill="var(--ink-muted)">day</text>
        <text x="62" y="86" textAnchor="middle" fontSize="30" fill="var(--ink)" className="num" fontWeight="600">{info.day}</text>
      </svg>
      <div>
        <p className="font-display text-2xl capitalize">{info.phase}</p>
        <p className="text-sm text-muted">{info.daysToNext > 1 ? `Next period in about ${info.daysToNext} days` : info.daysToNext === 1 ? "Next period may start tomorrow" : "Your period may be due"}{info.estimated ? " (a guess from a 28-day cycle)" : ""}.</p>
        {range && range.min !== range.max && <p className="mt-1 text-xs text-muted">Your cycles run {range.min} to {range.max} days, so timing can shift.</p>}
        <p className="mt-1 text-xs text-muted">An estimate to help you notice patterns. Not medical advice.</p>
      </div>
    </div>
  );
}
