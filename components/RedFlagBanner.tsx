import { RED_FLAG_MESSAGES } from "@/lib/redFlags";

export default function RedFlagBanner({ flags }: { flags: string[] }) {
  if (!flags.length) return null;
  return (
    <div role="alert" className="mb-6 rounded-card border border-accent bg-accent/10 p-5">
      <p className="font-display text-xl">Please take care of yourself first</p>
      <ul className="mt-2 space-y-1 text-[15px]">
        {flags.map((f) => <li key={f}>{RED_FLAG_MESSAGES[f]}{f === "self_harm" && <> <a className="underline" href="https://findahelpline.com" target="_blank" rel="noreferrer">findahelpline.com</a></>}</li>)}
      </ul>
      <p className="mt-2 text-sm text-muted">Heard cannot diagnose. These signs are worth discussing with a doctor.</p>
    </div>
  );
}
