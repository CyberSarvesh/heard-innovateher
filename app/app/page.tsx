"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, todayISO } from "@/lib/db";
import { daysAgo } from "@/lib/date";
import { localExtract } from "@/lib/extract";
import { checkRedFlags } from "@/lib/redFlags";
import type { Bleeding, Log, Symptom } from "@/lib/types";
import Orb from "@/components/Orb";
import MagicMoment from "@/components/MagicMoment";
import RedFlagBanner from "@/components/RedFlagBanner";
import CycleRing from "@/components/CycleRing";
import { cycleInfo, lengthRange } from "@/lib/cycle";
import StreakBadge from "@/components/StreakBadge";
import DeleteEntry from "@/components/DeleteEntry";
import { streak } from "@/lib/stats";
import { getLang, tr, type Lang } from "@/lib/i18n";

const painColor = (p: number) => {
  const stops = ["#81b29a", "#f2cc8f", "#e07a5f", "#9e2a4f"];
  const x = (p / 10) * 3, i = Math.min(2, Math.floor(x)), f = x - i;
  const h = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
  const [a, b] = [h(stops[i]), h(stops[i + 1])];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
};

const BLEED: Bleeding[] = ["none", "spotting", "light", "medium", "heavy"];

function greeting(lang: Lang) { const h = new Date().getHours(); return tr(h < 12 ? "greet.morning" : h < 18 ? "greet.afternoon" : "greet.evening", lang); }

export default function Today() {
  const [feeling, setFeeling] = useState(3), [pain, setPain] = useState(0), [energy, setEnergy] = useState(3);
  const [bleeding, setBleeding] = useState<Bleeding>("none");
  const [note, setNote] = useState("");
  const [past, setPast] = useState(""); // empty means today
  const banner = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => setLang(getLang()), []);
  const [flags, setFlags] = useState<string[]>([]);
  const today = todayISO();
  const todays = useLiveQuery(() => db.logs.where("date").equals(today).toArray(), [today]) ?? [];
  const cycles = useLiveQuery(() => db.cycles.toArray(), []) ?? [];
  const info = cycleInfo(cycles, today);
  const allLogs = useLiveQuery(() => db.logs.toArray(), []) ?? [];
  const st = streak(allLogs, today);
  const weekAgo = daysAgo(6);
  const weekCount = useLiveQuery(async () => new Set((await db.logs.where("date").aboveOrEqual(weekAgo).toArray()).map((l) => l.date)).size, [weekAgo]) ?? 0;

  async function extract(id: string, text: string) {
    try {
      const res = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ note: text }) });
      if (!res.ok) throw new Error();
      const data = await res.json();
      const symptoms: Symptom[] = data.symptoms ?? [];
      await db.logs.update(id, { symptoms, impact: data.impact, pendingAI: false });
    } catch {
      // Offline or server down: tag on this device so the note is never left waiting.
      const { symptoms, impact } = localExtract(text);
      await db.logs.update(id, { symptoms, impact, pendingAI: false });
    }
  }

  // Retry any note that could not be tagged earlier.
  useEffect(() => {
    db.logs.filter((l) => !!l.pendingAI && !!l.note).toArray().then((ls) => ls.forEach((l) => extract(l.id, l.note!)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    setSaving(true);
    const redFlags = checkRedFlags({ note, pain, bleeding });
    setFlags(redFlags);
    // The banner sits above the form. Bring it into view so a safety message is never missed.
    if (redFlags.length) requestAnimationFrame(() => { banner.current?.scrollIntoView({ block: "center" }); banner.current?.focus({ preventScroll: true }); });
    const log: Log = { id: crypto.randomUUID(), date: past || today, feeling: feeling as Log["feeling"], pain, energy: energy as Log["energy"], bleeding, note: note.trim() || undefined, symptoms: [], redFlags, createdAt: Date.now(), pendingAI: !!note.trim() };
    await db.logs.add(log);
    if (note.trim()) await extract(log.id, note.trim());
    setNote(""); setPast(""); setSaving(false);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  const removeChip = async (log: Log, i: number) => db.logs.update(log.id, { symptoms: log.symptoms.filter((_, k) => k !== i) });

  return (
    <div className="relative">
      <div className="blob -right-10 -top-10 h-72 w-72 bg-primary" />
      <p className="text-muted">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
      <h1 className="mt-1 text-4xl md:text-5xl">{greeting(lang)}. {tr("today.pre", lang)}<em className="text-primary">{tr("today.em", lang)}</em>{tr("today.post", lang)}</h1>
      <StreakBadge run={st.run} thisWeek={st.thisWeek} good={st.goodThisMonth} />
      <div ref={banner} tabIndex={-1} className="mt-6 outline-none"><RedFlagBanner flags={flags} /></div>
      {info && <div className="mt-4"><CycleRing info={info} range={lengthRange(cycles)} /></div>}

      <section className="card mt-4 space-y-6 p-6" aria-label="Quick log">
        <Slider id="feeling" label={tr("today.feeling", lang)} min={1} max={5} value={feeling} onChange={setFeeling} hint="1 rough, 5 great" />
        <Slider id="pain" label={tr("today.pain", lang)} min={0} max={10} value={pain} onChange={setPain} color={painColor(pain)} hint="0 none, 10 worst" />
        <Slider id="energy" label={tr("today.energy", lang)} min={1} max={5} value={energy} onChange={setEnergy} hint="1 drained, 5 energised" />
        <div>
          <p id="flow-label" className="font-medium">{tr("today.flow", lang)}</p>
          <div role="radiogroup" aria-labelledby="flow-label" className="mt-3 flex flex-wrap gap-2">
            {BLEED.map((b) => (
              <button key={b} role="radio" aria-checked={bleeding === b} onClick={() => setBleeding(b)}
                className={`rounded-full border px-4 py-1.5 text-sm capitalize ${bleeding === b ? "border-primary bg-primary text-bg" : "border-line"}`}>{tr(`bleed.${b}` as const, lang)}</button>
            ))}
          </div>
        </div>
        <div>
          <Orb value={note} onText={setNote} />
          <p className="text-center text-sm text-muted">{tr("today.talk", lang)}</p>
          <label className="sr-only" htmlFor="note">Notes</label>
          <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="cramps again, worse on the left, skipped class..."
            className="mt-3 w-full rounded-2xl border border-line bg-bg p-4" />
        </div>
        <label className="flex flex-wrap items-center gap-2 text-sm text-muted">Logging for
          <input type="date" value={past || today} max={today} onChange={(e) => setPast(e.target.value === today ? "" : e.target.value)} className="rounded-xl border border-line bg-bg px-3 py-1.5 text-ink" />
          {past && <span className="text-ink">a past day, not today</span>}
        </label>
        <div className="flex items-center gap-4">
          <button className="btn" onClick={save} disabled={saving}>{saving ? tr("today.saving", lang) : tr("today.save", lang)}</button>
          <span role="status" aria-live="polite" className={`flex items-center gap-1.5 text-sm text-calm transition-opacity ${saved ? "opacity-100" : "opacity-0"}`}>{saved && <><Check size={16} aria-hidden /> {tr("today.saved", lang)}</>}</span>
        </div>
        <p className="text-xs text-muted">Your logs are saved on this device only. If AI tagging is switched on, the note text is sent to tag it. Voice typing uses your browser&apos;s speech service, which may send audio to its maker.</p>
      </section>

      {todays.length > 0 && (
        <section className="mt-8 space-y-4" aria-label="Today's entries">
          <h2 className="text-2xl">Today so far</h2>
          {todays.map((l) => (
            <article key={l.id} className="card p-5">
              <p className="num text-sm text-muted">Pain {l.pain}/10 · Feeling {l.feeling}/5 · Energy {l.energy}/5 · Bleeding {l.bleeding}</p>
              <div className="mt-3">
                {l.pendingAI ? <p className="text-sm text-muted">Saved. Tags will be added when AI is reachable.</p>
                  : l.note ? <MagicMoment note={l.note} symptoms={l.symptoms} onRemove={(i) => removeChip(l, i)} />
                  : <p className="text-sm text-muted">No note, so no tags. Add a few words next time to see the magic.</p>}
              </div>
              <DeleteEntry id={l.id} date={l.date} />
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

function Slider({ id, label, min, max, value, onChange, color = "var(--primary)", hint }: { id: string; label: string; min: number; max: number; value: number; onChange: (n: number) => void; color?: string; hint: string }) {
  return (
    <div>
      <div className="flex justify-between"><label htmlFor={id} className="font-medium">{label}</label><span className="num" style={{ color }}>{value}</span></div>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} aria-valuetext={`${value} of ${max}`} aria-describedby={`${id}-hint`} className="heard-range mt-3 w-full" style={{ ["--fill" as string]: color, ["--pct" as string]: `${((value - min) / (max - min)) * 100}%` }} />
      <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>
    </div>
  );
}
