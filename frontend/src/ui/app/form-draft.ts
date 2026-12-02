/**
 * Unsaved input of a recipe form, kept in the sessionStorage of the browser while the form is open. It brings
 * back what was typed when the panel was left by a way the form cannot ask on (the sidebar of Home Assistant, a
 * reload, another language). Only the text of the fields is kept: no photo, no picture data, no token; that a
 * photo was chosen or taken out is kept as yes or no. From its first try to save on, a new recipe also keeps the
 * random number of that saving and what the first try sent (without the photo): saving again after the input came
 * back does not create a second recipe while the core still knows the number. Nothing of it goes to the core or
 * anywhere else.
 *
 * Every read and write may fail (storage blocked or full, a private window): the form then works without it.
 */
import type { Draft, Fields } from "./recipe-form";
import { newRow, newStep } from "./recipe-form";

const PREFIX = "eatfresh.form-draft.v1";

/** What is kept of one form. */
export interface StoredDraft {
  /** The fields as typed (numbers as text). */
  title: string;
  intro: string;
  servings: string;
  time: string;
  rows: Array<{ amount: string; name: string; optional: boolean; missing: boolean }>;
  steps: string[];
  tags: string[];
  /** A photo from the device was chosen (it is not kept: it has to be chosen again). */
  photoNew: boolean;
  /** The stored photo was taken out. */
  photoGone: boolean;
  /** "Rezept ändern": the revision and the fields the input was made on. */
  revision?: string;
  base?: Fields;
  /**
   * "Neues Rezept", only from its first try to save on and only together with firstSent: the request_id of that
   * saving (a random value of the browser, not an access). A number never sent is not kept.
   */
  request?: string;
  /** "Neues Rezept", only together with request: what the first try sent, without the photo, as the form compares it. */
  firstSent?: string;
}

/** The saving of a new recipe after its first try: its request_id and what that first try sent. */
export interface CreateSave {
  request: string;
  firstSent: string;
}

/** The key of a form: one per user of Home Assistant and per recipe ("neu" for a new one). */
export function draftKey(user: string | undefined | null, recipe: number | null): string | null {
  if (!user) return null;
  return `${PREFIX}:${user}:${recipe === null ? "neu" : String(recipe)}`;
}

const isText = (v: unknown): v is string => typeof v === "string";
const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.every(isText);
const isCount = (v: unknown): boolean => v === null || (typeof v === "number" && Number.isFinite(v));
/** A request_id as the core takes it. */
const isRequest = (v: unknown): v is string => isText(v) && /^[A-Za-z0-9_-]{8,64}$/.test(v);

/** The fields an input was made on, in the form clean() gives them; anything else is not ours. */
function validBase(v: unknown): v is Fields {
  if (!v || typeof v !== "object") return false;
  const b = v as Record<string, unknown>;
  if (!isText(b.title) || !(b.intro === null || isText(b.intro)) || !isTexts(b.steps) || !isTexts(b.tags)) return false;
  if (!isCount(b.servings) || !isCount(b.time)) return false;
  return (
    Array.isArray(b.ingredients) &&
    b.ingredients.every((i) => {
      const r = i as Record<string, unknown> | null;
      return !!r && typeof r === "object" && isText(r.name) && isText(r.amount_text) && typeof r.optional === "boolean";
    })
  );
}

function valid(v: unknown): v is StoredDraft {
  if (!v || typeof v !== "object") return false;
  const d = v as Record<string, unknown>;
  if (![d.title, d.intro, d.servings, d.time].every(isText) || !isTexts(d.steps) || !isTexts(d.tags)) return false;
  if (typeof d.photoNew !== "boolean" || typeof d.photoGone !== "boolean") return false;
  if (d.revision !== undefined && !isText(d.revision)) return false;
  if (d.base !== undefined && !validBase(d.base)) return false;
  // Both or neither: what a first try sent belongs to the request_id it was sent with, and a request_id without a
  // first try was never sent.
  if ((d.request === undefined) !== (d.firstSent === undefined)) return false;
  if (d.request !== undefined && !isRequest(d.request)) return false;
  if (d.firstSent !== undefined && !isText(d.firstSent)) return false;
  return Array.isArray(d.rows) && d.rows.every((r) => !!r && typeof r === "object" && isText((r as Record<string, unknown>).amount) && isText((r as Record<string, unknown>).name));
}

function storage(): Storage | null {
  try {
    return window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/** The kept input of a form, or null (none, unreadable, or no storage). */
export function readDraft(key: string | null): StoredDraft | null {
  if (!key) return null;
  try {
    const text = storage()?.getItem(key);
    if (!text) return null;
    const parsed: unknown = JSON.parse(text);
    if (valid(parsed)) return parsed;
    storage()?.removeItem(key);
  } catch {
    /* no storage, or a value that is not ours: the form works without it */
  }
  return null;
}

/** Keeps the input of a form. False when the browser does not take it. */
export function writeDraft(key: string | null, draft: StoredDraft): boolean {
  if (!key) return false;
  try {
    const s = storage();
    if (!s) return false;
    s.setItem(key, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function dropDraft(key: string | null): void {
  if (!key) return;
  try {
    storage()?.removeItem(key);
  } catch {
    /* nothing to do */
  }
}

/** The input of a form as it is kept; `save` only for a new recipe after its first try. */
export function storedOf(draft: Draft, photoNew: boolean, photoGone: boolean, revision?: string, base?: Fields, save?: CreateSave): StoredDraft {
  return {
    title: draft.title,
    intro: draft.intro,
    servings: draft.servings,
    time: draft.time,
    rows: draft.rows.map((r) => ({ amount: r.amount, name: r.name, optional: r.optional, missing: r.missing })),
    steps: draft.steps.map((s) => s.text),
    tags: [...draft.tags],
    photoNew,
    photoGone,
    ...(revision !== undefined ? { revision } : {}),
    ...(base !== undefined ? { base } : {}),
    ...(save !== undefined ? { request: save.request, firstSent: save.firstSent } : {}),
  };
}

/** The draft of a form from what was kept (rows and steps get new keys). */
export function draftOfStored(kept: StoredDraft): Draft {
  return {
    title: kept.title,
    intro: kept.intro,
    servings: kept.servings,
    time: kept.time,
    rows: kept.rows.map((r) => ({ ...newRow(), amount: r.amount, name: r.name, optional: !!r.optional, missing: !!r.missing })),
    steps: kept.steps.map((text) => newStep(text)),
    tags: [...kept.tags],
  };
}

/**
 * Handed from one form to the next in this page only (a new recipe that turned out to be created already opens
 * as "Rezept ändern" with what was typed). Not kept in the browser.
 */
let handed: { recipe: number; draft: StoredDraft } | null = null;

export function handDraft(recipe: number, draft: StoredDraft): void {
  handed = { recipe, draft };
}

export function takeHandedDraft(recipe: number | null): StoredDraft | null {
  if (recipe === null || !handed || handed.recipe !== recipe) return null;
  const draft = handed.draft;
  handed = null;
  return draft;
}
