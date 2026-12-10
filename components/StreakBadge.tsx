"use client";
import { Flower2 } from "lucide-react";

// Kind wording only. A zero never shows as a failure.
export default function StreakBadge({ run, thisWeek, good }: { run: number; thisWeek: number; good: number }) {
  const line = run >= 2 ? `${run} days in a row. Lovely.` : thisWeek > 0 ? `${thisWeek} ${thisWeek === 1 ? "day" : "days"} logged this week.` : "A fresh start. Any amount helps.";
  const petals = Math.min(7, thisWeek);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
      <span className="flex items-center gap-1" role="img" aria-label={`${thisWeek} of 7 days logged this week`}>
        {Array.from({ length: 7 }, (_, i) => <Flower2 key={i} size={16} strokeWidth={1.5} className={i < petals ? "text-accent" : "text-line"} />)}
      </span>
      <span>{line}</span>
      {good > 0 && <span className="rounded-full bg-calm/20 px-3 py-0.5 text-ink">{good} good {good === 1 ? "day" : "days"} this month</span>}
    </div>
  );
}
