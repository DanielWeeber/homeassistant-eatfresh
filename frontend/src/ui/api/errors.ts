import { t, type TextKey } from "../texts";
import type { WsError } from "./types";

/** What went wrong, as the code of the core (or "offline" when Home Assistant itself is out of reach). */
export interface Failure {
  code: string;
  /** What the core says about the place of the fault (the field of a recipe, the number of a row). */
  where?: Record<string, string>;
}

/** Codes the interface has its own sentence for. Everything else gets the sentence of the place it happened in. */
const SENTENCES: Record<string, TextKey> = {
  kitchenowl_error: "err_store",
  kitchenowl_auth: "err_auth",
  source_error: "err_source",
  source_blocked: "err_blocked",
  not_found: "err_not_found",
  already_planned: "err_already_planned",
  unscheduled_entry: "err_unscheduled_entry",
  plan_entry_lost: "err_plan_entry_lost",
  not_loaded: "err_not_loaded",
  unknown_command: "err_old_core",
  offline: "err_offline",
};

/** Codes the core also sends as the translation key of an error with another code. */
const BY_KEY = new Set(["already_planned", "unscheduled_entry", "plan_entry_lost"]);

/** Reads the error of a rejected call. Home Assistant rejects with `{code, message}`, a lost connection with a number as code. */
export function failureOf(err: unknown): Failure {
  const outer = (err ?? {}) as WsError & { error?: WsError };
  const e = outer.error && typeof outer.error === "object" ? outer.error : outer;
  if (e.translation_key && BY_KEY.has(e.translation_key)) return { code: e.translation_key };
  if (typeof e.code === "number") return { code: "offline" };
  if (typeof e.code === "string" && e.code) return e.translation_placeholders ? { code: e.code, where: e.translation_placeholders } : { code: e.code };
  // Not an answer of the core: a fault in the interface itself, worth a line for whoever looks for it.
  if (err instanceof Error) console.error(err);
  return { code: "unknown" };
}

/** True for the trouble that needs more than "try again": the store is out of reach, or the login is gone. */
export const isOutage = (f: Failure | null): boolean => !!f && (f.code === "kitchenowl_error" || f.code === "kitchenowl_auth" || f.code === "offline" || f.code === "not_loaded");

/** One sentence for a failure, in the language of the interface. `fallback` names the place when the code says nothing. */
export function failText(f: Failure | null | undefined, fallback: TextKey = "err_unknown"): string {
  return t((f && SENTENCES[f.code]) || fallback);
}
