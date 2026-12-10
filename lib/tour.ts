export type TourStep = { id: string; href: string; title: string; text: string };

export const TOUR_KEY = "heard.tour";

export const TOUR: TourStep[] = [
  { id: "today", href: "/app", title: "Log in seconds", text: "Slide a few sliders, or tap the orb and just talk. Heard turns your words into tagged symptoms, and you can remove any tag." },
  { id: "timeline", href: "/app/timeline", title: "Your story, day by day", text: "Every entry with its cycle day. Filter by a symptom to follow it through time." },
  { id: "insights", href: "/app/insights", title: "Patterns appear", text: "The quilt shows pain by cycle day. Tap any square to open that day. The numbers are counted in code, never made up by AI." },
  { id: "brief", href: "/app/brief", title: "A brief for your doctor", text: "Answer four short questions and get a one-page brief. Download it as a PDF, or show a big-type version on your phone." },
  { id: "advocate", href: "/app/advocate", title: "Words for when you feel dismissed", text: "Respectful scripts you can copy, and a practice mode with a pretend doctor so the real moment feels easier." },
  { id: "privacy", href: "/app/settings", title: "Yours alone", text: "Everything stays on this device. No account. Export or delete it all here, any time." },
];

export const isValidStep = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < TOUR.length;

export function readStep(raw: string | null): number | null {
  if (raw === null) return null;
  const n = Number(raw);
  return isValidStep(n) ? n : null;
}
