import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { failureOf, type Failure } from "../api/errors";
import type { WsSearch, WsSearchHit } from "../api/types";
import { plan, sitesSentence } from "../app/actions";
import { hostOf, minutes, titleParts } from "../app/format";
import { hit, own } from "../app/router";
import { Watch, photoOf, store, type CookRecipe, type Idea } from "../app/store";
import { ui, type Dish } from "../app/ui";
import { waiting } from "../components/blocks";
import "../components/clamp";
import "../components/photo";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** Recipes of the cookbook shown at first; a long cookbook shows more on request. */
const PAGE = 40;
/** The recipe sites are asked once the typing rests, and not for a letter or two. */
const SEARCH_MS = 700;
const SEARCH_MIN = 3;

/** "Gericht wählen": opened from an empty day. One tap plans a dish. */
@element("efa-sheet-pick")
export class SheetPick extends LitElement {
  @property() date = "";
  @state() private q = "";
  /** Hits of the recipe sites for the query; null while they are on their way. */
  @state() private web: WsSearch | null = null;
  @state() private webFailure: Failure | null = null;
  @state() private limit = PAGE;
  private seq = 0;
  private timer = 0;

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      .ideas {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: 148px;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x proximity;
        scroll-padding-left: 20px;
        margin: 0 -20px;
        padding: 4px 20px 8px;
        scrollbar-width: none;
      }
      .ideas::-webkit-scrollbar {
        display: none;
      }
      .idea {
        scroll-snap-align: start;
        display: grid;
        gap: 2px;
        align-content: start;
        min-width: 0;
      }
      .idea efa-photo {
        margin-bottom: 8px;
      }
      .idea .t {
        font-size: 16px;
        hyphens: auto;
        hyphenate-limit-chars: 16 5 5;
        -webkit-hyphenate-limit-before: 5;
        -webkit-hyphenate-limit-after: 5;
      }
      .ideas .skel {
        aspect-ratio: 4 / 3.9;
      }
      .rows + .skel,
      .skel.rowlike {
        height: 60px;
        margin: 9px 0;
      }
      .site {
        margin-top: 10px;
      }
      .said {
        display: grid;
        gap: 10px;
        justify-items: start;
      }
      .more {
        margin-top: 8px;
      }
      .none {
        margin-top: 20px;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    store.wantCookbook();
    store.needIdeas();
    store.needSources();
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this.timer);
    this.seq += 1;
  }

  private onInput(e: Event): void {
    this.q = (e.target as HTMLInputElement).value;
    this.limit = PAGE;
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
        this.web = res;
      } catch (err) {
        if (seq === this.seq) this.webFailure = failureOf(err);
      }
    }, wait);
  }

  private pick(dish: Dish): void {
    ui.closeSheet();
    plan(dish, this.date);
  }

  private row(dish: Dish, time: number | null, where: string): TemplateResult {
    const { title } = titleParts(dish.title);
    const meta = [minutes(time), where].filter(Boolean).join(" · ");
    return html`<li>
      <button class="row" @click=${() => this.pick(dish)}>
        <efa-photo class="thumb" .photo=${dish.photo} ratio="1 / 1" sizes="60px" label=${dish.title}></efa-photo>
        <span class="txt"><span class="t"><efa-clamp .lines=${2} .text=${title}></efa-clamp></span>${meta ? html`<span class="meta">${meta}</span>` : nothing}</span>
        ${icon("plus")}
      </button>
    </li>`;
  }
  private ownRow(r: CookRecipe): TemplateResult {
    return this.row({ ref: own(r.id), title: r.name, photo: r.photo, servings: null }, r.minutes, r.tags[0] ?? t("cookbook"));
  }
  private hitRow(h: WsSearchHit): TemplateResult {
    const where = h.favorite ? t("cookbook") : store.sourceName(h.source) || hostOf(h.url);
    return this.row({ ref: hit(h.key), title: h.title, photo: photoOf(h), servings: null, saved: h.favorite || undefined }, h.total_time, where);
  }
  private idea(i: Idea): TemplateResult {
    const { title } = titleParts(i.title);
    return html`<button class="idea" @click=${() => this.pick({ ref: i.ref, title: i.title, photo: i.photo, servings: i.servings })}>
      <efa-photo .photo=${i.photo} ratio="4 / 3" sizes="148px" label=${i.title}></efa-photo>
      <span class="t"><efa-clamp reserve .lines=${2} .text=${title}></efa-clamp></span>
      <span class="meta">${minutes(i.minutes)}</span>
    </button>`;
  }

  private waitingRows(): TemplateResult {
    return html`${waiting()}
      <div class="skel rowlike" aria-hidden="true"></div>
      <div class="skel rowlike" aria-hidden="true"></div>`;
  }

  /** The cookbook as rows, with what is said while it loads, when it is empty and when it could not be read. */
  private cookbook(list: CookRecipe[]): TemplateResult {
    if (list.length) {
      return html`<ul class="rows">${list.slice(0, this.limit).map((r) => this.ownRow(r))}</ul>
        ${list.length > this.limit ? html`<button class="btn quiet more" @click=${() => (this.limit += PAGE)}>${t("pick_more")}</button>` : nothing}`;
    }
    const state = store.cookbookState;
    if (state === "ready") return html`<p class="hint">${t("pick_cookbook_empty")}</p>`;
    if (state === "error") {
      return html`<div class="said" role="alert">
        <p class="hint">${t("pick_cookbook_failed")}</p>
        <button class="btn secondary small" @click=${() => store.wantCookbook()}>${t("retry")}</button>
      </div>`;
    }
    return this.waitingRows();
  }

  /** Hits of the recipe sites. A site that does not answer is named quietly below the hits of the others. */
  private fromWeb(shownOwn: CookRecipe[]): TemplateResult {
    if (!store.canSearch) return html`<p class="hint">${t("pick_no_sites")}</p>`;
    if (this.webFailure) {
      return html`<div class="said" role="alert">
        <p class="hint">${t("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${() => this.search(0)}>${t("retry")}</button>
      </div>`;
    }
    if (this.q.trim().length < SEARCH_MIN) return html``;
    if (!this.web) return this.waitingRows();
    const mine = new Set(shownOwn.map((r) => r.source).filter(Boolean));
    const hits = (this.web.hits ?? []).filter((h) => !mine.has(h.url));
    const sites = sitesSentence(this.web.errors ?? [], (id) => store.sourceName(id));
    const down = sites ? html`<p class="meta site">${sites}</p>` : nothing;
    return html`${hits.length ? html`<ul class="rows">${hits.map((h) => this.hitRow(h))}</ul>` : sites ? nothing : html`<p class="hint">${t("pick_web_none")}</p>`}${down}`;
  }

  private ideas(): TemplateResult | typeof nothing {
    const state = store.ideasState;
    const list = store.ideas.slice(0, 5);
    if (state === "ready" && !list.length) return nothing;
    if (state === "error") return nothing;
    return html`<h3 class="sec">${t("pick_ideas")}</h3>
      ${state === "ready"
        ? html`<div class="ideas">${list.map((i) => this.idea(i))}</div>`
        : html`${waiting()}
            <div class="ideas" aria-hidden="true">${Array.from({ length: 3 }, () => html`<div class="skel"></div>`)}</div>`}`;
  }

  render(): TemplateResult {
    const q = this.q.trim();
    const found = q ? store.find(q) : store.saved;
    const web = q.length >= SEARCH_MIN || !store.canSearch || this.webFailure;
    return html`
      <label class="input">
        ${icon("search")}
        <input
          type="search"
          id="pick-search"
          placeholder=${t("search")}
          aria-label=${t("search_label")}
          enterkeyhint="search"
          autocomplete="off"
          .value=${this.q}
          @input=${this.onInput}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === "Enter" && !this.web) this.search(0);
          }}
        />
        ${this.q
          ? html`<button
              class="icon-btn"
              aria-label=${t("search_clear")}
              @click=${() => {
                this.q = "";
                this.search(0);
              }}
            >
              ${icon("x")}
            </button>`
          : nothing}
      </label>
      ${q
        ? html`
            ${found.length ? html`<h3 class="sec">${t("pick_in_cookbook")}</h3>${this.cookbook(found)}` : nothing}
            ${web ? html`<h3 class="sec">${t("pick_web")}</h3>${this.fromWeb(found.slice(0, this.limit))}` : found.length ? nothing : html`<p class="hint none">${t("pick_none")}</p>`}
          `
        : html`
            ${this.ideas()}
            <h3 class="sec">${t("cookbook")}</h3>
            ${this.cookbook(found)}
          `}
    `;
  }
}
