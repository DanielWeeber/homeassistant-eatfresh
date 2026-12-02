/**
 * What a tap on the shopping list does: the change in the store, the line that tells it, "Rückgängig" where the
 * core keeps a way back, and one sentence when the core refused. The view and the sheets of the list call these.
 * Every call that writes runs only after a tap; nothing here calls Picnic except the two ways out of the cart.
 */
import type { Failure } from "../api/errors";
import type { WsBuyer, WsShopAdd, WsShopDone, WsShopItem } from "../api/types";
import { t, type TextKey } from "../../i18n";
import { tell } from "./actions";
import { titleParts } from "./format";
import { picnic, qtyText } from "./picnic";
import { aisleName, store, type Result } from "./store";
import { ui, type Action } from "./ui";

const undo = (run: () => void | Promise<unknown>): Action => ({ label: t("undo"), run });
const again = (run: () => void | Promise<unknown>): Action => ({ label: t("retry"), run });

/** A fresh request id for one tap (S12): kept in the memory of the page only, never in the browser. */
export const requestId = (): string => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
};

/** The recipes of an entry, once each: their names as the cookbook has them now. */
export const recipesOf = (item: WsShopItem): Array<{ id: number; name: string }> => {
  const seen = new Set<number>();
  const out: Array<{ id: number; name: string }> = [];
  for (const f of item.from) {
    if (seen.has(f.kitchenowl_id)) continue;
    seen.add(f.kitchenowl_id);
    out.push({ id: f.kitchenowl_id, name: titleParts(store.cook(f.kitchenowl_id)?.name ?? f.name ?? "").title });
  }
  return out;
};

/** Up to two names and "+n" for the rest: "Linsen-Dal, Shakshuka +1". */
export const someNames = (names: string[]): string => {
  const shown = names.slice(0, 2).join(", ");
  return names.length > 2 ? `${shown} +${names.length - 2}` : shown;
};

/** "für Shakshuka mit Feta": the dishes an entry is for; "" for an entry without a recipe. */
export const dishesText = (item: WsShopItem): string => {
  const names = recipesOf(item)
    .map((r) => r.name)
    .filter(Boolean);
  return names.length ? t("shop_for_dishes", { names: someNames(names) }) : "";
};

/**
 * The card of a list that could not be read: the store out of reach is said of the list itself, any other code
 * as everywhere (`failText`), else the sentence of the place.
 */
export const listFailure = (f: Failure | null): { failure: Failure | null; place: TextKey } =>
  f?.code === "kitchenowl_error" ? { failure: null, place: "shop_store_down" } : { failure: f, place: "shop_failed" };

/** The sentence for "entry_changed": what the list holds now, its amount written as the rows write it. */
export const changedText = (f: Failure): string => {
  const current = f.where?.current ?? "";
  return current ? t("shop_entry_changed", { current: qtyText(current) }) : t("shop_entry_changed_none");
};

/** One sentence for what S12 understood and did; amounts are written as the rows write them. */
export const addedText = (res: WsShopAdd): string => {
  const name = res.parsed.name || res.item.name;
  const amount = res.parsed.description ? qtyText(res.parsed.description) : "";
  const total = res.item.description ? qtyText(res.item.description) : "";
  switch (res.status) {
    case "merged":
      return t("shop_merged", { name: res.item.name, amount, total });
    case "set":
      return t("shop_set", { name: res.item.name, total });
    case "exists":
      return t("shop_exists", { name: res.item.name });
    default:
      return amount ? t("shop_added_amount", { name, amount }) : t("shop_added", { name });
  }
};

/** Takes back S12, S13 or S14 through the mark of the core. */
export async function undoShop(token: string, id: number): Promise<void> {
  const res = await store.shopUndo(token, id);
  if (res.ok) return;
  ui.fail(res.failure.code === "entry_changed" ? changedText(res.failure) : tell("shop_undo_failed", res.failure));
}

/**
 * A free entry (S12). The same request id goes with "Nochmal"; `res` tells the field how it went (the sentence of
 * "invalid_text" stands at the field, not in a toast).
 */
export async function addText(text: string, id: string, retry: () => void): Promise<Result<WsShopAdd>> {
  const res = await store.shopAdd(text, id);
  if (res.ok) {
    const v = res.value;
    ui.say(addedText(v), v.undo_token ? undo(() => undoShop(v.undo_token as string, v.item.item_id)) : undefined);
  } else if (res.failure.code !== "invalid_text") ui.fail(tell("shop_add_failed", res.failure), again(retry));
  return res;
}

/** Ticks an entry off; "Rückgängig" puts it back on the list. */
export function checkItem(item: WsShopItem): void {
  const run = store.shopCheck(item);
  if (!run) return;
  void run.then((res) => {
    if (res.ok) ui.say(t("shop_checked", { name: item.name }), undo(() => uncheckByItem(item)));
    else ui.fail(failLine("shop_check_failed", res.failure, item.name));
  });
}

const uncheckByItem = (item: WsShopItem): void => {
  const entry = store.shop?.done.find((d) => d.item_id === item.item_id);
  uncheckItem(entry ?? { item_id: item.item_id, name: item.name, description: item.description, department: item.department, at: "" }, true);
};

/** Puts an entry of "Erledigt" back on the list. */
export function uncheckItem(entry: WsShopDone, quiet = false): void {
  const run = store.shopUncheck(entry);
  if (!run) return;
  void run.then((res) => {
    if (res.ok) {
      if (!quiet) ui.say(t("shop_unchecked", { name: entry.name }));
    } else ui.fail(failLine("shop_uncheck_failed", res.failure, entry.name));
  });
}

/** The sentence of a failure that names the entry where the core said nothing better. */
const failLine = (lead: "shop_uncheck_failed" | "shop_check_failed" | "shop_remove_failed", f: Failure, name: string): string => {
  const said = tell(lead, f);
  return said === t(lead) ? t(lead, { name }) : said;
};

/**
 * The amount of an entry (S13). Resolves with null when it is saved (or nothing changed), else with the sentence
 * for the sheet.
 */
export async function updateAmount(
  item: WsShopItem,
  description: string,
  expect?: string,
  changed?: (current: string | undefined) => void,
): Promise<string | null> {
  const run = store.shopUpdate(item, description, expect);
  if (!run) return null;
  const res = await run;
  if (res.ok) {
    const v = res.value;
    if (!v.undo_token) ui.say(t("shop_amount_same"));
    else {
      const token = v.undo_token;
      const text = v.item.description ? t("shop_set", { name: v.item.name, total: qtyText(v.item.description) }) : t("shop_set_none", { name: v.item.name });
      ui.say(text, undo(() => undoShop(token, v.item.item_id)));
    }
    return null;
  }
  if (res.failure.code === "entry_changed") {
    changed?.(res.failure.where?.current);
    return changedText(res.failure);
  }
  if (res.failure.code === "invalid_text") return t("shop_invalid_amount");
  return tell("shop_update_failed", res.failure);
}

/** Takes an entry off the list without "Erledigt" (S14); "Rückgängig" puts it back. */
export function removeItem(item: WsShopItem): void {
  const run = store.shopRemove(item);
  if (!run) return;
  void run.then((res) => {
    if (res.ok) ui.say(t("shop_removed", { name: item.name }), undo(() => undoShop(res.value.token, item.item_id)));
    else ui.fail(res.failure.code === "entry_changed" ? changedText(res.failure) : failLine("shop_remove_failed", res.failure, item.name));
  });
}

/** Another aisle for an ingredient; "Rückgängig" puts it back into the one before. */
export function moveAisle(item: WsShopItem, department: string, quiet = false): void {
  const before = item.department;
  if (department === before) return;
  const dept = aisleName(store.shop?.departments.find((d) => d.key === department)?.name ?? department);
  void store.setDepartment(item, department).then((res) => {
    if (!res.ok) ui.fail(tell("shop_department_failed", res.failure));
    else if (!quiet) ui.say(t("shop_department_now", { name: item.name, dept }), undo(() => moveAisle({ ...item, department }, before, true)));
  });
}

/** "Selbst" or "Picnic" for a group of "Nach Rezept". */
export function chooseBuyer(group: string, buyer: WsBuyer): void {
  void store.setBuyer(group, buyer).then((res) => {
    if (!res.ok) ui.fail(tell("shop_buyer_failed", res.failure));
  });
}

/** Takes an entry out of the Picnic cart again ("Rückgängig" in the card of the cart). */
export function cartUndo(item: WsShopItem): void {
  const run = store.picnicUndo(item, true);
  if (!run) return;
  void run.then((res) => {
    if (res.ok) ui.say(t("shop_cart_undone", { name: item.name }));
    else ui.fail(tell("shop_cart_undo_failed", res.failure));
  });
}

/**
 * "Ist nicht im Warenkorb": only the mark of "maybe in the cart" goes; Picnic is not called. Not while products go
 * into the cart: the entry may be one of them right now.
 */
export function notInCart(item: WsShopItem): void {
  if (picnic.sending) return;
  const run = store.picnicUndo(item, false);
  if (!run) return;
  void run.then((res) => {
    if (res.ok) ui.say(t("shop_not_in_cart_done", { name: item.name }));
    else ui.fail(tell("shop_cart_undo_failed", res.failure));
  });
}
