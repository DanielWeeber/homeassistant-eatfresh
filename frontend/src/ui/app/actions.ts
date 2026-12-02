/**
 * What a tap does: the change in the store, the line that tells it, the way back ("Rückgängig"), and the line
 * that tells when the core refused. Views and sheets call these, so a thing done in two places reads the same.
 */
import { failText, type Failure } from "../api/errors";
import type { WsSearchError } from "../api/types";
import { t, tn, type TextKey } from "../../i18n";
import { addDays, dayAndDate, dayName, relDay, shortTitle } from "./format";
import { own, type RecipeRef } from "./router";
import { store, type EntryKey, type PlanEntry } from "./store";
import { ui, type Action, type Dish } from "./ui";

const undo = (run: () => void | Promise<unknown>): Action => ({ label: t("undo"), run });
const again = (run: () => void | Promise<unknown>): Action => ({ label: t("retry"), run });
/** The step to the categories of a recipe just kept. */
const categories = (id: number, title: string): Action => ({ label: t("tags_title"), run: () => ui.openSheet({ kind: "tags", id, title }) });

/**
 * One sentence for a change the core refused: the reason, where the core gave one the interface has words for
 * ("Rezepte, Wochenplan und Einkaufsliste sind gerade nicht erreichbar."), else what did not work ("Das Einplanen hat nicht
 * geklappt."). The change itself is taken back on the screen, so one of the two says enough.
 */
export const tell = (lead: TextKey, failure: Failure): string => failText(failure, lead);

/** A day the way a line names it: "heute", "morgen", "Donnerstag" within the week ahead, else with its date. */
export const whenText = (date: string): string => {
  const today = store.today;
  if (date === today || date === addDays(today, 1)) return relDay(date, today);
  return date > today && date <= addDays(today, 6) ? dayName(date) : dayAndDate(date);
};

/**
 * Puts a dish on a day. A hit is kept in the cookbook on the way; "Rückgängig" then takes back both, the day and
 * (when it was new there) the place in the cookbook.
 */
export function plan(dish: Dish, date: string, servings: number | null = null): void {
  const kept = !(dish.saved ?? store.isSaved(dish.ref));
  const done = store.planAdd(dish, date, servings);
  ui.say(
    t(kept ? "planned_kept" : "planned", { day: whenText(date) }),
    undo(async () => {
      const res = await done;
      if (!res.ok) return;
      const back = await store.planRemove({ id: res.value.id, date });
      if (!back.ok) {
        ui.fail(tell("remove_failed", back.failure));
        return;
      }
      if (!kept || !res.value.created) return;
      const out = await store.setSaved(own(res.value.id), false);
      if (!out.ok) ui.fail(tell("unsave_failed", out.failure));
    }),
  );
  void done.then((res) => {
    if (!res.ok) ui.fail(tell("plan_failed", res.failure), again(() => plan(dish, date, servings)));
  });
}

/**
 * Takes a dish out of a day. It only leaves the core when the line with "Rückgängig" has gone: put back by the
 * core, the entry would lose the mark that its ingredients are on the list, and they would be offered again.
 */
export function remove(entry: PlanEntry, date: string): void {
  const hold = store.holdRemove(entry.id, date);
  ui.say(t("removed"), undo(hold.cancel), () => {
    void hold.commit().then((res) => {
      if (!res.ok) ui.fail(tell("remove_failed", res.failure));
    });
  });
}

/**
 * Takes an entry without a day out of the plan. Such an entry cannot be put back, so it only leaves the core
 * when the line with "Rückgängig" has gone.
 */
export function removeLoose(entry: PlanEntry): void {
  const hold = store.holdRemove(entry.id, null);
  ui.say(t("loose_removed"), undo(hold.cancel), () => {
    void hold.commit().then((res) => {
      if (!res.ok) ui.fail(tell("remove_failed", res.failure));
    });
  });
}

/** Moves a dish to another day. */
export function move(entry: PlanEntry, from: string, to: string, isUndo = false): void {
  if (from === to) return;
  if (store.entry({ id: entry.id, date: to })) {
    ui.fail(t("err_already_planned"));
    return;
  }
  const done = store.planMove(entry.id, from, to);
  ui.say(t("moved", { day: dayAndDate(to) }), isUndo ? undefined : undo(() => move(entry, to, from, true)));
  void done.then((res) => {
    if (res.ok) return;
    if (res.failure.code === "plan_entry_lost") {
      const dish: Dish = { ref: own(entry.id), title: entry.name, photo: entry.photo, servings: entry.servings };
      ui.fail(t("move_lost"), { label: t("plan_again"), run: () => ui.openSheet({ kind: "plan", dish }) });
    } else ui.fail(res.failure.code === "not_found" ? t("move_gone") : tell("move_failed", res.failure));
  });
}

/**
 * Ingredients of plan entries on the shopping list. What went through is marked; what failed can be tried again.
 * Resolves when the core has answered.
 */
export function toList(keys: EntryKey[]): Promise<void> {
  if (!keys.length) return Promise.resolve();
  return store.planToList(keys).then((res) => {
    if (!res.ok) {
      ui.fail(tell("listed_failed", res.failure), again(() => toList(keys)));
      return;
    }
    const { done, failed } = res.value;
    if (!failed.length) {
      ui.say(tn("listed", done.length));
      return;
    }
    const retry = again(() => toList(failed.map(({ id, date }) => ({ id, date }))));
    if (!done.length) {
      ui.fail(tell("listed_failed", failed[0].failure), retry);
      return;
    }
    const name = failed.length === 1 ? store.entry(failed[0])?.name : undefined;
    const counts = { done: done.length, total: keys.length };
    ui.fail(name ? t("listed_part_named", { ...counts, name: shortTitle(name) }) : tn("listed_part", failed.length, counts), retry);
  });
}

/**
 * The heart: keep a recipe in the cookbook or take it out. A hit that is kept tells its categories once the core
 * has answered, with the step to change them.
 */
export function heart(ref: RecipeRef, title = ""): void {
  const was = store.isSaved(ref);
  const done = store.setSaved(ref, !was);
  const back = undo(async () => {
    const res = await done;
    if (!res.ok) return;
    const res2 = await store.setSaved(res.value.ref, was);
    if (!res2.ok) ui.fail(tell(was ? "save_failed" : "unsave_failed", res2.failure));
  });
  const toast = ui.say(t(was ? "unsaved" : "saved"), back);
  void done.then((res) => {
    if (!res.ok) {
      ui.fail(tell(was ? "unsave_failed" : "save_failed", res.failure));
      return;
    }
    const { ref: now, tags } = res.value;
    if (was || !tags || now.kind !== "own") return;
    ui.amend(toast, tags.length ? t("saved_tags", { tags: tags.join(", ") }) : t("saved_no_tags"), categories(now.id, title));
  });
}

/** Takes a recipe of the cookbook out of sight (the menu of its page), or brings a hidden one back. */
export function hideRecipe(id: number, hide: boolean): void {
  const done = store.setSaved(own(id), !hide);
  ui.say(
    t(hide ? "hidden_done" : "saved"),
    undo(async () => {
      const res = await done;
      if (!res.ok) return;
      const back = await store.setSaved(own(id), hide);
      if (!back.ok) ui.fail(tell(hide ? "save_failed" : "hide_failed", back.failure));
    }),
  );
  void done.then((res) => {
    if (!res.ok) ui.fail(tell(hide ? "hide_failed" : "save_failed", res.failure));
  });
}

/**
 * A recipe was kept from a link: the toast names its categories, offers to change them and, when the recipe is
 * new in the cookbook, to take it back (it is hidden then; nothing is deleted).
 */
export function linkKept(r: { id: number; key: string; created: boolean; tags: string[] }, title: string): void {
  const text = !r.created ? t("link_known") : r.tags.length ? t("link_saved", { tags: r.tags.join(", ") }) : t("link_saved_none");
  const back = r.created
    ? undo(async () => {
        const res = await store.undoLink(r.key, r.id);
        if (res.ok) ui.say(t("link_undone"));
        else ui.fail(tell("link_undo_failed", res.failure));
      })
    : undefined;
  ui.say(text, back, undefined, categories(r.id, title));
}

/** New categories of a recipe; "Rückgängig" puts the old ones back. */
export function saveTags(id: number, tags: string[], before: string[]): void {
  const done = store.setTags(id, tags);
  ui.say(
    t("tags_saved"),
    undo(async () => {
      const res = await done;
      if (!res.ok) return;
      const back = await store.setTags(id, before);
      if (!back.ok) ui.fail(tell("tags_failed", back.failure));
    }),
  );
  void done.then((res) => {
    if (!res.ok) ui.fail(tell("tags_failed", res.failure), again(() => saveTags(id, tags, before)));
  });
}

/** Names in a row: "A", "A und B", "A, B und C". */
const names = (list: string[]): string => (list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} ${t("and_word")} ${list[list.length - 1]}`);

/**
 * One sentence for the recipe sites that failed in a search: those that do not answer and those that allow no
 * requests (blocked) are named apart, in one sentence. Empty when every site answered.
 */
export function sitesSentence(errors: WsSearchError[], name: (id: string) => string): string {
  const blocked = [...new Set(errors.filter((e) => e.code === "source_blocked").map((e) => name(e.source) || e.source))];
  const down = [...new Set(errors.filter((e) => e.code !== "source_blocked").map((e) => name(e.source) || e.source))];
  const parts = [
    down.length ? tn("site_down", down.length, { sites: names(down) }) : "",
    blocked.length ? tn("site_blocked", blocked.length, { sites: names(blocked) }) : "",
  ].filter(Boolean);
  return parts.length ? `${parts.join(", ")}.` : "";
}

/** Ingredients of one recipe on the shopping list. Resolves when the core has answered. */
export async function recipeToList(ref: RecipeRef, servings: number | null): Promise<void> {
  const res = await store.recipeToList(ref, servings);
  if (!res.ok) {
    ui.fail(tell("listed_failed", res.failure), again(() => recipeToList(ref, servings)));
    return;
  }
  const { added, kept } = res.value;
  const text = added > 0 ? tn("items_listed", added) : t("items_listed_none");
  ui.say(kept ? `${text}. ${t("kept_too")}` : text);
}

/** Writes the remembered ingredients back into the recipe. */
export async function restoreMissing(id: number): Promise<void> {
  const res = await store.restoreMissing(id);
  if (!res.ok) ui.fail(tell("missing_restore_failed", res.failure));
  else if (res.value.left > 0) ui.fail(t("missing_restored_part"));
  else ui.say(t("missing_restored"));
}

/** EatFresh forgets the remembered ingredients; nothing can bring them back. */
export async function forgetMissing(id: number): Promise<void> {
  const res = await store.forgetMissing(id);
  if (!res.ok) ui.fail(tell("missing_forget_failed", res.failure));
  else ui.say(t("missing_forgotten"));
}
