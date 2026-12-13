"use client";
import { useState } from "react";
import { Copy, Plus, Check } from "lucide-react";
import Link from "next/link";
import { CATEGORIES, SCRIPTS, rank, type Script } from "@/lib/scripts";

export default function Advocate() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [saved, setSaved] = useState<string[]>(() => (typeof window === "undefined" ? [] : JSON.parse(localStorage.getItem("heard.savedScripts") ?? "[]")));
  const [copied, setCopied] = useState("");
  const suggested = q.trim() ? rank(q) : [];
  const list = SCRIPTS.filter((s) => !cat || s.category === cat);
  // Toggle, so a script added by mistake can be taken out of the brief again.
  const toggle = (id: string) => { const n = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]; setSaved(n); localStorage.setItem("heard.savedScripts", JSON.stringify(n)); };
  const copy = async (s: Script) => { await navigator.clipboard.writeText(s.text); setCopied(s.id); setTimeout(() => setCopied(""), 1500); };
  const card = (s: Script) => <Card key={s.id} s={s} copied={copied === s.id} saved={saved.includes(s.id)} onCopy={copy} onToggle={toggle} />;
  return (
    <div>
      <h1 className="text-4xl">Advocate mode</h1>
      <p className="mt-2 text-muted">Respectful words for when you feel dismissed. Tell us what happened.</p>
      <Link href="/app/practice" className="card mt-4 flex items-center justify-between gap-3 p-4 transition-transform hover:-translate-y-0.5"><span><strong className="font-display text-lg">Practice with a pretend doctor</strong><br /><span className="text-sm text-muted">Rehearse the hard moments. 3 situations, about 2 minutes each.</span></span><span className="btn text-sm">Start</span></Link>
      <label htmlFor="sit" className="sr-only">Describe your situation</label>
      <textarea id="sit" value={q} onChange={(e) => setQ(e.target.value)} rows={2} placeholder="The doctor said it's just stress and wouldn't order a test..." className="mt-4 w-full rounded-2xl border border-line bg-surface p-4" />
      {suggested.length > 0 && <section className="mt-6"><h2 className="mb-3 text-2xl">Try these first</h2><div className="grid gap-4 md:grid-cols-2">{suggested.map(card)}</div></section>}
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Category">
        {["", ...CATEGORIES].map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full border px-4 py-1.5 text-sm ${cat === c ? "border-primary bg-primary text-bg" : "border-line"}`}>{c || "All"}</button>)}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">{list.map(card)}</div>
    </div>
  );
}

// Defined outside the page so a click does not rebuild every card and drop keyboard focus.
function Card({ s, copied, saved, onCopy, onToggle }: { s: Script; copied: boolean; saved: boolean; onCopy: (s: Script) => void; onToggle: (id: string) => void }) {
  return (
    <article className="card p-5">
      <p className="text-xs uppercase tracking-wide text-muted">{s.category}</p>
      <h3 className="mt-1 text-lg">{s.title}</h3>
      <p className="mt-2 font-display text-[17px] italic leading-snug">“{s.text}”</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-ghost text-sm" onClick={() => onCopy(s)}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy"}</button>
        <button className="btn btn-ghost text-sm" aria-pressed={saved} onClick={() => onToggle(s.id)}>{saved ? <Check size={16} /> : <Plus size={16} />} {saved ? "In my brief (remove)" : "Add to my brief"}</button>
      </div>
    </article>
  );
}
