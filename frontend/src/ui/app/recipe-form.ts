/**
 * The form of a recipe as data: what is typed (a draft), what of it goes to the core (tidied, empty rows left
 * out), the same limits as the core (checked before anything is sent), and which fields differ from what was
 * loaded. No screen in here; views/edit.ts shows it.
 */
import type { Failure } from "../api/errors";
import type { WsRecipeFields, WsRecipeForm } from "../api/types";
import type { TextKey } from "../../i18n";

/** Limits of the core (recipe_edit.py). Lengths count signs, as Python does. */
export const LIMITS = { title: 128, intro: 2000, steps: 40, step: 1000, servings: 99, time: 1440, ingredients: 100, name: 128, amount: 64, tags: 30, tag: 64 } as const;

export interface IngredientRow {
  /** Names the row on the screen while it lives. */
  key: number;
  amount: string;
  name: string;
  /** Kept as it was stored; a new row is not optional. */
  optional: boolean;
  /** Gone from the recipe in the store; staying in the list writes it back. */
  missing: boolean;
}

export interface StepRow {
  key: number;
  text: string;
}

export interface Draft {
  title: string;
  intro: string;
  /** As typed: digits, or empty. */
  servings: string;
  time: string;
  rows: IngredientRow[];
  steps: StepRow[];
  tags: string[];
}

/** Everything of a recipe but its photo, the way the core takes it. */
export type Fields = Required<Omit<WsRecipeFields, "photo">>;

export interface Clean {
  fields: Fields;
  /** Row of each ingredient sent, by its place in the list sent. */
  rowKeys: number[];
  stepKeys: number[];
}

/** What is wrong at a field, as a text with its numbers. */
export interface Fault {
  text: TextKey;
  vars?: Record<string, string | number>;
}
/** Faults by place: "title", "intro", "time", "servings", "amount-<key>", "name-<key>", "step-<key>", "ingredients", "steps", "tags", "photo". */
export type Faults = Map<string, Fault>;

let keys = 0;
const nextKey = (): number => ++keys;

/** Runs of white space become one space (the core does the same). */
export const oneLine = (text: string): string => text.split(/\s+/).filter(Boolean).join(" ");
/** Length as the core counts it: signs, not UTF-16 units. */
export const signs = (text: string): number => [...text].length;
const nameKey = (name: string): string => oneLine(name).toLowerCase();
const tidyIntro = (text: string): string => text.replace(/\r\n?/g, "\n").trim();
/** A whole number as typed: null when empty, NaN when it is no whole number. */
const whole = (text: string): number | null => {
  const s = text.trim();
  if (!s) return null;
  return /^\d{1,6}$/.test(s) ? Number(s) : Number.NaN;
};

export const newRow = (): IngredientRow => ({ key: nextKey(), amount: "", name: "", optional: false, missing: false });
export const newStep = (text = ""): StepRow => ({ key: nextKey(), text });

/** A new recipe starts with a few empty rows to type into. */
export const emptyDraft = (): Draft => ({ title: "", intro: "", servings: "", time: "", rows: [newRow(), newRow(), newRow()], steps: [newStep(), newStep()], tags: [] });

/** The draft of a recipe as it is stored. */
export const draftOf = (form: WsRecipeForm): Draft => ({
  title: form.title ?? "",
  intro: form.intro ?? "",
  servings: form.servings == null ? "" : String(form.servings),
  time: form.time == null ? "" : String(form.time),
  rows: (form.ingredients ?? []).map((i) => ({ key: nextKey(), amount: i.amount_text ?? "", name: i.name ?? "", optional: !!i.optional, missing: !!i.missing })),
  steps: (form.steps ?? []).map((text) => newStep(text)),
  tags: [...(form.tags ?? [])],
});

/** What a draft sends: tidied, rows without any text left out. Numbers that are none become null (see check). */
export function clean(draft: Draft): Clean {
  const rows = draft.rows.filter((r) => oneLine(r.name) || oneLine(r.amount));
  const steps = draft.steps.filter((s) => oneLine(s.text));
  const tags: string[] = [];
  for (const tag of draft.tags.map(oneLine).filter(Boolean)) if (!tags.some((x) => x.toLowerCase() === tag.toLowerCase())) tags.push(tag);
  const number = (text: string): number | null => {
    const n = whole(text);
    return n === null || Number.isNaN(n) ? null : n;
  };
  return {
    fields: {
      title: oneLine(draft.title),
      intro: tidyIntro(draft.intro) || null,
      steps: steps.map((s) => oneLine(s.text)),
      servings: number(draft.servings),
      time: number(draft.time),
      ingredients: rows.map((r) => ({ name: oneLine(r.name), amount_text: oneLine(r.amount), optional: r.optional })),
      tags,
    },
    rowKeys: rows.map((r) => r.key),
    stepKeys: steps.map((s) => s.key),
  };
}

/**
 * The limits of the core, checked on the draft. Empty when everything fits. With `only` the limits hold only for
 * the fields named there (the ones a change sends: the core checks no other); the title is needed always.
 */
export function check(draft: Draft, only?: ReadonlySet<FieldName>): Faults {
  const faults: Faults = new Map();
  const { fields, rowKeys, stepKeys } = clean(draft);
  const sent = (name: FieldName): boolean => !only || only.has(name);
  if (!fields.title) faults.set("title", { text: "e_title_empty" });
  else if (sent("title") && signs(fields.title) > LIMITS.title) faults.set("title", { text: "e_title_long", vars: { max: LIMITS.title } });
  if (sent("intro") && signs(fields.intro ?? "") > LIMITS.intro) faults.set("intro", { text: "e_intro_long", vars: { max: LIMITS.intro } });
  const time = whole(draft.time);
  if (sent("time") && time !== null && !(time >= 0 && time <= LIMITS.time)) faults.set("time", { text: "e_time", vars: { max: LIMITS.time } });
  const servings = whole(draft.servings);
  if (sent("servings") && servings !== null && !(servings >= 1 && servings <= LIMITS.servings)) faults.set("servings", { text: "e_servings", vars: { max: LIMITS.servings } });
  if (sent("ingredients")) {
    if (fields.ingredients.length > LIMITS.ingredients) faults.set("ingredients", { text: "e_ing_many", vars: { max: LIMITS.ingredients } });
    const seen = new Set<string>();
    fields.ingredients.forEach((row, i) => {
      const key = rowKeys[i];
      if (signs(row.amount_text) > LIMITS.amount) faults.set(`amount-${key}`, { text: "e_ing_amount_long", vars: { max: LIMITS.amount } });
      if (!row.name) faults.set(`name-${key}`, { text: "e_ing_name" });
      else if (signs(row.name) > LIMITS.name) faults.set(`name-${key}`, { text: "e_ing_name_long", vars: { max: LIMITS.name } });
      else if (seen.has(nameKey(row.name))) faults.set(`name-${key}`, { text: "e_ing_dup" });
      seen.add(nameKey(row.name));
    });
  }
  if (sent("steps")) {
    if (fields.steps.length > LIMITS.steps) faults.set("steps", { text: "e_steps_many", vars: { max: LIMITS.steps } });
    fields.steps.forEach((text, i) => {
      if (signs(text) > LIMITS.step) faults.set(`step-${stepKeys[i]}`, { text: "e_step_long", vars: { max: LIMITS.step } });
    });
  }
  if (sent("tags")) {
    if (fields.tags.length > LIMITS.tags) faults.set("tags", { text: "tags_too_many", vars: { max: LIMITS.tags } });
    else if (fields.tags.some((tag) => signs(tag) > LIMITS.tag)) faults.set("tags", { text: "tags_too_long", vars: { max: LIMITS.tag } });
  }
  return faults;
}

export const FIELD_NAMES = ["title", "intro", "steps", "servings", "time", "ingredients", "tags"] as const;
export type FieldName = (typeof FIELD_NAMES)[number];

/** The fields that differ from what was loaded. Only these go to the core: what is not sent is not touched. */
export function changed(before: Fields, now: Fields): Omit<WsRecipeFields, "photo"> {
  const out: Record<string, unknown> = {};
  for (const name of FIELD_NAMES) if (JSON.stringify(before[name]) !== JSON.stringify(now[name])) out[name] = now[name];
  return out;
}

/** What a new recipe sends: the title, and every other field that holds something. */
export function filled(now: Fields): Omit<WsRecipeFields, "photo"> {
  const out: Omit<WsRecipeFields, "photo"> = { title: now.title };
  if (now.intro) out.intro = now.intro;
  if (now.steps.length) out.steps = now.steps;
  if (now.servings !== null) out.servings = now.servings;
  if (now.time !== null) out.time = now.time;
  if (now.ingredients.length) out.ingredients = now.ingredients;
  if (now.tags.length) out.tags = now.tags;
  return out;
}

/**
 * The place of a fault the core found ("invalid_recipe" with its field, "duplicate_ingredient" with its row), or
 * null when the answer names no place the form has.
 */
export function faultOf(failure: Failure, sent: Clean): { at: string; fault: Fault } | null {
  const where = failure.where ?? {};
  const index = where.index !== undefined && /^\d+$/.test(where.index) ? Number(where.index) : null;
  const row = index !== null ? sent.rowKeys[index] : undefined;
  if (failure.code === "duplicate_ingredient") return row === undefined ? null : { at: `name-${row}`, fault: { text: "e_ing_dup" } };
  if (failure.code !== "invalid_recipe") return null;
  switch (where.field) {
    case "title":
      return { at: "title", fault: sent.fields.title ? { text: "e_title_long", vars: { max: LIMITS.title } } : { text: "e_title_empty" } };
    case "intro":
      return { at: "intro", fault: { text: "e_intro_long", vars: { max: LIMITS.intro } } };
    case "time":
      return { at: "time", fault: { text: "e_time", vars: { max: LIMITS.time } } };
    case "servings":
      return { at: "servings", fault: { text: "e_servings", vars: { max: LIMITS.servings } } };
    case "steps": {
      const step = index !== null ? sent.stepKeys[index] : undefined;
      return step === undefined ? { at: "steps", fault: { text: "e_steps_many", vars: { max: LIMITS.steps } } } : { at: `step-${step}`, fault: { text: "e_step_long", vars: { max: LIMITS.step } } };
    }
    case "ingredients":
      return row === undefined ? { at: "ingredients", fault: { text: "e_ing_many", vars: { max: LIMITS.ingredients } } } : { at: `name-${row}`, fault: { text: "e_ing_bad" } };
    case "tags":
      return { at: "tags", fault: { text: "tags_too_many", vars: { max: LIMITS.tags } } };
    default:
      return null;
  }
}
