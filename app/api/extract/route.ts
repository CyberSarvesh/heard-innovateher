import { NextResponse } from "next/server";
import { ExtractSchema, PROMPT, localExtract } from "@/lib/extract";

async function callGemini(note: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT(note) }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
    }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}

export async function POST(req: Request) {
  const { note } = (await req.json()) as { note?: string };
  if (!note || note.length > 2000) return NextResponse.json({ error: "bad note" }, { status: 400 });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await callGemini(note);
      if (!raw) return NextResponse.json({ ...localExtract(note), source: "local" });
      return NextResponse.json({ ...ExtractSchema.parse(raw), source: "ai" });
    } catch {
      /* retry once */
    }
  }
  return NextResponse.json({ error: "ai_failed" }, { status: 502 });
}
