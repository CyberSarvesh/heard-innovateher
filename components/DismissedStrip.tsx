"use client";
import { useEffect, useState } from "react";

const LINES = ["It's normal.", "It's just stress.", "Try ibuprofen."];

// Types the phrases many women hear, then answers them. Static text if motion is reduced.
export default function DismissedStrip() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  useEffect(() => {
    if (reduced || i >= LINES.length) return;
    if (n < LINES[i].length) { const t = setTimeout(() => setN(n + 1), 55); return () => clearTimeout(t); }
    const t = setTimeout(() => { setI(i + 1); setN(0); }, 700);
    return () => clearTimeout(t);
  }, [i, n, reduced]);
  const done = reduced || i >= LINES.length;
  return (
    <section aria-label="What women often hear" className="relative mt-16 rounded-card bg-[#16121a] px-6 py-10 text-center text-[#f4ede6]">
      <p className="sr-only">Many women hear: {LINES.join(" ")} Heard helps you answer back with evidence.</p>
      <div aria-hidden className="min-h-[7.5rem] space-y-1 font-display text-2xl md:text-3xl">
        {LINES.map((l, k) => (
          <p key={l} className={done || k < i ? "text-[#a99baa] line-through decoration-[#e07a5f]" : "text-[#f4ede6]"} style={{ visibility: done || k <= i ? "visible" : "hidden" }}>
            {done || k < i ? l : l.slice(0, n)}{!done && k === i && <span className="ml-0.5 inline-block w-[2px] animate-pulse bg-[#e07a5f]">&nbsp;</span>}
          </p>
        ))}
      </div>
      <p className="mt-6 font-display text-3xl md:text-4xl" style={{ opacity: done ? 1 : 0, transition: "opacity 1s" }}>Your symptoms are real. <em className="text-[#e07a5f]">Be heard.</em></p>
    </section>
  );
}
