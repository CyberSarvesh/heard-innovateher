"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { TOUR, TOUR_KEY, readStep } from "@/lib/tour";

// A short guided walk for first-time visitors and judges. Stored in localStorage, so it survives page changes.
export default function Tour() {
  const router = useRouter();
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    setStep(readStep(localStorage.getItem(TOUR_KEY)));
    const on = () => setStep(readStep(localStorage.getItem(TOUR_KEY)));
    window.addEventListener("heard-tour", on);
    return () => window.removeEventListener("heard-tour", on);
  }, []);

  const go = (n: number | null) => {
    if (n === null) { localStorage.removeItem(TOUR_KEY); setStep(null); return; }
    localStorage.setItem(TOUR_KEY, String(n)); setStep(n); router.push(TOUR[n].href);
  };
  useEffect(() => {
    if (step === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") go(null); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // While the tour is open, leave room under the page so the card never hides a button.
  useEffect(() => {
    document.body.dataset.tour = step === null ? "" : "on";
    return () => { document.body.dataset.tour = ""; };
  }, [step]);

  if (step === null) return null;
  const s = TOUR[step], last = step === TOUR.length - 1;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-4 md:bottom-6 md:justify-end md:px-8">
      <AnimatePresence mode="wait">
        <motion.aside key={s.id} role="region" aria-live="polite" aria-label={`Tour, step ${step + 1} of ${TOUR.length}`}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}
          className="card pointer-events-auto w-full max-w-sm p-5" style={{ borderColor: "var(--primary)" }}>
          <div className="flex items-start justify-between gap-3">
            <p className="num text-xs text-primary">Tour · {step + 1} of {TOUR.length}</p>
            <button onClick={() => go(null)} aria-label="End the tour" className="-mr-1 -mt-1 rounded-full p-1 text-muted hover:text-ink"><X size={16} /></button>
          </div>
          <h2 className="mt-1 text-xl">{s.title}</h2>
          <p className="mt-1 text-sm text-muted">{s.text}</p>
          <div className="mt-3 flex gap-1" aria-hidden>{TOUR.map((t, i) => <span key={t.id} className="h-1 flex-1 rounded-full" style={{ background: i <= step ? "var(--primary)" : "var(--line)" }} />)}</div>
          <div className="mt-4 flex items-center justify-between">
            <button className="btn btn-ghost text-sm" onClick={() => go(step - 1)} disabled={step === 0}><ArrowLeft size={14} /> Back</button>
            {last ? <button className="btn text-sm" onClick={() => go(null)}><Check size={14} /> Done</button>
              : <button className="btn text-sm" onClick={() => go(step + 1)}>Next <ArrowRight size={14} /></button>}
          </div>
        </motion.aside>
      </AnimatePresence>
    </div>
  );
}
