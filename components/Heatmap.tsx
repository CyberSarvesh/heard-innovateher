"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Log, Cycle } from "@/lib/types";
import { averageLength, phaseForDay, type Phase } from "@/lib/cycle";
import { BANDS, band, heatSummary, cycleColumns } from "@/lib/heatmap";
import { todayISO } from "@/lib/db";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();
export const painFill = (p: number | undefined) => band(p).color;

const PHASE_STYLE: Record<Phase, { label: string; color: string }> = {
  period: { label: "Period", color: "#9e2a4f" },
  follicular: { label: "Follicular", color: "#81b29a" },
  "ovulation window": { label: "Ovulation", color: "#c9a227" },
  luteal: { label: "Luteal", color: "#e07a5f" },
};
const fmt = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });

export default function Heatmap({ logs, cycles, onSelect }: { logs: Log[]; cycles: Cycle[]; onSelect?: (date: string) => void }) {
  const sorted = [...cycles].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const { length } = averageLength(cycles);
  const today = todayISO();
  const COLS = cycleColumns(logs, cycles);
  const sum = heatSummary(logs, cycles);
  const [peek, setPeek] = useState<string | null>(null);
  const peekLogs = peek ? logs.filter((l) => l.date === peek) : [];
  const peekNames = [...new Set(peekLogs.flatMap((l) => l.symptoms.map((s) => s.name)))].slice(0, 4);
  const peekPain = peekLogs.length ? Math.max(...peekLogs.map((l) => l.pain)) : null;
  const maxByDate = new Map<string, number>();
  for (const l of logs) maxByDate.set(l.date, Math.max(maxByDate.get(l.date) ?? -1, l.pain));
  // Phase strip: runs of days with the same phase, so labels sit once above the squares.
  const runs: { phase: Phase; from: number; to: number }[] = [];
  for (let d = 1; d <= COLS; d++) {
    const ph = phaseForDay(d, length), last = runs[runs.length - 1];
    if (last && last.phase === ph) last.to = d; else runs.push({ phase: ph, from: d, to: d });
  }
  const grid = { gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` } as const;

  return (
    <figure>
      {sum && (
        <p className="mb-4 flex flex-wrap items-center gap-2 font-display text-lg leading-snug">
          <span aria-hidden className="inline-block h-3 w-3 rounded-full" style={{ background: PHASE_STYLE[sum.phase].color }} />{sum.text}
        </p>
      )}
      <div className="overflow-x-auto pb-2">
        <div style={{ minWidth: 90 + COLS * 23 }} role="group" aria-label="Cycle heatmap: each row is one cycle, each square is one day, coloured by pain">
          <div className="grid items-end gap-x-2" style={{ gridTemplateColumns: "84px 1fr" }}>
            <span />
            <div>
              <div className="grid gap-[3px]" style={grid} aria-hidden>
                {runs.map((r) => (
                  <div key={r.phase} style={{ gridColumn: `${r.from} / ${r.to + 1}`, background: `color-mix(in srgb, ${PHASE_STYLE[r.phase].color} 18%, transparent)`, color: PHASE_STYLE[r.phase].color }}
                    className="truncate rounded-md px-1 py-0.5 text-center text-[11px] font-medium">{r.to - r.from >= 2 ? PHASE_STYLE[r.phase].label : ""}</div>
                ))}
              </div>
              <div className="mt-1 grid gap-[3px]" style={grid} aria-hidden>
                {Array.from({ length: COLS }, (_, i) => (
                  <span key={i} className={`num text-center text-[10px] ${sum?.peakDay === i + 1 ? "font-bold text-primary" : "text-muted"}`}>{i === 0 || (i + 1) % 7 === 0 || sum?.peakDay === i + 1 ? i + 1 : ""}</span>
                ))}
              </div>
            </div>
            {sorted.map((c, r) => {
              const s = t(c.startDate);
              // A row ends where the next cycle begins, so no day is drawn twice.
              const next = sorted[r + 1];
              const rowDays = next ? Math.min(COLS, Math.round((t(next.startDate) - s) / DAY)) : COLS;
              return (
                <motion.div key={c.id} className="contents" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: r * 0.06 }}>
                  <span className="py-1 pr-1 text-right text-xs leading-tight text-muted">{fmt(c.startDate)}<br /><span className="text-[10px]">cycle {r + 1}</span></span>
                  <div className="my-[2px] grid gap-[3px]" style={grid}>
                    {Array.from({ length: rowDays }, (_, d) => {
                      const date = new Date(s + d * DAY).toISOString().slice(0, 10);
                      const future = date > today, p = maxByDate.get(date), b = band(p);
                      const label = `${fmt(date)}, cycle day ${d + 1}: ${future ? "not yet" : p == null ? "no log" : `pain ${p} of 10, ${b.key}`}`;
                      return (
                        <button key={d} type="button" disabled={!onSelect || future} aria-label={label} title={label} onClick={() => onSelect?.(date)} onMouseEnter={() => !future && setPeek(date)} onFocus={() => !future && setPeek(date)}
                          className={`num flex aspect-square items-center justify-center rounded-[6px] text-[10px] font-semibold transition-transform ${!future && onSelect ? "hover:scale-125 hover:shadow-md" : ""} ${date === today ? "ring-2 ring-primary ring-offset-1 ring-offset-[var(--surface)]" : ""}`}
                          style={future ? { border: "1px dashed var(--line)" } : { background: b.color, opacity: p == null ? 0.45 : 1, color: p != null && p >= 4 ? "#fff" : "#2a1f2d" }}>
                          {p != null && p >= 4 ? p : ""}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="mt-2 min-h-[1.5rem] text-sm" aria-live="polite">{peek ? <><strong>{fmt(peek)}</strong>{peekPain == null ? ": no log" : <>: pain {peekPain} of 10{peekNames.length ? `, ${peekNames.join(", ")}` : ""}</>}</> : <span className="text-muted">Hover or focus a square to preview a day. Click to open it. On a phone, swipe sideways to see all days.</span>}</p>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        {BANDS.map((b) => (
          <span key={b.key} className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-3 rounded-[4px]" style={{ background: b.color, opacity: b.key === "none" ? 0.45 : 1 }} />{b.label}</span>
        ))}
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-3 rounded-[4px] ring-2 ring-primary" />Today</span>
      </figcaption>
    </figure>
  );
}
