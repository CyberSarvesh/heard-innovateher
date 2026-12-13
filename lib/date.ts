// The user's own calendar day. toISOString() gives the UTC day, which is "yesterday"
// for the first hours of the morning anywhere east of Greenwich (5.5 hours in India).
export function localISO(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** The local calendar day `n` days before `from`. */
export function daysAgo(n: number, from: Date = new Date()): string {
  return localISO(new Date(from.getFullYear(), from.getMonth(), from.getDate() - n));
}
