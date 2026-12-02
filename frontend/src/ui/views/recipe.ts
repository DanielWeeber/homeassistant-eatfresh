import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { forgetMissing, heart, recipeToList, restoreMissing, tell, toList, whenText } from "../app/actions";
import { addDays, dayAndDate, hostOf, minutes, relDay, startServings, titleParts } from "../app/format";
import { link, refKey, router, sameRef, type RecipeRef } from "../app/router";
import { SERVINGS_MAX, SERVINGS_MIN, Watch, store, type EntryKey, type Recipe, type RecipeView } from "../app/store";
import { ui, type Dish } from "../app/ui";
import { failText } from "../api/errors";
import { waiting } from "../components/blocks";
import "../components/clamp";
import "../components/controls";
import "../components/ingredients";
import "../components/photo";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { pieces, t, tn } from "../../i18n";
import { element } from "../define";

/** A recipe as one large card: photo first, one main action at the bottom, ingredients to tick off, steps large. */
@element("efa-view-recipe")
export class ViewRecipe extends LitElement {
  @property({ attribute: false }) ref!: RecipeRef;
  /** The ingredients are on their way to the shopping list. */
  @state() private listing = false;
  /** The question before the remembered ingredients are forgotten. */
  @state() private asking = false;
  @state() private mending = false;
  /** The stepper was used: the plan no longer decides the servings shown. */
  private touched = false;
  /** The servings of the plan are in (or were not wanted). */
  private synced = false;

  constructor() {
    super();
    new Watch(this, store, ui);
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      .recipe {
        padding-bottom: calc(96px + var(--ef-safe-bottom));
      }

      .sheet {
        position: relative;
        background: var(--ef-card);
      }
      .hero {
        position: relative;
      }
      .over {
        position: absolute;
        inset: 0 0 auto 0;
        display: flex;
        gap: 8px;
        padding: 12px var(--ef-gr) 0 var(--ef-gl);
      }
      .over button {
        width: 44px;
        height: 44px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        background: var(--ef-card);
        color: var(--ef-ink);
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .over button:hover {
          background: var(--ef-card-2);
        }
      }
      .over button:focus-visible {
        box-shadow: 0 0 0 2px var(--ef-card);
      }
      .over button[aria-pressed="true"] {
        color: var(--ef-red);
      }
      /* no photo under them: the card-coloured plate would vanish on the letter, the controls' ink frame carries them */
      .hero.nophoto .over button {
        border: 2px solid var(--ef-ink);
      }
      /* the day the dish is planned for, as the tab of this card */
      .ptab {
        position: absolute;
        left: var(--ef-gl);
        bottom: 0;
        display: flex;
        align-items: center;
        height: 36px;
        padding: 0 14px;
        border-radius: 9px 9px 0 0;
        background: var(--ef-linen);
        color: var(--ef-on-linen);
        font-family: var(--ef-font-narrow);
        font-size: 15px;
        font-weight: 700;
        font-stretch: 85%;
        white-space: nowrap;
      }
      .ptab.now {
        background: var(--ef-red);
        color: var(--ef-on-red);
      }
      .cols {
        padding: 0 var(--ef-gr) 0 var(--ef-gl);
      }
      .head {
        padding-top: 18px;
      }
      .title {
        font-family: var(--ef-font-narrow);
        font-size: 32px;
        line-height: 1.04;
        font-weight: 800;
        font-stretch: 82%;
        letter-spacing: -0.015em;
        text-wrap: balance;
        overflow-wrap: break-word;
      }
      .sub {
        margin-top: 8px;
        font-size: 17px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 16px;
        margin-top: 14px;
        font-size: 16px;
      }
      .head .label {
        margin-top: 6px;
      }
      .src {
        margin-top: 6px;
        font-size: 15px;
        color: var(--ef-ink-2);
      }
      .src a {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-height: 44px;
        color: var(--ef-ink);
        font-weight: 650;
        text-decoration: underline;
        text-decoration-thickness: 1.5px;
        text-underline-offset: 4px;
      }
      section {
        margin-top: 34px;
      }
      .sec-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: 48px;
        margin-bottom: 10px;
      }
      .written {
        margin: -4px 0 12px;
      }
      .steps .t2 {
        margin-bottom: 12px;
      }
      .to-list {
        margin-top: 16px;
      }
      .listed {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        margin-top: 10px;
      }
      .listed .ic {
        margin-top: 1px;
        color: var(--ef-ink);
      }
      /* ingredients that are gone from the recipe: a place that is open, with the two ways to close it */
      .notice {
        display: grid;
        gap: 10px;
        margin-bottom: 14px;
        padding: 12px 14px;
        border: 2px dashed var(--ef-ink-2);
        font-size: 16px;
        line-height: 1.4;
      }
      .notice div {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 10px;
      }
      ol li {
        display: grid;
        grid-template-columns: 40px minmax(0, 1fr);
        gap: 8px;
        align-items: start;
        padding: 14px 0 18px;
        border-top: 1px solid var(--ef-rule);
      }
      .n {
        font-family: var(--ef-font-narrow);
        font-size: 30px;
        line-height: 1;
        font-weight: 800;
        font-stretch: 78%;
        font-variant-numeric: tabular-nums;
      }
      ol p {
        max-width: 68ch;
        font-size: 17px;
        line-height: 1.55;
        text-wrap: pretty;
      }
      .bar .primary {
        flex: 1;
      }
      .bar .secondary {
        min-height: 56px;
      }
      .inline {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 26px;
      }
      /* a page that could not be read says so at the size of a section heading, as Start and Woche do */
      .gone {
        display: grid;
        gap: 16px;
        justify-items: start;
        padding: 40px var(--ef-gr) 44px var(--ef-gl);
      }
      /* no photo to stand on: the way back keeps its own line above the words */
      .hero.bare {
        height: 56px;
      }
      .hero.bare + .gone {
        padding-top: 24px;
      }
      /* while the recipe is on its way */
      .hero .skel {
        aspect-ratio: 4 / 3;
      }
      .plate {
        width: 78%;
        height: 34px;
      }
      .plate.short {
        width: 46%;
        height: 20px;
        margin: 16px 0 28px;
      }
      /* on the phone the card has no padding of its own below: the waiting head keeps both plates inside it */
      .phone .wait .head {
        padding-bottom: 18px;
      }
      .phone .wait .plate.short {
        margin-bottom: 0;
      }

      /* tablet: the card stands in the middle */
      .tablet.recipe {
        padding: 28px var(--ef-gr) calc(96px + var(--ef-safe-bottom)) var(--ef-gl);
      }
      .tablet.recipe.tabbed {
        padding-top: 56px;
      }
      .tablet .sheet {
        max-width: 860px;
        margin: 0 auto;
        padding-bottom: 36px;
        border-top: var(--ef-edge, 4px) solid var(--ef-linen);
      }
      .tablet .cols {
        padding: 0 28px;
      }
      .tablet .over {
        padding: 12px 12px 0;
      }
      .tablet .title {
        font-size: 40px;
      }
      .tablet .hero .skel {
        aspect-ratio: 16 / 9;
      }
      .tablet .bar {
        padding-left: max(var(--ef-gl), calc(50% - 430px));
        padding-right: max(var(--ef-gr), calc(50% - 430px));
      }

      /* desk: photo and ingredients left, name and steps right */
      .desk.recipe {
        max-width: var(--ef-max);
        margin: 0 auto;
        padding: 32px var(--ef-gr) 72px var(--ef-gl);
      }
      .desk.recipe.tabbed {
        padding-top: 60px;
      }
      .desk .sheet {
        border-top: var(--ef-edge, 5px) solid var(--ef-linen);
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
        grid-template-areas: "hero head" "ing steps";
        column-gap: 48px;
      }
      .tablet .sheet.now,
      .desk .sheet.now {
        border-top-color: var(--ef-red);
      }
      .tablet .ptab,
      .desk .ptab {
        left: 0;
        bottom: 100%;
        margin-bottom: var(--ef-edge, 4px);
      }
      .desk .hero {
        grid-area: hero;
      }
      .desk .over {
        padding: 12px 12px 0;
      }
      .desk .cols {
        display: contents;
      }
      .desk .head {
        grid-area: head;
        align-self: center;
        padding: 28px 44px 28px 0;
      }
      .desk .title {
        font-size: 48px;
      }
      .desk .sub {
        font-size: 19px;
      }
      .desk .facts {
        font-size: 17px;
      }
      .desk .ing {
        grid-area: ing;
        margin-top: 36px;
        padding: 0 0 44px 44px;
      }
      .desk .steps {
        grid-area: steps;
        margin-top: 36px;
        padding: 0 44px 44px 0;
      }
      .desk ol p {
        font-size: 18px;
      }
      .desk .gone,
      .desk .hero.bare {
        grid-column: 1 / -1;
      }
      .desk .gone {
        padding: 56px 44px;
      }
      .desk .hero.bare + .gone {
        padding-top: 24px;
      }
      .desk .wait .head {
        padding-left: 0;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    // On the way back to this page the servings stay as they were left.
    this.open(router.restore !== null);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    const before = changed.get("ref");
    if (!before) return;
    if (sameRef(store.resolve(before), store.resolve(this.ref))) store.wantRecipe(this.ref, null, true);
    else this.open(false);
  }

  private open(keep: boolean): void {
    this.touched = false;
    this.asking = false;
    this.synced = keep || store.planState === "ready";
    store.wantRecipe(this.ref, keep ? null : store.plannedServings(this.ref), keep);
  }

  protected updated(): void {
    // The plan arrived after the page: it knows the servings of this dish, unless the stepper was used meanwhile.
    if (!this.synced && store.planState === "ready") {
      this.synced = true;
      const n = store.plannedServings(this.ref);
      if (!this.touched && n !== null) store.wantRecipe(this.ref, n);
    }
    // A hit that is in the cookbook now goes by its number; the page stays.
    const now = store.resolve(this.ref);
    if (!sameRef(now, this.ref)) {
      ui.moveChecked(refKey(this.ref), refKey(now));
      router.replace({ name: "rezept", ref: now });
    }
  }

  /** The plan entry this page stands for when its ingredients go to the list: the next day that still lacks them. */
  private entryForList(ref: RecipeRef, servings: number | null): EntryKey | null {
    if (ref.kind !== "own") return null;
    for (const date of store.plannedOn(ref.id)) {
      const e = store.entry({ id: ref.id, date });
      if (e && !e.onList && (e.servings === null || e.servings === servings)) return { id: ref.id, date };
    }
    return null;
  }

  /** One transfer at a time: the button waits for the answer, so a second tap cannot put the ingredients on twice. */
  private async putOnList(r: Recipe, ref: RecipeRef, servings: number | null): Promise<void> {
    if (this.listing) return;
    this.listing = true;
    const entry = this.entryForList(ref, servings);
    try {
      // A planned dish remembers that its ingredients are on the list, so the week does not offer them again.
      if (entry) await toList([entry]);
      else await recipeToList(ref, r.scalable ? servings : null);
    } finally {
      this.listing = false;
    }
  }

  private async mend(id: number, forget: boolean): Promise<void> {
    if (this.mending) return;
    this.mending = true;
    await (forget ? forgetMissing(id) : restoreMissing(id));
    this.mending = false;
    this.asking = false;
  }

  private back(): TemplateResult {
    return html`<button aria-label=${t("back")} @click=${() => router.back({ name: "start" })}>${icon("back")}</button>`;
  }

  /** The page while the recipe is on its way, or when it could not be read. */
  private placeholder(v: RecipeView, layout: string): TemplateResult {
    if (v.state === "error") {
      const gone = v.failure?.code === "not_found";
      return html`<div class="recipe ${layout}">
        <article class="sheet">
          <div class="hero bare"><div class="over">${this.back()}</div></div>
          <div class="gone" role="alert">
            <h1 class="t2">${gone ? t("recipe_gone") : failText(v.failure, "recipe_failed")}</h1>
            ${gone
              ? html`<a class="btn primary" href=${link({ name: "start" })}>${t("to_start")}</a>`
              : html`<button class="btn secondary" @click=${() => store.wantRecipe(this.ref, store.plannedServings(this.ref))}>${t("retry")}</button>`}
          </div>
        </article>
      </div>`;
    }
    return html`<div class="recipe ${layout}" aria-busy="true">
      ${waiting()}
      <article class="sheet wait">
        <div class="hero">
          <div class="skel"></div>
          <div class="over">${this.back()}</div>
        </div>
        <div class="cols">
          <header class="head" aria-hidden="true">
            <div class="skel plate"></div>
            <div class="skel plate short"></div>
          </header>
        </div>
      </article>
    </div>`;
  }

  private missing(r: Recipe, id: number): TemplateResult {
    return html`<div class="notice" role="status">
      <p>${this.asking ? t("missing_ask") : tn("missing", r.missing.length)}</p>
      <div>
        ${this.asking
          ? html`<button class="btn secondary small" @click=${() => (this.asking = false)}>${t("cancel")}</button>
              <button class="btn quiet small danger" ?disabled=${this.mending} @click=${() => this.mend(id, true)}>${t("missing_yes")}</button>`
          : html`<button class="btn secondary small" ?disabled=${this.mending} @click=${() => this.mend(id, false)}>${t("missing_restore")}</button>
              <button class="btn quiet small" ?disabled=${this.mending} @click=${() => (this.asking = true)}>${t("missing_forget")}</button>`}
      </div>
    </div>`;
  }

  render(): TemplateResult {
    const layout = ui.layout;
    const v = store.recipe(this.ref);
    const r = v.recipe;
    if (!r) return this.placeholder(v, layout);
    const ref = store.resolve(this.ref);
    const saved = store.isSaved(ref);
    const { title, sub } = titleParts(r.title);
    const today = store.today;
    const servings = v.servings;
    const dates = ref.kind === "own" ? store.plannedOn(ref.id) : [];
    const isToday = dates.includes(today);
    const dish: Dish = { ref, title: r.title, photo: r.photo, servings: r.scalable ? servings : startServings(r.base, store.defaultServings) };
    const plan = (): void => ui.openSheet({ kind: "plan", dish });
    const cookPage = link({ name: "kochen", ref });
    const actions = isToday
      ? html`<a class="btn primary" href=${cookPage}>${t("cook_now")}</a>
          <button class="btn secondary" @click=${plan}>${t("plan")}</button>`
      : html`<button class="btn primary" @click=${plan}>${t("plan")}</button>
          <a class="btn secondary" href=${cookPage}>${t("cook")}</a>`;
    const when = dates.length ? (dates[0] === today || dates[0] === addDays(today, 1) ? relDay(dates[0], today) : dayAndDate(dates[0])) : "";
    const tab = when ? html`<p class="ptab ${isToday ? "now" : ""}">${t("planned_for", { day: when })}</p>` : nothing;
    const facts = [minutes(r.minutes), r.ingredients.length ? tn("count_ingredients", r.ingredients.length) : "", r.steps.length ? tn("count_steps", r.steps.length) : ""].filter(Boolean);
    const site = hostOf(r.url);
    const source = site
      ? pieces("from_site", {
          site: html`<a href=${r.url} target="_blank" rel="noopener noreferrer" aria-label=${t("to_source", { site })} title=${t("to_source", { site })}>${site} ${icon("external", "s")}</a>`,
        })
      : ref.kind === "own"
        ? t("from_cookbook")
        : store.sourceName(r.sourceId);
    const listedOn = ref.kind === "own" ? dates.find((date) => store.entry({ id: ref.id, date })?.onList) : undefined;
    const ratio = !r.photo && layout !== "desk" ? "16 / 6" : layout === "tablet" ? "16 / 9" : "4 / 3";
    return html`<div class="recipe ${layout} ${when ? "tabbed" : ""}">
      <article class="sheet ${isToday ? "now" : ""}">
        ${layout === "phone" ? nothing : tab}
        <div class="hero ${r.photo ? "" : "nophoto"}">
          <efa-photo .photo=${r.photo} ratio=${ratio} sizes=${layout === "desk" ? "50vw" : "100vw"} eager label=${r.title}></efa-photo>
          <div class="over">
            ${this.back()}
            <span class="grow"></span>
            <button aria-pressed=${saved ? "true" : "false"} aria-label=${t(saved ? "heart_off" : "heart_on")} @click=${() => heart(ref, r.title)}>${icon("heart", saved ? "fill" : "")}</button>
            ${ref.kind === "own" ? html`<button aria-label=${t("recipe_more")} @click=${() => ui.openSheet({ kind: "recipe", id: ref.id, title: r.title })}>${icon("more")}</button>` : nothing}
          </div>
          ${layout === "phone" ? tab : nothing}
        </div>
        <div class="cols">
          <header class="head">
            <h1 class="title">${title}</h1>
            ${sub ? html`<p class="sub">${sub}</p>` : nothing}
            ${facts.length ? html`<p class="facts">${facts.map((f) => html`<span>${f}</span>`)}</p>` : nothing}
            ${r.tags.length ? html`<p class="label">${r.tags.slice(0, 3).join(" · ")}</p>` : nothing}
            ${source ? html`<p class="src">${source}</p>` : nothing}
            ${layout === "desk" ? html`<div class="inline">${actions}</div>` : nothing}
          </header>
          <section class="ing">
            <header class="sec-row">
              <h2 class="t2">${t("ingredients")}</h2>
              ${r.scalable && servings !== null
                ? html`<efa-stepper
                    .value=${servings}
                    .min=${SERVINGS_MIN}
                    .max=${SERVINGS_MAX}
                    unit=${t("servings_unit")}
                    @change=${(e: CustomEvent<number>) => {
                      this.touched = true;
                      store.setRecipeServings(ref, e.detail, (failure) => ui.fail(tell("servings_failed", failure)));
                    }}
                  ></efa-stepper>`
                : servings !== null
                  ? html`<span class="meta">${tn("for_servings", servings)}</span>`
                  : nothing}
            </header>
            ${r.scalable && r.base !== null && servings !== null && r.base !== servings ? html`<p class="meta written">${tn("in_recipe", r.base)}</p>` : nothing}
            ${r.missing.length && r.id !== null ? this.missing(r, r.id) : nothing}
            <efa-ingredients .lines=${r.ingredients} of=${refKey(ref)} ?busy=${v.busy}></efa-ingredients>
            <button class="btn secondary block to-list" ?disabled=${this.listing || v.busy} @click=${() => this.putOnList(r, ref, servings)}>${this.listing ? t("listing") : t("to_list")}</button>
            ${listedOn ? html`<p class="meta listed">${icon("check", "s")}<span>${t("on_list_for", { day: whenText(listedOn) })}</span></p>` : nothing}
          </section>
          ${r.steps.length
            ? html`<section class="steps">
                <h2 class="t2">${t("method")}</h2>
                <ol>
                  ${r.steps.map((s, i) => html`<li><span class="n" aria-hidden="true">${i + 1}</span><p>${s}</p></li>`)}
                </ol>
              </section>`
            : nothing}
        </div>
      </article>
      ${layout === "desk" ? nothing : html`<div class="bar safe">${actions}</div>`}
    </div>`;
  }
}
