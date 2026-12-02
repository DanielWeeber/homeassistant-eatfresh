/**
 * Routes of the panel as paths below it: /eatfresh/start, /woche, /rezepte, /einkauf, /picnic,
 * /rezept/<number>, /rezept/<number>/aendern, /rezept/neu, /treffer/<key>, /kochen/<number>. A change goes through
 * history.pushState plus the event "location-changed", which tells Home Assistant to hand the panel its new
 * route; reload and the back button work as paths do.
 *
 * The paths of the panel before 1.0.0 (/search, /collection, /collection/<number>, /planner, /shopping,
 * /recipe/<key>, /link/<address>) and any path the panel does not know lead to their place now: the address is
 * replaced (history.replaceState), so the history of the browser gets no entry of its own.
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

export type Route =
  | { name: "start" | "woche" | "rezepte" | "einkauf" | "picnic" }
  | { name: "rezept" | "kochen"; ref: RecipeRef }
  /** The form that changes a recipe of the cookbook. */
  | { name: "aendern"; id: number }
  /** The form for a recipe of one's own. */
  | { name: "neu" };

/**
 * A page with input that is not saved yet. It is asked before the panel goes elsewhere: true lets the change of
 * page happen; false means the page asks the user first and calls `leave` itself when the answer is yes.
 */
export type Guard = (leave: () => void) => boolean;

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

/** Path of a route below the panel: "woche", "rezepte", "rezept/12", "rezept/12/aendern", "rezept/neu", "treffer/<key>", "kochen/12". */
export const pathOf = (route: Route): string => {
  if (route.name === "aendern") return `rezept/${route.id}/aendern`;
  if (route.name === "neu") return "rezept/neu";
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
    case "rezepte":
      return parts.length === 1 ? { name: "rezepte" } : null;
    case "einkauf":
      return parts.length === 1 ? { name: "einkauf" } : null;
    case "picnic":
      return parts.length === 1 ? { name: "picnic" } : null;
    case "rezept":
      if (parts.length === 2 && parts[1] === "neu") return { name: "neu" };
      ref = parts.length === 2 || (parts.length === 3 && parts[2] === "aendern") ? ownRef(parts[1]) : null;
      if (ref?.kind === "own" && parts.length === 3) return { name: "aendern", id: ref.id };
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

/** Tab of the page "Rezepte" a path before 1.0.0 stands for. */
export type RecipesTab = "entdecken" | "kochbuch";

const decodePart = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return "";
  }
};

/**
 * The place a path of the panel before 1.0.0 stands for now, or null for a path that is not one of them. The old
 * panel read the first part only and took what followed as it came; so does this.
 */
export const legacyPath = (path: string): { route: Route; tab: RecipesTab | null; link?: string } | null => {
  const parts = path.replace(/^\/+/, "").split("/");
  const rest = parts.slice(1).join("/");
  switch (parts[0]) {
    case "search":
      return { route: { name: "rezepte" }, tab: "entdecken" };
    case "collection": {
      // A recipe of the cookbook by its number; the old panel took any whole number above 0.
      const id = Number(parts[1]);
      if (parts[1] && Number.isInteger(id) && id > 0 && Number.isSafeInteger(id)) return { route: { name: "rezept", ref: own(id) }, tab: null };
      return { route: { name: "rezepte" }, tab: "kochbuch" };
    }
    case "planner":
      return { route: { name: "woche" }, tab: null };
    case "shopping":
      return { route: { name: "einkauf" }, tab: null };
    case "recipe": {
      const key = decodePart(rest);
      return key ? { route: { name: "rezept", ref: hit(key) }, tab: null } : { route: { name: "rezepte" }, tab: "entdecken" };
    }
    case "link": {
      // A recipe of any web page by its address: the new interface has no page of its own for it. "Rezepte" opens
      // the sheet "Link einfügen" with the address in it; nothing is fetched until the user taps "Rezept holen".
      const link = decodePart(rest);
      return { route: { name: "rezepte" }, tab: "entdecken", ...(link ? { link } : {}) };
    }
    default:
      return null;
  }
};

/** Where a path below the panel leads, and whether the address has to be replaced by the address of that place. */
const resolve = (raw: string): { route: Route; tab: RecipesTab | null; link?: string; anew: boolean } => {
  const route = parsePath(raw);
  if (route) return { route, tab: null, anew: raw.replace(/\/+$/, "") === "" };
  const old = legacyPath(raw);
  return old ? { ...old, anew: true } : { route: { name: "start" }, tab: null, anew: true };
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
  private guard: Guard | null = null;
  /** Tab of "Rezepte" a path before 1.0.0 asked for, until the page takes it (see take). */
  private wanted: RecipesTab | null = null;
  /** Address of a recipe page a path before 1.0.0 named ("link"), until the page takes it (see takeLink). */
  private wantedLink: string | null = null;

  /** A page with unsaved input sets its guard; null takes it away. */
  hold(guard: Guard | null): void {
    this.guard = guard;
  }
  /**
   * Something is about to leave the page. True: it may go on now. False: the page asks first and runs `leave`
   * itself when the user agrees.
   */
  ask(leave: () => void): boolean {
    return this.guard ? this.guard(leave) : true;
  }

  /** The panel was opened (again): the address decides, and "back" knows nothing from before. */
  enter(): void {
    if (!this.listening) {
      this.listening = true;
      const sync = (): void => this.sync();
      window.addEventListener("location-changed", sync);
      window.addEventListener("popstate", sync);
    }
    const raw = this.read();
    const place = raw === null ? null : resolve(raw);
    this.route = place?.route ?? { name: "start" };
    this.wanted = place?.tab ?? null;
    this.wantedLink = place?.link ?? null;
    this.stack = [pathOf(this.route)];
    this.scroll.clear();
    this.restore = null;
    this.epoch += 1;
    // Not in the middle of Home Assistant opening the panel: the address is set right a moment later.
    setTimeout(() => {
      const now = this.read();
      if (now === null) return;
      const next = resolve(now);
      if (next.anew) this.rename(next.route);
    }, 0);
    for (const fn of this.listeners) fn();
  }

  /**
   * The address names the place anew, in place: the bare address of the panel (the link in the sidebar) becomes
   * the start, a path before 1.0.0 its place now, an unknown path the start. No entry in the history.
   */
  private rename(route: Route): void {
    history.replaceState(history.state, "", this.link(route));
    changed(true);
  }

  /** The tab of "Rezepte" a path before 1.0.0 asked for, once; null when none. */
  take(): RecipesTab | null {
    const tab = this.wanted;
    this.wanted = null;
    return tab;
  }
  /** The address of a recipe page a path before 1.0.0 named, once; null when none. */
  takeLink(): string | null {
    const link = this.wantedLink;
    this.wantedLink = null;
    return link;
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

  /** Address for a link to a route. */
  link(route: Route): string {
    return `${shell.prefix}/${pathOf(route)}`;
  }

  /** The address may have changed (a link, the back button, Home Assistant): follow it. */
  sync(): void {
    const raw = this.read();
    if (raw === null) return;
    const place = resolve(raw);
    if (place.anew) {
      // The event of the new address brings the route.
      if (place.tab) this.wanted = place.tab;
      if (place.link) this.wantedLink = place.link;
      this.rename(place.route);
      return;
    }
    const next = place.route;
    const was = pathOf(this.route);
    const to = pathOf(next);
    if (to === was) {
      // The same page, but a path before 1.0.0 asked for a tab of it.
      if (this.wanted) for (const fn of this.listeners) fn();
      return;
    }
    if (this.guard) {
      // The address has moved already (the back button, a link of Home Assistant): the page asks, and until the
      // answer the address is the one of the page again.
      const back = this.stack[this.stack.length - 2] === to;
      const target = this.link(next);
      const free = this.guard(() => (back ? history.back() : this.goPath(target)));
      if (!free) {
        history.pushState(null, "", this.link(this.route));
        changed(true);
        return;
      }
    }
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
    if (!this.ask(() => this.go(route))) return;
    history.pushState(null, "", this.link(route));
    changed(false);
  }
  /** Goes to an address inside the panel (a click on a link). */
  goPath(pathname: string): void {
    if (pathname === location.pathname) return;
    if (!this.ask(() => this.goPath(pathname))) return;
    history.pushState(null, "", pathname);
    changed(false);
  }

  /**
   * The address changes in place. Without `fresh` the page stays (a hit that is in the cookbook now is named by
   * its number); with `fresh` another page takes the place of this one, so "back" never returns to it (the form
   * of a recipe that has just been created).
   */
  replace(route: Route, fresh = false): void {
    const to = pathOf(route);
    const was = pathOf(this.route);
    if (to === was) return;
    this.route = route;
    this.stack[this.stack.length - 1] = to;
    if (fresh) {
      this.restore = null;
      this.epoch += 1;
    }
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
    if (!this.ask(() => this.back(fallback))) return;
    if (this.stack.length > 1) history.back();
    else this.go(fallback);
  }

  /**
   * A page that is done (a form) goes away: back to where the user came from; a page opened by its address makes
   * room for the given route, so "back" does not return to it.
   */
  close(fallback: Route): void {
    if (!this.ask(() => this.close(fallback))) return;
    if (this.stack.length > 1) history.back();
    else this.replace(fallback, true);
  }
}

export const router = new Router();

/** Address for a link inside the app. */
export const link = (route: Route): string => router.link(route);
