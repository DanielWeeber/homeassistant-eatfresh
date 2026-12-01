import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import { toList } from "../app/actions";
import { dayMonth, dayName, dayShort, hostOf, minutes, servingsText, shortTitle, titleParts } from "../app/format";
import { OLD_SHOPPING, link, own } from "../app/router";
import { Watch, store, type PlanDay } from "../app/store";
import { ui } from "../app/ui";
import { failureCard, waiting } from "../components/blocks";
import "../components/clamp";
import "../components/photo";
import "../components/recipe-card";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t, tn } from "../texts";

/** Start: what is for dinner today, how the week stands, what is left to buy, and ideas. */
@customElement("efa-view-start")
export class ViewStart extends LitElement {
  constructor() {
    super();
    new Watch(this, store, ui);
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      /* week row: one tab per day; today's joins the card under it */
      .days {
        grid-auto-flow: row;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        margin-top: 42px;
      }
      .tablet .days {
        margin-top: 30px;
      }
      .desk .days {
        margin-top: 22px;
      }
      /* One-time entrance: today's tab grows to its full height. */
      .days .tab.on {
        animation: rise 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.1s backwards;
      }
      @keyframes rise {
        from {
          height: var(--tab-h);
        }
      }
      .desk .days .tab {
        justify-content: flex-start;
        gap: 8px;
        padding: 0 12px;
      }
      .tab b {
        font-weight: 700;
      }
      .desk .tab b {
        font-size: 17px;
      }
      .tt {
        flex: 1;
        min-width: 0;
        font-size: 15px;
        line-height: 1.2;
        font-weight: 450;
        font-stretch: 92%;
        white-space: normal;
        text-align: left;
      }
      .done .tt {
        text-decoration: line-through;
      }

      .lead {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      .tablet .lead {
        gap: 16px;
      }
      /* wide screens: today's card and the column beside it end on one line, whichever of the two is taller */
      .desk .lead {
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: 28px;
        align-items: stretch;
      }
      /* without a dish today's card stays as short as its words */
      .desk .today.none {
        align-self: start;
      }

      /* today */
      .today {
        min-width: 0;
      }
      .photo {
        display: block;
      }
      .in {
        padding: 14px 16px 18px;
      }
      .txt {
        display: block;
      }
      @media (hover: hover) {
        .txt:hover .t1,
        a.nx:hover .nt,
        .listc a:hover .t3 {
          text-decoration: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
      }
      .sub {
        margin-top: 4px;
        color: var(--ef-ink-2);
      }
      .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 14px;
        margin-top: 10px;
      }
      .txt .label {
        margin-top: 6px;
      }
      .actions {
        display: grid;
        gap: 10px;
        margin-top: 16px;
      }
      .also {
        margin-top: 12px;
      }
      .tablet .today.has,
      .desk .today.has {
        display: grid;
        grid-template-columns: minmax(0, 54%) minmax(0, 1fr);
      }
      .tablet .photo,
      .desk .photo {
        position: relative;
      }
      .tablet .photo::before,
      .desk .photo::before {
        content: "";
        display: block;
        aspect-ratio: 430 / 372;
      }
      .tablet .photo efa-photo,
      .desk .photo efa-photo,
      .tablet .photo .skel,
      .desk .photo .skel {
        position: absolute;
        inset: 0;
      }
      .tablet .in,
      .desk .in {
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .tablet .in {
        padding: 22px 24px 24px;
      }
      .desk .in {
        padding: 26px 30px 28px;
      }
      .tablet .sub,
      .desk .sub {
        margin-top: 8px;
        font-size: 19px;
      }
      .tablet .facts,
      .desk .facts {
        gap: 2px 18px;
        margin-top: 16px;
        font-size: 17px;
      }
      .tablet .txt .label,
      .desk .txt .label {
        margin-top: 8px;
      }
      .tablet .actions,
      .desk .actions {
        margin-top: 26px;
      }
      .desk .actions .primary {
        min-height: 58px;
        font-size: 19px;
      }
      .today.none .in {
        display: grid;
        gap: 18px;
        justify-items: start;
        padding-top: 26px;
        padding-bottom: 26px;
      }
      .tablet .today.none .in,
      .desk .today.none .in {
        padding-top: 44px;
        padding-bottom: 44px;
      }
      .today.none .acts {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      /* while the plan is on its way: the card of today as plates */
      .photo .skel {
        background: var(--ef-ground-2);
      }
      .phone .photo .skel {
        aspect-ratio: 179 / 113;
      }
      .plate {
        height: 30px;
        width: 72%;
      }
      .plate.short {
        width: 44%;
        height: 20px;
        margin-top: 14px;
      }
      .plate.button {
        width: 100%;
        height: 56px;
        margin-top: 22px;
      }

      /* what comes next, each card under the tab of its day, and the shopping list */
      .side {
        display: grid;
        gap: 12px;
        align-content: start;
        min-width: 0;
        margin-top: 2px;
      }
      .tablet .side {
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }
      /* beside today's card the column starts a step lower: its first tab and edge stand clear of the field's line.
         It ends on the lower edge of today's card: the days stand together at the top, the shopping list at the foot. */
      .desk .side {
        display: flex;
        flex-direction: column;
        margin-top: 14px;
      }
      .desk .side .nx {
        flex: none;
      }
      .desk .side .nx ~ .listc {
        margin-top: auto;
      }
      .nx {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .next {
        flex: 1;
        display: grid;
        align-content: start;
        gap: 2px;
        padding: 12px 16px 16px;
      }
      .tablet .next {
        padding: 12px 18px 18px;
      }
      .desk .next {
        padding: 12px 18px 14px;
      }
      .nt {
        font-size: 19px;
        line-height: 1.25;
        font-weight: 650;
      }
      /* in a row with day cards the list card starts on the line of their edges, below the height of a tab */
      .tablet .nx ~ .listc {
        margin-top: 30px;
      }
      .listc {
        display: grid;
        gap: 14px;
        padding: 14px 16px 16px;
      }
      .desk .listc,
      .tablet .listc {
        padding: 14px 18px 18px;
      }
      .listc a {
        display: grid;
        gap: 2px;
        min-height: 44px;
        align-content: center;
      }
      .listc .t3 {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .listc .btn {
        justify-self: start;
      }

      /* ideas: what is said instead of cards, and the row while it changes */
      .quiet {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 18px;
      }
      .sites {
        margin-bottom: 12px;
      }
      .row.busy {
        opacity: 0.5;
      }
      .row .skel {
        aspect-ratio: 4 / 3.9;
      }
    `,
  ];

  /** One day of the week as a tab. Its look tells the state: planned, open, note, or past. */
  private tab(d: PlanDay, today: string, titles: boolean): TemplateResult {
    const entry = d.entries[0];
    const name = dayName(d.date);
    const isToday = d.date === today;
    const state = isToday ? "on" : `${d.date < today ? "done" : ""} ${entry ? "" : d.note ? "note" : "open"}`;
    const day = html`<b>${dayShort(d.date)}</b>`;
    const words = (text: string): TemplateResult | typeof nothing => (titles ? html`<efa-clamp class="tt" drop .lines=${1} .text=${text}></efa-clamp>` : nothing);
    if (entry) {
      const { title } = titleParts(entry.name);
      return html`<a class="tab ${state}" href=${entry.id > 0 ? link({ name: "rezept", ref: own(entry.id) }) : nothing} aria-label=${t("day_is", { day: name, what: title })} aria-current=${isToday ? "date" : nothing}>
        ${day}${words(shortTitle(entry.name))}
      </a>`;
    }
    if (d.note) {
      return html`<button class="tab ${state}" aria-label=${t("day_is", { day: name, what: d.note })} aria-current=${isToday ? "date" : nothing} @click=${() => ui.openSheet({ kind: "note", date: d.date })}>
        ${day}${words(d.note)}
      </button>`;
    }
    return html`<button class="tab ${state}" aria-label=${t("day_free", { day: name })} aria-current=${isToday ? "date" : nothing} @click=${() => ui.openSheet({ kind: "pick", date: d.date })}>
      ${day}${words(t("open_lc"))}
    </button>`;
  }

  private today(day: PlanDay, wide: boolean): TemplateResult {
    const date = day.date;
    const entry = day.entries[0];
    if (!entry) {
      return html`<article class="card red today none">
        <div class="in">
          ${day.note
            ? html`<div>
                  <h2 class="t1">${day.note}</h2>
                  <p class="sub">${t("today_note")}</p>
                </div>
                <div class="acts">
                  <button class="btn secondary" @click=${() => ui.openSheet({ kind: "pick", date })}>${t("pick_anyway")}</button>
                  <button class="btn quiet" @click=${() => ui.openSheet({ kind: "note", date })}>${t("note_change")}</button>
                </div>`
            : html`<h2 class="t1">${t("today_none")}</h2>
                <button class="btn primary" @click=${() => ui.openSheet({ kind: "pick", date })}>${t("pick_dish")}</button>`}
        </div>
      </article>`;
    }
    const known = store.cook(entry.id);
    const { title, sub } = titleParts(entry.name);
    const label = [hostOf(known?.source) || t("cookbook"), ...(known?.tags ?? []).slice(0, 2)].join(" · ");
    const facts = [minutes(known?.minutes), entry.servings ? servingsText(entry.servings) : ""].filter(Boolean);
    const ref = own(entry.id);
    const page = entry.id > 0 ? link({ name: "rezept", ref }) : nothing;
    return html`<article class="card red today has">
      <a class="photo" href=${page} tabindex="-1" aria-hidden="true">
        <efa-photo .photo=${entry.photo} ratio=${wide ? "fill" : "179 / 113"} sizes=${ui.layout === "desk" ? "40vw" : wide ? "54vw" : "100vw"} eager label=${entry.name}></efa-photo>
      </a>
      <div class="in">
        <a class="txt" href=${page}>
          <h2 class="t1"><efa-clamp .lines=${3} .text=${title}></efa-clamp></h2>
          ${sub ? html`<p class="sub"><efa-clamp .lines=${2} .text=${sub}></efa-clamp></p>` : nothing}
          ${facts.length ? html`<p class="facts">${facts.map((f) => html`<span>${f}</span>`)}</p>` : nothing}
          <p class="label">${label}</p>
        </a>
        <div class="actions">
          <a class="btn primary" href=${entry.id > 0 ? link({ name: "kochen", ref }) : nothing}>${t("cook_now")}</a>
          ${wide ? html`<a class="btn secondary" href=${page}>${t("recipe_view")}</a>` : nothing}
        </div>
        ${day.entries.length > 1 ? html`<p class="meta also">${tn("today_more", day.entries.length - 1)}</p>` : nothing}
      </div>
    </article>`;
  }

  /** The card of today, the next days and the shopping list. */
  private lead(today: string, monday: string): TemplateResult {
    const wide = ui.layout !== "phone";
    const pending = store.pending(monday);
    const open = store.listOpen;
    return html`<div class="lead">
      ${this.today(store.day(today), wide)}
      <div class="side">
        ${store.upcoming(2).map((e) => {
          const { title } = titleParts(e.name);
          const facts = [minutes(store.cook(e.id)?.minutes), e.servings ? servingsText(e.servings) : ""].filter(Boolean).join(" · ");
          return html`<a class="nx" href=${e.id > 0 ? link({ name: "rezept", ref: own(e.id) }) : nothing}>
            <span class="dtab"><b>${dayName(e.date)}</b> ${dayMonth(e.date)}</span>
            <span class="card next">
              <span class="nt"><efa-clamp .lines=${2} .text=${title}></efa-clamp></span>
              ${facts ? html`<span class="meta">${facts}</span>` : nothing}
            </span>
          </a>`;
        })}
        <section class="card listc">
          <a href=${OLD_SHOPPING}>
            <h2 class="t3">${open === null ? t("list_plain") : open ? tn("list_open", open) : t("list_empty")} ${icon("right", "s")}</h2>
            ${pending.length ? html`<p class="meta">${tn("list_missing", pending.length)}</p>` : nothing}
          </a>
          ${pending.length ? html`<button class="btn secondary small" @click=${() => toList(pending)}>${t("list_put")}</button>` : nothing}
        </section>
      </div>
    </div>`;
  }

  private skeleton(wide: boolean): TemplateResult {
    return html`<div class="lead" aria-busy="true">
      ${waiting()}
      <div class="card red today ${wide ? "has" : ""}" aria-hidden="true">
        <div class="photo"><div class="skel"></div></div>
        <div class="in">
          <div class="skel plate"></div>
          <div class="skel plate short"></div>
          <div class="skel plate button"></div>
        </div>
      </div>
    </div>`;
  }

  private ideas(): TemplateResult {
    const state = store.ideasState;
    const n = ui.layout === "desk" ? 4 : 6;
    const list = store.ideas.slice(0, n);
    const sizes = "(min-width: 1100px) 25vw, (min-width: 700px) 34vw, 72vw";
    let body: TemplateResult;
    if (state === "ready" && list.length) {
      body = html`${store.ideasFromSites ? nothing : html`<p class="hint sites">${t("ideas_sites_down")}</p>`}
        <div class="row ${store.ideasBusy ? "busy" : ""}" aria-busy=${store.ideasBusy ? "true" : "false"}>
          ${list.map((d) => html`<efa-recipe-card .dish=${d} ratio="4 / 3" sizes=${sizes} sub></efa-recipe-card>`)}
        </div>`;
    } else if (state === "ready") {
      body = html`<p class="hint">${t("ideas_empty")}</p>`;
    } else if (state === "error") {
      body = html`<div class="quiet" role="alert">
        <p class="hint">${t("ideas_failed")}</p>
        <button class="btn secondary small" @click=${() => store.needIdeas()}>${t("retry")}</button>
      </div>`;
    } else {
      body = html`${waiting()}
        <div class="row" aria-hidden="true">${Array.from({ length: n }, () => html`<div class="skel"></div>`)}</div>`;
    }
    return html`<section>
      <header class="sec-head">
        <h2 class="t2">${t("ideas_title")}</h2>
        ${state === "ready" ? html`<button class="icon-btn" aria-label=${t("ideas_more")} ?disabled=${store.ideasBusy} @click=${() => store.otherIdeas()}>${icon("refresh")}</button>` : nothing}
      </header>
      ${body}
    </section>`;
  }

  render(): TemplateResult {
    const state = store.boardState();
    const ready = state === "ready";
    const today = store.today;
    const monday = store.thisMonday;
    return html`<div class="page ${ui.layout} ${ui.navTop ? "top" : ""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${t("start_word")}</h1>
            ${ready ? html`<a class="status" href=${link({ name: "woche" })}>${t("start_planned", { n: store.plannedDays(monday) })} ${icon("right", "s")}</a>` : nothing}
          </div>
          ${ready
            ? html`<nav class="tabs days" aria-label=${t("start_week")}>${store.week(monday).map((d) => this.tab(d, today, ui.layout === "desk"))}</nav>`
            : html`<div class="tabs days" aria-hidden="true">${Array.from({ length: 7 }, () => html`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        ${ready ? this.lead(today, monday) : state === "error" ? failureCard(store.planFailure, "start_failed", () => store.retry()) : this.skeleton(ui.layout !== "phone")}
        ${state === "error" ? nothing : this.ideas()}
      </div>
    </div>`;
  }
}
