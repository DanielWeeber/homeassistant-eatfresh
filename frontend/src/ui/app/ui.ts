/** Things every view shares: the width class, the open sheet and the toast. */
import type { RecipeRef } from "./router";
import type { Photo } from "./store";

export type Layout = "phone" | "tablet" | "desk";

/** Movement is wanted (no "reduced motion"): exits and the collapse of a row run; otherwise every change is at once. */
export const moving = (): boolean => !matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What a sheet plans or moves: enough of a dish to name and show it. */
export interface Dish {
  ref: RecipeRef;
  title: string;
  photo: Photo | null;
  /** Servings to start with; null lets the core decide. */
  servings: number | null;
  /** Known to be in the cookbook already (a hit the search marks so), where the store cannot know it yet. */
  saved?: boolean;
}

export type SheetSpec =
  | { kind: "pick"; date: string }
  | { kind: "plan"; dish: Dish; move?: { id: number; date: string } }
  | { kind: "entry"; id: number; date: string }
  | { kind: "note"; date: string }
  | { kind: "ingredients"; ref: RecipeRef }
  /** A recipe from the address of a web page. */
  | { kind: "link"; url?: string }
  /** The categories of a recipe of the cookbook. */
  | { kind: "tags"; id: number; title: string }
  /** What else can be done with a recipe of the cookbook. */
  | { kind: "recipe"; id: number; title: string }
  /** A form with unsaved input is about to be left: `leave` goes on, closing the sheet stays. */
  | { kind: "leave"; leave: () => void }
  /** What can be done with an entry of the shopping list (its amount, its aisle, taking it off). */
  | { kind: "shop-item"; id: number }
  /** The aisle of an entry of the shopping list. */
  | { kind: "shop-aisle"; id: number }
  /** The Picnic product of an entry of the shopping list; with `small` its smaller pack for the rest. */
  | { kind: "picnic-product"; id: number; small: boolean }
  /** The question before the ticked products go into the Picnic cart. */
  | { kind: "picnic-send" };

export interface Action {
  label: string;
  run: () => void | Promise<unknown>;
}

export interface Toast {
  id: number;
  text: string;
  /** Something went wrong: read out at once. */
  alert: boolean;
  action?: Action;
  /** A second step, before the first one (the categories after keeping a recipe). */
  more?: Action;
  /** Runs once when the toast goes away without its action. */
  gone?: () => void;
}

const PLAIN_MS = 3200;
const ACTION_MS = 6000;
/** A toast with two steps stays a little longer: there is more to read and to choose. */
const TWO_MS = 9000;
/** A toast whose time is up fades out this long (the frame shows it, without role, while `faded` is set). */
const FADE_MS = 120;

class Ui {
  layout: Layout = "phone";
  /** Navigation sits at the top (wide panels) instead of the bottom. */
  navTop = false;
  /** The sidebar of Home Assistant is out of sight: the head shows the button that opens it. */
  menu = false;
  sheet: SheetSpec | null = null;
  toast: Toast | null = null;
  /** The toast whose time just ran out, for its short fade; never read out, never used. */
  faded: Toast | null = null;
  private fadeTimer = 0;
  /** Checked ingredients per recipe, for this visit only. */
  private checked = new Map<string, Set<string>>();
  private listeners = new Set<() => void>();
  private timer = 0;
  private seq = 0;
  private observer?: ResizeObserver;

  /** The layout follows the width of the panel: the sidebar takes part of the window. */
  followWidth(el: HTMLElement): void {
    const apply = (w: number): void => {
      if (w <= 0) return;
      const layout: Layout = w >= 1100 ? "desk" : w >= 700 ? "tablet" : "phone";
      const navTop = w >= 900;
      if (layout === this.layout && navTop === this.navTop) return;
      this.layout = layout;
      this.navTop = navTop;
      this.emit();
    };
    apply(el.getBoundingClientRect().width);
    this.observer?.disconnect();
    this.observer = new ResizeObserver((entries) => apply(entries[entries.length - 1].contentRect.width));
    this.observer.observe(el);
  }

  setMenu(on: boolean): void {
    if (on === this.menu) return;
    this.menu = on;
    this.emit();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  openSheet(spec: SheetSpec): void {
    this.sheet = spec;
    this.emit();
  }
  closeSheet(): void {
    if (!this.sheet) return;
    this.sheet = null;
    this.emit();
  }

  private show(toast: Omit<Toast, "id">, ms: number): number {
    const before = this.toast;
    window.clearTimeout(this.timer);
    this.unfade();
    this.toast = { id: ++this.seq, ...toast };
    this.timer = window.setTimeout(() => this.expire(), ms);
    this.emit();
    before?.gone?.();
    return this.toast.id;
  }
  /**
   * A line that tells what happened; with `undo` it offers to take the change back, with `more` a second step.
   * Returns the number of the toast (see `amend`).
   */
  say(text: string, undo?: Action, gone?: () => void, more?: Action): number {
    return this.show({ text, alert: false, action: undo, gone, more }, more ? TWO_MS : undo ? ACTION_MS : PLAIN_MS);
  }
  /**
   * The answer brought more to tell (the categories of a recipe just kept): the toast says it, if it is still the
   * one on screen. It then stays for the time of a toast with two steps.
   */
  amend(id: number, text: string, more?: Action): void {
    const toast = this.toast;
    if (!toast || toast.id !== id) return;
    this.toast = { ...toast, text, more };
    if (more) {
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.expire(), TWO_MS);
    }
    this.emit();
  }
  /** A line that tells what went wrong; with `again` it offers the one step that helps. */
  /** Returns the number of the toast. */
  fail(text: string, again?: { label: string; run: () => void | Promise<unknown> }): number {
    return this.show({ text, alert: true, action: again }, ACTION_MS);
  }
  /** The time of the toast is up: it goes like `hush`, and fades out on the way. */
  private expire(): void {
    if (!this.toast) return;
    this.unfade();
    this.faded = this.toast;
    this.fadeTimer = window.setTimeout(() => {
      this.faded = null;
      this.emit();
    }, FADE_MS + 40);
    this.hush();
  }
  private unfade(): void {
    window.clearTimeout(this.fadeTimer);
    this.faded = null;
  }
  hush(): void {
    window.clearTimeout(this.timer);
    const toast = this.toast;
    if (!toast) return;
    this.toast = null;
    this.emit();
    toast.gone?.();
  }
  /** A button in the toast: the toast goes, the step runs (and `gone` does not). */
  async act(which: "action" | "more" = "action"): Promise<void> {
    const toast = this.toast;
    const step = toast?.[which];
    if (!toast || !step) return;
    window.clearTimeout(this.timer);
    this.toast = null;
    this.emit();
    await step.run();
  }

  isChecked(recipe: string, line: string): boolean {
    return this.checked.get(recipe)?.has(line) ?? false;
  }
  toggleChecked(recipe: string, line: string): void {
    let set = this.checked.get(recipe);
    if (!set) this.checked.set(recipe, (set = new Set()));
    if (set.has(line)) set.delete(line);
    else set.add(line);
    this.emit();
  }
  /** A recipe got another name in the address (a hit that is in the cookbook now): its ticks go along. */
  moveChecked(from: string, to: string): void {
    const set = this.checked.get(from);
    if (!set) return;
    this.checked.delete(from);
    this.checked.set(to, set);
  }
}

export const ui = new Ui();
