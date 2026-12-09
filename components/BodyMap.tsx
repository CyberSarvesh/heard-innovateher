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
          <ellipse cx="100" cy="38" rx="19" ry="23" />
          <path d="M93 60 V72 M107 60 V72" />
          <path d="M93 72 C80 74 67 79 62 90 M107 72 C120 74 133 79 138 90" />
          <path d="M62 90 C64 125 77 150 77 187 C77 215 63 225 64 252 C66 305 74 360 76 410" />
          <path d="M138 90 C136 125 123 150 123 187 C123 215 137 225 136 252 C134 305 126 360 124 410" />
          <path d="M62 90 C52 130 46 180 44 228 M138 90 C148 130 154 180 156 228" />
          <path d="M64 252 C82 270 118 270 136 252" />
          <path d="M100 266 C98 320 98 370 100 410" />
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
