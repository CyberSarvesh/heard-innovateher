"use client";
import { useState } from "react";
import type { Log, BodyArea } from "@/lib/types";
import { collectSpots } from "@/lib/bodySpots";

type View = "front" | "back";
const NAME: Record<BodyArea, string> = {
  head: "Head", chest: "Chest", breasts: "Breasts", abdomen: "Abdomen", pelvis: "Pelvis", lower_back: "Lower back",
  legs: "Legs", joints: "Joints", skin: "Skin", mind: "Whole body",
};
// Where each area sits on the 200x420 figure, per view.
const FRONT: Partial<Record<BodyArea, [number, number]>> = { head: [100, 38], chest: [100, 108], breasts: [100, 125], abdomen: [100, 185], pelvis: [100, 240], legs: [100, 330], joints: [100, 318], skin: [135, 150] };
const BACK: Partial<Record<BodyArea, [number, number]>> = { head: [100, 38], lower_back: [100, 200], legs: [100, 330], joints: [100, 318], skin: [135, 150], chest: [100, 120] };

export default function BodyMap({ logs }: { logs: Log[] }) {
  const [view, setView] = useState<View>("front");
  const spots = collectSpots(logs);
  const max = Math.max(1, ...spots.map((s) => s.n));
  const pos = view === "front" ? FRONT : BACK;
  const shown = spots.filter((s) => pos[s.area]);
  const whole = spots.filter((s) => s.area === "mind");

  // Place labels in the side gutters and keep them 22px apart so none overlap.
  const placed = shown.map((s) => {
    const [x0, y] = pos[s.area]!;
    // Person's left is the viewer's right on the front, and the viewer's left on the back.
    const dx = s.side === "left" ? (view === "front" ? 24 : -24) : s.side === "right" ? (view === "front" ? -24 : 24) : 0;
    const x = x0 + dx;
    return { s, x, y, right: x >= 100 };
  });
  for (const side of [true, false]) {
    const col = placed.filter((p) => p.right === side).sort((a, b) => a.y - b.y);
    let last = -99;
    col.forEach((p) => { (p as any).ly = Math.max(p.y, last + 24); last = (p as any).ly; });
  }

  return (
    <figure className="w-full">
      <div className="mb-3 flex justify-center gap-2" role="group" aria-label="Body view">
        {(["front", "back"] as View[]).map((v) => (
          <button key={v} onClick={() => setView(v)} aria-pressed={view === v}
            className={`rounded-full border min-h-[40px] px-5 py-1 text-sm capitalize ${view === v ? "border-primary bg-primary text-bg" : "border-line"}`}>{v}</button>
        ))}
      </div>
      <svg viewBox="-110 0 450 420" className="mx-auto w-full max-w-[460px]" role="img"
        aria-label={`Body map, ${view} view. ${shown.slice(0, 4).map((s) => `${NAME[s.area]}${s.side ? " " + s.side : ""}, ${s.n} entries`).join("; ") || "no entries yet"}`}>
        <defs>
          <radialGradient id="glow"><stop offset="0" stopColor="#e07a5f" stopOpacity=".95" /><stop offset="0.5" stopColor="#e07a5f" stopOpacity=".45" /><stop offset="1" stopColor="#e07a5f" stopOpacity="0" /></radialGradient>
        </defs>
        {/* body */}
        <path d="M62 90 C64 125 77 150 77 187 C77 215 63 225 64 252 C66 305 74 360 76 410 L124 410 C126 360 134 305 136 252 C137 225 123 215 123 187 C123 150 136 125 138 90 C133 79 120 74 107 72 L93 72 C80 74 67 79 62 90 Z" fill="color-mix(in srgb, var(--primary) 7%, var(--surface))" />
        <g fill="none" stroke="var(--ink-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="100" cy="38" rx="19" ry="23" fill="color-mix(in srgb, var(--primary) 7%, var(--surface))" />
          <path d="M93 60 V72 M107 60 V72" />
          <path d="M93 72 C80 74 67 79 62 90 M107 72 C120 74 133 79 138 90" />
          <path d="M62 90 C64 125 77 150 77 187 C77 215 63 225 64 252 C66 305 74 360 76 410" />
          <path d="M138 90 C136 125 123 150 123 187 C123 215 137 225 136 252 C134 305 126 360 124 410" />
          <path d="M62 90 C52 130 46 180 44 228 M138 90 C148 130 154 180 156 228" />
          <path d="M64 252 C82 270 118 270 136 252" />
          <path d="M100 266 C98 320 98 370 100 410" />
          {view === "front" ? <circle cx="100" cy="205" r="1.8" fill="var(--ink-muted)" /> : <path d="M100 76 V250" strokeDasharray="2 5" opacity=".6" />}
        </g>
        {/* glows */}
        {placed.map(({ s, x, y }) => (
          <g key={s.key} style={{ transformOrigin: `${x}px ${y}px`, animation: "pulse 2.8s infinite ease-in-out" }}>
            <circle cx={x} cy={y} r={12 + (s.n / max) * 20} fill="url(#glow)" />
          </g>
        ))}
        {/* labels */}
        {placed.map((p) => {
          const { s, x, y, right } = p; const ly = (p as any).ly as number;
          const lx = right ? 188 : 12;
          const text = `${NAME[s.area]}${s.side ? ` · ${s.side}` : ""}`;
          return (
            <g key={s.key + "l"}>
              <line x1={x} y1={y} x2={right ? lx - 4 : lx + 4} y2={ly} stroke="var(--accent)" strokeWidth="1" opacity=".7" />
              <circle cx={x} cy={y} r="2.5" fill="var(--accent)" />
              <text x={right ? lx : lx} y={ly - 2} textAnchor={right ? "start" : "end"} fontSize="13" fontWeight="600" fill="var(--ink)">{text}</text>
              <text x={lx} y={ly + 10} textAnchor={right ? "start" : "end"} fontSize="11.5" fill="var(--ink-muted)" className="num">{s.n} {s.n === 1 ? "day" : "days"} · avg {s.sev}/10</text>
            </g>
          );
        })}
      </svg>
      {view === "back" && !shown.length && <p className="text-center text-sm text-muted">Nothing logged on the back yet.</p>}
      {whole.length > 0 && (
        <p className="mt-2 text-center text-sm text-muted">Whole body: {whole.map((w) => `${w.n} days of ${NAME[w.area].toLowerCase()} symptoms`).join(", ")}</p>
      )}
      <ul className="mt-4 space-y-2" aria-label="Areas ranked">
        {spots.filter((s) => s.area !== "mind").slice(0, 5).map((s) => (
          <li key={s.key} className="text-sm">
            <div className="flex justify-between"><span>{NAME[s.area]}{s.side ? ` (${s.side})` : ""}</span><span className="num text-muted">{s.n} {s.n === 1 ? "day" : "days"}</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-line"><div className="h-1.5 rounded-full bg-accent" style={{ width: `${(s.n / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-center text-xs text-muted">Brighter glow means logged on more days. Left and right are your own sides.</figcaption>
    </figure>
  );
}
