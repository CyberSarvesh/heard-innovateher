"use client";
import { useState } from "react";
import { db, todayISO } from "@/lib/db";

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [start, setStart] = useState("");
  const finish = async () => {
    if (start) await db.cycles.add({ id: crypto.randomUUID(), startDate: start });
    localStorage.setItem("heard.onboarded", "1");
    onDone();
  };
  const steps = [
    <div key="0"><h1 className="text-4xl md:text-5xl">You deserve to be <em className="text-primary">heard</em>.</h1>
      <p className="mt-4 text-muted">Log how you feel in seconds. Heard turns it into evidence your doctor can act on.</p></div>,
    <div key="1"><h1 className="text-4xl">Our privacy promise</h1>
      <ul className="mt-4 space-y-2 text-muted">
        <li>Your logs stay on this device. No account.</li>
        <li>If AI is on, note text and summary sentences go to it, without your name.</li>
        <li>Export or delete everything, any time.</li></ul></div>,
    <div key="2"><h1 className="text-4xl">When did your last period start?</h1>
      <p className="mt-2 text-muted">Optional. It helps Heard line up your symptoms with your cycle.</p>
      <label className="mt-4 block"><span className="sr-only">Last period start date</span>
        <input type="date" max={todayISO()} value={start} onChange={(e) => setStart(e.target.value)} className="rounded-xl border border-line bg-surface px-4 py-2" /></label></div>,
  ];
  return (
    <main className="relative mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <div className="blob -right-20 top-10 h-80 w-80 bg-primary" /><div className="blob -left-20 bottom-10 h-72 w-72 bg-accent" />
      <div className="relative">{steps[step]}
        <div className="mt-8 flex items-center gap-3">
          {step < 2 ? <button className="btn" onClick={() => setStep(step + 1)}>Continue</button>
            : <button className="btn" onClick={finish}>{start ? "Start logging" : "Skip and start"}</button>}
          <span className="num text-sm text-muted">{step + 1} / 3</span>
        </div>
      </div>
    </main>
  );
}
