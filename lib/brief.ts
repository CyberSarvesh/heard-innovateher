import type { Log, Cycle } from "./types";
import { computeFacts, symptomStats, daysAffected, cap, type SymptomStat } from "./insights";
import { SCRIPTS } from "./scripts";
import { isDemo } from "./demoData";
import { painDays, ownWords, type PainDay, type Quote } from "./painPicture";

export type Answers = { from: string; to: string; reason: string; tried: string; concern: string; includeQuotes?: boolean };

export type BriefData = {
  from: string; to: string; daysLogged: number;
  reason: string; concern: string; tried: string;
  stats: SymptomStat[]; patterns: string[];
  impact: { school: number; work: number; cancelled: number };
  questions: string[];
  days: PainDay[]; quotes: Quote[];
  footer: string;
};

export const FOOTER = "Patient-reported log generated with Heard. Not a diagnosis.";

const noStop = (s: string) => s.trim().replace(/[.\s]+$/, "");

// Lower-cases a leading capital, but leaves "I" and acronyms such as PCOS alone.
const midSentence = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export const DEMO_FOOTER = `${FOOTER} Includes made-up demo data, not a real patient record.`;

export function buildBrief(logs: Log[], cycles: Cycle[], a: Answers, savedScriptIds: string[] = []): BriefData {
  const inRange = logs.filter((l) => l.date >= a.from && l.date <= a.to);
  const stats = symptomStats(inRange).slice(0, 6);
  const patterns = computeFacts(inRange, cycles).filter((f) => f.id.startsWith("align") || f.id === "side").map((f) => f.text);
  const top = stats[0]?.name ?? "my symptoms";
  const questions = [
    `What could be causing my ${top}, and what would help us find out?`,
    "Are there tests (such as an ultrasound or blood work) that would be useful?",
    a.tried.trim() ? `I have tried ${noStop(a.tried)}. What other options are there?` : "What treatment options are there?",
    "Would a referral to a specialist make sense?",
    "When should I come back, and which signs mean I should seek urgent care?",
    ...SCRIPTS.filter((s) => savedScriptIds.includes(s.id)).map((s) =>
      // Scripts are written to be spoken, so fill any blank before it goes on paper.
      s.text.replace("[concern]", midSentence(noStop(a.concern)) || "why my symptoms are this strong")),
  ];
  return {
    from: a.from, to: a.to, daysLogged: new Set(inRange.map((l) => l.date)).size,
    reason: noStop(a.reason), concern: noStop(a.concern), tried: a.tried.trim(),
    stats, patterns, impact: daysAffected(inRange), questions, footer: inRange.some((l) => isDemo(l.id)) ? DEMO_FOOTER : FOOTER,
    days: painDays(inRange, cycles, a.to), quotes: a.includeQuotes === false ? [] : ownWords(inRange),
  };
}

export function briefText(b: BriefData): string {
  return [
    "DOCTOR VISIT BRIEF", `Period covered: ${b.from} to ${b.to} (${b.daysLogged} days logged)`,
    `Reason for visit: ${b.reason || "not provided"}`, `Top concern: ${b.concern || "not provided"}`, "",
    "Key symptoms:", ...b.stats.map((s) => `- ${cap(s.name)}: ${s.days} days, average ${s.avgSeverity}/10, highest ${s.maxSeverity}/10`),
    ...(b.patterns.length ? ["", "Cycle-linked patterns:", ...b.patterns.map((p) => `- ${p}`)] : []),
    "", `Impact: ${b.impact.school} missed school day(s), ${b.impact.work} missed work day(s), ${b.impact.cancelled} cancelled plan(s)`,
    `Treatments tried: ${b.tried || "not provided"}`,
    ...(b.quotes.length ? ["", "In my own words:", ...b.quotes.map((q) => `- ${q.date} (pain ${q.pain}/10): "${q.text}"`)] : []), "", "Questions to ask:", ...b.questions.map((q, i) => `${i + 1}. ${q}`), "", b.footer,
  ].join("\n");
}
