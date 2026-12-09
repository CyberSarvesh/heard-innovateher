"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { Printer, Copy } from "lucide-react";
import { db } from "@/lib/db";
import { SCRIPTS } from "@/lib/scripts";
import { computeFacts, symptomStats, daysAffected, cap } from "@/lib/insights";

const iso = (d: Date) => d.toISOString().slice(0, 10);

export default function Brief() {
  const logs = useLiveQuery(() => db.logs.toArray(), []);
  const cycles = useLiveQuery(() => db.cycles.toArray(), []);
  const [from, setFrom] = useState(iso(new Date(Date.now() - 90 * 86400000)));
  const [to, setTo] = useState(iso(new Date()));
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState("");
  const [concern, setConcern] = useState("");
  const [copied, setCopied] = useState(false);
  if (!logs || !cycles) return <div className="card h-40 animate-pulse" aria-busy />;
  const inRange = logs.filter((l) => l.date >= from && l.date <= to);
  const stats = symptomStats(inRange).slice(0, 6);
  const facts = computeFacts(inRange, cycles).filter((f) => f.id.startsWith("align") || f.id === "side");
  const d = daysAffected(inRange);
  const savedIds: string[] = typeof window === "undefined" ? [] : JSON.parse(localStorage.getItem("heard.savedScripts") ?? "[]");
  const saved = SCRIPTS.filter((s) => savedIds.includes(s.id));
  const top = stats[0]?.name ?? "my symptoms";
  const questions = [
    `What could be causing my ${top}, and what would help us find out?`,
    "Are there tests (such as an ultrasound or blood work) that would be useful?",
    "What treatment options are there besides what I have already tried?",
    "Would a referral to a specialist make sense?",
    "When should I come back, and which signs mean I should seek urgent care?",
  ];
  const text = () => [
    `Reason for visit: ${reason}`, `Top concern: ${concern}`, `Period: ${from} to ${to}`,
    ...stats.map((s) => `${cap(s.name)}: ${s.days} days, avg ${s.avgSeverity}/10, max ${s.maxSeverity}/10`),
    ...facts.map((f) => f.text), `Missed: ${d.school} school days, ${d.work} work days`, `Tried: ${tried}`,
    "Questions:", ...questions.map((q, i) => `${i + 1}. ${q}`), "Patient-reported log generated with Heard. Not a diagnosis.",
  ].join("\n");
  const field = "mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2";
  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <section className="no-print space-y-4" aria-label="Brief questions">
        <h1 className="text-4xl">Prepare for my appointment</h1>
        <div className="flex gap-2">
          <label className="text-sm">From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={field} /></label>
          <label className="text-sm">To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={field} /></label>
        </div>
        <label className="block text-sm">Reason for visit<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Painful periods for 5 years" className={field} /></label>
        <label className="block text-sm">What have you tried?<input value={tried} onChange={(e) => setTried(e.target.value)} placeholder="Ibuprofen, heating pad (partial relief)" className={field} /></label>
        <label className="block text-sm">Your top concern<input value={concern} onChange={(e) => setConcern(e.target.value)} placeholder="I want to know why the pain is so severe" className={field} /></label>
        <div className="flex gap-2">
          <button className="btn" onClick={() => window.print()}><Printer size={16} /> Print / Save PDF</button>
          <button className="btn btn-ghost" onClick={async () => { await navigator.clipboard.writeText(text()); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Copy size={16} /> {copied ? "Copied" : "Copy"}</button>
        </div>
        <p className="text-xs text-muted">In the print window, choose “Save as PDF”.</p>
      </section>

      <article className="card mx-auto w-full max-w-[720px] bg-white p-8 text-[#2a1f2d] print:border-0 print:shadow-none" aria-label="Doctor visit brief preview" style={{ background: "#fff", color: "#2a1f2d" }}>
        {inRange.length === 0 ? <p>No logs in this range. <Link className="underline" href="/app/settings">Load demo data</Link> or log a few days.</p> : (<>
          <header className="flex items-baseline justify-between border-b border-[#eadfd6] pb-3">
            <h2 className="text-2xl">Doctor visit brief</h2><span className="font-display text-lg">Heard<span style={{ color: "#e07a5f" }}>.</span></span>
          </header>
          <p className="num mt-1 text-xs" style={{ color: "#6e6170" }}>Period covered: {from} to {to} · {inRange.length} days logged</p>
          <Sec t="Reason for visit"><p>{reason || "Not provided"}. Top concern: {concern || "not provided"}.</p></Sec>
          <Sec t="Key symptoms">
            <table className="w-full text-sm"><thead><tr className="text-left" style={{ color: "#6e6170" }}><th>Symptom</th><th>Days</th><th>Avg</th><th>Max</th></tr></thead>
              <tbody className="num">{stats.map((s) => <tr key={s.name} className="border-t border-[#eadfd6]"><td className="font-sans">{cap(s.name)}</td><td>{s.days}</td><td>{s.avgSeverity}/10</td><td>{s.maxSeverity}/10</td></tr>)}</tbody></table>
          </Sec>
          {facts.length > 0 && <Sec t="Cycle-linked patterns"><ul className="list-disc pl-5 text-sm">{facts.map((f) => <li key={f.id}>{f.text}</li>)}</ul></Sec>}
          <Sec t="Impact on daily life"><p className="text-sm">{d.school} missed school day(s), {d.work} missed work day(s), {d.cancelled} cancelled plan(s).</p></Sec>
          <Sec t="Treatments tried"><p className="text-sm">{tried || "Not provided"}</p></Sec>
          <Sec t="Questions I would like to ask"><ol className="list-decimal pl-5 text-sm">{questions.map((q) => <li key={q}>{q}</li>)}{saved.map((s) => <li key={s.id}>{s.text}</li>)}</ol></Sec>
          <footer className="mt-6 border-t border-[#eadfd6] pt-2 text-xs" style={{ color: "#6e6170" }}>Patient-reported log generated with Heard. Not a diagnosis.</footer>
        </>)}
      </article>
    </div>
  );
}

function Sec({ t, children }: { t: string; children: React.ReactNode }) {
  return <section className="mt-5"><h3 className="mb-1 text-sm uppercase tracking-wide" style={{ color: "#7a3e65", fontFamily: "var(--font-inter)", fontWeight: 600 }}>{t}</h3>{children}</section>;
}
