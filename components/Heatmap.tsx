"use client";
import { motion } from "framer-motion";
import type { Log, Cycle } from "@/lib/types";

const DAY = 86400000;
const t = (s: string) => new Date(s + "T00:00:00Z").getTime();
export const painFill = (p: number | undefined) =>
  p == null ? "var(--line)" : p >= 8 ? "#9e2a4f" : p >= 6 ? "#e07a5f" : p >= 4 ? "#eba070" : p >= 2 ? "#f2cc8f" : "#81b29a";

export default function Heatmap({ logs, cycles, onSelect }: { logs: Log[]; cycles: Cycle[]; onSelect?: (date: string) => void }) {
  const sorted = [...cycles].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const COLS = 29, S = 22, G = 4;
  return (
    <figure>
      <div className="overflow-x-auto">
        <svg role="img" aria-label="Cycle heatmap: pain by cycle day" viewBox={`0 0 ${COLS * (S + G) + 64} ${sorted.length * (S + G) + 30}`} className="w-full min-w-[520px]">
          {[1, 7, 14, 21, 28].map((d) => <text key={d} x={60 + (d - 1) * (S + G) + S / 2} y={12} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">{d}</text>)}
          {sorted.map((c, r) => {
            const s = t(c.startDate);
            return (<g key={c.id}>
              <text x={0} y={30 + r * (S + G) + S * 0.7} fontSize="12" fill="var(--ink-muted)">Cycle {r + 1}</text>
              {Array.from({ length: COLS }, (_, d) => {
                const date = new Date(s + d * DAY).toISOString().slice(0, 10);
                const dayLogs = logs.filter((l) => l.date === date);
                const p = dayLogs.length ? Math.max(...dayLogs.map((l) => l.pain)) : undefined;
                return (
                  <motion.g key={d} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} aria-label={`Cycle ${r + 1}, day ${d + 1}: ${p == null ? "no log" : `pain ${p} of 10`}. Open details`} style={onSelect ? { cursor: "pointer", outline: "none" } : undefined} onClick={() => onSelect?.(date)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.(date); } }} whileHover={onSelect ? { scale: 1.12 } : undefined} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (r + d) * 0.015 }}>
                    <rect x={60 + d * (S + G)} y={20 + r * (S + G)} width={S} height={S} rx={7} fill={painFill(p)} opacity={p == null ? 0.5 : 1}><title>{`Cycle ${r + 1}, day ${d + 1}: ${p == null ? "no log" : `pain ${p}/10`}`}</title></rect>
                    {p != null && <rect x={60 + d * (S + G) + 2.5} y={20 + r * (S + G) + 2.5} width={S - 5} height={S - 5} rx={5} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={1} strokeDasharray="2 2" pointerEvents="none" />}
                    {p != null && p >= 2 && <text x={60 + d * (S + G) + S / 2} y={20 + r * (S + G) + S * 0.68} textAnchor="middle" fontSize="10" fill={p >= 4 ? "#fff" : "#2a1f2d"} className="num">{p}</text>}
                  </motion.g>
                );
              })}
            </g>);
          })}
        </svg>
      </div>
      <figcaption className="mt-2 flex items-center gap-2 text-xs text-muted">Pain: low <span className="inline-block h-2 w-32 rounded-full" style={{ background: "linear-gradient(90deg,#81b29a,#f2cc8f,#e07a5f,#9e2a4f)" }} /> high · numbers shown for pain 2 and above</figcaption>
    </figure>
  );
}
