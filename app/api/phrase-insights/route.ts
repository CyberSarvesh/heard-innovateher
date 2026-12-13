import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { safeRewrite } from "@/lib/phrase";

type In = { id: string; text: string };

// AI only rephrases computed facts. If no key or on failure, the original sentences are returned.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { facts?: unknown; names?: unknown } | null;
  const facts = body?.facts;
  // Tight limits: once deployed this spends the owner's key, so it must not be a general prompt relay.
  const valid = Array.isArray(facts) && facts.length <= 8 && facts.every((f) => typeof f?.id === "string" && typeof f?.text === "string" && f.text.length <= 240);
  if (!valid) return NextResponse.json({ error: "bad facts" }, { status: 400 });
  const list = (facts as In[]).map(({ id, text }) => ({ id, text }));
  const names = Array.isArray(body?.names) ? (body.names as unknown[]).filter((n): n is string => typeof n === "string") : [];
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ facts: list });
  try {
    const prompt = `Rewrite each fact as one warm, plain-language sentence. NEVER change, add or remove any number, date, side or symptom name. Do not diagnose. Return ONLY JSON: [{"id","text"}].\n${JSON.stringify(list)}`;
    const out = (await callGemini(prompt, 0.3)) as In[];
    return NextResponse.json({ facts: list.map((f) => ({ id: f.id, text: safeRewrite(f.text, out.find((o) => o.id === f.id)?.text, names) })) });
  } catch {
    return NextResponse.json({ facts: list });
  }
}
