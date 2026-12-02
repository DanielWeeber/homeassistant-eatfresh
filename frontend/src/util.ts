import type { Lang } from "./i18n";

// Dates of the dashboard cards: plain "YYYY-MM-DD" strings in local time, like the WebSocket API.

const pad = (n: number) => String(n).padStart(2, "0");

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDate(text: string): Date {
  const [y, m, d] = text.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(text: string, days: number): string {
  const d = parseDate(text);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function today(): string {
  return isoDate(new Date());
}

/** Monday of the week that holds the given day. */
export function mondayOf(text: string): string {
  const d = parseDate(text);
  return addDays(text, -((d.getDay() + 6) % 7));
}

const locale = (lang: Lang) => (lang === "de" ? "de-DE" : "en-GB");

/** "Mittwoch, 18.11." or "Wednesday 18/11". */
export function formatDay(lang: Lang, text: string, weekday: "long" | "short" = "long"): string {
  return parseDate(text).toLocaleDateString(locale(lang), { weekday, day: "numeric", month: "numeric" });
}

export function weekdayName(lang: Lang, text: string, weekday: "long" | "short" = "long"): string {
  return parseDate(text).toLocaleDateString(locale(lang), { weekday });
}
