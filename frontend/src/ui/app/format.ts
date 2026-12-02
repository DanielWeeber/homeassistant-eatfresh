/**
 * Dates, durations, amounts and titles. Days are ISO strings (YYYY-MM-DD). Names of days and months come from
 * Intl in the language of Home Assistant; "today" comes from the core (see store.ts), never from here.
 */
import { lang, locale, t, tn } from "../../i18n";

const pad = (n: number): string => String(n).padStart(2, "0");

export const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s: string): Date => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
};
export const addDays = (day: string, n: number): string => {
  const d = parseIso(day);
  d.setDate(d.getDate() + n);
  return iso(d);
};
/** Monday of the week the day lies in. */
export const mondayOf = (day: string): string => addDays(day, -((parseIso(day).getDay() + 6) % 7));
export const weekDays = (monday: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

/** True for a day the core accepts in the plan: a real date in the years 2000 to 2100. */
export const isPlanDay = (text: string): boolean => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  return !!m && Number(m[1]) >= 2000 && Number(m[1]) <= 2100 && iso(parseIso(text)) === text;
};

/** Calendar day of a moment in the time zone of Home Assistant (the browser's zone as a fallback). */
export const dayIn = (when: Date, zone?: string): string => {
  if (zone) {
    try {
      // en-CA writes a date as YYYY-MM-DD.
      return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(when);
    } catch {
      /* unknown zone */
    }
  }
  return iso(when);
};

const formats = new Map<string, Intl.DateTimeFormat>();
const fmt = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = `${locale()}|${JSON.stringify(options)}`;
  let f = formats.get(key);
  if (!f) formats.set(key, (f = new Intl.DateTimeFormat(locale(), options)));
  return f;
};

/** "Donnerstag" */
export const dayName = (day: string): string => fmt({ weekday: "long" }).format(parseIso(day));
/** "Do": the first two letters of the short name, which is how both languages abbreviate a day in a narrow place. */
export const dayShort = (day: string): string => fmt({ weekday: "short" }).format(parseIso(day)).replace(/\.$/, "").slice(0, 2);
/** "3.12." */
export const dayMonth = (day: string): string => fmt({ day: "numeric", month: "numeric" }).format(parseIso(day));
/** "Donnerstag, 3.12." */
export const dayAndDate = (day: string): string => `${dayName(day)}, ${dayMonth(day)}`;
/** "Dienstag, 1. Dezember" */
export const longDate = (day: string): string => fmt({ weekday: "long", day: "numeric", month: "long" }).format(parseIso(day));
/** "heute", "morgen" or "Donnerstag". */
export const relDay = (day: string, today: string): string => (day === today ? t("today_lc") : day === addDays(today, 1) ? t("tomorrow_lc") : dayName(day));
/** "30.11.–6.12." */
export const weekRange = (monday: string): string => `${dayMonth(monday)}–${dayMonth(addDays(monday, 6))}`;

/** "30 Min.", "1 Std. 20 Min."; empty when the time is not known. */
export const minutes = (min: number | null | undefined): string => {
  if (min == null || !Number.isFinite(min) || min <= 0) return "";
  const total = Math.round(min);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return t("minutes", { n: m });
  return m ? t("hours_minutes", { h, m }) : t("hours", { h });
};

export const servingsText = (n: number): string => tn("servings", n);

/** Servings a recipe starts with before the core has said so: the household's number for everyday sizes, like the core. */
export const startServings = (yields: number | null | undefined, standard: number): number | null => {
  if (yields == null || !Number.isInteger(yields) || yields < 1 || yields > 99) return null;
  return yields >= 2 && yields <= 8 ? standard : yields;
};

const number = (n: number): string => n.toLocaleString(locale(), { maximumFractionDigits: 3, useGrouping: false });

const FRACTIONS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

/** An amount the way a cook reads it: 0.5 is "½", 1.5 is "1½", 0.3 is "0,3". */
export const amountText = (n: number): string => {
  const whole = Math.floor(n);
  const part = FRACTIONS[String(Math.round((n - whole) * 1000) / 1000)];
  if (part) return `${whole > 0 ? whole : ""}${part}`;
  return number(n);
};

const MANY: Record<string, string> = { Zehe: "Zehen", Dose: "Dosen", Prise: "Prisen", Packung: "Packungen", Scheibe: "Scheiben", Stange: "Stangen", Flasche: "Flaschen", Glas: "Gläser" };

/** German units after a number above one: "2 Dosen", not "2 Dose". Other languages and other words stay as written. */
const unitWord = (unit: string, n: number): string => (lang() === "de" && n > 1 ? (MANY[unit] ?? unit) : unit);

/** "200 g", "2", "1 Bund", "3 Zehen" from a number and a unit. */
export const quantity = (amount: number | null, unit: string | null): string =>
  [amount === null ? "" : amountText(amount), unit ? unitWord(unit, amount ?? 1) : ""].filter(Boolean).join(" ");

/** A plain number of the core ("1.5") in the language of the interface ("1,5"); unreadable text stays as it is. */
export const localNumber = (text: string): string => {
  const n = Number(text.trim());
  return Number.isFinite(n) ? number(n) : text;
};

/** Parts of an amount text as the store keeps it ("250g, (Type 405)"): commas separate, except between digits and inside brackets. */
const parts = (text: string): string[] => {
  const out: string[] = [];
  let depth = 0;
  let now = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(") depth += 1;
    else if (c === ")" && depth > 0) depth -= 1;
    const decimal = /\d/.test(text[i - 1] ?? "") && /\d/.test(text[i + 1] ?? "");
    if (c === "," && depth === 0 && !decimal) {
      out.push(now.trim());
      now = "";
    } else now += c;
  }
  out.push(now.trim());
  return out.filter(Boolean);
};

/** "375g" reads "375 g", "0.75 EL" reads "¾ EL", "1.5 Dose" reads "1½ Dosen". Text that is no plain amount stays as it is. */
const pretty = (part: string): string => {
  const m = /^(\d+(?:[.,]\d+)?)[ \t]*(\p{L}[\p{L}.]*)?(.*)$/u.exec(part);
  // "1.000" may be a thousand: only the core knows, so it stays as written.
  if (!m || /^\d{1,3}\.\d{2}0$/.test(m[1])) return part;
  const n = Number(m[1].replace(",", "."));
  if (!Number.isFinite(n)) return part;
  return `${amountText(n)}${m[2] ? ` ${unitWord(m[2], n)}` : ""}${m[3]}`;
};

/**
 * An amount text that is only a number and maybe a unit ("320g", "0.5 l", "6") as a cook reads it ("320 g", "½ l",
 * "6"); null for any other text, which stays as the core wrote it.
 */
export const plainAmount = (text: string): string | null => {
  const clean = text.trim();
  return /^\d+(?:[.,]\d+)?[ \t]*(?:\p{L}[\p{L}.]*)?$/u.test(clean) ? pretty(clean) : null;
};

/**
 * Splits an amount text of the core into the amount for the narrow column and the rest, which goes quietly after
 * the name. The core has done the arithmetic; this only sets the text.
 */
export const describe = (text: string): { qty: string; note: string } => {
  const all = parts(text.trim());
  if (!all.length) return { qty: "", note: "" };
  const first = pretty(all[0]);
  const fits = /^[\d¼½¾]/.test(first) ? first.length <= 16 : first.length <= 8 && !first.startsWith("(");
  return fits ? { qty: first, note: all.slice(1).join(", ") } : { qty: "", note: all.join(", ") };
};

/**
 * Real recipe names are often a title and a serving line in one ("Gnocchi-Pfanne mit …, dazu …").
 * Cards show the first part large and the rest as a quiet second line.
 */
export const titleParts = (title: string): { title: string; sub: string } => {
  const cut = (i: number, keep = 0): { title: string; sub: string } => ({
    title: title.slice(0, i + keep).trim().replace(/[,–-]$/, "").trim(),
    sub: title.slice(i + keep).replace(/^[,\s]+/, "").trim(),
  });
  let i = title.indexOf("! ");
  if (i > 0) return cut(i, 1);
  i = title.search(/,? dazu /);
  if (i > 0) return cut(i);
  if (title.length > 44) {
    for (const word of [" mit ", " with ", " in "]) {
      i = title.indexOf(word);
      if (i > 8) return cut(i);
    }
  }
  return { title, sub: "" };
};

/** The head of a dish name, for places with room for a word or two: "Pilz-Risotto mit Parmesan" becomes "Pilz-Risotto". */
export const shortTitle = (title: string): string => {
  const head = titleParts(title).title;
  const cut = head.search(/,| (mit|in|auf|an|aus|vom|von|nach|à la|alla|with) /);
  return cut > 2 ? head.slice(0, cut).trim() : head;
};

export const isHttpUrl = (text: string | null | undefined): boolean => {
  if (!text) return false;
  try {
    const url = new URL(text.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

/** Short name of the site an address belongs to: "rezepte.example.com". */
export const hostOf = (url: string | null | undefined): string => {
  if (!isHttpUrl(url)) return "";
  return new URL((url as string).trim()).hostname.replace(/^www\./, "");
};
