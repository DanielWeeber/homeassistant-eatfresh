import { t, type TextKey } from "../../i18n";
import type { WsError } from "./types";

/** What went wrong, as the code of the core (or "offline" when Home Assistant itself is out of reach). */
export interface Failure {
  code: string;
  /** What the core says about the place of the fault (the field of a recipe, the number of a row, the text now on the list). */
  where?: Record<string, string>;
}

/**
 * The codes of Picnic (0.4.0 to 0.5.0). The core sends them as the translation key "picnic_<code>" of an error
 * with the code "picnic_error", "picnic_unavailable" or "not_found"; `failureOf` hands them on as "picnic_<code>",
 * and an entry of `eatfresh/picnic/send` carries the bare code (see `picnicText`).
 */
export const PICNIC_CODES = [
  "not_set_up",
  "not_loaded",
  "unknown_form",
  "no_search",
  "no_remove",
  "auth",
  "timeout",
  "error",
  "nothing_to_undo",
  "busy",
  "twice",
  "not_on_list",
  "already_sent",
  "maybe_sent",
  "not_added",
  "not_tried",
  "search_running",
  "call_running",
  "cart_unreadable",
  "cart_changed",
  "maybe_no_undo",
] as const;
export type PicnicCode = (typeof PICNIC_CODES)[number];
const isPicnicCode = (code: string): code is PicnicCode => (PICNIC_CODES as readonly string[]).includes(code);

/** The sentence of a Picnic code (bare, "cart_changed", or as the interface carries it, "picnic_cart_changed"). */
export function picnicText(code: string | null | undefined): string {
  const bare = (code ?? "").replace(/^picnic_/, "");
  return t(`picnic_code_${isPicnicCode(bare) ? bare : "error"}` as TextKey);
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
  // shopping list (stage 3); "invalid_text" and "entry_changed" are told where they happen (their words differ by place)
  not_on_list: "err_not_on_list",
  item_gone: "err_item_gone",
  not_done: "err_not_done",
  unknown_department: "err_unknown_department",
  undo_expired: "err_undo_expired",
  picnic_unavailable: "err_picnic_unavailable",
  picnic_error: "picnic_code_error",
};

/** Codes the core also sends as the translation key of an error with another code. */
const BY_KEY = new Set(["already_planned", "unscheduled_entry", "plan_entry_lost"]);

/** Reads the error of a rejected call. Home Assistant rejects with `{code, message}`, a lost connection with a number as code. */
export function failureOf(err: unknown): Failure {
  const outer = (err ?? {}) as WsError & { error?: WsError };
  const e = outer.error && typeof outer.error === "object" ? outer.error : outer;
  if (e.translation_key && BY_KEY.has(e.translation_key)) return { code: e.translation_key };
  // A Picnic error names its own code in the translation key.
  if (typeof e.translation_key === "string" && e.translation_key.startsWith("picnic_") && isPicnicCode(e.translation_key.slice(7))) return { code: e.translation_key };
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
  if (f && f.code.startsWith("picnic_") && isPicnicCode(f.code.slice(7))) return picnicText(f.code);
  return t((f && SENTENCES[f.code]) || fallback);
}
