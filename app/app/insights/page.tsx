"use client";
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { db } from "@/lib/db";
import { computeFacts, symptomStats, daysAffected, type Fact } from "@/lib/insights";
import Heatmap from "@/components/Heatmap";
import BodyMap from "@/components/BodyMap";
import ReportCard from "@/components/ReportCard";
import WhatChanged from "@/components/WhatChanged";
import { symptomChanges } from "@/lib/changes";
import DaySheet from "@/components/DaySheet";
import { dayDetail } from "@/lib/day";
import { reportCard } from "@/lib/stats";

export default function Insights() {
  const logs = useLiveQuery(() => db.logs.toArray(), []);
  const cycles = useLiveQuery(() => db.cycles.toArray(), []);
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [phrased, setPhrased] = useState<Fact[] | null>(null);
  const facts = logs && cycles ? computeFacts(logs, cycles) : [];
  const key = facts.map((f) => f.text).join("|");
  useEffect(() => {
    if (!facts.length) return;
    fetch("/api/phrase-insights", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ facts, names: symptomStats(logs ?? []).map((s) => s.name) }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error()))).then((d) => setPhrased(facts.map((f) => ({ ...f, text: d.facts.find((x: Fact) => x.id === f.id)?.text ?? f.text }))))
      .catch(() => setPhrased(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!logs || !cycles) return <div className="card h-40 animate-pulse" aria-busy role="status" aria-label="Loading your insights" />;
  if (logs.length === 0) return <div><h1 className="text-4xl">Insights</h1><p className="card mt-6 p-6 text-muted">Patterns appear after a few logs. <Link className="underline text-primary" href="/app">Log today</Link> or load demo data in Settings.</p></div>;
  const shown = phrased ?? facts;
  const stats = symptomStats(logs).slice(0, 6);
  const max = Math.max(1, ...stats.map((s) => s.days));
  const d = daysAffected(logs);
  return (
    <div className="space-y-10">
      <h1 className="text-4xl">What your logs show</h1>
      <ReportCard cards={reportCard(logs)} />
      <WhatChanged changes={symptomChanges(logs)} />
      <section aria-label="Pattern insights" className="grid gap-4 md:grid-cols-2">
        {shown.map((f) => (
          <article key={f.id} className="card p-6">
            <p className="font-display text-xl leading-snug">{f.text}</p>
            <p className="num mt-3 text-sm text-primary">{f.stat}</p>
          </article>
        ))}
      </section>
      <section><h2 className="mb-3 text-2xl">Cycle heatmap</h2><div className="card p-5">{cycles.length ? <><Heatmap logs={logs} cycles={cycles} onSelect={setOpenDay} /><p className="mt-2 text-xs text-muted">Tap or press Enter on a square to see that day.</p></> : <p className="text-muted">Add a cycle start date in Settings to see this.</p>}</div></section>
      <section className="grid gap-6 md:grid-cols-2">
        <div><h2 className="mb-3 text-2xl">Body map</h2><div className="card p-5"><BodyMap logs={logs} /></div></div>
        <div className="space-y-6">
          <div><h2 className="mb-3 text-2xl">Top symptoms</h2>
            <ul className="card space-y-3 p-5">{stats.map((s) => (
              <li key={s.name}><div className="flex justify-between text-sm"><span>{s.name}</span><span className="num text-muted">{s.days} {s.days === 1 ? "day" : "days"} · avg {s.avgSeverity}</span></div>
                <div className="mt-1 h-2 rounded-full bg-line"><div className="h-2 rounded-full bg-accent" style={{ width: `${(s.days / max) * 100}%` }} /></div></li>))}</ul></div>
          <div className="card p-5"><p className="text-sm text-muted">Days affected</p>
            <p className="num mt-1 text-3xl">{d.school + d.work}</p><p className="text-sm text-muted">{d.school} school · {d.work} work · {d.cancelled} cancelled plans</p></div>
        </div>
      </section>
      {openDay && <DaySheet d={dayDetail(logs, cycles, openDay)} onClose={() => setOpenDay(null)} />}
    </div>
  );
}
