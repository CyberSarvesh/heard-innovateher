"use client";
import { Mic, Square } from "lucide-react";
import { useRef, useState } from "react";

type Props = { onText: (t: string) => void };

export default function Orb({ onText }: Props) {
  const [on, setOn] = useState(false);
  const [level, setLevel] = useState(0);
  const rec = useRef<any>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef(0);

  const stop = () => {
    rec.current?.stop(); setOn(false); cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
  };

  const start = async () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice input isn't supported in this browser. You can type your note instead."); return; }
    const r = new SR(); r.continuous = true; r.interimResults = true; r.lang = "en-US";
    r.onresult = (e: any) => onText(Array.from(e.results).map((x: any) => x[0].transcript).join(" "));
    r.onend = () => setOn(false);
    rec.current = r; r.start(); setOn(true);
    try { // volume rings
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }); stream.current = s;
      const ctx = new AudioContext(); const an = ctx.createAnalyser(); an.fftSize = 256;
      ctx.createMediaStreamSource(s).connect(an); const buf = new Uint8Array(an.frequencyBinCount);
      const tick = () => { an.getByteFrequencyData(buf); setLevel(buf.reduce((a, b) => a + b, 0) / buf.length / 128); raf.current = requestAnimationFrame(tick); };
      tick();
    } catch { /* rings fall back to CSS ripple */ }
  };

  return (
    <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
      {on && [0, 1, 2].map((i) => (
        <span key={i} aria-hidden className="absolute h-28 w-28 rounded-full border border-primary"
          style={{ animation: `ripple 2.4s ${i * 0.8}s infinite ease-out`, opacity: 0.3 + level * 0.4 }} />
      ))}
      <button onClick={on ? stop : start} aria-label={on ? "Stop listening" : "Talk it out: start voice note"} aria-pressed={on}
        className="relative flex h-28 w-28 items-center justify-center rounded-full text-bg shadow-soft"
        style={{ background: "radial-gradient(circle at 30% 30%, var(--accent), var(--primary))", animation: "breathe 4s infinite ease-in-out", transform: `scale(${1 + level * 0.15})` }}>
        {on ? <Square size={28} /> : <Mic size={32} strokeWidth={1.5} />}
      </button>
    </div>
  );
}
