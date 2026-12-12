"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { isDemo, removeDemoData } from "@/lib/demoData";

/** Shown while any made-up entry is on the device, so it is never mistaken for the user's own. */
export default function DemoNotice() {
  const has = useLiveQuery(async () => (await db.logs.toCollection().primaryKeys()).some(isDemo), []);
  if (!has) return null;
  return (
    <p className="no-print mb-4 flex flex-wrap items-center gap-x-3 rounded-2xl border border-line bg-surface px-4 py-2 text-sm text-muted">
      You are looking at demo data.
      <button className="min-h-[32px] text-primary underline" onClick={() => removeDemoData()}>Remove demo data</button>
    </p>
  );
}
