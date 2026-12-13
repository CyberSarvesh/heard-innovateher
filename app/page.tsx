import Link from "next/link";
import { Mic, LineChart, FileText, Lock } from "lucide-react";
import DismissedStrip from "@/components/DismissedStrip";
import WhyItMatters from "@/components/WhyItMatters";
import PainStrip from "@/components/PainStrip";
import { buildDemoData } from "@/lib/demoData";
import { buildBrief } from "@/lib/brief";
import { cap } from "@/lib/insights";

const features = [
  { icon: Mic, t: "Just talk", d: "Say it the way you would to a friend. Heard turns it into tagged symptoms you can edit." },
  { icon: LineChart, t: "See the pattern", d: "A cycle heatmap and body map show what repeats, and when." },
  { icon: FileText, t: "Walk in prepared", d: "A one-page brief with facts, impact, and the questions to ask." },
];

export default function Landing() {
  const demo = buildDemoData();
  const sample = buildBrief(demo.logs, demo.cycles, { from: "0000-00-00", to: demo.logs[demo.logs.length - 1].date, reason: "", tried: "", concern: "" });
  return (
    <main className="relative mx-auto max-w-5xl overflow-hidden px-6 py-16">
      <div className="blob -right-24 -top-10 h-96 w-96 bg-primary" /><div className="blob -left-24 top-72 h-80 w-80 bg-accent" />
      <p className="relative font-display text-3xl">Heard<span className="text-accent">.</span></p>
      <section className="relative mt-16 grid items-center gap-12 md:grid-cols-2">
        <div>
          <h1 className="text-5xl leading-[1.05] md:text-6xl">Your symptoms are real. Let&apos;s make them <em className="text-primary">heard</em>.</h1>
          <p className="mt-5 max-w-md text-lg text-muted">Heard turns everyday notes into a clear brief, so you go into appointments with evidence and come out with answers.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn" href="/app">Start logging, no account needed</Link>
            <Link className="btn btn-ghost" href="/app/settings?demo=1">Try with demo data</Link>
            <Link className="btn btn-ghost" href="/app/settings?demo=1&tour=1">Take the 60-second tour</Link>
          </div>
        </div>
        {/* The real brief built from the demo data, so this card can never drift from what the app shows. */}
        <div aria-hidden className="card rotate-2 p-6 md:rotate-3" style={{ background: "#fff", color: "#2a1f2d" }}>
          <p className="font-display text-lg">Doctor visit brief</p>
          <p className="text-xs text-[#6e6170]">Priya, 3 months, demo data</p>
          <div className="mt-3"><PainStrip days={sample.days} dates={false} /></div>
          <div className="mt-2 space-y-2 text-sm">
            {sample.stats.filter((s) => s.name === "pelvic pain" || s.name === "fatigue").map((s) => (
              <div key={s.name} className="flex justify-between border-t border-[#eadfd6] pt-2"><span>{cap(s.name)}</span><span className="num">{s.days} days · avg {s.avgSeverity}/10</span></div>
            ))}
            <p className="pt-2 text-xs text-[#6e6170]">{sample.patterns[0]}</p>
          </div>
        </div>
      </section>
      <DismissedStrip />
      <section className="relative mt-12 grid gap-4 md:grid-cols-3">
        {features.map(({ icon: I, t, d }) => (
          <div key={t} className="card p-6"><I className="text-primary" strokeWidth={1.5} /><h2 className="mt-3 text-xl">{t}</h2><p className="mt-1 text-muted">{d}</p></div>
        ))}
      </section>
      <WhyItMatters />
      <section className="relative card mt-12 flex items-start gap-4 p-6"><Lock className="mt-1 shrink-0 text-primary" strokeWidth={1.5} />
        <p><strong className="font-display text-xl">Private by design.</strong> <span className="text-muted">Your logs stay on your device. No account. Export or delete everything any time. Heard does not diagnose.</span></p></section>
    </main>
  );
}
