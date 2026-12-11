export type Lang = "en" | "hi";

const dict = {
  en: {
    "nav.today": "Today", "nav.timeline": "Timeline", "nav.insights": "Insights", "nav.brief": "Brief", "nav.advocate": "Advocate", "nav.more": "More",
    "greet.morning": "Good morning", "greet.afternoon": "Good afternoon", "greet.evening": "Good evening",
    "today.pre": "How are you ", "today.em": "today", "today.post": "?",
    "today.feeling": "Overall feeling", "today.pain": "Pain", "today.energy": "Energy", "today.flow": "Flow today",
    "bleed.none": "none", "bleed.spotting": "spotting", "bleed.light": "light", "bleed.medium": "medium", "bleed.heavy": "heavy",
    "today.talk": "Talk it out, or type below", "today.save": "Save log", "today.saving": "Saving...", "today.saved": "Saved on this device",
  },
  hi: {
    "nav.today": "आज", "nav.timeline": "समयरेखा", "nav.insights": "जानकारी", "nav.brief": "सारांश", "nav.advocate": "अपनी बात", "nav.more": "और",
    "greet.morning": "सुप्रभात", "greet.afternoon": "नमस्कार", "greet.evening": "शुभ संध्या",
    "today.pre": "", "today.em": "आज", "today.post": " आप कैसी हैं?",
    "today.feeling": "कुल मिलाकर कैसा लग रहा है", "today.pain": "दर्द", "today.energy": "ऊर्जा", "today.flow": "आज का रक्तस्राव",
    "bleed.none": "नहीं", "bleed.spotting": "हल्के धब्बे", "bleed.light": "कम", "bleed.medium": "मध्यम", "bleed.heavy": "ज़्यादा",
    "today.talk": "बोलकर बताएं, या नीचे लिखें", "today.save": "लॉग सहेजें", "today.saving": "सहेज रहे हैं...", "today.saved": "इस डिवाइस पर सहेजा गया",
  },
} as const;

export type Key = keyof (typeof dict)["en"];

/** Look up a string. Any missing Hindi string falls back to English. */
export function tr(key: Key, lang: Lang): string {
  return (dict[lang] as Record<string, string>)[key] ?? dict.en[key];
}

export const LANGS: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "hi", label: "हिन्दी" }];

export function getLang(): Lang {
  if (typeof window === "undefined") return "en";
  return localStorage.getItem("heard.lang") === "hi" ? "hi" : "en";
}

export const dictForTest = dict;
