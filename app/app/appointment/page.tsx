"use client";
import { useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Maximize2 } from "lucide-react";
import { db } from "@/lib/db";
import { daysAgo } from "@/lib/date";
import { buildBrief } from "@/lib/brief";
import { cap } from "@/lib/insights";
import PainStrip from "@/components/PainStrip";

// Big-type summary to show on a phone across the desk. Light colors on purpose, like paper.
export default function Appointment() {
  const logs = useLiveQuery(() => db.logs.toArray(), []);
  const cycles = useLiveQuery(() => db.cycles.toArray(), []);
  const [days, setDays] = useState(90);
  if (!logs || !cycles) return <div className="card h-40 animate-pulse" aria-busy />;
  const b = buildBrief(logs, cycles, { from: daysAgo(days), to: daysAgo(0), reason: "", tried: "", concern: "" });
  const top = b.stats.slice(0, 3);
  const full = () => document.documentElement.requestFullscreen?.().catch(() => {});
  return (
    <div>
      <div className="no-print flex items-center justify-between">
        <Link href="/app/brief" className="text-sm text-muted"><ArrowLeft className="mr-1 inline" size={14} />Brief</Link>
        <div className="flex gap-2">
          <select aria-label="Range" value={days} onChange={(e) => setDays(+e.target.value)} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">
            <option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={180}>Last 6 months</option>
          </select>
          <button className="btn btn-ghost text-sm" onClick={full}><Maximize2 size={14} /> Full screen</button>
        </div>
      </div>
      {b.daysLogged === 0 ? (
        <p className="card mt-6 p-6 text-muted">Nothing logged in this range yet. <Link className="text-primary underline" href="/app/settings">Load demo data</Link> or log a few days.</p>
      ) : (
        <section className="mx-auto mt-4 max-w-2xl rounded-card p-8" style={{ background: "#fff", color: "#2a1f2d" }} aria-label="Summary to show my doctor">
          <p className="font-display text-sm" style={{ color: "#6e6170" }}>Heard<span style={{ color: "#e07a5f" }}>.</span> · last {days} days · {b.daysLogged} days logged</p>
          <h1 className="mt-2 text-4xl leading-tight md:text-5xl">What I would like you to know</h1>
          <div className="mt-6"><PainStrip days={b.days} /><p className="text-sm" style={{ color: "#6e6170" }}>Pain by day. Triangles mark period starts.</p></div>
          <ul className="mt-6 space-y-4">
            {top.map((s) => (
              <li key={s.name} className="flex items-baseline justify-between gap-4 border-b pb-3" style={{ borderColor: "#eadfd6" }}>
                <span className="min-w-0 font-display text-2xl md:text-3xl">{cap(s.name)}</span>
                <span className="num shrink-0 text-right text-lg md:text-xl">{s.days} days<br /><span style={{ color: "#6e6170" }} className="text-base">avg {s.avgSeverity}/10<br />up to {s.maxSeverity}/10</span></span>
              </li>
            ))}
          </ul>
          {b.patterns[0] && <p className="mt-6 text-xl leading-snug md:text-2xl">{b.patterns[0]}</p>}
          {(b.impact.school + b.impact.work) > 0 && <p className="mt-4 text-xl md:text-2xl">I missed <strong>{b.impact.school + b.impact.work}</strong> day(s) of {b.impact.work ? "school or work" : "school"}.</p>}
          <h2 className="mt-8 text-2xl">I would like to ask</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-6 text-lg md:text-xl">{b.questions.slice(0, 3).map((q) => <li key={q}>{q}</li>)}</ol>
          <p className="mt-8 text-sm" style={{ color: "#6e6170" }}>{b.footer}</p>
        </section>
      )}
    </div>
  );
}
