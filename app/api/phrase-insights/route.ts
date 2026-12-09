import { NextResponse } from "next/server";

// AI only rephrases computed facts. If no key or on failure, the original sentences are returned.
export async function POST(req: Request) {
  const { facts } = (await req.json()) as { facts: { id: string; text: string }[] };
  const key = process.env.GEMINI_API_KEY;
  if (!key || !Array.isArray(facts) || facts.length > 8) return NextResponse.json({ facts });
  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const prompt = `Rewrite each fact as one warm, plain-language sentence. NEVER change, add or remove any number, date or symptom. Do not diagnose. Return ONLY JSON: [{"id","text"}].\n${JSON.stringify(facts)}`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.3 } }),
    });
    const out = JSON.parse((await res.json()).candidates[0].content.parts[0].text) as { id: string; text: string }[];
    // Guard: every number in the original must survive in the rewrite.
    const safe = facts.map((f) => {
      const r = out.find((o) => o.id === f.id);
      const nums = f.text.match(/\d+(\.\d+)?/g) ?? [];
      return r && nums.every((n) => r.text.includes(n)) ? { id: f.id, text: r.text } : f;
    });
    return NextResponse.json({ facts: safe });
  } catch {
    return NextResponse.json({ facts });
  }
}
