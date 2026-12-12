export type Script = { id: string; category: string; title: string; text: string; keywords: string[] };

export const CATEGORIES = ["Feeling dismissed", "Asking for a test", "Asking for a referral", "Pain management", "Second opinion"] as const;

const s = (id: string, category: string, title: string, text: string, keywords: string[]): Script => ({ id, category, title, text, keywords });

export const SCRIPTS: Script[] = [
  s("d1", "Feeling dismissed", "Name the impact", "This is affecting my daily life. I have missed school and work because of it. Can we talk about what could be causing it?", ["normal", "dismissed", "stress", "missed"]),
  s("d2", "Feeling dismissed", "Ask what would change the plan", "I understand you think this is common. What would need to be true for you to look into it further?", ["normal", "common", "stress"]),
  s("d3", "Feeling dismissed", "Show your log", "I have tracked my symptoms for three months. Could we look at this one-page summary together?", ["log", "evidence", "tracked"]),
  s("d4", "Feeling dismissed", "Pause and restate", "I am not feeling heard, and I would like to try again. My main concern is [concern]. Can you tell me what you think is going on?", ["heard", "ignored", "dismissed"]),
  s("d5", "Feeling dismissed", "Ask for it in my notes", "Could you write my concern and your reasoning in my chart, please?", ["chart", "notes", "record"]),
  s("t1", "Asking for a test", "Request a specific test", "Is there a test, such as an ultrasound or blood work, that could help rule things out? I would like to understand my options.", ["test", "ultrasound", "blood", "scan"]),
  s("t2", "Asking for a test", "Ask why not", "Can you explain why you do not think a test is needed right now? What would make it worth doing?", ["test", "refused", "declined", "no"]),
  s("t3", "Asking for a test", "Declined test, documented", "If we decide not to do the test today, could you note in my chart that I asked for it and that it was declined?", ["declined", "refused", "chart", "test"]),
  s("t4", "Asking for a test", "Thyroid and iron", "Fatigue is a big part of this for me. Could we check thyroid and iron levels?", ["tired", "fatigue", "thyroid", "iron"]),
  s("t5", "Asking for a test", "Hormone panel", "My cycles and symptoms have a pattern. Would a hormone panel help here?", ["hormone", "pcos", "irregular", "cycle"]),
  s("r1", "Asking for a referral", "Ask for a specialist", "Could you refer me to a gynecologist who has experience with chronic pelvic pain?", ["referral", "specialist", "gynecologist", "pain"]),
  s("r2", "Asking for a referral", "Ask about wait times", "What is the typical wait for that referral, and what should I do if my symptoms get worse in the meantime?", ["referral", "wait", "worse"]),
  s("r3", "Asking for a referral", "Referral declined", "If you do not feel a referral is needed, could you note that I requested one and your reasons?", ["declined", "referral", "chart"]),
  s("r4", "Asking for a referral", "Ask about endometriosis or PCOS", "Could my symptoms be consistent with a condition like endometriosis or PCOS? What would be needed to rule it in or out?", ["endometriosis", "pcos", "condition"]),
  s("p1", "Pain management", "Ask for options", "Ibuprofen is only helping a little. What other options could we try, and what are their risks?", ["ibuprofen", "pain", "medication", "painkiller"]),
  s("p2", "Pain management", "Set a goal", "My goal is to get through a normal day without missing class. What could we try to get there?", ["goal", "school", "work", "missed"]),
  s("p3", "Pain management", "Plan for bad days", "What should I do on a day when the pain is a 9 out of 10? When should I seek urgent care?", ["bad", "severe", "emergency", "urgent"]),
  s("p4", "Pain management", "Follow-up date", "Can we schedule a follow-up in six to eight weeks to see if this plan is working?", ["follow", "plan", "review"]),
  s("s1", "Second opinion", "Ask for a second opinion", "I would like a second opinion. Could you share my records with another specialist?", ["second", "opinion", "another"]),
  s("s2", "Second opinion", "Request my records", "Could I please have a copy of my notes and test results?", ["records", "copy", "results"]),
  s("s3", "Second opinion", "Start fresh politely", "Thank you for your time. I am going to see another doctor to explore this further.", ["leave", "switch", "another", "new"]),
];

const STOP = new Set(["the", "and", "was", "but", "for", "that", "this", "with", "said", "says", "she", "they", "just", "not", "doctor", "would", "wouldn", "did", "didn", "have", "had", "you", "are", "can", "could"]);

export function rank(query: string, n = 3): Script[] {
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && !STOP.has(w));
  return SCRIPTS.map((sc) => ({ sc, score: words.reduce((a, w) => a + (sc.keywords.some((k) => k === w || (k.length > 3 && w.startsWith(k))) ? 2 : 0) + (sc.text.toLowerCase().includes(w) ? 1 : 0) + (sc.category.toLowerCase().includes(w) ? 1 : 0), 0) }))
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n).map((x) => x.sc);
}
