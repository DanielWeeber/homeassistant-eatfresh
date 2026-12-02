import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { failureOf, type Failure } from "../api/errors";
import type { WsSearch } from "../api/types";
import { sitesSentence } from "../app/actions";
import { hostOf, startServings } from "../app/format";
import { own, router } from "../app/router";
import { Watch, hitIdea, store, type CookRecipe, type Idea, type Photo, type Shelf } from "../app/store";
import { ui } from "../app/ui";
import { failureCard, waiting } from "../components/blocks";
import type { EfaTabs } from "../components/controls";
import "../components/controls";
import { ideasCss, ideasSection } from "../components/ideas";
import "../components/photo";
import "../components/recipe-card";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t, tn } from "../../i18n";
import { element } from "../define";

/** The recipe sites are asked once the typing rests, and not for a letter or two. */
const SEARCH_MS = 700;
const SEARCH_MIN = 3;
const HIDDEN = "\u0000hidden";
const CARD_SIZES = "(min-width: 1100px) 24vw, (min-width: 700px) 31vw, 46vw";

/** What the view remembers while a recipe is open, so "back" returns to the same place. */
const memo = { q: "", tab: "entdecken", tag: "", shelf: "" };
/** The last answer of the recipe sites, with its query: coming back does not ask them again. */
let lastWeb: { q: string; res: WsSearch } | null = null;

/**
 * One photo per category, in this order of preference: a photo no one else shows (as many categories get one as
 * the recipes allow; a category gives up its first choice when that lets another one have a photo at all), then a
 * photo another tile shows, then a photo from the row of ideas. Only a category whose recipes have no photo at
 * all goes without (and shows its letter).
 */
function facesFor(cats: Array<{ tag: string; list: CookRecipe[] }>, shown: Set<string>): Map<string, Photo | null> {
  const key = (r: CookRecipe): string => r.photo?.small ?? "";
  const options = cats.map((c) => c.list.filter((r) => r.photo && !shown.has(key(r))));
  /** photo → the category that shows it, and the recipe it comes from */
  const owner = new Map<string, { cat: number; recipe: CookRecipe }>();
  const place = (cat: number, tried: Set<string>): boolean => {
    for (const recipe of options[cat]) {
      const k = key(recipe);
      if (tried.has(k)) continue;
      tried.add(k);
      const held = owner.get(k);
      if (!held || place(held.cat, tried)) {
        owner.set(k, { cat, recipe });
        return true;
      }
    }
    return false;
  };
  cats.forEach((_, i) => place(i, new Set()));
  const faces = new Map<string, Photo | null>(cats.map((c) => [c.tag, null]));
  for (const { cat, recipe } of owner.values()) faces.set(cats[cat].tag, recipe.photo);
  cats.forEach((c, i) => {
    if (faces.get(c.tag)) return;
    const fallback = options[i][0] ?? c.list.find((r) => r.photo);
    if (fallback?.photo) faces.set(c.tag, fallback.photo);
  });
  return faces;
}

/** A recipe of the cookbook as a card shows it. */
const cookIdea = (r: CookRecipe): Idea => ({
  ref: own(r.id),
  title: r.name,
  photo: r.photo,
  minutes: r.minutes,
  sourceId: "",
  url: r.source ?? "",
  servings: startServings(r.yields, store.defaultServings),
});

const byName = (a: CookRecipe, b: CookRecipe): number => a.name.localeCompare(b.name);

/** Recipes: one search over the cookbook and the web, ideas, categories, the cookbook and what is hidden. */
@element("efa-view-recipes")
export class ViewRecipes extends LitElement {
  @state() private q = memo.q;
  @state() private tab = memo.tab;
  /** Category opened from "Entdecken". */
  @state() private tag = memo.tag;
  /** Category chosen inside the cookbook ("" all, HIDDEN the hidden ones). */
  @state() private shelf = memo.shelf;
  /** Hits of the recipe sites for the query; null while they are on their way. */
  @state() private web: WsSearch | null = null;
  @state() private webFailure: Failure | null = null;
  private seq = 0;
  private timer = 0;
  private offRoute: (() => void) | null = null;

  constructor() {
    super();
    new Watch(this, store, ui);
  }

  connectedCallback(): void {
    super.connectedCallback();
    // A path of the panel before 1.0.0 ("collection", "search") asks for a tab: as if it had been tapped.
    const wanted = router.take();
    const q = this.q.trim();
    if (wanted) this.choose(wanted);
    else if (q.length >= SEARCH_MIN && lastWeb?.q === q) this.web = lastWeb.res;
    else if (q) this.search(0);
    this.offerLink();
    this.offRoute = router.subscribe(() => {
      const tab = router.take();
      if (tab) this.choose(tab);
      this.offerLink();
    });
  }
  /** The old path "link/<address>": the sheet "Link einfügen" opens with the address in it (fetched only on a tap). */
  private offerLink(): void {
    const link = router.takeLink();
    if (link) ui.openSheet({ kind: "link", url: link });
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.offRoute?.();
    this.offRoute = null;
    window.clearTimeout(this.timer);
    this.seq += 1;
  }

  protected updated(): void {
    Object.assign(memo, { q: this.q, tab: this.tab, tag: this.tag, shelf: this.shelf });
    // The tabs name the panel they open (an id cannot reach into their shadow root; the element can).
    for (const tabs of this.renderRoot.querySelectorAll<EfaTabs>("efa-tabs")) {
      const panel = tabs.nextElementSibling?.getAttribute("role") === "tabpanel" ? tabs.nextElementSibling : this.renderRoot.querySelector(".panel");
      if (tabs.panel !== panel) tabs.panel = panel;
    }
  }

  static styles = [
    base,
    controls,
    surface,
    ideasCss,
    css`
      .field .input {
        border-color: transparent;
      }
      .search {
        margin-top: 14px;
      }
      .tablet .word-row,
      .desk .word-row {
        gap: 32px;
      }
      .tablet .search,
      .desk .search {
        flex: 0 1 520px;
        margin: 0 0 12px;
      }
      .desk .search {
        margin-bottom: 18px;
      }
      .field efa-tabs {
        display: block;
        margin-top: 18px;
      }
      .tablet .field efa-tabs {
        margin-top: 30px;
      }
      .desk .field efa-tabs {
        margin-top: 22px;
      }
      .add {
        cursor: pointer;
      }
      @media (hover: hover) {
        .add:hover {
          background: var(--ef-linen-2);
        }
        .cat:hover {
          background: var(--ef-card-2);
        }
      }
      .tablet .add,
      .desk .add {
        flex: none;
        margin-left: auto;
        padding: 0 18px;
      }

      .panel > section:first-child > .sec-head,
      .panel > .hint,
      .panel > .gap,
      .panel > .backrow,
      .panel > .msg,
      .panel > .said {
        margin-top: 20px;
      }
      .desk .panel > section:first-child > .sec-head,
      .desk .panel > .hint,
      .desk .panel > .gap,
      .desk .panel > .backrow {
        margin-top: 28px;
      }
      /* nothing to show: an open place, as a free day on Woche is, with the way to fill it */
      .gap {
        display: grid;
        gap: 12px;
        justify-items: start;
        padding: 16px 16px 18px;
      }
      .tablet .gap,
      .desk .gap {
        padding: 22px 24px 24px;
      }
      /* The sentence of the slot is quiet; its one action is written in ink like every framed button. */
      .gap .btn {
        margin-left: -2px;
        color: var(--ef-ink);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .tablet .grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
      }
      .desk .grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 20px;
      }
      .desk .cats {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
      .cat {
        display: flex;
        flex-direction: column;
        min-width: 0;
        text-align: left;
        transition: background-color 0.15s;
      }
      .cat efa-photo {
        width: 100%;
      }
      .ct {
        display: grid;
        gap: 2px;
        padding: 10px 14px 14px;
      }
      .ct .t3 {
        overflow-wrap: anywhere;
        hyphens: auto;
      }
      /* the cookbook: one tab per category stands on the upper edge of its cards */
      .shelf-tabs {
        display: block;
        margin-top: 10px;
      }
      .desk .shelf-tabs {
        margin-top: 16px;
      }
      .shelf {
        border-top: var(--ef-edge, 4px) solid var(--ef-red);
        padding-top: 12px;
      }
      .desk .shelf {
        padding-top: 20px;
      }
      .shelf > .hint {
        margin: 4px 0 14px;
      }
      .shelf > .gap {
        margin-top: 4px;
      }
      /* a card that is still on its way */
      .ghost {
        display: grid;
        gap: 10px;
        padding-bottom: 16px;
      }
      .ghost .skel {
        height: 14px;
        margin: 0 14px;
      }
      .ghost .skel.photo {
        height: auto;
        margin: 0;
        aspect-ratio: 4 / 3;
      }
      .ghost .skel.short {
        width: 40%;
      }
      .backrow {
        display: flex;
        align-items: center;
        min-height: 44px;
        margin-left: -12px;
      }
      .backrow + .sec-head {
        margin-top: 4px;
      }
      /* a heading the focus is moved to is a place to carry on from, not a control */
      h2[tabindex="-1"]:focus-visible {
        outline: none;
      }
      .sec-head .meta {
        flex: none;
      }
      .said {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 18px;
      }
      .sites {
        margin-top: 14px;
      }
    `,
  ];

  // ------------------------------------------------------------------ search

  private onInput(e: Event): void {
    this.q = (e.target as HTMLInputElement).value;
    this.tag = "";
    this.search(SEARCH_MS);
  }

  /** Asks the recipe sites; only the answer to the newest query is shown. */
  private search(wait: number): void {
    this.web = null;
    this.webFailure = null;
    window.clearTimeout(this.timer);
    const seq = ++this.seq;
    const q = this.q.trim();
    if (q.length < SEARCH_MIN || !store.canSearch) return;
    this.timer = window.setTimeout(async () => {
      try {
        const res = await store.api.search(q);
        if (seq !== this.seq) return;
        store.noteHits(res.hits ?? []);
        lastWeb = { q, res };
        this.web = res;
      } catch (err) {
        if (seq === this.seq) this.webFailure = failureOf(err);
      }
    }, wait);
  }

  private clear(): void {
    this.q = "";
    this.search(0);
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLInputElement>("#recipe-search")?.focus());
  }

  // ------------------------------------------------------------------ parts

  private grid(list: Idea[], opts: { kept?: boolean; where?: (i: number) => string } = {}): TemplateResult {
    return html`<div class="grid">
      ${list.map((d, i) => html`<efa-recipe-card .dish=${d} ratio="4 / 3" sizes=${CARD_SIZES} ?kept=${!!opts.kept} where=${opts.where?.(i) ?? ""}></efa-recipe-card>`)}
    </div>`;
  }

  /** Nothing stands here: an open place (dashed) that says so, and with `add` the way to put a recipe in. */
  private gap(text: string, add = true): TemplateResult {
    return html`<div class="slot gap">
      <p class="hint">${text}</p>
      ${add ? html`<button class="btn secondary small" @click=${() => ui.openSheet({ kind: "link" })}>${icon("plus", "s")} ${t("recipe_add")}</button>` : nothing}
    </div>`;
  }

  /** Cards on their way: plates in the frame of a card. */
  private ghosts(n: number, cats = false): TemplateResult {
    return html`${waiting()}
      <div class="grid ${cats ? "cats" : ""}" aria-hidden="true">
        ${Array.from({ length: n }, () => html`<div class="card ghost"><div class="skel photo"></div><div class="skel"></div><div class="skel short"></div></div>`)}
      </div>`;
  }

  /** The cookbook could not be read, or is still on its way: what every place that lists it says instead. */
  private cookbookState(n: number, cats = false): TemplateResult | null {
    const s = store.cookbookState;
    if (s === "error") return failureCard(store.cookbookFailure, "pick_cookbook_failed", () => store.wantCookbook());
    if (s !== "ready" || (cats && !store.tagsSettled)) return html`<div aria-busy="true">${this.ghosts(n, cats)}</div>`;
    return null;
  }

  private results(q: string): TemplateResult {
    const found = store.find(q);
    const mine = new Set(store.saved.map((r) => r.source).filter(Boolean));
    let web: TemplateResult;
    // Only one open place on the page offers to add a recipe: the lower one, when the web found nothing as well.
    let webNone = false;
    if (!store.canSearch) web = html`<p class="hint">${t("pick_no_sites")}</p>`;
    else if (q.length < SEARCH_MIN) web = html`<p class="hint">${t("web_short")}</p>`;
    else if (this.webFailure)
      web = html`<div class="said" role="alert">
        <p class="hint">${t("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${() => this.search(0)}>${t("retry")}</button>
      </div>`;
    else if (!this.web) web = html`<div aria-busy="true" aria-label=${t("searching")}>${this.ghosts(2)}</div>`;
    else {
      const hits = (this.web.hits ?? []).filter((h) => !mine.has(h.url));
      const sites = sitesSentence(this.web.errors ?? [], (id) => store.sourceName(id));
      webNone = !hits.length && !sites;
      web = html`${hits.length ? this.grid(hits.map(hitIdea)) : sites ? nothing : this.gap(t("pick_web_none"))}
        ${sites ? html`<p class="meta sites" role="status">${sites}</p>` : nothing}`;
    }
    const cook = this.cookbookState(2);
    return html`
      <section>
        <header class="sec-head"><h2 class="t2">${t("pick_in_cookbook")}</h2></header>
        ${cook ?? (found.length ? this.grid(found.map(cookIdea)) : this.gap(t("pick_none"), !webNone))}
      </section>
      <section>
        <header class="sec-head"><h2 class="t2">${t("pick_web")}</h2></header>
        ${web}
      </section>
    `;
  }

  private discover(): TemplateResult {
    const shelves = store.shelves();
    const cats = shelves.map((s) => ({ tag: s.tag, list: store.saved.filter((r) => r.tags.includes(s.tag)) }));
    // Every category shows a photo of its own: none that stands in the row of ideas above, none twice.
    const shown = new Set(store.ideas.slice(0, ui.layout === "desk" ? 4 : 6).flatMap((i) => (i.photo ? [i.photo.small] : [])));
    const faces = facesFor(cats, shown);
    const waitingCats = this.cookbookState(ui.layout === "desk" ? 6 : 4, true);
    const tiles =
      waitingCats ??
      (shelves.length
        ? html`<div class="grid cats">${shelves.map((s) => this.tile(s, faces.get(s.tag) ?? null))}</div>`
        : store.saved.length
          ? html`<p class="hint">${t("cravings_empty")}</p>`
          : this.gap(t("cookbook_empty")));
    return html`
      ${ideasSection()}
      <section>
        <header class="sec-head"><h2 class="t2">${t("cravings")}</h2></header>
        ${tiles}
      </section>
    `;
  }

  private tile(s: Shelf, photo: Photo | null): TemplateResult {
    return html`<button class="card cat" @click=${() => this.openTag(s.tag)}>
      <efa-photo .photo=${photo} ratio="4 / 3" sizes="(min-width: 1100px) 16vw, (min-width: 700px) 31vw, 46vw" label=${s.tag}></efa-photo>
      <span class="ct"><b class="t3">${s.tag}</b> <span class="meta">${tn("count_recipes", s.count)}</span></span>
    </button>`;
  }

  private openTag(tag: string): void {
    this.tag = tag;
    // The page of the category starts at its heading, as a page does (keyboard and screen reader carry on there).
    void this.updateComplete.then(() => {
      const h2 = this.renderRoot.querySelector<HTMLElement>(".backrow + .sec-head h2");
      if (!h2) return;
      h2.tabIndex = -1;
      h2.focus({ preventScroll: true });
    });
  }

  private category(): TemplateResult {
    const list = store.saved.filter((r) => r.tags.includes(this.tag)).sort(byName);
    return html`
      <div class="backrow">
        <button class="btn quiet small" @click=${() => (this.tag = "")}>${icon("back", "s")} ${t("all_recipes")}</button>
      </div>
      <header class="sec-head">
        <h2 class="t2">${this.tag}</h2>
        ${list.length ? html`<span class="meta">${tn("count_recipes", list.length)}</span>` : nothing}
      </header>
      ${this.cookbookState(4) ??
      (list.length
        ? this.grid(list.map(cookIdea), { where: (i) => list[i].tags.find((x) => x !== this.tag) ?? (hostOf(list[i].source) || t("cookbook")) })
        : html`<p class="hint">${t("category_empty")}</p>`)}
    `;
  }

  private cookbook(): TemplateResult {
    const waitingBook = this.cookbookState(4);
    if (waitingBook) return waitingBook;
    const saved = [...store.saved].sort(byName);
    const hidden = [...store.hiddenRecipes].sort(byName);
    if (!saved.length && !hidden.length) return this.gap(t("cookbook_empty"));
    const shelves = store.shelves(saved);
    const values = new Set(["", ...shelves.map((s) => s.tag), ...(hidden.length ? [HIDDEN] : [])]);
    const shelf = values.has(this.shelf) ? this.shelf : "";
    const options = [
      { value: "", label: t("shelf_all"), sub: String(saved.length) },
      ...shelves.map((s) => ({ value: s.tag, label: s.tag, sub: String(s.count) })),
      ...(hidden.length ? [{ value: HIDDEN, label: t("shelf_hidden"), sub: String(hidden.length), aside: true }] : []),
    ];
    const label = options.find((o) => o.value === shelf)?.label ?? "";
    let body: TemplateResult;
    if (shelf === HIDDEN) {
      body = html`<p class="hint">${t("hidden_hint")}</p>
        ${this.grid(hidden.map(cookIdea), { where: (i) => hidden[i].tags[0] ?? (hostOf(hidden[i].source) || t("cookbook")) })}`;
    } else {
      const list = shelf ? saved.filter((r) => r.tags.includes(shelf)) : saved;
      body = list.length
        ? this.grid(list.map(cookIdea), { kept: true, where: (i) => list[i].tags.find((x) => x !== shelf) ?? (hostOf(list[i].source) || t("cookbook")) })
        : this.gap(t("pick_cookbook_empty"));
    }
    return html`
      <h2 class="sr">${tn("cookbook_count", shelf === HIDDEN ? hidden.length : shelf ? (shelves.find((s) => s.tag === shelf)?.count ?? 0) : saved.length)}</h2>
      <efa-tabs class="shelf-tabs" scrolling ground label=${t("shelves_label")} .options=${options} .value=${shelf} @change=${(e: CustomEvent<string>) => (this.shelf = e.detail)}></efa-tabs>
      <div class="shelf" role="tabpanel" aria-label=${label}>${body}</div>
    `;
  }

  private choose(tab: string): void {
    if (tab === "suche") return;
    this.q = "";
    this.search(0);
    this.tag = "";
    this.tab = tab;
  }

  render(): TemplateResult {
    const q = this.q.trim();
    const wide = ui.layout !== "phone";
    const tabs = [
      ...(q ? [{ value: "suche", label: t("tab_search") }] : []),
      { value: "entdecken", label: t("tab_discover") },
      { value: "kochbuch", label: t("cookbook") },
    ];
    const current = q ? "suche" : this.tab;
    const search = html`<label class="input search">
      ${icon("search")}
      <input
        type="search"
        id="recipe-search"
        placeholder=${t("recipes_search")}
        aria-label=${t("recipes_search_label")}
        enterkeyhint="search"
        autocomplete="off"
        .value=${this.q}
        @input=${this.onInput}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === "Enter" && !this.web) this.search(0);
        }}
      />
      ${this.q ? html`<button class="icon-btn" aria-label=${t("search_clear")} @click=${this.clear}>${icon("x")}</button>` : nothing}
    </label>`;
    const body = q ? this.results(q) : this.tab === "kochbuch" ? this.cookbook() : this.tag ? this.category() : this.discover();
    return html`<div class="page ${ui.layout} ${ui.navTop ? "top" : ""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${t("recipes_word")}</h1>
            ${wide ? search : nothing}
          </div>
          ${wide ? nothing : search}
          <efa-tabs label=${t("recipes_view")} .options=${tabs} .value=${current} @change=${(e: CustomEvent<string>) => this.choose(e.detail)}>
            <button class="tab open add" aria-label=${t("recipe_add")} @click=${() => ui.openSheet({ kind: "link" })}>${icon("plus", "s")}<span>${t("recipe_add_short")}</span></button>
          </efa-tabs>
        </div>
      </header>
      <div class="body">
        <div class="panel" role="tabpanel" aria-label=${tabs.find((x) => x.value === current)?.label ?? ""}>${body}</div>
      </div>
    </div>`;
  }
}
