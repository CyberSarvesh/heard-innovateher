"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Printer, Copy, Download, ArrowLeft, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { daysAgo } from "@/lib/date";
import { buildBrief, briefText, type Answers } from "@/lib/brief";
import BriefDoc from "@/components/BriefDoc";

const STEPS = [
  { key: "range", title: "Which dates should the brief cover?", sub: "Most people pick the last three months." },
  { key: "reason", title: "Why are you going?", sub: "One line is enough." },
  { key: "tried", title: "What have you tried?", sub: "Medicines, heat, rest, anything. Say how well it helped." },
  { key: "concern", title: "What worries you most?", sub: "This goes right at the top, so it gets heard first." },
] as const;

export default function Brief() {
  const logs = useLiveQuery(() => db.logs.toArray(), []);
  const cycles = useLiveQuery(() => db.cycles.toArray(), []);
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ from: daysAgo(90), to: daysAgo(0), reason: "", tried: "", concern: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (!logs || !cycles) return <div className="card h-40 animate-pulse" aria-busy />;

  const saved: string[] = JSON.parse(localStorage.getItem("heard.savedScripts") ?? "[]");
  const b = buildBrief(logs, cycles, a, saved);
  const set = (k: "from" | "to" | "reason" | "tried" | "concern", v: string) => setA({ ...a, [k]: v });
  const field = "mt-2 w-full min-w-0 rounded-2xl border border-line bg-surface px-3 py-2.5 text-base";
  const last = step === STEPS.length - 1;

  const pdf = async () => {
    setBusy(true); setMsg("");
    try { const m = await import("@/components/BriefPdf"); await m.downloadBriefPdf(b); setMsg("PDF saved to your downloads."); }
    catch { setMsg("Could not make the PDF. Use Print instead, then choose Save as PDF."); }
    setBusy(false);
  };
  const copy = async () => { await navigator.clipboard.writeText(briefText(b)); setMsg("Copied."); };

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <section className="no-print" aria-label="Brief questions">
        <h1 className="text-4xl">Prepare for my appointment</h1>
        <div className="mt-4 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of 4`}>
          {STEPS.map((s, i) => <span key={s.key} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: i <= step ? "var(--primary)" : "var(--line)" }} />)}
        </div>
        <div className="card mt-4 p-6">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
              <p className="num text-xs text-muted">Step {step + 1} of 4</p>
              <h2 className="mt-1 text-2xl">{STEPS[step].title}</h2>
              <p className="text-sm text-muted">{STEPS[step].sub}</p>
              {step === 0 && (
                <div className="mt-3 flex gap-3">
                  <label className="min-w-0 flex-1 text-sm">From<input type="date" value={a.from} onChange={(e) => set("from", e.target.value)} className={field} /></label>
                  <label className="min-w-0 flex-1 text-sm">To<input type="date" value={a.to} onChange={(e) => set("to", e.target.value)} className={field} /></label>
                </div>
              )}
              {step === 1 && <><label className="sr-only" htmlFor="reason">Reason for visit</label><textarea id="reason" rows={3} value={a.reason} onChange={(e) => set("reason", e.target.value)} placeholder="Painful periods for five years" className={field} /></>}
              {step === 2 && <><label className="sr-only" htmlFor="tried">What you tried</label><textarea id="tried" rows={3} value={a.tried} onChange={(e) => set("tried", e.target.value)} placeholder="Ibuprofen and a heating pad, partial relief" className={field} /></>}
              {step === 3 && <><label className="sr-only" htmlFor="concern">Top concern</label><textarea id="concern" rows={3} value={a.concern} onChange={(e) => set("concern", e.target.value)} placeholder="I want to know why the pain is so severe" className={field} /></>}
              {step === 3 && <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={a.includeQuotes !== false} onChange={(e) => setA({ ...a, includeQuotes: e.target.checked })} /><span>Include a few of my own notes from the worst days. Read the preview before you share it.</span></label>}
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center justify-between">
            <button className="btn btn-ghost" onClick={() => setStep(step - 1)} disabled={step === 0}><ArrowLeft size={16} /> Back</button>
            {!last && <button className="btn" onClick={() => setStep(step + 1)}>Next <ArrowRight size={16} /></button>}
          </div>
        </div>

        {last && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-2">
            <button className="btn w-full justify-center" onClick={pdf} disabled={busy}><Download size={16} /> {busy ? "Making your PDF..." : "Download PDF"}</button>
            <div className="flex gap-2">
              <button className="btn btn-ghost flex-1 justify-center" onClick={() => window.print()}><Printer size={16} /> Print</button>
              <button className="btn btn-ghost flex-1 justify-center" onClick={copy}><Copy size={16} /> Copy</button>
            </div>
          </motion.div>
        )}
        <p role="status" className="mt-2 text-sm text-primary">{msg}</p>
        <Link href="/app/appointment" className="mt-1 block py-2 text-sm text-primary underline">Show a big-type summary on my phone</Link>
        <p className="mt-2 text-xs text-muted">The page on the right updates as you type. You can skip any step.</p>
      </section>

      {b.daysLogged === 0
        ? <article className="card p-8">No logs in this range. <Link className="underline" href="/app/settings">Load demo data</Link> or log a few days.</article>
        : <BriefDoc b={b} />}
    </div>
  );
}
