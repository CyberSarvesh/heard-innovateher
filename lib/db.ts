import Dexie, { type Table } from "dexie";
import type { Log, Cycle } from "./types";
import { localISO } from "./date";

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
  localStorage.removeItem("heard.onboarded");
}

export async function exportJSON() {
  const data = { logs: await db.logs.toArray(), cycles: await db.cycles.toArray() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "heard-export.json";
  a.click();
}
