"use client";
import type { Log, BodyArea } from "@/lib/types";

// Hotspot positions on a 200x420 front silhouette (left/right = person's own side, so x flips).
const POS: Record<BodyArea, [number, number]> = {
  head: [100, 40], chest: [100, 120], breasts: [100, 135], abdomen: [100, 195], pelvis: [100, 240],
  lower_back: [100, 215], legs: [100, 330], joints: [70, 300], skin: [140, 160], mind: [100, 40],
};

export default function BodyMap({ logs }: { logs: Log[] }) {
  const spots = new Map<string, { area: BodyArea; side?: string; n: number }>();
  for (const l of logs) for (const s of l.symptoms) {
    if (!s.bodyArea || s.bodyArea === "mind") continue;
    const k = `${s.bodyArea}-${s.side ?? ""}`;
    const cur = spots.get(k) ?? { area: s.bodyArea, side: s.side, n: 0 };
    cur.n++; spots.set(k, cur);
  }
  const list = [...spots.values()];
  const max = Math.max(1, ...list.map((s) => s.n));
  return (
    <figure className="mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 200 420" role="img" aria-label={`Body map. ${list.sort((a, b) => b.n - a.n).slice(0, 3).map((s) => `${s.area.replace("_", " ")} ${s.side ?? ""} ${s.n} entries`).join("; ")}`}>
        <defs><radialGradient id="glow"><stop offset="0" stopColor="#e07a5f" stopOpacity=".9" /><stop offset="1" stopColor="#e07a5f" stopOpacity="0" /></radialGradient></defs>
        <g fill="none" stroke="var(--ink-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="100" cy="38" r="22" />
          <path d="M92 60 v14 M108 60 v14" />
          <path d="M60 86 Q100 74 140 86 Q152 120 146 175 Q150 215 138 250 L132 410 M60 86 Q48 120 54 175 Q50 215 62 250 L68 410" />
          <path d="M62 250 Q100 270 138 250" />
          <path d="M100 262 V410" />
        </g>
        {list.map((s, i) => {
          const [x0, y] = POS[s.area];
          const x = s.side === "left" ? x0 + 22 : s.side === "right" ? x0 - 22 : x0; // viewer sees mirrored
          const r = 14 + (s.n / max) * 22;
          return (
            <g key={i} style={{ transformOrigin: `${x}px ${y}px`, animation: "pulse 2.6s infinite ease-in-out" }}>
              <circle cx={x} cy={y} r={r} fill="url(#glow)"><title>{`${s.area.replace("_", " ")}${s.side ? ` (${s.side})` : ""}: ${s.n} entries`}</title></circle>
            </g>
          );
        })}
      </svg>
      <figcaption className="text-center text-xs text-muted">Brighter glow means logged more often. Left and right are your own sides.</figcaption>
    </figure>
  );
}
