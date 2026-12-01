/**
 * Routes of the panel as paths below it: /eatfresh-neu/start, /woche, /rezept/<number>, /treffer/<key>,
 * /kochen/<number>. A change goes through history.pushState plus the event "location-changed", which tells
 * Home Assistant to hand the panel its new route; reload and the back button work as paths do.
 *
 * A recipe of the cookbook is named by its number, a hit of a recipe site by its key (as base64url, because a
 * key may hold any sign, even a whole address).
 */
import { shell } from "./shell";

export type RecipeRef = { kind: "own"; id: number } | { kind: "hit"; key: string };

export const own = (id: number): RecipeRef => ({ kind: "own", id });
export const hit = (key: string): RecipeRef => ({ kind: "hit", key });
/** One text per recipe, for maps and comparisons. */
export const refKey = (ref: RecipeRef): string => (ref.kind === "own" ? `o${ref.id}` : `h${ref.key}`);
export const sameRef = (a: RecipeRef, b: RecipeRef): boolean => refKey(a) === refKey(b);

export type Route = { name: "start" | "woche" } | { name: "rezept" | "kochen"; ref: RecipeRef };

/** Until the last stage of 1.0.0 these places open the old interface. */
const OLD: Record<string, string> = { rezepte: "/eatfresh/search", einkauf: "/eatfresh/shopping", picnic: "/eatfresh/shopping" };
export const OLD_RECIPES = OLD.rezepte;
export const OLD_SHOPPING = OLD.einkauf;

const encodeKey = (key: string): string => {
  let bin = "";
  for (const byte of new TextEncoder().encode(key)) bin += String.fromCharCode(byte);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const decodeKey = (text: string): string | null => {
  try {
    const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    const key = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    return key || null;
  } catch {
    return null;
  }
};

const refPath = (ref: RecipeRef): string => (ref.kind === "own" ? String(ref.id) : `treffer/${encodeKey(ref.key)}`);

/** Path of a route below the panel: "woche", "rezept/12", "treffer/<key>", "kochen/12". */
export const pathOf = (route: Route): string => {
  if (route.name === "rezept") return route.ref.kind === "own" ? `rezept/${route.ref.id}` : refPath(route.ref);
  if (route.name === "kochen") return `kochen/${refPath(route.ref)}`;
  return route.name;
};

const ownRef = (text: string | undefined): RecipeRef | null => (text && /^[1-9]\d{0,14}$/.test(text) ? own(Number(text)) : null);
const hitRef = (text: string | undefined): RecipeRef | null => {
  const key = text ? decodeKey(text) : null;
  return key ? hit(key) : null;
};

/** The route a path stands for; null for a path the panel does not know. */
export const parsePath = (path: string): Route | null => {
  const parts = path.replace(/^\/+|\/+$/g, "").split("/");
  let ref: RecipeRef | null = null;
  switch (parts[0]) {
    case "":
    case "start":
      return parts.length === 1 ? { name: "start" } : null;
    case "woche":
      return parts.length === 1 ? { name: "woche" } : null;
    case "rezept":
      ref = parts.length === 2 ? ownRef(parts[1]) : null;
      return ref ? { name: "rezept", ref } : null;
    case "treffer":
      ref = parts.length === 2 ? hitRef(parts[1]) : null;
      return ref ? { name: "rezept", ref } : null;
    case "kochen":
      ref = parts.length === 2 ? ownRef(parts[1]) : parts.length === 3 && parts[1] === "treffer" ? hitRef(parts[2]) : null;
      return ref ? { name: "kochen", ref } : null;
    default:
      return null;
  }
};

const changed = (replace: boolean): void => {
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
};

class Router {
  route: Route = { name: "start" };
  /** Counts the pages opened. Giving the same page another address (a hit that is kept) does not count. */
  epoch = 0;
  /** Scroll position to restore once the view has rendered; null means: start at the top. */
  restore: number | null = null;
  private stack: string[] = ["start"];
  private scroll = new Map<string, number>();
  private listeners = new Set<() => void>();
  private listening = false;

  /** The panel was opened (again): the address decides, and "back" knows nothing from before. */
  enter(): void {
    if (!this.listening) {
      this.listening = true;
      const sync = (): void => this.sync();
      window.addEventListener("location-changed", sync);
      window.addEventListener("popstate", sync);
    }
    const raw = this.read();
    this.route = (raw === null ? null : parsePath(raw)) ?? { name: "start" };
    this.stack = [pathOf(this.route)];
    this.scroll.clear();
    this.restore = null;
    this.epoch += 1;
    // Not in the middle of Home Assistant opening the panel: the address is set right a moment later.
    setTimeout(() => {
      const now = this.read();
      if (!this.forward(now) && now === "") this.name();
    }, 0);
    for (const fn of this.listeners) fn();
  }

  /** The bare address of the panel (the link in the sidebar) stands for the start: it gets its full name. */
  private name(): void {
    history.replaceState(history.state, "", this.link({ name: "start" }));
    changed(true);
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Path below the panel in the current address, or null when the address belongs to something else. */
  private read(): string | null {
    const p = location.pathname;
    const prefix = shell.prefix;
    if (p === prefix || p === `${prefix}/`) return "";
    return p.startsWith(`${prefix}/`) ? p.slice(prefix.length + 1) : null;
  }

  /** Places that still live in the old interface: the address moves on to it. */
  private forward(raw: string | null): boolean {
    const key = raw === null ? "" : raw.replace(/\/+$/, "");
    // Only the places named there: "constructor" or "__proto__" in an address are no place of the old interface.
    const target = Object.prototype.hasOwnProperty.call(OLD, key) ? OLD[key] : undefined;
    if (!target) return false;
    history.replaceState(history.state, "", target);
    changed(true);
    return true;
  }

  /** Address for a link to a route. */
  link(route: Route): string {
    return `${shell.prefix}/${pathOf(route)}`;
  }

  /** The address may have changed (a link, the back button, Home Assistant): follow it. */
  sync(): void {
    const raw = this.read();
    if (raw === null || this.forward(raw)) return;
    if (raw === "") {
      // The event of the new address brings the route.
      this.name();
      return;
    }
    const next = parsePath(raw) ?? { name: "start" };
    const was = pathOf(this.route);
    const to = pathOf(next);
    if (to === was) return;
    this.scroll.set(was, shell.scrollY());
    if (this.stack[this.stack.length - 2] === to) {
      this.stack.pop();
      this.restore = this.scroll.get(to) ?? 0;
    } else {
      this.stack.push(to);
      this.restore = null;
    }
    this.route = next;
    this.epoch += 1;
    for (const fn of this.listeners) fn();
  }

  go(route: Route): void {
    if (pathOf(route) === pathOf(this.route)) return;
    history.pushState(null, "", this.link(route));
    changed(false);
  }
  /** Goes to an address inside the panel (a click on a link). */
  goPath(pathname: string): void {
    if (pathname === location.pathname) return;
    history.pushState(null, "", pathname);
    changed(false);
  }

  /** The page stays, its address changes: a hit that is in the cookbook now is named by its number. */
  replace(route: Route): void {
    const to = pathOf(route);
    const was = pathOf(this.route);
    if (to === was) return;
    this.route = route;
    this.stack[this.stack.length - 1] = to;
    history.replaceState(history.state, "", this.link(route));
    changed(true);
    for (const fn of this.listeners) fn();
  }

  /** Path of the page the user came from inside the panel, or null. */
  get previous(): string | null {
    return this.stack[this.stack.length - 2] ?? null;
  }

  /** Back to where the user came from; a page opened directly falls back to the given route. */
  back(fallback: Route): void {
    if (this.stack.length > 1) history.back();
    else this.go(fallback);
  }
}

export const router = new Router();

/** Address for a link inside the app. */
export const link = (route: Route): string => router.link(route);
