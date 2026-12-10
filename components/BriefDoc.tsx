import type { BriefData } from "@/lib/brief";
import { cap } from "@/lib/insights";

const MUTED = "#6e6170", LINE = "#eadfd6";

// Always light, like paper, even in dark mode.
export default function BriefDoc({ b }: { b: BriefData }) {
  return (
    <article aria-label="Doctor visit brief preview" className="card mx-auto w-full max-w-[720px] p-8 print:border-0 print:shadow-none" style={{ background: "#fff", color: "#2a1f2d" }}>
      <header className="flex items-baseline justify-between pb-3" style={{ borderBottom: `1px solid ${LINE}` }}>
        <h2 className="text-2xl">Doctor visit brief</h2><span className="font-display text-lg">Heard<span style={{ color: "#e07a5f" }}>.</span></span>
      </header>
      <p className="num mt-1 text-xs" style={{ color: MUTED }}>Period covered: {b.from} to {b.to} · {b.daysLogged} days logged</p>
      <Sec t="Reason for visit"><p>{b.reason || "Not provided"}. Top concern: {b.concern || "not provided"}.</p></Sec>
      <Sec t="Key symptoms">
        {b.stats.length === 0 ? <p className="text-sm">No symptoms logged in this range.</p> : (
          <table className="w-full text-sm"><thead><tr className="text-left" style={{ color: MUTED }}><th>Symptom</th><th>Days</th><th>Avg</th><th>Max</th></tr></thead>
            <tbody className="num">{b.stats.map((s) => <tr key={s.name} style={{ borderTop: `1px solid ${LINE}` }}><td className="font-sans">{cap(s.name)}</td><td>{s.days}</td><td>{s.avgSeverity}/10</td><td>{s.maxSeverity}/10</td></tr>)}</tbody></table>
        )}
      </Sec>
      {b.patterns.length > 0 && <Sec t="Cycle-linked patterns"><ul className="list-disc pl-5 text-sm">{b.patterns.map((p) => <li key={p}>{p}</li>)}</ul></Sec>}
      <Sec t="Impact on daily life"><p className="text-sm">{b.impact.school} missed school day(s), {b.impact.work} missed work day(s), {b.impact.cancelled} cancelled plan(s).</p></Sec>
      <Sec t="Treatments tried"><p className="text-sm">{b.tried || "Not provided"}</p></Sec>
      <Sec t="Questions I would like to ask"><ol className="list-decimal pl-5 text-sm">{b.questions.map((q) => <li key={q}>{q}</li>)}</ol></Sec>
      <footer className="mt-6 pt-2 text-xs" style={{ color: MUTED, borderTop: `1px solid ${LINE}` }}>{b.footer}</footer>
    </article>
  );
}

function Sec({ t, children }: { t: string; children: React.ReactNode }) {
  return <section className="mt-5"><h3 className="mb-1 text-sm uppercase tracking-wide" style={{ color: "#7a3e65", fontFamily: "var(--font-inter)", fontWeight: 600 }}>{t}</h3>{children}</section>;
}
