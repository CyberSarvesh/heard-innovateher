"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { cycleDay } from "@/lib/insights";
import Chips from "@/components/Chips";
import DeleteEntry from "@/components/DeleteEntry";
import Link from "next/link";

export default function Timeline() {
  const logs = useLiveQuery(() => db.logs.orderBy("date").reverse().toArray(), []);
  const cycles = useLiveQuery(() => db.cycles.toArray(), []) ?? [];
  const [filter, setFilter] = useState("");
  if (!logs) return <div className="card h-40 animate-pulse" aria-busy role="status" aria-label="Loading your timeline" />;
  const names = [...new Set(logs.flatMap((l) => l.symptoms.map((s) => s.name)))].sort();
  const shown = filter ? logs.filter((l) => l.symptoms.some((s) => s.name === filter)) : logs;
  return (
    <div>
      <h1 className="text-4xl">Your timeline</h1>
      {logs.length === 0 ? (
        <p className="card mt-6 p-6 text-muted">Nothing logged yet. <Link className="text-primary underline" href="/app">Log today</Link> or load demo data in Settings.</p>
      ) : (<>
        <label className="mt-4 block text-sm text-muted">Filter by symptom
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="ml-2 rounded-full border border-line bg-surface px-3 py-1">
            <option value="">All</option>{names.map((n) => <option key={n}>{n}</option>)}
          </select></label>
        <p className="mt-2 text-sm text-muted" role="status">Showing {shown.length} of {logs.length} {logs.length === 1 ? "entry" : "entries"}{filter && <> for {filter}. <button className="text-primary underline" onClick={() => setFilter("")}>Clear filter</button></>}</p>
        <ol className="relative mt-6 space-y-4 border-l border-line pl-6">
          {shown.map((l) => {
            const cd = cycleDay(l.date, cycles);
            return (
              <li key={l.id} className="card relative p-5">
                <span aria-hidden className="absolute -left-[31px] top-6 h-3 w-3 rounded-full" style={{ background: l.pain >= 7 ? "#9e2a4f" : l.pain >= 4 ? "#e07a5f" : l.pain >= 2 ? "#f2cc8f" : "#81b29a" }} />
                <div className="flex items-center justify-between">
                  <time className="font-display text-lg">{new Date(l.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</time>
                  <span className="num text-sm text-muted">{cd != null && <span className="mr-3 rounded-full bg-primary/10 px-2 py-0.5 text-primary">Day {cd + 1}</span>}Pain {l.pain}/10</span>
                </div>
                {l.note && <p className="mt-2 italic text-muted">“{l.note}”</p>}
                {l.symptoms.length > 0 && <div className="mt-3"><Chips symptoms={l.symptoms} /></div>}
                <DeleteEntry id={l.id} date={l.date} />
              </li>
            );
          })}
        </ol></>)}
    </div>
  );
}
