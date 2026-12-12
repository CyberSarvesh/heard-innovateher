import Dexie, { type Table } from "dexie";
import type { Log, Cycle } from "./types";
import { localISO } from "./date";
import { parseBackup } from "./backup";

class HeardDB extends Dexie {
  logs!: Table<Log, string>;
  cycles!: Table<Cycle, string>;
  constructor() {
    super("heard");
    this.version(1).stores({ logs: "id, date, createdAt", cycles: "id, startDate" });
  }
}

export const db = new HeardDB();

export const todayISO = () => localISO();

export async function deleteEverything() {
  await db.logs.clear();
  await db.cycles.clear();
  // Theme and language are preferences, not health data, so they stay.
  for (const k of ["heard.onboarded", "heard.savedScripts", "heard.tour"]) localStorage.removeItem(k);
}

const savedScripts = (): string[] => JSON.parse(localStorage.getItem("heard.savedScripts") ?? "[]");

export async function exportJSON() {
  const data = { logs: await db.logs.toArray(), cycles: await db.cycles.toArray(), savedScripts: savedScripts() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `heard-export-${localISO()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Restores an export. Entries with the same id are replaced; nothing else is removed. */
export async function importJSON(text: string): Promise<number | null> {
  const data = parseBackup(text);
  if (!data) return null;
  await db.transaction("rw", db.logs, db.cycles, async () => {
    await db.logs.bulkPut(data.logs);
    await db.cycles.bulkPut(data.cycles);
  });
  localStorage.setItem("heard.savedScripts", JSON.stringify([...new Set([...savedScripts(), ...data.savedScripts])]));
  return data.logs.length;
}
