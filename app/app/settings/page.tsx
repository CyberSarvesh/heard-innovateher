"use client";
import { useEffect, useState } from "react";
import { LANGS, getLang } from "@/lib/i18n";
import { useLiveQuery } from "dexie-react-hooks";
import { db, deleteEverything, exportJSON } from "@/lib/db";
import { loadDemoData, removeDemoData } from "@/lib/demoData";

export default function Settings() {
  const [theme, setTheme] = useState(() => (typeof window === "undefined" ? "light" : localStorage.getItem("heard.theme") ?? "light"));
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
        <span className="flex gap-2"><input aria-label="Period start date" type="date" value={start} onChange={(e) => setStart(e.target.value)} className="rounded-xl border border-line bg-bg px-3 py-1.5" />
          <button className="btn" disabled={!start} onClick={async () => { await db.cycles.add({ id: crypto.randomUUID(), startDate: start }); setStart(""); setMsg("Cycle added."); }}>Add</button></span></div>
      <div className={row}><span>Load demo data (Priya, 3 months)</span><span className="flex flex-wrap gap-2"><button className="btn" onClick={async () => { if (await loadDemoData()) setMsg("Demo data loaded."); }}>Load demo data</button>
        <button className="btn btn-ghost" onClick={async () => { await removeDemoData(); setMsg("Demo data removed. Your own entries are unchanged."); }}>Remove demo data</button></span></div>
      <div className={row}><span>Export my data (JSON)</span><button className="btn btn-ghost" onClick={exportJSON}>Export</button></div>
      <div className={row}><span>Delete everything on this device</span><button className="btn btn-ghost" onClick={async () => { if (confirm("Delete all logs and cycles? This cannot be undone.")) { await deleteEverything(); setMsg("Everything deleted."); } }}>Delete everything</button></div>
      <p role="status" className="text-sm text-primary">{msg}</p>
      <section className="card p-5 text-sm text-muted"><h2 className="mb-2 text-xl text-ink">About and disclaimers</h2>
        <p>Heard organises what you tell it. It does not diagnose, treat, or replace a doctor. In an emergency, call your local emergency number. Your data stays in this browser. Only the text of a note is sent to an AI service to find symptoms.</p></section>
    </div>
  );
}
