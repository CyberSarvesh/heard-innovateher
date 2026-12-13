"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { DayDetail } from "@/lib/day";
import Chips from "./Chips";
import DeleteEntry from "./DeleteEntry";
import { painFill } from "./Heatmap";

export default function DaySheet({ d, onClose }: { d: DayDetail; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !sheet.current) return;
      const items = sheet.current.querySelectorAll<HTMLElement>("button, a[href]");
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); prev?.focus?.(); };
  }, [onClose]);

  const title = new Date(d.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center md:items-center" role="presentation">
      <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} aria-hidden />
      <motion.div ref={sheet} role="dialog" aria-modal="true" aria-label={`Details for ${title}`}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="card relative max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-b-none p-6 md:rounded-b-card">
        <button ref={closeRef} onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-1 text-muted hover:text-ink"><X size={20} /></button>
        <p className="num text-sm text-muted">{d.cycleDay ? `Cycle day ${d.cycleDay}` : "Outside a tracked cycle"}</p>
        <h2 className="text-2xl">{title}</h2>
        {d.logs.length === 0 ? (
          <p className="mt-4 text-muted">Nothing logged this day. That is okay.</p>
        ) : (<>
          <div className="mt-4 flex items-center gap-3">
            <span className="num flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-semibold" style={{ background: painFill(d.maxPain ?? undefined), color: (d.maxPain ?? 0) >= 4 ? "#fff" : "#2a1f2d" }} aria-hidden>{d.maxPain}</span>
            <div><p className="font-medium">Pain {d.maxPain}/10</p><p className="text-sm capitalize text-muted">Bleeding: {d.bleeding}</p></div>
          </div>
          {d.logs.map((l) => (
            <article key={l.id} className="mt-4 border-t border-line pt-4">
              <p className="num text-sm text-muted">Feeling {l.feeling}/5 · Energy {l.energy}/5 · Pain {l.pain}/10</p>
              {l.note && <p className="mt-2 font-display text-lg italic leading-snug">“{l.note}”</p>}
              {l.symptoms.length > 0 && <div className="mt-3"><Chips symptoms={l.symptoms} /></div>}
              {(l.impact?.missedSchool || l.impact?.missedWork || l.impact?.cancelledPlans) && (
                <p className="mt-3 text-sm text-ink font-medium">{[l.impact.missedSchool && "Missed school", l.impact.missedWork && "Missed work", l.impact.cancelledPlans && "Cancelled plans"].filter(Boolean).join(" · ")}</p>
              )}
              <DeleteEntry id={l.id} date={l.date} />
            </article>
          ))}
        </>)}
      </motion.div>
    </div>
  );
}
