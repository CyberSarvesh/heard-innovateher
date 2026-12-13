import { NextResponse } from "next/server";
import { ExtractSchema, PROMPT, localExtract } from "@/lib/extract";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { note?: unknown } | null;
  const note = typeof body?.note === "string" ? body.note.trim() : "";
  if (!note || note.length > 2000) return NextResponse.json({ error: "bad note" }, { status: 400 });
  if (process.env.GEMINI_API_KEY) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return NextResponse.json({ ...ExtractSchema.parse(await callGemini(PROMPT(note), 0.1)), source: "ai" });
      } catch (e) {
        console.error("extract failed:", e instanceof Error ? e.message : e);
      }
    }
  }
  // No key, or the AI is unavailable: keyword tags are better than a note stuck "pending" forever.
  return NextResponse.json({ ...localExtract(note), source: "local" });
}
