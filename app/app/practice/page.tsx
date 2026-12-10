"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Stethoscope, Check, Copy, RotateCcw, ArrowRight, ArrowLeft } from "lucide-react";
import { SCENARIOS, score, maxScore, verdict, strongLines, type Quality, type Scenario } from "@/lib/practice";

const TONE: Record<Quality, { label: string; color: string }> = {
  strong: { label: "Strong", color: "var(--calm)" },
  ok: { label: "Okay", color: "var(--sun)" },
  weak: { label: "Try again next time", color: "var(--accent)" },
};

export default function Practice() {
  const [sc, setSc] = useState<Scenario | null>(null);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<Quality[]>([]);
  const [copied, setCopied] = useState(false);

  const reset = () => { setSc(null); setRound(0); setPicked(null); setResults([]); setCopied(false); };

  if (!sc) {
    return (
      <div>
        <Link href="/app/advocate" className="text-sm text-muted"><ArrowLeft className="mr-1 inline" size={14} />Advocate</Link>
        <h1 className="mt-2 text-4xl">Practice with a pretend doctor</h1>
        <p className="mt-2 max-w-xl text-muted">Rehearse the hard moments before they happen. Pick a situation, then choose what you would say. You will see why each line works or does not.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {SCENARIOS.map((s) => (
            <button key={s.id} onClick={() => setSc(s)} className="card p-5 text-left transition-transform hover:-translate-y-1">
              <Stethoscope className="text-primary" strokeWidth={1.5} />
              <h2 className="mt-3 text-xl">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.blurb}</p>
              <p className="num mt-3 text-xs text-primary">{s.rounds.length} rounds · about 2 minutes</p>
            </button>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted">This is practice only. The doctor lines are made up for rehearsal. It does not judge any real doctor.</p>
      </div>
    );
  }

  const done = results.length === sc.rounds.length;
  if (done) {
    const pts = score(results), max = maxScore(sc), v = verdict(pts, max);
    return (
      <div className="mx-auto max-w-xl text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
          <p className="num font-display text-6xl">{pts}<span className="text-2xl text-muted">/{max}</span></p>
          <h1 className="mt-2 text-4xl">{v.title}</h1>
          <p className="mt-2 text-muted">{v.text}</p>
        </motion.div>
        <div className="mt-6 flex justify-center gap-2" aria-label="Round results">
          {results.map((q, i) => <span key={i} className="rounded-full px-3 py-1 text-sm" style={{ background: TONE[q].color, color: "#2a1f2d" }}>Round {i + 1}: {TONE[q].label}</span>)}
        </div>
        <section className="card mt-8 p-5 text-left">
          <h2 className="text-xl">Your strong lines</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-[15px]">{strongLines(sc).map((l) => <li key={l}>{l}</li>)}</ol>
          <button className="btn btn-ghost mt-4 text-sm" onClick={async () => { await navigator.clipboard.writeText(strongLines(sc).join("\n")); setCopied(true); }}>
            {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy these lines"}
          </button>
        </section>
        <div className="mt-6 flex justify-center gap-3">
          <button className="btn" onClick={() => { setRound(0); setPicked(null); setResults([]); }}><RotateCcw size={16} /> Try again</button>
          <button className="btn btn-ghost" onClick={reset}>Another situation</button>
        </div>
      </div>
    );
  }

  const r = sc.rounds[round];
  const choose = (i: number) => { if (picked !== null) return; setPicked(i); };
  const next = () => { setResults([...results, r.options[picked!].q]); setPicked(null); setRound(round + 1 > sc.rounds.length - 1 ? round : round + 1); };
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <button className="text-sm text-muted" onClick={reset}><ArrowLeft className="mr-1 inline" size={14} />All situations</button>
        <span className="num text-sm text-muted">Round {Math.min(round + 1, sc.rounds.length)} of {sc.rounds.length}</span>
      </div>
      <div className="mt-3 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={sc.rounds.length} aria-valuenow={results.length}>
        {sc.rounds.map((_, i) => <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < results.length ? "var(--primary)" : "var(--line)" }} />)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={round} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          <div className="mt-6 flex items-start gap-3">
            <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Stethoscope size={20} strokeWidth={1.5} /></span>
            <p className="card rounded-tl-sm p-4 font-display text-xl leading-snug">{r.doctor}</p>
          </div>
          <p className="mt-6 text-sm text-muted">What do you say?</p>
          <ul className="mt-2 space-y-3">
            {r.options.map((opt, i) => {
              const show = picked !== null;
              const chosen = picked === i;
              return (
                <li key={i}>
                  <button onClick={() => choose(i)} disabled={show} aria-pressed={chosen}
                    className="card w-full p-4 text-left transition-all disabled:cursor-default"
                    style={show ? { borderColor: chosen || opt.q === "strong" ? TONE[opt.q].color : undefined, borderWidth: chosen || opt.q === "strong" ? 2 : 1, opacity: chosen || opt.q === "strong" ? 1 : 0.6 } : undefined}>
                    <span>{opt.text}</span>
                    {show && (chosen || opt.q === "strong") && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 block text-sm">
                        <strong style={{ color: opt.q === "weak" ? "var(--accent)" : "var(--ink)" }}>{chosen ? `${TONE[opt.q].label}. ` : "Best line. "}</strong>
                        <span className="text-muted">{opt.why}</span>
                      </motion.span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </AnimatePresence>
      {picked !== null && (
        <div className="mt-6 flex justify-end">
          <button className="btn" onClick={() => { const q = r.options[picked].q; if (round === sc.rounds.length - 1) { setResults([...results, q]); setPicked(null); } else next(); }}>
            {round === sc.rounds.length - 1 ? "See my result" : "Next"} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
