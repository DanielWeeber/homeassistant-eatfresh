/** Things every view shares: the width class, the open sheet and the toast. */
import type { RecipeRef } from "./router";
import type { Photo } from "./store";

export type Layout = "phone" | "tablet" | "desk";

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
  | { kind: "ingredients"; ref: RecipeRef };

export interface Toast {
  id: number;
  text: string;
  /** Something went wrong: read out at once. */
  alert: boolean;
  action?: { label: string; run: () => void | Promise<unknown> };
  /** Runs once when the toast goes away without its action. */
  gone?: () => void;
}

const PLAIN_MS = 3200;
const ACTION_MS = 6000;

class Ui {
  layout: Layout = "phone";
  /** Navigation sits at the top (wide panels) instead of the bottom. */
  navTop = false;
  /** The sidebar of Home Assistant is out of sight: the head shows the button that opens it. */
  menu = false;
  sheet: SheetSpec | null = null;
  toast: Toast | null = null;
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

  private show(toast: Omit<Toast, "id">, ms: number): void {
    const before = this.toast;
    window.clearTimeout(this.timer);
    this.toast = { id: ++this.seq, ...toast };
    this.timer = window.setTimeout(() => this.hush(), ms);
    this.emit();
    before?.gone?.();
  }
  /** A line that tells what happened; with `undo` it offers to take the change back. */
  say(text: string, undo?: { label: string; run: () => void | Promise<unknown> }, gone?: () => void): void {
    this.show({ text, alert: false, action: undo, gone }, undo ? ACTION_MS : PLAIN_MS);
  }
  /** A line that tells what went wrong; with `again` it offers the one step that helps. */
  fail(text: string, again?: { label: string; run: () => void | Promise<unknown> }): void {
    this.show({ text, alert: true, action: again }, ACTION_MS);
  }
  hush(): void {
    window.clearTimeout(this.timer);
    const toast = this.toast;
    if (!toast) return;
    this.toast = null;
    this.emit();
    toast.gone?.();
  }
  /** The button in the toast: the toast goes, its action runs (and `gone` does not). */
  async act(): Promise<void> {
    const toast = this.toast;
    if (!toast?.action) return;
    window.clearTimeout(this.timer);
    this.toast = null;
    this.emit();
    await toast.action.run();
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
