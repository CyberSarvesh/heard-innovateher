"use client";
import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";

export default function DeleteEntry({ id, date }: { id: string; date: string }) {
  return (
    <button className="mt-3 inline-flex min-h-[32px] items-center gap-1.5 text-xs text-muted hover:text-ink" aria-label={`Delete the entry from ${date}`}
      onClick={async () => { if (window.confirm(`Delete this entry from ${date}? This cannot be undone.`)) await db.logs.delete(id); }}>
      <Trash2 size={14} aria-hidden /> Delete entry
    </button>
  );
}
