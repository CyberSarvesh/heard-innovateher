import type { Log, Cycle, Symptom, Bleeding } from "./types";
import { localISO } from "./date";

const DAY = 86400000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

const notes = {
  high: [
    "cramps again, worse on the left, skipped chem lab, couldn't stand up straight",
    "pain so bad this morning I missed class. ibuprofen barely touched it",
    "left side stabbing pain, heating pad helped a little, stayed in bed",
    "really bad cramps and my lower back is killing me, felt bloated all day",
    "pain started in the night, worse on the left. couldn't focus in lecture",
    "cancelled plans with friends, too tired and in too much pain",
  ],
  mid: [
    "dull ache low on the left, bloated, took ibuprofen",
    "tired and achy, lower back sore, heating pad before bed",
    "bloated and exhausted, pelvic ache on and off",
  ],
  low: ["pretty okay today", "bit tired but fine", "good day, went for a run", "slept badly, otherwise fine", "tired after classes"],
  exercise: ["sharp pain in my pelvis when I was running, had to stop", "pain during exercise again, left side, stopped the workout"],
};

const sym = (name: string, bodyArea: Symptom["bodyArea"], severity: number, side?: Symptom["side"]): Symptom => ({
  name, bodyArea, severity, side, confidence: 0.9,
});

export function buildDemoData(): { logs: Log[]; cycles: Cycle[] } {
  const logs: Log[] = [];
  const cycles: Cycle[] = [];
  const today = new Date(localISO() + "T00:00:00Z");
  const CYCLE = 29;
  const total = CYCLE * 3;
  let n = 0;
  for (let c = 0; c < 3; c++) {
    const start = new Date(today.getTime() - (total - c * CYCLE - 1) * DAY);
    cycles.push({ id: `cy${c}`, startDate: iso(start), endDate: iso(new Date(start.getTime() + (CYCLE - 1) * DAY)) });
  }
  for (let i = 0; i < total; i++) {
    const date = new Date(today.getTime() - (total - 1 - i) * DAY);
    const c = Math.floor(i / CYCLE);
    const d = i % CYCLE; // cycle day 0 = period start
    const toNext = CYCLE - d; // days until next period
    const inWindow = d <= 2 || toNext <= 2; // -2..+2 around period start
    if (!inWindow && (i * 7 + c) % 4 === 0) continue; // ~25% skipped on calm days
    if (c === 2 && toNext <= 2) continue; // next period not reached yet
    let pain = inWindow ? 7 + ((i + c) % 3) : d >= 20 ? 3 + (i % 2) : (i % 3 === 0 ? 1 : 0);
    if (pain > 9) pain = 9;
    const luteal = d >= 17;
    const symptoms: Symptom[] = [];
    let note: string;
    if (inWindow) {
      symptoms.push(sym("pelvic pain", "pelvis", pain, "left"), sym("lower back pain", "lower_back", pain - 2, "both"), sym("bloating", "abdomen", 5));
      note = notes.high[(i + c) % notes.high.length];
    } else if (luteal && pain >= 3) {
      symptoms.push(sym("fatigue", "mind", 5 + (d % 3)), sym("bloating", "abdomen", 4), sym("pelvic pain", "pelvis", pain, "left"));
      note = notes.mid[i % notes.mid.length];
    } else {
      note = notes.low[i % notes.low.length];
      if (i % 5 === 0) symptoms.push(sym("fatigue", "mind", 3));
    }
    if (i === 40 || i === 70) {
      note = notes.exercise[i === 40 ? 0 : 1];
      symptoms.push({ name: "pain during exercise", bodyArea: "pelvis", side: "left", severity: 6, confidence: 0.85 });
      pain = Math.max(pain, 5);
    }
    const bleeding: Bleeding = d <= 4 ? (d === 0 ? "medium" : d < 3 ? "heavy" : "light") : "none";
    logs.push({
      id: `demo${n++}`,
      date: iso(date),
      feeling: (pain >= 7 ? 1 + (i % 2) : pain >= 3 ? 3 : 4 + (i % 2)) as Log["feeling"],
      pain,
      energy: (luteal || inWindow ? 1 + (i % 2) : 3 + (i % 3)) as Log["energy"],
      bleeding,
      note,
      symptoms,
      impact: { missedSchool: false, cancelledPlans: /cancelled plans/.test(note) },
      redFlags: [],
      createdAt: date.getTime(),
    });
  }
  // Exactly 4 missed school days: worst-pain days spread across the three cycles.
  const bad = logs.filter((l) => l.pain >= 8);
  const step = Math.max(1, Math.floor(bad.length / 4));
  [0, 1, 2, 3].forEach((k) => (bad[Math.min(bad.length - 1, k * step)].impact!.missedSchool = true));
  return { logs, cycles };
}

export const isDemo = (id: string) => id.startsWith("demo") || /^cy\d$/.test(id);

/** Ask before mixing demo data into a real diary. Returns false if the user says no. */
export async function loadDemoData(ask: (message: string) => boolean = (m) => window.confirm(m)): Promise<boolean> {
  const { db } = await import("./db");
  const real = (await db.logs.toCollection().primaryKeys()).filter((id) => !isDemo(id)).length;
  if (real && !ask(`You have ${real} of your own ${real === 1 ? "entry" : "entries"} on this device. Add the demo data next to them? Your entries are kept, and you can remove the demo data later.`)) return false;
  const { logs, cycles } = buildDemoData();
  await db.transaction("rw", db.logs, db.cycles, async () => {
    await removeDemoData();
    await db.logs.bulkPut(logs);
    await db.cycles.bulkPut(cycles);
  });
  localStorage.setItem("heard.onboarded", "1");
  return true;
}

/** Removes only the demo rows. Your own entries stay. */
export async function removeDemoData() {
  const { db } = await import("./db");
  await db.logs.filter((l) => isDemo(l.id)).delete();
  await db.cycles.filter((c) => isDemo(c.id)).delete();
}
