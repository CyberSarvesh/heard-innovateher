import type { Change } from "@/lib/changes";

const DOT: Record<Change["kind"], string> = { new: "#9e2a4f", more: "#e07a5f", less: "#81b29a", gone: "#81b29a" };

export default function WhatChanged({ changes }: { changes: Change[] }) {
  if (!changes.length) return null;
  return (
    <section aria-label="What changed">
      <h2 className="mb-3 text-2xl">What changed lately</h2>
      <ul className="card divide-y divide-line">
        {changes.map((c) => (
          <li key={c.name} className="flex items-center gap-3 p-4">
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: DOT[c.kind] }} />
            <span>{c.text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Last 30 days against the 30 before. Counts of days, not a diagnosis. Worth mentioning to your doctor.</p>
    </section>
  );
}
