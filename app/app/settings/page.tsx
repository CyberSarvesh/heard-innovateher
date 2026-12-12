"use client";
import { useEffect, useState } from "react";
import { LANGS, getLang } from "@/lib/i18n";
import { useLiveQuery } from "dexie-react-hooks";
import { db, deleteEverything, exportJSON, importJSON, todayISO } from "@/lib/db";
import { loadDemoData, removeDemoData } from "@/lib/demoData";

export default function Settings() {
  const [theme, setTheme] = useState(() => (typeof window === "undefined" ? "light" : document.documentElement.dataset.theme ?? "light"));
  const [msg, setMsg] = useState("");
  const cycles = useLiveQuery(() => db.cycles.orderBy("startDate").reverse().toArray(), []) ?? [];
  const [start, setStart] = useState("");
  const setT = (t: string) => { setTheme(t); localStorage.setItem("heard.theme", t); document.documentElement.dataset.theme = t; };
  useEffect(() => {
    if (new URLSearchParams(location.search).get("demo") === "1") loadDemoData().then((ok) => {
      if (!ok) { history.replaceState(null, "", location.pathname); setMsg("Demo data not loaded. Your entries are unchanged."); return; }
      setMsg("Demo data loaded.");
      if (new URLSearchParams(location.search).get("tour") === "1") { localStorage.setItem("heard.tour", "0"); location.replace("/app"); }
      else location.replace("/app/insights");
    });
  }, []);
  const row = "card flex flex-wrap items-center justify-between gap-3 p-5";
  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Settings</h1>
      <div className={row}><span>Language</span><div className="flex gap-2">{LANGS.map((l) => <button key={l.id} lang={l.id} aria-pressed={getLang() === l.id} className={`rounded-full border px-4 py-1.5 text-sm ${getLang() === l.id ? "border-primary bg-primary text-bg" : "border-line"}`} onClick={() => { localStorage.setItem("heard.lang", l.id); location.reload(); }}>{l.label}</button>)}</div></div>
        <div className={row}><span>Theme</span><div className="flex gap-2">{["light", "dark"].map((t) => <button key={t} aria-pressed={theme === t} className={`rounded-full border px-4 py-1.5 text-sm capitalize ${theme === t ? "border-primary bg-primary text-bg" : "border-line"}`} onClick={() => setT(t)}>{t}</button>)}</div></div>
      <div className={row}><span>New period started {cycles[0] && <span className="num text-sm text-muted">(last: {cycles[0].startDate})</span>}</span>
        <span className="flex gap-2"><input aria-label="Period start date" type="date" max={todayISO()} value={start} onChange={(e) => setStart(e.target.value)} className="rounded-xl border border-line bg-bg px-3 py-1.5" />
          <button className="btn" disabled={!start} onClick={async () => {
            if (cycles.some((c) => c.startDate === start)) { setMsg("That date is already recorded."); return; }
            await db.cycles.add({ id: crypto.randomUUID(), startDate: start }); setStart(""); setMsg("Cycle added.");
          }}>Add</button></span>
        {cycles.length > 0 && (
          <details className="basis-full text-sm"><summary className="cursor-pointer text-muted">Recorded period starts ({cycles.length})</summary>
            <ul className="mt-2 space-y-1">{cycles.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3"><span className="num">{c.startDate}</span>
                <button className="min-h-[32px] text-primary underline" aria-label={`Remove period start ${c.startDate}`}
                  onClick={async () => { if (confirm(`Remove the period start on ${c.startDate}?`)) { await db.cycles.delete(c.id); setMsg("Period start removed."); } }}>Remove</button></li>))}</ul>
          </details>)}
      </div>
      <div className={row}><span>Load demo data (Priya, 3 months)</span><span className="flex flex-wrap gap-2"><button className="btn" onClick={async () => { if (await loadDemoData()) setMsg("Demo data loaded."); }}>Load demo data</button>
        <button className="btn btn-ghost" onClick={async () => { await removeDemoData(); setMsg("Demo data removed. Your own entries are unchanged."); }}>Remove demo data</button></span></div>
      <div className={row}><span>Export my data (JSON)</span><button className="btn btn-ghost" onClick={exportJSON}>Export</button></div>
      <div className={row}><span>Restore from an export</span>
        <label className="btn btn-ghost cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2">Choose file
          <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => {
            const file = e.target.files?.[0]; e.target.value = "";
            if (!file) return;
            const n = await importJSON(await file.text());
            if (n === null) { setMsg("That file is not a Heard export. Nothing changed."); return; }
            localStorage.setItem("heard.onboarded", "1");
            setMsg(`Restored ${n} ${n === 1 ? "entry" : "entries"}.`);
          }} /></label></div>
      <div className={row}><span>Delete everything on this device</span><button className="btn btn-ghost" onClick={async () => { if (confirm("Delete all logs, cycles and saved scripts? This cannot be undone.")) { await deleteEverything(); setMsg("Everything deleted."); } }}>Delete everything</button></div>
      <p role="status" className="text-sm text-primary">{msg}</p>
      <section className="card p-5 text-sm text-muted"><h2 className="mb-2 text-xl text-ink">About and disclaimers</h2>
        <p>Heard organises what you tell it. It does not diagnose, treat, or replace a doctor. In an emergency, call your local emergency number. Your logs stay in this browser. If AI is switched on, the text of a note is sent to Google Gemini to find symptoms, and the summary sentences on Insights are sent to be reworded. Voice typing uses your browser&apos;s speech service, which may send audio to its maker.</p></section>
    </div>
  );
}
