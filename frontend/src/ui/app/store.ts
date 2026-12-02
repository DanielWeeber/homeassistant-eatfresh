/**
 * Client state in pieces. Each stock is read on its own and reloaded on its own:
 * the cookbook (a list without steps), single recipes (in the servings shown), the weeks of the plan,
 * the number of open things on the shopping list, the dinner ideas and the settings (recipe sites).
 *
 * A change shows at once, is taken back when the core refuses it, and reloads only the stock it touched.
 * A late answer never overwrites a newer state: every stock counts its reads, and the plan keeps the changes
 * that are on their way on top of whatever the core said last.
 * The core does the arithmetic (servings) and knows what day it is.
 *
 * The shopping list (stage 3) works the same way: a change shows at once and stays on top of what the core said
 * last until a read that began after the core confirmed it has brought it. It is read anew every 20 seconds while
 * its view is on screen, when the user comes back and after an own change, always with `tidy: false` (that only
 * reads); only opening the view, pulling it down and "Neu laden" read with `tidy: true`.
 */
import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { Api } from "../api/api";
import { failureOf, type Failure } from "../api/errors";
import { HassApi } from "../api/hass";
import type {
  WsCollectionRecipe,
  WsCreateAnswer,
  WsEditAnswer,
  WsHitRecipe,
  WsImage,
  WsIngredient,
  WsOwnRecipe,
  WsPhoto,
  WsPlanEntry,
  WsPlanRange,
  WsRecipeFields,
  WsRecipeForm,
  WsSearchHit,
  WsShopAdd,
  WsShopDone,
  WsShopItem,
  WsShopping,
  WsShopUndo,
  WsShopUpdate,
  WsBuyer,
  WsSource,
  WsSuggestion,
  WsTags,
} from "../api/types";
import { addDays, dayIn, mondayOf, startServings, weekDays } from "./format";
import { hit, own, refKey, sameRef, type RecipeRef, type Route } from "./router";
import { shell } from "./shell";
import { sameSource } from "./source";

export type Load = "idle" | "loading" | "ready" | "error";

export interface Photo {
  small: string;
  large: string;
  /** Average colour, painted until the image arrives; null when the core does not know it. */
  color: string | null;
}

export interface PlanEntry {
  /** Number of the recipe in the cookbook. */
  id: number;
  name: string;
  photo: Photo | null;
  servings: number | null;
  /** Servings the recipe is written for. */
  base: number | null;
  /** Its ingredients are on the shopping list already. */
  onList: boolean;
}

export interface PlanDay {
  date: string;
  entries: PlanEntry[];
  note: string;
}

/** A dish on a day: there is no other name for a plan entry. */
export interface EntryKey {
  id: number;
  date: string;
}

export interface CookRecipe {
  id: number;
  name: string;
  photo: Photo | null;
  /** Address of the recipe page, or null. */
  source: string | null;
  minutes: number | null;
  yields: number | null;
  tags: string[];
  hidden: boolean;
  /** Names of the ingredients. */
  items: string[];
  /** Name, tags and ingredients in small letters, for the search. */
  hay: string;
}

/** A category of the cookbook with the number of its recipes. */
export interface Shelf {
  tag: string;
  count: number;
}

export interface Ingredient {
  name: string;
  /** Amount as the core wrote it ("375g", "0.75 EL"); empty when amount and unit are given apart. */
  desc: string;
  amount: number | null;
  unit: string | null;
  note: string | null;
  /** Exact number before the core rounded up to whole pieces ("1.5"), or null. */
  roundedFrom: string | null;
  /** Gone from the recipe in the store; EatFresh remembered it. */
  missing: boolean;
}

export interface Recipe {
  ref: RecipeRef;
  /** Number in the cookbook, or null for a hit that is not kept. */
  id: number | null;
  title: string;
  photo: Photo | null;
  /** Address of the recipe page, or empty. */
  url: string;
  /** Recipe site of a hit ("gaumenfreundin"), empty for the cookbook. */
  sourceId: string;
  minutes: number | null;
  ingredients: Ingredient[];
  steps: string[];
  tags: string[];
  /** In the cookbook (and not hidden). */
  saved: boolean;
  missing: string[];
  /** Servings the amounts are for. */
  servings: number | null;
  /** Servings the recipe is written for. */
  base: number | null;
  /** Servings the recipe opens with (the household's number for everyday sizes). */
  start: number | null;
  /** The core can scale it. */
  scalable: boolean;
}

export interface RecipeView {
  state: Load;
  failure: Failure | null;
  recipe: Recipe | null;
  /** Servings shown: the number tapped a moment ago, else the number of the amounts. */
  servings: number | null;
  /** New amounts are on their way. */
  busy: boolean;
}

export interface Idea {
  ref: RecipeRef;
  title: string;
  photo: Photo | null;
  minutes: number | null;
  sourceId: string;
  url: string;
  servings: number | null;
}

export type Result<T = void> = { ok: true; value: T } | { ok: false; failure: Failure };

interface Stock<T> {
  data: T;
  state: Load;
  failure: Failure | null;
  /** When it was read last. */
  at: number;
  /** Counts the reads: only the answer of the newest one is used. */
  seq: number;
}

interface PlanData {
  days: Map<string, PlanEntry[]>;
  notes: Map<string, string>;
  unscheduled: PlanEntry[];
}

interface WeekMeta {
  has: boolean;
  at: number;
  /** Number of the newest read that is in the base. */
  applied: number;
  pending: number;
  failure: Failure | null;
}

/** A change of the plan that is on its way, or done and not yet in what the core said last. */
interface PlanOp {
  apply: (plan: PlanData) => void;
  /** Weeks it touches. */
  mondays: string[];
  /** Weeks a read still has to bring after the core confirmed the change. */
  wait: Set<string>;
  /** It touches the entries without a day (and a read still has to bring them). */
  loose: boolean;
  /** Mark of the moment the core confirmed it; null while it is on its way. */
  doneAt: number | null;
}

interface Slot {
  ref: RecipeRef;
  state: Load;
  failure: Failure | null;
  at: number;
  seq: number;
  recipe: Recipe | null;
  /** Servings tapped, while their amounts are on the way. */
  want: number | null;
  /** Servings the first read (no recipe shown yet) asked for. */
  asked: number | null;
  timer: number;
}

/** A change of the shopping list on its way, or done and not yet in what the core said last (like PlanOp). */
interface ShopOp {
  apply: (shop: WsShopping) => void;
  /** Mark of the moment the core confirmed it; null while it is on its way. */
  doneAt: number | null;
}

/** An entry is surely in the Picnic cart: it is off the list for the shop and stands in the card of the cart. */
export const inCart = (i: WsShopItem): boolean => i.sent_at !== null && !i.sent_uncertain;

/** The name of an aisle without the emoji the core may put in front of it (the interface draws no emoji). */
export const aisleName = (name: string): string => name.replace(/^[^\p{L}\p{N}]+/u, "").trim() || name;

interface PendingServings {
  key: EntryKey;
  box: { n: number };
  op: PlanOp;
  timer: number;
  done: (failure: Failure | null) => void;
}

/** A stock older than this is read again when its view comes up or the user returns. */
const STALE_MS = 30_000;
/** The shopping list is read again after this long while its view is on screen (and the page is visible). */
export const SHOP_POLL_MS = 20_000;
/** How often the view looks whether the list has grown old. */
const SHOP_TICK_MS = 1_000;
/** After the last own change of the list, it is read again (quietly) after this pause. */
const SHOP_QUIET_MS = 700;
/** Last week, this week and the two after it come in one answer. */
const MAIN_WEEKS = 4;
const IDEAS = 6;
const SLOTS = 12;
const RECIPE_SERVINGS_MS = 250;
const PLAN_SERVINGS_MS = 400;
/** The core takes at most this many entries in one call to put ingredients on the list. */
const LIST_BATCH = 42;
export const SERVINGS_MIN = 1;
export const SERVINGS_MAX = 99;

const stock = <T>(data: T): Stock<T> => ({ data, state: "idle", failure: null, at: 0, seq: 0 });
const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = <T>(err: unknown): Result<T> => ({ ok: false, failure: failureOf(err) });
const lower = (s: string): string => s.trim().toLocaleLowerCase();
export const entryKey = (key: EntryKey): string => `${key.id}@${key.date}`;

export const photoOf = (i: WsImage): Photo | null =>
  i.image ? { small: i.image_small || i.image, large: i.image_large || i.image, color: i.color || null } : null;

const toEntry = (e: WsPlanEntry): PlanEntry => ({
  id: e.kitchenowl_id,
  name: e.name ?? "",
  photo: photoOf(e),
  servings: e.servings ?? null,
  base: e.base ?? null,
  onList: !!e.on_list,
});

const hayOf = (name: string, tags: string[], items: string[]): string => lower([name, ...tags, ...items].join(" "));

const toCook = (r: WsCollectionRecipe): CookRecipe => ({
  id: r.kitchenowl_id,
  name: r.name ?? "",
  photo: photoOf(r),
  source: r.source ?? null,
  minutes: r.time ?? null,
  yields: r.yields ?? null,
  tags: r.tags ?? [],
  hidden: !!r.hidden,
  items: r.items ?? [],
  hay: hayOf(r.name ?? "", r.tags ?? [], r.items ?? []),
});

/** A hit of the recipe sites as a card shows it. */
export const hitIdea = (h: WsSearchHit): Idea => ({ ref: hit(h.key), title: h.title ?? "", photo: photoOf(h), minutes: h.total_time ?? null, sourceId: h.source ?? "", url: h.url ?? "", servings: null });

const toIngredient = (i: WsIngredient, gone: Set<string>): Ingredient => {
  const name = (i.name ?? "").trim();
  const raw = (i.raw ?? "").trim();
  // A recipe of the cookbook carries the amount only in `raw` ("<amount> <name>").
  const apart = i.amount != null || !!i.unit;
  const desc = !apart && name && raw.length > name.length && lower(raw).endsWith(lower(name)) ? raw.slice(0, raw.length - name.length).trim() : "";
  return {
    name: name || raw,
    desc,
    amount: i.amount ?? null,
    unit: i.unit ?? null,
    note: i.note ?? null,
    roundedFrom: i.portion?.rounded_from ?? null,
    missing: gone.has(lower(name || raw)),
  };
};

const fromOwn = (res: WsOwnRecipe): Recipe => {
  const r = res.recipe;
  const p = res.portions;
  const missing = Array.isArray(res.missing) ? res.missing : [];
  const gone = new Set(missing.map(lower));
  const scalable = !!p?.scalable;
  return {
    ref: own(res.kitchenowl_id),
    id: res.kitchenowl_id,
    title: r.title ?? "",
    photo: photoOf(r),
    url: r.url ?? "",
    sourceId: "",
    minutes: r.total_time ?? null,
    ingredients: (r.ingredients ?? []).map((i) => toIngredient(i, gone)),
    steps: r.steps ?? [],
    tags: res.tags ?? r.tags ?? [],
    saved: !res.hidden,
    missing,
    servings: scalable ? (p?.servings ?? p?.start ?? null) : (r.servings ?? p?.base ?? null),
    base: p?.base ?? r.servings ?? null,
    start: p?.start ?? null,
    scalable,
  };
};

const fromHit = (ref: RecipeRef, res: WsHitRecipe): Recipe => {
  const r = res.recipe;
  return {
    ref,
    id: res.kitchenowl_id ?? null,
    title: r.title ?? "",
    photo: photoOf(r),
    url: r.url ?? "",
    sourceId: r.source ?? "",
    minutes: r.total_time ?? null,
    ingredients: (r.ingredients ?? []).map((i) => toIngredient(i, new Set())),
    steps: r.steps ?? [],
    tags: r.tags ?? [],
    saved: !!res.favorite,
    missing: [],
    servings: r.servings ?? null,
    base: r.servings ?? null,
    start: r.servings ?? null,
    scalable: false,
  };
};

const toIdea = (s: WsSuggestion): Idea =>
  s.kind === "collection"
    ? { ref: own(s.recipe_id), title: s.title ?? "", photo: photoOf(s), minutes: s.total_time ?? null, sourceId: "", url: "", servings: s.servings ?? null }
    : { ref: hit(s.key), title: s.title ?? "", photo: photoOf(s), minutes: s.total_time ?? null, sourceId: s.source ?? "", url: s.url ?? "", servings: null };

export class Store {
  private listeners = new Set<() => void>();
  /** Calls that change something run one after the other, in the order of the taps. */
  private queue: Promise<unknown> = Promise.resolve();

  // ---- the plan
  private base: PlanData = { days: new Map(), notes: new Map(), unscheduled: [] };
  private shown: PlanData | null = null;
  private weeks = new Map<string, WeekMeta>();
  private ops: PlanOp[] = [];
  /** Counts the reads of the plan. */
  private reads = 0;
  private looseApplied = 0;
  /** Counts the confirmed changes of the plan. */
  private marks = 0;
  private coreToday = "";
  private standard = 3;
  private nextTemp = -1;
  private planServings = new Map<string, PendingServings>();

  // ---- the other stocks
  private cookbook = stock<CookRecipe[]>([]);
  /** The cookbook by number, built from the list it was read as. */
  private cookIndex: { of: CookRecipe[]; byId: Map<number, CookRecipe> } = { of: [], byId: new Map() };
  private slots = new Map<string, Slot>();
  /** Ideas, and whether the recipe sites answered for them (both from the same answer). */
  private ideasStock = stock<{ list: Idea[]; fromSites: boolean }>({ list: [], fromSites: true });
  private openStock = stock<number | null>(null);
  private sourcesStock = stock<WsSource[]>([]);
  /** The fixed categories and every tag of the household: the order of the categories in Rezepte. */
  private tagsStock = stock<WsTags>({ categories: [], tags: [] });
  /** Hits the search marked as kept, for as long as the store does not know their number. */
  private hitSaved = new Map<string, boolean>();
  /** Address of the recipe page of each hit the search showed. */
  private hitUrls = new Map<string, string>();
  /** Hearts tapped whose call is on its way, with the number of the tap that set them. */
  private hearts = new Map<string, { saved: boolean; tap: number }>();
  private taps = 0;
  /** Hits that are in the cookbook now: key of the hit to the number of the recipe. */
  private kept = new Map<string, number>();
  ideasBusy = false;

  // ---- the shopping list
  private shopBase: WsShopping | null = null;
  private shopShown: WsShopping | null = null;
  private shopOps: ShopOp[] = [];
  private shopLoad: Load = "idle";
  private shopFail: Failure | null = null;
  /** Counts the reads of the list: only the answer of the newest one is used. */
  private shopReads = 0;
  /** Reads on their way. */
  private shopReading = 0;
  /** Counts the confirmed changes of the list. */
  private shopMarks = 0;
  /** When the list was read last (or a read began). */
  private shopAt = 0;
  /** Whether the read that failed last tidied; "Nochmal" asks the same. */
  private shopTidyAsked = true;
  /** Reading by itself waits while this is above 0. */
  private shopHolds = 0;
  private shopWatchers = 0;
  private shopTick = 0;
  private shopQuiet = 0;
  /** Writes of the list run one after the other, in the order of the taps (apart from the plan and recipes). */
  private shopQueue: Promise<unknown> = Promise.resolve();
  /** Entries with a call on its way: a second tap on them waits for nothing and sends nothing. */
  private shopBusy = new Set<number>();
  /** The last known form of each entry, so that one put back from "Erledigt" stands where it stood. */
  private shopSeen = new Map<number, WsShopItem>();
  /** The place of each entry in the list as last read: one put back goes there until the list is read again. */
  private shopPlace = new Map<number, number>();
  /** The entry last put back on the list (undo of a tick, a tap under "Erledigt"); the list marks it for a moment. */
  shopBack: { id: number; n: number } | null = null;

  constructor(readonly api: Api) {}

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit(): void {
    for (const fn of this.listeners) fn();
  }
  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(job);
    this.queue = run.catch(() => undefined);
    return run;
  }

  /** Reads a stock; only the answer of the newest read is used. A stock that has data keeps it while it reads. */
  private async fill<T>(s: Stock<T>, read: () => Promise<T>): Promise<void> {
    const seq = ++s.seq;
    if (s.state !== "ready") {
      s.state = "loading";
      this.emit();
    }
    try {
      const data = await read();
      if (seq !== s.seq) return;
      s.data = data;
      s.state = "ready";
      s.failure = null;
      s.at = Date.now();
    } catch (err) {
      if (seq !== s.seq) return;
      s.failure = failureOf(err);
      if (s.state !== "ready") s.state = "error";
    }
    this.emit();
  }
  private need<T>(s: Stock<T>, read: () => Promise<T>): void {
    if (s.state === "loading") return;
    if (s.state === "ready" && Date.now() - s.at < STALE_MS) return;
    void this.fill(s, read);
  }

  /**
   * A view is on screen, or the user came back to it: read what it needs and what has grown old. `opened`: the panel
   * was built anew (Home Assistant does that when the user comes back from another panel), which counts as opening.
   */
  visit(route: Route, returned = false, opened = false): void {
    if (!shell.hass) return;
    this.needPlan();
    if (route.name === "start" || route.name === "woche" || route.name === "rezepte") this.needCookbook();
    if (route.name === "start") {
      this.need(this.openStock, () => this.api.listOpen());
      this.needIdeas(returned);
      this.needSources();
    }
    if (route.name === "rezepte") {
      this.needIdeas(returned);
      this.needSources();
      this.needTags();
    }
    // The forms offer every category there is: the fixed ones, the household's, and those in use.
    if (route.name === "aendern" || route.name === "neu") {
      this.needCookbook();
      this.needTags();
    }
    if (route.name === "einkauf" || route.name === "picnic") {
      // Photos and names of the recipes, and the ingredients the field suggests.
      this.needCookbook();
      if (this.shopReading) return;
      // Opening the view tidies (entries of the cart leave the list after 3 days); coming back only reads.
      if (!returned || opened || this.shopLoad === "idle") void this.loadShop(true);
      else void this.loadShop(false);
    }
    if (route.name === "rezept" || route.name === "kochen") {
      const slot = this.slots.get(refKey(this.resolve(route.ref)));
      if (slot?.recipe && slot.state === "ready" && Date.now() - slot.at >= STALE_MS) void this.loadRecipe(slot, slot.want ?? (slot.recipe.scalable ? slot.recipe.servings : null));
    }
  }

  /** Reads again what could not be read. */
  retry(): void {
    if (this.planState === "error") void this.loadMain();
    if (this.cookbook.state === "error") this.needCookbook();
    if (this.openStock.state === "error") void this.fill(this.openStock, () => this.api.listOpen());
    if (this.tagsStock.state === "error") void this.fill(this.tagsStock, () => this.api.tags());
    // "Nochmal" of another view: the list is only read (tidying belongs to opening the list itself).
    if (this.shopLoad === "error") void this.loadShop(false);
  }

  // ------------------------------------------------------------------ plan: reading

  /** Today in the time zone of Home Assistant: from the core, and from the clock until the core has answered. */
  get today(): string {
    return this.coreToday || dayIn(new Date(), shell.zone);
  }
  get thisMonday(): string {
    return mondayOf(this.today);
  }
  /** Servings of the household (option of the integration). */
  get defaultServings(): number {
    return this.standard;
  }

  private meta(monday: string): WeekMeta {
    let m = this.weeks.get(monday);
    if (!m) this.weeks.set(monday, (m = { has: false, at: 0, applied: 0, pending: 0, failure: null }));
    return m;
  }
  weekState(monday: string): Load {
    const m = this.weeks.get(monday);
    if (!m) return "idle";
    return m.has ? "ready" : m.pending > 0 ? "loading" : m.failure ? "error" : "idle";
  }
  weekFailure(monday: string): Failure | null {
    return this.weeks.get(monday)?.failure ?? null;
  }
  /** State of the current week: what Start and the head of every view depend on. */
  get planState(): Load {
    return this.weekState(this.thisMonday);
  }
  /**
   * State of a week as a view shows it. The cookbook knows the cooking time of the dishes in the plan: until it
   * has answered once (or failed), the week still counts as on its way, so nothing jumps when the times arrive.
   */
  boardState(monday: string = this.thisMonday): Load {
    const state = this.weekState(monday);
    if (state !== "ready") return state;
    return this.cookbook.state === "idle" || this.cookbook.state === "loading" ? "loading" : "ready";
  }
  get planFailure(): Failure | null {
    return this.weekFailure(this.thisMonday);
  }

  /** The plan as the views show it: what the core said last, plus the changes that are not in it yet. */
  private get plan(): PlanData {
    if (!this.shown) {
      const plan: PlanData = {
        days: new Map([...this.base.days].map(([date, list]) => [date, list.map((e) => ({ ...e }))])),
        notes: new Map(this.base.notes),
        unscheduled: this.base.unscheduled.map((e) => ({ ...e })),
      };
      for (const op of this.ops) op.apply(plan);
      this.shown = plan;
    }
    return this.shown;
  }
  private planChanged(): void {
    this.shown = null;
    this.emit();
  }

  day(date: string): PlanDay {
    return { date, entries: this.plan.days.get(date) ?? [], note: this.plan.notes.get(date) ?? "" };
  }
  week(monday: string): PlanDay[] {
    return weekDays(monday).map((d) => this.day(d));
  }
  entry(key: EntryKey): PlanEntry | undefined {
    return this.plan.days.get(key.date)?.find((e) => e.id === key.id);
  }
  get unscheduled(): PlanEntry[] {
    return this.plan.unscheduled;
  }
  /** Days of the week that are settled: a dish or a note. */
  plannedDays(monday: string): number {
    return this.week(monday).filter((d) => d.entries.length || d.note).length;
  }
  /** Entries of the week whose ingredients are not on the list yet (days gone by do not count). */
  pending(monday: string): EntryKey[] {
    const t = this.today;
    return this.week(monday)
      .filter((d) => d.date >= t)
      .flatMap((d) => d.entries.filter((e) => !e.onList && e.id > 0).map((e) => ({ id: e.id, date: d.date })));
  }
  /** Coming days this recipe is planned on, as far as the weeks are read. */
  plannedOn(id: number): string[] {
    const t = this.today;
    return [...this.plan.days].filter(([date, list]) => date >= t && list.some((e) => e.id === id)).map(([date]) => date).sort();
  }
  /** Servings the plan has for a recipe on its next day, or null (not planned, or a hit). */
  plannedServings(given: RecipeRef): number | null {
    const ref = this.resolve(given);
    if (ref.kind !== "own") return null;
    const date = this.plannedOn(ref.id)[0];
    return date ? (this.entry({ id: ref.id, date })?.servings ?? null) : null;
  }
  /** The next dishes after today, in the order of their days. */
  upcoming(n: number): Array<PlanEntry & { date: string }> {
    const t = this.today;
    return [...this.plan.days]
      .filter(([date]) => date > t)
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([date, list]) => list.map((e) => ({ ...e, date })))
      .slice(0, n);
  }

  private needPlan(): void {
    const m = this.weeks.get(this.thisMonday);
    if (m?.pending) return;
    if (m?.has && Date.now() - m.at < STALE_MS) return;
    void this.loadMain();
  }
  /** Reads a week that is not among the four around today, or one of them that has grown old. */
  needWeek(monday: string): void {
    const m = this.meta(monday);
    if (m.pending) return;
    if (m.has && Date.now() - m.at < STALE_MS) return;
    void this.loadWeeks(monday, 1);
  }
  /** Reads a week again after it could not be read. */
  retryWeek(monday: string): void {
    void this.loadWeeks(monday, 1);
  }

  private async loadMain(): Promise<void> {
    const start = addDays(this.thisMonday, -7);
    await this.loadWeeks(start, MAIN_WEEKS);
    // The core knows what day it is (time zone of Home Assistant). If its week is another one, read that.
    const right = addDays(this.thisMonday, -7);
    if (right !== start) await this.loadWeeks(right, MAIN_WEEKS);
  }

  private async loadWeeks(start: string, count: number): Promise<void> {
    const read = ++this.reads;
    const mark = this.marks;
    const mondays = Array.from({ length: count }, (_, i) => addDays(start, 7 * i));
    for (const monday of mondays) this.meta(monday).pending += 1;
    this.emit();
    try {
      const res = await this.api.planRange(start, count);
      for (const monday of mondays) this.meta(monday).pending -= 1;
      this.applyRange(res, read, mark);
    } catch (err) {
      const failure = failureOf(err);
      for (const monday of mondays) {
        const m = this.meta(monday);
        m.pending -= 1;
        if (read > m.applied) m.failure = failure;
      }
      this.emit();
    }
  }

  private applyRange(res: WsPlanRange, read: number, mark: number): void {
    const applied = new Set<string>();
    for (const week of res.weeks ?? []) {
      const m = this.meta(week.week_start);
      // A newer read of this week is in already: this answer is late and counts for nothing.
      if (read < m.applied) continue;
      for (const day of week.days ?? []) {
        this.base.days.set(day.date, (day.entries ?? []).map(toEntry));
        const note = res.notes?.[day.date];
        if (note) this.base.notes.set(day.date, note);
        else this.base.notes.delete(day.date);
      }
      m.has = true;
      m.at = Date.now();
      m.applied = read;
      m.failure = null;
      applied.add(week.week_start);
    }
    const loose = read >= this.looseApplied;
    if (loose) {
      this.looseApplied = read;
      if (res.today) this.coreToday = res.today;
      if (res.default_servings) this.standard = res.default_servings;
      this.base.unscheduled = (res.unscheduled ?? []).map(toEntry);
    }
    // A change the core confirmed before this read began is in the answer now, as far as the answer reaches.
    this.ops = this.ops.filter((op) => {
      if (op.doneAt === null || op.doneAt > mark) return true;
      for (const monday of applied) op.wait.delete(monday);
      if (loose) op.loose = false;
      return op.wait.size > 0 || op.loose;
    });
    this.planChanged();
  }

  // ------------------------------------------------------------------ plan: changing

  private addOp(apply: (plan: PlanData) => void, dates: Array<string | null>, loose = false): PlanOp {
    const mondays = [...new Set(dates.filter((d): d is string => !!d).map(mondayOf))];
    const op: PlanOp = { apply, mondays, wait: new Set(mondays), loose: loose || dates.includes(null), doneAt: null };
    this.ops.push(op);
    this.planChanged();
    return op;
  }
  /** The core confirmed the change: it stays on top until a read that began afterwards has brought it. */
  private settle(op: PlanOp): void {
    op.doneAt = ++this.marks;
    for (const monday of op.mondays.length ? op.mondays : [this.thisMonday]) void this.loadWeeks(monday, 1);
  }
  /** The core refused the change: it is taken back, and the week is read again. */
  private undoOp(op: PlanOp): void {
    this.ops = this.ops.filter((o) => o !== op);
    this.planChanged();
    for (const monday of op.mondays.length ? op.mondays : [this.thisMonday]) void this.loadWeeks(monday, 1);
  }

  /** Puts a dish on a day. A hit is kept in the cookbook first. `servings` null lets the core take the start value. */
  planAdd(dish: { ref: RecipeRef; title: string; photo: Photo | null }, date: string, servings: number | null): Promise<Result<{ id: number; created: boolean }>> {
    const ref = this.resolve(dish.ref);
    const known = ref.kind === "own" ? this.cooks.get(ref.id) : undefined;
    const entry: PlanEntry = {
      id: ref.kind === "own" ? ref.id : this.nextTemp--,
      name: dish.title,
      photo: dish.photo ?? known?.photo ?? null,
      servings: servings ?? startServings(known?.yields, this.standard),
      base: known?.yields ?? null,
      onList: false,
    };
    const op = this.addOp((plan) => {
      const list = plan.days.get(date);
      if (list && !list.some((e) => e.id === entry.id)) list.push({ ...entry });
      // A recipe that gets a day loses its entry without a day.
      plan.unscheduled = plan.unscheduled.filter((e) => e.id !== entry.id);
    }, [date], true);
    return this.enqueue(async () => {
      try {
        let created = false;
        if (ref.kind === "hit") {
          const kept = await this.keep(ref);
          entry.id = kept.id;
          created = kept.created;
          this.planChanged();
        }
        await this.api.planAdd(entry.id, date, servings);
        this.settle(op);
        return ok({ id: entry.id, created });
      } catch (err) {
        this.undoOp(op);
        return fail(err);
      }
    });
  }

  planRemove(key: EntryKey): Promise<Result> {
    const op = this.addOp((plan) => {
      const list = plan.days.get(key.date);
      if (list) plan.days.set(key.date, list.filter((e) => e.id !== key.id));
    }, [key.date]);
    return this.enqueue(async () => {
      try {
        await this.api.planRemove(key.id, key.date);
        this.settle(op);
        return ok(undefined);
      } catch (err) {
        this.undoOp(op);
        return fail(err);
      }
    });
  }

  /**
   * Takes an entry out of sight, of a day or (date null) of the entries without a day. Nothing is sent until
   * `commit`: the core cannot put an entry back as it was (an entry without a day cannot be added at all, and an
   * entry of a day would lose the mark that its ingredients are on the list). `cancel` simply shows it again.
   */
  holdRemove(id: number, date: string | null): { cancel: () => void; commit: () => Promise<Result> } {
    const op = this.addOp((plan) => {
      if (date === null) plan.unscheduled = plan.unscheduled.filter((e) => e.id !== id);
      else {
        const list = plan.days.get(date);
        if (list) plan.days.set(date, list.filter((e) => e.id !== id));
      }
    }, [date]);
    let closed = false;
    const cancel = (): void => {
      if (closed) return;
      closed = true;
      this.ops = this.ops.filter((o) => o !== op);
      this.planChanged();
    };
    return {
      cancel,
      commit: () => {
        if (closed) return Promise.resolve(ok(undefined));
        // Put on that day again meanwhile (a later change shows it): the user wants it there, nothing is sent.
        if (date !== null && this.entry({ id, date })) {
          cancel();
          return Promise.resolve(ok(undefined));
        }
        closed = true;
        return this.enqueue(async () => {
          try {
            await this.api.planRemove(id, date);
            this.settle(op);
            return ok(undefined);
          } catch (err) {
            this.undoOp(op);
            return fail(err);
          }
        });
      },
    };
  }

  planMove(id: number, from: string, to: string): Promise<Result> {
    const carried = this.entry({ id, date: from });
    const op = this.addOp((plan) => {
      const source = plan.days.get(from);
      const found = source?.find((e) => e.id === id) ?? carried;
      if (source) plan.days.set(from, source.filter((e) => e.id !== id));
      const target = plan.days.get(to);
      if (target && found && !target.some((e) => e.id === id)) target.push({ ...found });
    }, [from, to]);
    return this.enqueue(async () => {
      try {
        await this.api.planMove(id, from, to);
        this.settle(op);
        return ok(undefined);
      } catch (err) {
        this.undoOp(op);
        return fail(err);
      }
    });
  }

  /**
   * Servings of a plan entry: the number shows at once and is sent a moment after the last tap, one call per
   * burst. `done` hears how it went (null: saved).
   */
  setPlanServings(key: EntryKey, n: number, done: (failure: Failure | null) => void): void {
    const k = entryKey(key);
    let pending = this.planServings.get(k);
    if (pending) {
      pending.box.n = n;
      pending.done = done;
      this.planChanged();
    } else {
      const box = { n };
      const op = this.addOp((plan) => {
        const e = plan.days.get(key.date)?.find((x) => x.id === key.id);
        if (e) e.servings = box.n;
      }, [key.date]);
      pending = { key, box, op, timer: 0, done };
      this.planServings.set(k, pending);
    }
    window.clearTimeout(pending.timer);
    pending.timer = window.setTimeout(() => this.sendPlanServings(k), PLAN_SERVINGS_MS);
  }
  private sendPlanServings(k: string): void {
    const pending = this.planServings.get(k);
    if (!pending) return;
    window.clearTimeout(pending.timer);
    this.planServings.delete(k);
    const { key, box, op, done } = pending;
    const n = box.n;
    void this.enqueue(async () => {
      try {
        await this.api.planServings(key.id, key.date, n);
        this.settle(op);
        done(null);
      } catch (err) {
        this.undoOp(op);
        done(failureOf(err));
      }
    });
  }
  /** Sends servings that still wait for the end of a burst of taps (the sheet closes, the panel goes). */
  flushPlanServings(): void {
    for (const k of [...this.planServings.keys()]) this.sendPlanServings(k);
  }

  /** The note of a day; an empty text removes it. The caller waits for the answer (the text must not get lost). */
  planNote(date: string, text: string): Promise<Result> {
    return this.enqueue(async () => {
      try {
        await this.api.planNote(date, text);
        const op = this.addOp((plan) => {
          if (text) plan.notes.set(date, text);
          else plan.notes.delete(date);
        }, [date]);
        this.settle(op);
        return ok(undefined);
      } catch (err) {
        return fail(err);
      }
    });
  }

  /** Ingredients of these plan entries on the shopping list. Each entry tells for itself how it went. */
  planToList(keys: EntryKey[]): Promise<Result<{ done: EntryKey[]; failed: Array<EntryKey & { failure: Failure }> }>> {
    const marked = new Set(keys.map(entryKey));
    const op = this.addOp((plan) => {
      for (const [date, list] of plan.days) for (const e of list) if (marked.has(entryKey({ id: e.id, date }))) e.onList = true;
    }, keys.map((k) => k.date));
    return this.enqueue(async () => {
      const failed: Array<EntryKey & { failure: Failure }> = [];
      // In batches the core takes; a batch that fails as a whole leaves its entries (and those after it) to "Nochmal".
      for (let i = 0; i < keys.length; i += LIST_BATCH) {
        const batch = keys.slice(i, i + LIST_BATCH);
        try {
          const res = await this.api.planToList(batch.map((k) => ({ kitchenowl_id: k.id, date: k.date })));
          for (const r of res.results ?? []) if (r.status === "failed") failed.push({ id: r.kitchenowl_id, date: r.date, failure: { code: r.error ?? "unknown" } });
        } catch (err) {
          if (i === 0) {
            this.undoOp(op);
            return fail(err);
          }
          const failure = failureOf(err);
          for (const k of keys.slice(i)) failed.push({ ...k, failure });
          break;
        }
      }
      for (const f of failed) marked.delete(entryKey(f));
      this.settle(op);
      this.planChanged();
      void this.fill(this.openStock, () => this.api.listOpen());
      return ok({ done: keys.filter((k) => marked.has(entryKey(k))), failed });
    });
  }

  // ------------------------------------------------------------------ cookbook

  private readCookbook = async (): Promise<CookRecipe[]> => (await this.api.cookbook()).map(toCook);
  private get cooks(): Map<number, CookRecipe> {
    if (this.cookIndex.of !== this.cookbook.data) this.cookIndex = { of: this.cookbook.data, byId: new Map(this.cookbook.data.map((r) => [r.id, r])) };
    return this.cookIndex.byId;
  }
  private needCookbook(): void {
    this.need(this.cookbook, this.readCookbook);
  }
  /** Reads the cookbook for a place that lists it (the sheet "Gericht wählen"). */
  wantCookbook(): void {
    if (this.cookbook.state === "error") void this.reloadCookbook();
    else this.needCookbook();
  }
  private reloadCookbook(): Promise<void> {
    return this.fill(this.cookbook, this.readCookbook);
  }
  get cookbookState(): Load {
    return this.cookbook.state;
  }
  get cookbookFailure(): Failure | null {
    return this.cookbook.failure;
  }
  /** The cookbook as a list: every recipe that is not hidden. */
  get saved(): CookRecipe[] {
    return this.cookbook.data.filter((r) => !r.hidden);
  }
  cook(id: number): CookRecipe | undefined {
    return this.cooks.get(id);
  }
  /** Recipes that are hidden: they stand only under "Ausgeblendet". */
  get hiddenRecipes(): CookRecipe[] {
    return this.cookbook.data.filter((r) => r.hidden);
  }
  /** Recipes of the cookbook whose name, categories or ingredients hold every word of the query. */
  find(query: string): CookRecipe[] {
    const words = lower(query).split(/\s+/).filter(Boolean);
    return this.saved.filter((r) => words.every((w) => r.hay.includes(w)));
  }

  // ------------------------------------------------------------------ categories

  needTags(): void {
    this.need(this.tagsStock, () => this.api.tags());
  }
  /** The categories have answered (or could not): the order of the shelves will not change any more. */
  get tagsSettled(): boolean {
    return this.tagsStock.state === "ready" || this.tagsStock.state === "error";
  }
  /** Every category a recipe can get: the fixed ones first, then those of the household. */
  get allTags(): string[] {
    const { categories, tags } = this.tagsStock.data;
    const used = this.cookbook.data.flatMap((r) => r.tags);
    return this.order([...new Set([...categories, ...tags, ...used])]);
  }
  /** Sorts categories: the fixed ones in their order, then the household's own in the order of the core, then the rest by name. */
  order(tags: string[]): string[] {
    const { categories, tags: own } = this.tagsStock.data;
    const rank = (tag: string): number => {
      const fixed = categories.indexOf(tag);
      if (fixed >= 0) return fixed;
      const mine = own.indexOf(tag);
      return mine >= 0 ? categories.length + mine : Number.MAX_SAFE_INTEGER;
    };
    return [...tags].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  }
  /** Categories that hold at least one of these recipes (the cookbook by default), with their number. */
  shelves(list: CookRecipe[] = this.saved): Shelf[] {
    const counts = new Map<string, number>();
    for (const r of list) for (const tag of new Set(r.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    return this.order([...counts.keys()]).map((tag) => ({ tag, count: counts.get(tag) ?? 0 }));
  }

  /** Puts new tags on a recipe wherever the store shows it. */
  private showTags(id: number, tags: string[]): void {
    this.cookbook.data = this.cookbook.data.map((r) => (r.id === id ? { ...r, tags, hay: hayOf(r.name, tags, r.items) } : r));
    const slot = this.slots.get(refKey(own(id)));
    if (slot?.recipe) slot.recipe = { ...slot.recipe, tags };
    this.emit();
  }
  /** The categories of a recipe. They show at once and go back when the core refuses them. */
  setTags(id: number, tags: string[]): Promise<Result<{ tags: string[] }>> {
    const before = this.cook(id)?.tags ?? this.slots.get(refKey(own(id)))?.recipe?.tags ?? [];
    this.showTags(id, tags);
    return this.enqueue(async () => {
      try {
        const stored = await this.api.setTags(id, tags);
        this.showTags(id, stored);
        void this.reloadCookbook();
        void this.fill(this.tagsStock, () => this.api.tags());
        return ok({ tags: stored });
      } catch (err) {
        this.showTags(id, before);
        return fail(err);
      }
    });
  }

  /** The name a recipe goes by now: a hit that was kept is a recipe of the cookbook. */
  resolve(ref: RecipeRef): RecipeRef {
    if (ref.kind === "own") return ref;
    const id = this.kept.get(ref.key);
    return id === undefined ? ref : own(id);
  }

  /** In the cookbook? A heart tapped a moment ago counts before the core has answered. */
  isSaved(given: RecipeRef): boolean {
    const tapped = this.hearts.get(refKey(given));
    if (tapped !== undefined) return tapped.saved;
    const ref = this.resolve(given);
    const again = this.hearts.get(refKey(ref));
    if (again !== undefined) return again.saved;
    if (ref.kind === "own") {
      // A heart tapped on the hit this recipe came from, while the hit was being kept: its newest tap counts.
      let newest: { saved: boolean; tap: number } | undefined;
      for (const [key, id] of this.kept) {
        const h = id === ref.id ? this.hearts.get(refKey(hit(key))) : undefined;
        if (h && (!newest || h.tap > newest.tap)) newest = h;
      }
      if (newest) return newest.saved;
    }
    if (ref.kind === "hit") return this.slots.get(refKey(ref))?.recipe?.saved ?? this.hitSaved.get(ref.key) ?? false;
    const known = this.cooks.get(ref.id);
    if (known) return !known.hidden;
    return this.slots.get(refKey(ref))?.recipe?.saved ?? true;
  }

  /** Keeps a hit in the cookbook; from now on it goes by its number. `tags` are its categories. */
  private async keep(ref: RecipeRef & { kind: "hit" }): Promise<{ id: number; created: boolean; tags: string[] }> {
    const res = await this.api.favorite(ref.key);
    this.adopt(ref, res.kitchenowl_id);
    // Kept means shown: a recipe hidden before is in the cookbook again.
    const known = this.cooks.get(res.kitchenowl_id);
    if (known) known.hidden = false;
    const slot = this.slots.get(refKey(own(res.kitchenowl_id)));
    if (slot?.recipe && !slot.recipe.saved) slot.recipe = { ...slot.recipe, saved: true };
    this.hitSaved.delete(ref.key);
    return { id: res.kitchenowl_id, created: !!res.created, tags: Array.isArray(res.tags) ? res.tags : [] };
  }

  /**
   * Number in the cookbook of a hit that is kept, found without asking the core: the page of the hit says it, or a
   * recipe of the cookbook has the same address. Null when nothing here tells.
   */
  private keptIdOf(key: string): number | null {
    const shown = this.slots.get(refKey(hit(key)))?.recipe;
    if (shown?.id != null) return shown.id;
    const url = shown?.url || this.hitUrls.get(key) || this.ideasStock.data.list.find((i) => i.ref.kind === "hit" && i.ref.key === key)?.url || "";
    const wanted = sameSource(url);
    if (!wanted) return null;
    const found = this.cookbook.data.find((r) => sameSource(r.source ?? "") === wanted);
    return found ? found.id : null;
  }

  /** What the search said about its hits: which of them are kept already. */
  noteHits(hits: WsSearchHit[]): void {
    for (const h of hits) {
      if (!this.kept.has(h.key)) this.hitSaved.set(h.key, !!h.favorite);
      if (h.url) this.hitUrls.set(h.key, h.url);
    }
  }
  private adopt(ref: RecipeRef & { kind: "hit" }, id: number): void {
    this.kept.set(ref.key, id);
    const now = own(id);
    const slot = this.slots.get(refKey(ref));
    if (slot?.recipe && !this.slots.has(refKey(now))) {
      // The page shows on under its new name; its amounts are read again from the cookbook, quietly.
      this.slots.set(refKey(now), { ...slot, ref: now, at: 0, seq: 0, want: null, asked: null, timer: 0, recipe: { ...slot.recipe, ref: now, id, saved: true } });
    }
    const ideas = this.ideasStock.data;
    this.ideasStock.data = { ...ideas, list: ideas.list.map((i) => (sameRef(i.ref, ref) ? { ...i, ref: now } : i)) };
    void this.reloadCookbook();
    this.emit();
  }

  /** The heart: keep a hit, bring a hidden recipe back, or take a recipe out (it is hidden, never deleted). */
  setSaved(given: RecipeRef, saved: boolean): Promise<Result<{ ref: RecipeRef; tags?: string[] }>> {
    const k = refKey(this.resolve(given));
    const tap = ++this.taps;
    this.hearts.set(k, { saved, tap });
    this.emit();
    // Only the newest tap clears what the heart shows; an older answer leaves it to the tap after it.
    const settled = (): void => {
      if (this.hearts.get(k)?.tap === tap) this.hearts.delete(k);
    };
    return this.enqueue(async () => {
      try {
        // A hit kept by a tap before this one (its answer came while this one waited) goes by its number now.
        const ref = this.resolve(given);
        let now = ref;
        let tags: string[] | undefined;
        if (ref.kind === "hit" && saved) {
          const kept = await this.keep(ref);
          now = own(kept.id);
          tags = kept.tags;
        } else if (ref.kind === "hit") {
          // The heart goes: never by keeping the hit first (that may read the recipe site and write the recipe). Its
          // number is looked up in what is here; without one only the heart goes.
          const id = this.keptIdOf(ref.key);
          if (id === null) {
            await this.api.unfavorite(ref.key);
            this.hitSaved.set(ref.key, false);
            const slot = this.slots.get(refKey(ref));
            if (slot?.recipe?.saved) slot.recipe = { ...slot.recipe, saved: false };
          } else {
            await this.api.hide(id);
            this.adopt(ref, id);
            this.hitSaved.delete(ref.key);
            now = own(id);
          }
        } else if (saved) await this.api.unhide(ref.id);
        else await this.api.hide(ref.id);
        settled();
        if (now.kind === "own") {
          const known = this.cooks.get(now.id);
          if (known) known.hidden = !saved;
          const slot = this.slots.get(refKey(now));
          if (slot?.recipe) slot.recipe = { ...slot.recipe, saved };
          void this.reloadCookbook();
        }
        this.emit();
        return ok({ ref: now, tags });
      } catch (err) {
        settled();
        this.emit();
        return fail(err);
      }
    });
  }

  /**
   * A recipe from the address of any web page: it is read, then kept in the cookbook at once. The page of the
   * recipe can show the hit while it is being kept.
   */
  async keepLink(url: string): Promise<Result<{ id: number; key: string; created: boolean; tags: string[] }>> {
    let res: WsHitRecipe;
    try {
      res = await this.api.recipeByUrl(url);
    } catch (err) {
      return fail(err);
    }
    const ref = hit(res.recipe.key) as RecipeRef & { kind: "hit" };
    const slot = this.slot(ref);
    slot.seq += 1;
    slot.recipe = fromHit(ref, res);
    slot.state = "ready";
    slot.failure = null;
    slot.at = Date.now();
    return this.enqueue(async () => {
      try {
        const kept = await this.keep(ref);
        // A link to a recipe that was in the cookbook already: that recipe is the one to show, not the hit.
        const mine = this.slots.get(refKey(own(kept.id)));
        if (!kept.created && mine?.recipe?.sourceId) this.slots.delete(refKey(own(kept.id)));
        this.emit();
        return ok({ id: kept.id, key: ref.key, created: kept.created, tags: kept.tags });
      } catch (err) {
        return fail(err);
      }
    });
  }

  /** Takes back a recipe kept from a link: the hit is forgotten and the recipe hidden (nothing is ever deleted). */
  undoLink(key: string, id: number): Promise<Result> {
    const k = refKey(own(id));
    const tap = ++this.taps;
    this.hearts.set(k, { saved: false, tap });
    this.emit();
    const settled = (): void => {
      if (this.hearts.get(k)?.tap === tap) this.hearts.delete(k);
    };
    return this.enqueue(async () => {
      try {
        await this.api.unfavorite(key);
        await this.api.hide(id);
        settled();
        const known = this.cooks.get(id);
        if (known) known.hidden = true;
        const slot = this.slots.get(k);
        if (slot?.recipe) slot.recipe = { ...slot.recipe, saved: false };
        void this.reloadCookbook();
        this.emit();
        return ok(undefined);
      } catch (err) {
        settled();
        void this.reloadCookbook();
        this.emit();
        return fail(err);
      }
    });
  }

  // ------------------------------------------------------------------ single recipes

  private slot(ref: RecipeRef): Slot {
    const k = refKey(ref);
    let slot = this.slots.get(k);
    if (slot) {
      // Used again: it moves to the young end.
      this.slots.delete(k);
    } else {
      slot = { ref, state: "idle", failure: null, at: 0, seq: 0, recipe: null, want: null, asked: null, timer: 0 };
      for (const old of [...this.slots.keys()].slice(0, Math.max(0, this.slots.size - SLOTS + 1))) this.slots.delete(old);
    }
    this.slots.set(k, slot);
    return slot;
  }

  recipe(given: RecipeRef): RecipeView {
    const slot = this.slots.get(refKey(this.resolve(given)));
    if (!slot) return { state: "idle", failure: null, recipe: null, servings: null, busy: false };
    const servings = slot.want ?? slot.recipe?.servings ?? null;
    return { state: slot.recipe ? "ready" : slot.state, failure: slot.failure, recipe: slot.recipe, servings, busy: slot.want !== null };
  }

  /**
   * A recipe is opened. It is read in the servings asked for (the plan knows them), else in its start value;
   * nothing is remembered from an earlier visit. With `keep` the number that is shown stays (the way back to a
   * page, or from the page into cooking). A recipe that is there already shows at once and is read again only
   * when it has grown old or another number is wanted.
   */
  wantRecipe(given: RecipeRef, servings: number | null = null, keep = false): void {
    const ref = this.resolve(given);
    const slot = this.slot(ref);
    if (slot.state === "loading") {
      // The first read is on its way. The plan, which came meanwhile, wants other servings: those are read
      // instead (the answer of the older read is dropped).
      if (!keep && servings !== null && servings !== slot.asked) void this.loadRecipe(slot, servings);
      return;
    }
    const r = slot.recipe;
    if (r && slot.state !== "error") {
      const target = keep || !r.scalable ? null : (servings ?? r.start);
      const fits = target === null || slot.want !== null || r.servings === target;
      if (fits && Date.now() - slot.at < STALE_MS) return;
      void this.loadRecipe(slot, fits ? (slot.want ?? (r.scalable ? r.servings : null)) : target);
      return;
    }
    void this.loadRecipe(slot, servings);
  }

  private async loadRecipe(slot: Slot, servings: number | null): Promise<Result> {
    const seq = ++slot.seq;
    const ref = slot.ref;
    if (!slot.recipe) {
      slot.state = "loading";
      slot.failure = null;
      slot.asked = servings;
      this.emit();
    }
    try {
      const recipe = ref.kind === "own" ? fromOwn(await this.api.ownRecipe(ref.id, servings ?? undefined)) : fromHit(ref, await this.api.hitRecipe(ref.key));
      if (seq !== slot.seq) return ok(undefined);
      slot.recipe = recipe;
      slot.state = "ready";
      slot.failure = null;
      slot.at = Date.now();
      slot.want = null;
      // A hit that is in the cookbook already is that recipe.
      if (ref.kind === "hit" && recipe.saved && recipe.id !== null) this.adopt(ref, recipe.id);
      this.emit();
      return ok(undefined);
    } catch (err) {
      if (seq !== slot.seq) return ok(undefined);
      slot.failure = failureOf(err);
      if (!slot.recipe) slot.state = "error";
      slot.want = null;
      this.emit();
      return { ok: false, failure: slot.failure };
    }
  }

  /**
   * Servings of an open recipe: the number changes at once, the core is asked a moment after the last tap and
   * sends the amounts. `failed` hears when they could not be read; the number then goes back.
   */
  setRecipeServings(given: RecipeRef, n: number, failed: (failure: Failure) => void): void {
    const slot = this.slots.get(refKey(this.resolve(given)));
    if (!slot?.recipe?.scalable) return;
    slot.want = n;
    // An answer still on its way is for an older number.
    slot.seq += 1;
    window.clearTimeout(slot.timer);
    slot.timer = window.setTimeout(() => {
      void this.loadRecipe(slot, n).then((res) => {
        if (!res.ok) failed(res.failure);
      });
    }, RECIPE_SERVINGS_MS);
    this.emit();
  }

  /** Ingredients of one recipe on the shopping list; a hit is kept in the cookbook first. */
  recipeToList(given: RecipeRef, servings: number | null): Promise<Result<{ added: number; kept: boolean }>> {
    const ref = this.resolve(given);
    return this.enqueue(async () => {
      try {
        const kept = ref.kind === "hit";
        const id = ref.kind === "hit" ? (await this.keep(ref)).id : ref.id;
        const added = await this.api.recipeToList(id, servings);
        void this.fill(this.openStock, () => this.api.listOpen());
        return ok({ added, kept });
      } catch (err) {
        return fail(err);
      }
    });
  }

  /** Writes the remembered ingredients back into the recipe. Returns how many are still missing. */
  restoreMissing(id: number): Promise<Result<{ left: number }>> {
    return this.missing(id, () => this.api.restore(id));
  }
  /** EatFresh forgets the remembered ingredients. */
  forgetMissing(id: number): Promise<Result<{ left: number }>> {
    return this.missing(id, () => this.api.forget(id));
  }
  private missing(id: number, call: () => Promise<{ missing?: string[] }>): Promise<Result<{ left: number }>> {
    return this.enqueue(async () => {
      try {
        const res = await call();
        const slot = this.slots.get(refKey(own(id)));
        if (slot) await this.loadRecipe(slot, slot.want ?? (slot.recipe?.scalable ? slot.recipe.servings : null));
        return ok({ left: Array.isArray(res?.missing) ? res.missing.length : 0 });
      } catch (err) {
        return fail(err);
      }
    });
  }

  // ------------------------------------------------------------------ changing and writing recipes

  /** A recipe as it is stored, for the form that changes it. Read anew every time: the form starts from what is there now. */
  async recipeForm(id: number): Promise<Result<WsRecipeForm>> {
    try {
      return ok(await this.api.recipeForm(id));
    } catch (err) {
      return fail(err);
    }
  }

  /** Hands a photo to the core, which keeps it until the recipe is saved (ten minutes). */
  async uploadPhoto(photo: Blob): Promise<Result<WsPhoto>> {
    try {
      return ok(await this.api.uploadPhoto(photo));
    } catch (err) {
      return fail(err);
    }
  }

  /** Puts what a change wrote wherever the store shows the recipe; the amounts are read again, quietly. */
  private showEdit(id: number, sent: WsRecipeFields, res: WsImage & { tags?: string[] }): void {
    const photo = sent.photo ? photoOf(res) : undefined;
    const tags = Array.isArray(res.tags) ? res.tags : sent.tags;
    this.cookbook.data = this.cookbook.data.map((r) => {
      if (r.id !== id) return r;
      const next: CookRecipe = { ...r };
      if (sent.title !== undefined) next.name = sent.title;
      if (sent.time !== undefined) next.minutes = sent.time;
      if (sent.servings !== undefined) next.yields = sent.servings;
      if (sent.ingredients) next.items = sent.ingredients.map((i) => i.name);
      if (tags) next.tags = tags;
      if (photo !== undefined) next.photo = photo;
      next.hay = hayOf(next.name, next.tags, next.items);
      return next;
    });
    const slot = this.slots.get(refKey(own(id)));
    if (slot?.recipe) {
      const r = { ...slot.recipe };
      if (sent.title !== undefined) r.title = sent.title;
      if (sent.time !== undefined) r.minutes = sent.time;
      if (sent.steps) r.steps = sent.steps;
      if (tags) r.tags = tags;
      if (photo !== undefined) r.photo = photo;
      slot.recipe = r;
    }
    this.emit();
  }

  /** A recipe was written: every place that shows it reads it again (cookbook, categories, its page, the plan). */
  private rereadRecipe(id: number): void {
    void this.reloadCookbook();
    void this.fill(this.tagsStock, () => this.api.tags());
    const slot = this.slots.get(refKey(own(id)));
    // In the servings the page shows; a recipe that could not be scaled so far is read in its start value.
    if (slot) {
      window.clearTimeout(slot.timer);
      void this.loadRecipe(slot, slot.want ?? (slot.recipe?.scalable ? slot.recipe.servings : null));
    }
    void this.loadMain();
  }

  /**
   * Changes a recipe of the cookbook: only the fields given, and only while `revision` still names what is
   * stored ("recipe_changed" otherwise, and nothing is written).
   */
  updateRecipe(id: number, revision: string, changes: WsRecipeFields): Promise<Result<WsEditAnswer>> {
    return this.enqueue(async () => {
      try {
        const res = await this.api.updateRecipe(id, revision, changes);
        this.showEdit(id, changes, res);
        this.rereadRecipe(id);
        return ok(res);
      } catch (err) {
        return fail(err);
      }
    });
  }

  /** Writes a recipe of one's own into the cookbook. The same `requestId` never creates a second one. */
  createRecipe(requestId: string, fields: WsRecipeFields): Promise<Result<WsCreateAnswer>> {
    return this.enqueue(async () => {
      try {
        const res = await this.api.createRecipe(requestId, fields);
        this.rereadRecipe(res.kitchenowl_id);
        return ok(res);
      } catch (err) {
        return fail(err);
      }
    });
  }

  /** Takes the last change of a recipe back (the core keeps the state before it for ten minutes). */
  undoUpdate(id: number, token: string): Promise<Result<WsEditAnswer>> {
    return this.enqueue(async () => {
      try {
        const res = await this.api.undoUpdate(token);
        this.rereadRecipe(id);
        return ok(res);
      } catch (err) {
        // The core may have written a part back before it failed.
        this.rereadRecipe(id);
        return fail(err);
      }
    });
  }

  // ------------------------------------------------------------------ shopping list

  /** State of the list: "loading" until it was read once, "error" when that failed. */
  get shopState(): Load {
    return this.shopLoad;
  }
  /** Why the last read failed; with a list on screen it is told quietly, the list stays. */
  get shopFailure(): Failure | null {
    return this.shopFail;
  }
  /** A read of the list is on its way. */
  get shopBusyReading(): boolean {
    return this.shopReading > 0;
  }
  /** The list as the views show it: what the core said last, plus the changes that are not in it yet. */
  get shop(): WsShopping | null {
    if (!this.shopBase) return null;
    if (!this.shopShown) {
      const b = this.shopBase;
      const shop: WsShopping = {
        ...b,
        items: b.items.map((i) => ({ ...i, from: [...i.from] })),
        done: b.done.map((d) => ({ ...d })),
        groups: b.groups.map((g) => ({ ...g, dates: [...g.dates] })),
        departments: [...b.departments],
      };
      for (const op of this.shopOps) op.apply(shop);
      this.shopShown = shop;
    }
    return this.shopShown;
  }
  /** Picnic is set up in Home Assistant (it may still be off for a moment): then the list offers it. */
  get picnicSetUp(): boolean {
    const p = this.shop?.picnic;
    return !!p && p.reason_code !== "not_set_up";
  }
  /** An entry with a call on its way. */
  shopPending(id: number): boolean {
    return this.shopBusy.has(id);
  }
  private shopChanged(): void {
    this.shopShown = null;
    this.emit();
  }

  /**
   * Reads the list. `tidy` true only when the user opens the view, pulls it down or taps "Neu laden": then the core
   * also takes entries of the Picnic cart off after 3 days. Everything that happens by itself reads with false.
   */
  async loadShop(tidy: boolean): Promise<Result> {
    const read = ++this.shopReads;
    const mark = this.shopMarks;
    this.shopReading += 1;
    this.shopAt = Date.now();
    if (!this.shopBase) this.shopLoad = "loading";
    this.emit();
    try {
      const res = await this.api.shopping(tidy);
      if (read !== this.shopReads) return ok(undefined);
      this.shopBase = {
        picnic: res.picnic ?? { available: false, search: false, reason: null, reason_code: "not_set_up" },
        items: res.items ?? [],
        departments: res.departments ?? [],
        done: res.done ?? [],
        done_days: res.done_days ?? 3,
        groups: res.groups ?? [],
      };
      this.shopBase.items.forEach((i, at) => {
        this.shopSeen.set(i.item_id, i);
        this.shopPlace.set(i.item_id, at);
      });
      this.shopLoad = "ready";
      this.shopFail = null;
      this.shopAt = Date.now();
      // A change the core confirmed before this read began is in the answer now.
      this.shopOps = this.shopOps.filter((op) => op.doneAt === null || op.doneAt > mark);
      this.shopChanged();
      return ok(undefined);
    } catch (err) {
      const failure = failureOf(err);
      if (read !== this.shopReads) return { ok: false, failure };
      this.shopFail = failure;
      this.shopTidyAsked = tidy;
      if (!this.shopBase) this.shopLoad = "error";
      this.emit();
      return { ok: false, failure };
    } finally {
      this.shopReading -= 1;
      this.emit();
    }
  }
  /** "Nochmal" after the list could not be read: the same read again. */
  retryShop(): void {
    void this.loadShop(this.shopTidyAsked);
  }

  /**
   * A view of the list is on screen: while the page is visible and nothing is on its way, the list is read again
   * once it is 20 seconds old (quietly, `tidy: false`). Returns the function that ends it.
   */
  watchShop(): () => void {
    this.shopWatchers += 1;
    if (this.shopWatchers === 1) {
      this.shopTick = window.setInterval(() => {
        if (document.visibilityState !== "visible" || this.shopReading || this.shopHolds > 0 || this.shopOps.some((op) => op.doneAt === null)) return;
        if (this.shopLoad === "ready" && Date.now() - this.shopAt >= SHOP_POLL_MS) void this.loadShop(false);
      }, SHOP_TICK_MS);
    }
    let on = true;
    return () => {
      if (!on) return;
      on = false;
      this.shopWatchers -= 1;
      if (this.shopWatchers === 0) window.clearInterval(this.shopTick);
    };
  }

  /** No reading by itself until the returned function is called (while products go into the Picnic cart). */
  holdShopPoll(): () => void {
    this.shopHolds += 1;
    let on = true;
    return () => {
      if (!on) return;
      on = false;
      this.shopHolds -= 1;
    };
  }

  /** After an own change: read the list once the last change is answered, quietly. */
  private shopAfterChange(): void {
    // The number on Start is read anew when Start comes up.
    this.openStock.at = 0;
    window.clearTimeout(this.shopQuiet);
    this.shopQuiet = window.setTimeout(() => {
      if (this.shopOps.some((op) => op.doneAt === null)) this.shopAfterChange();
      else void this.loadShop(false);
    }, SHOP_QUIET_MS);
  }

  /**
   * One change of the list: `show` puts it on the screen at once (null: nothing to show before the answer), `call`
   * sends it, `then` (optional) puts what the core answered on the screen. A refused change goes back. Changes run
   * one after the other. Also for the view of Picnic.
   */
  shopRun<T>(show: ((shop: WsShopping) => void) | null, call: () => Promise<T>, then?: (value: T) => ((shop: WsShopping) => void) | null): Promise<Result<T>> {
    const op: ShopOp | null = show ? { apply: show, doneAt: null } : null;
    if (op) {
      this.shopOps.push(op);
      this.shopChanged();
    }
    const run = this.shopQueue.then(async (): Promise<Result<T>> => {
      try {
        const value = await call();
        const after = then?.(value) ?? null;
        if (op) this.shopOps = this.shopOps.filter((o) => o !== op);
        const done: ShopOp = { apply: after ?? op?.apply ?? (() => undefined), doneAt: ++this.shopMarks };
        this.shopOps.push(done);
        this.shopChanged();
        this.shopAfterChange();
        return ok(value);
      } catch (err) {
        if (op) {
          this.shopOps = this.shopOps.filter((o) => o !== op);
          this.shopChanged();
        }
        this.shopAfterChange();
        return fail(err);
      }
    });
    this.shopQueue = run.catch(() => undefined);
    return run;
  }

  /** Runs a change of one entry unless one is on its way for it already (a double tap sends once). */
  private shopOnce<T>(id: number, run: () => Promise<Result<T>>): Promise<Result<T>> | null {
    if (this.shopBusy.has(id)) return null;
    this.shopBusy.add(id);
    this.emit();
    return run().finally(() => {
      this.shopBusy.delete(id);
      this.emit();
    });
  }

  /** Puts an entry (as the core answered it) on the list, in place of the one with its number (or at `place`). */
  private static upsert(shop: WsShopping, item: WsShopItem, place?: number): void {
    const at = shop.items.findIndex((i) => i.item_id === item.item_id);
    if (at >= 0) shop.items[at] = { ...item, from: [...item.from] };
    else shop.items.splice(Math.min(place ?? shop.items.length, shop.items.length), 0, { ...item, from: [...item.from] });
    shop.done = shop.done.filter((d) => d.item_id !== item.item_id);
  }

  /** Ticks an entry off: it goes to "Erledigt" at once. Null when a call for it is on its way already. */
  shopCheck(item: WsShopItem): Promise<Result> | null {
    const id = item.item_id;
    this.shopSeen.set(id, item);
    const entry: WsShopDone = { item_id: id, name: item.name, description: item.description, department: item.department, at: new Date().toISOString() };
    return this.shopOnce(id, () =>
      this.shopRun(
        (shop) => {
          shop.items = shop.items.filter((i) => i.item_id !== id);
          if (!shop.done.some((d) => d.item_id === id)) shop.done.unshift({ ...entry });
        },
        () => this.api.shopCheck(id),
      ),
    );
  }

  /** Puts an entry of "Erledigt" back on the list, where it stood before. */
  shopUncheck(entry: WsShopDone): Promise<Result> | null {
    const id = entry.item_id;
    const seen = this.shopSeen.get(id);
    const back: WsShopItem = seen
      ? { ...seen, description: entry.description, sent_at: null, sent_uncertain: false }
      : {
          item_id: id,
          name: entry.name,
          description: entry.description,
          product: null,
          amount: 1,
          skip: false,
          sent_at: null,
          sent_uncertain: false,
          cart_hint: null,
          rest: null,
          exact: null,
          small: null,
          small_amount: 0,
          department: entry.department,
          from: [],
          free: true,
          group: "free",
          buyer: "self",
        };
    if (this.shopBusy.has(id)) return null;
    this.shopBack = { id, n: (this.shopBack?.n ?? 0) + 1 };
    return this.shopOnce(id, () =>
      this.shopRun(
        (shop) => {
          shop.done = shop.done.filter((d) => d.item_id !== id);
          // The core gives the list in the order of the store (by name): the entry stands at its old place again.
          const at = this.shopPlace.get(id) ?? shop.items.length;
          if (!shop.items.some((i) => i.item_id === id)) shop.items.splice(Math.min(at, shop.items.length), 0, { ...back, from: [...back.from] });
        },
        () => this.api.shopUncheck(id),
      ),
    );
  }

  /** A free entry from a text (S12). The entry shows once the core has read the text. */
  shopAdd(text: string, requestId: string): Promise<Result<WsShopAdd>> {
    return this.shopRun(null, () => this.api.shopAdd(text, requestId), (res) => (shop) => Store.upsert(shop, res.item));
  }

  /** The amount of an entry (S13): the text shows at once; `expect` is the amount the list showed. */
  shopUpdate(item: WsShopItem, description: string, expect = item.description): Promise<Result<WsShopUpdate>> | null {
    const id = item.item_id;
    return this.shopOnce(id, async () => {
      const res = await this.shopRun(
        (shop) => {
          const i = shop.items.find((x) => x.item_id === id);
          if (i) i.description = description;
        },
        () => this.api.shopUpdate(id, description, expect),
        (value) => (shop) => Store.upsert(shop, value.item),
      );
      // Changed elsewhere: the list shows what is there now.
      if (!res.ok && res.failure.code === "entry_changed") void this.loadShop(false);
      return res;
    });
  }

  /** Takes an entry off the list without "Erledigt" (S14). */
  shopRemove(item: WsShopItem): Promise<Result<{ token: string }>> | null {
    const id = item.item_id;
    this.shopSeen.set(id, item);
    return this.shopOnce(id, async () => {
      const res = await this.shopRun(
        (shop) => {
          shop.items = shop.items.filter((i) => i.item_id !== id);
        },
        () => this.api.shopRemove(id, item.description),
      );
      if (!res.ok && res.failure.code === "entry_changed") void this.loadShop(false);
      return res.ok ? ok({ token: res.value.undo_token }) : res;
    });
  }

  /** Takes back S12, S13 or S14 (S15). `id` is the entry it was about: an entry taken back after being added leaves. */
  shopUndo(token: string, id: number): Promise<Result<WsShopUndo>> {
    return this.shopRun(
      null,
      async () => {
        try {
          return await this.api.shopUndo(token);
        } catch (err) {
          // Changed elsewhere: the list shows what is there now.
          if (failureOf(err).code === "entry_changed") void this.loadShop(false);
          throw err;
        }
      },
      (res) => {
        // An entry taken off comes back where it stood (the core gives the list by name), marked for a moment.
        if (res.kind === "remove" && res.item) this.shopBack = { id: res.item.item_id, n: (this.shopBack?.n ?? 0) + 1 };
        return (shop) => {
          if (res.item) Store.upsert(shop, res.item, this.shopPlace.get(res.item.item_id));
          else shop.items = shop.items.filter((i) => i.item_id !== id);
        };
      },
    );
  }

  /** "Selbst" or "Picnic" for a group of "Nach Rezept" (S16); "Nie bei Picnic" of an ingredient stays "Selbst". */
  setBuyer(group: string, buyer: WsBuyer): Promise<Result> {
    return this.shopRun(
      (shop) => {
        for (const g of shop.groups) if (g.key === group) g.buyer = buyer;
        if (shop.picnic.reason_code === "not_set_up") return;
        for (const i of shop.items) if (i.group === group) i.buyer = i.skip ? "self" : buyer;
      },
      () => this.api.setBuyer(group, buyer),
    );
  }

  /** Puts an ingredient into another aisle; the core remembers it by name, so every entry of that name moves. */
  setDepartment(item: WsShopItem, department: string): Promise<Result> {
    const name = lower(item.name);
    return this.shopRun(
      (shop) => {
        for (const i of shop.items) if (lower(i.name) === name) i.department = department;
      },
      () => this.api.setDepartment(item.item_id, item.name, department),
    );
  }

  /**
   * Takes an entry out of the Picnic cart again; with `remove` false only the mark goes ("Ist nicht im Warenkorb",
   * no call to Picnic). It is open on the list again at once.
   */
  picnicUndo(item: WsShopItem, remove = true): Promise<Result> | null {
    const id = item.item_id;
    return this.shopOnce(id, async () => {
      const res = await this.shopRun(
        (shop) => {
          const i = shop.items.find((x) => x.item_id === id);
          if (i) {
            i.sent_at = null;
            i.sent_uncertain = false;
          }
        },
        () => this.api.picnicUndo(id, remove),
      );
      // After an unclear answer the core may show the entry as "maybe in the cart".
      if (!res.ok) void this.loadShop(false);
      return res;
    });
  }

  // ------------------------------------------------------------------ ideas, list, settings

  private readIdeas = async (): Promise<{ list: Idea[]; fromSites: boolean }> => {
    const res = await this.api.suggestions(IDEAS);
    const list = (res.suggestions ?? []).filter((s) => s && (s.kind === "collection" || s.kind === "new")).map(toIdea);
    return { list, fromSites: res.sources_ok !== false };
  };
  /** Ideas are read when a place first shows them, and anew when the user comes back after a while. */
  needIdeas(returned = false): void {
    const s = this.ideasStock;
    if (s.state === "loading") return;
    if (s.state === "ready" && !(returned && Date.now() - s.at >= STALE_MS)) return;
    void this.fill(s, this.readIdeas);
  }
  /** "Andere Ideen": a new choice from the core. */
  async otherIdeas(): Promise<void> {
    if (this.ideasBusy) return;
    this.ideasBusy = true;
    this.emit();
    await this.fill(this.ideasStock, this.readIdeas);
    this.ideasBusy = false;
    this.emit();
  }
  get ideas(): Idea[] {
    return this.ideasStock.data.list;
  }
  /** False when the recipe sites did not answer for the ideas shown (they come from the cookbook only). */
  get ideasFromSites(): boolean {
    return this.ideasStock.data.fromSites;
  }
  get ideasState(): Load {
    return this.ideasStock.state;
  }

  /** Number of open things on the shopping list; null while it is not known. */
  get listOpen(): number | null {
    return this.openStock.data;
  }

  needSources(): void {
    this.need(this.sourcesStock, () => this.api.sources());
  }
  /** Name of a recipe site as the settings know it. */
  sourceName(id: string): string {
    return this.sourcesStock.data.find((s) => s.id === id)?.name ?? "";
  }
  /** A recipe site is switched on for the search (assumed until the settings are read). */
  get canSearch(): boolean {
    return this.sourcesStock.state !== "ready" || this.sourcesStock.data.some((s) => s.enabled && s.searchable);
  }
}

export const store = new Store(new HassApi());

interface Source {
  subscribe(fn: () => void): () => void;
}

/** Re-renders the host whenever one of the sources changes. */
export class Watch implements ReactiveController {
  private off: Array<() => void> = [];
  private sources: Source[];
  constructor(private host: ReactiveControllerHost, ...sources: Source[]) {
    this.sources = sources;
    host.addController(this);
  }
  hostConnected(): void {
    this.off = this.sources.map((s) => s.subscribe(() => this.host.requestUpdate()));
  }
  hostDisconnected(): void {
    for (const off of this.off) off();
    this.off = [];
  }
}
