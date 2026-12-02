import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { move, removeLoose, toList } from "../app/actions";
import { addDays, dayMonth, dayName, dayShort, minutes, servingsText, titleParts, weekRange } from "../app/format";
import { link, own } from "../app/router";
import { Watch, store, type PlanDay, type PlanEntry } from "../app/store";
import { ui } from "../app/ui";
import { failureCard, waiting } from "../components/blocks";
import "../components/clamp";
import "../components/controls";
import type { EfaTabs } from "../components/controls";
import "../components/photo";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t, tn } from "../../i18n";
import { element } from "../define";

/** The week: every day a card with its tab, holding a dish with its photo, a note, or an empty place to fill. */
@element("efa-view-week")
export class ViewWeek extends LitElement {
  /** Monday of the week chosen; null follows the current week. */
  @state() private chosen: string | null = null;
  /** Entry being dragged to another day (wide screens). */
  @state() private drag: { id: number; date: string } | null = null;
  @state() private overDate = "";
  /** The button "Zutaten auf die Einkaufsliste" was used and has gone: the focus goes to the line of the week. */
  private refocus = false;

  constructor() {
    super();
    new Watch(this, store, ui);
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      efa-tabs {
        display: block;
      }
      efa-tabs,
      .tabs.wait {
        margin-top: 36px;
      }
      .tablet efa-tabs,
      .tablet .tabs.wait {
        margin-top: 30px;
      }
      .desk efa-tabs,
      .desk .tabs.wait {
        margin-top: 22px;
      }
      /* plates where the tabs will stand, as wide as tabs are (only while the week is on its way; after a failure the
         field's lower edge stays bare) */
      .tablet .tabs.wait,
      .desk .tabs.wait {
        display: flex;
      }
      .tablet .tabs.wait .tab,
      .desk .tabs.wait .tab {
        flex: none;
        width: 160px;
      }
      /* on the phone the week tabs carry a count under the name: the plates take their height */
      .phone .tabs.wait {
        --tab-h: 52px;
        --tab-on-h: 62px;
      }
      /* no tab is chosen yet (the first read is on its way, or failed): nothing is opened, so no red edge */
      .panel.bare {
        border-top: 0;
      }
      /* under a chosen tab the red edge is the edge of what is said there */
      .panel:not(.bare) > .msg {
        border-top: 0;
      }

      /* how the week stands, and its main action on wide screens */
      .state {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px 24px;
        padding: 14px 16px 16px;
        border-top: 0;
      }
      .tablet .state,
      .desk .state {
        padding: 16px 24px 18px;
      }
      .state .txt {
        flex: 1 1 280px;
        display: grid;
        gap: 2px;
      }
      .state .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 8px;
      }
      .state .ic {
        color: var(--ef-ink);
      }
      /* a week gone by: the way further back, and forward again */
      .weeknav {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        margin: 0 -12px;
      }
      .weeknav .btn {
        gap: 4px;
      }

      .days {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 18px;
        margin-top: 20px;
      }
      .tablet .days {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 26px 16px;
        margin-top: 26px;
      }
      /* wide screens: the whole week in one row, so every open day shows without scrolling */
      .desk .days {
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 12px;
        margin-top: 26px;
      }
      .day {
        display: flex;
        flex-direction: column;
        min-width: 0;
        --day: var(--ef-linen);
        --on-day: var(--ef-on-linen);
      }
      .day.noted {
        --day: var(--ef-senf);
        --on-day: var(--ef-on-senf);
      }
      .day.past {
        --day: var(--ef-tab-done);
        --on-day: var(--ef-on-tab-done);
      }
      .day.past.noted {
        --day: color-mix(in srgb, var(--ef-senf) 45%, var(--ef-ground));
        --on-day: var(--ef-ink);
      }
      .day.now {
        --day: var(--ef-red);
        --on-day: var(--ef-on-red);
      }
      .day.over {
        outline: 3px dashed var(--ef-red);
        outline-offset: 6px;
      }
      .desk .day.over {
        outline-offset: 3px;
      }

      /* the tab of the day's card: all cards of a row start on one line, today's tab stands taller */
      .dtab {
        margin-top: 6px;
      }
      .desk .dtab {
        padding: 0 10px;
      }
      .day.now .dtab {
        height: 36px;
        margin-top: 0;
        font-size: 16px;
      }
      .day.past .dtab {
        text-decoration: line-through;
      }
      .day.free:not(.now) .dtab {
        background: transparent;
        color: var(--ef-ink-2);
        border: 2px dashed var(--ef-ink-2);
        border-bottom: 0;
      }
      .day.now .slot {
        border-color: var(--ef-red);
      }
      .day .entry {
        border-top-color: var(--day);
      }
      .day.past .notec {
        border-top-color: color-mix(in srgb, var(--ef-senf) 45%, var(--ef-ground));
      }

      /* a dish */
      .entry {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .entry + .entry {
        margin-top: 8px;
      }
      .media {
        display: block;
      }
      .entry-row {
        flex: 1;
        display: flex;
        align-items: flex-start;
        gap: 2px;
        padding: 10px 4px 12px 14px;
      }
      .entry-text {
        flex: 1;
        min-width: 0;
        min-height: 44px;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: start;
        gap: 4px;
        padding-top: 2px;
      }
      .entry-text .t3 {
        hyphens: auto;
        hyphenate-limit-chars: 16 5 5;
        -webkit-hyphenate-limit-before: 5;
        -webkit-hyphenate-limit-after: 5;
      }
      @media (hover: hover) {
        a.entry-text:hover .t3 {
          text-decoration: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
        .pick:hover,
        .empty .btn:hover {
          background: var(--ef-ground-2);
          color: var(--ef-ink);
        }
      }
      .facts span + span::before {
        content: " · ";
      }
      /* seven narrow cards: the name takes the full width, the menu sits beside the facts at the foot */
      .desk .day .entry-row {
        position: relative;
        display: block;
        padding: 10px 10px 4px;
      }
      .desk .day .entry-text {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding-top: 0;
      }
      .desk .day .entry-text .t3 {
        font-size: 17px;
      }
      /* time over servings in every one of the seven cards, so each card has the same foot */
      .desk .day .entry-text .facts {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 0 8px;
        min-height: 44px;
        margin-top: auto;
        padding: 4px 38px 0 0;
        font-size: 14px;
      }
      .desk .day .facts span + span::before {
        content: none;
      }
      .desk .day .entry-row .icon-btn {
        position: absolute;
        right: 0;
        bottom: 4px;
      }
      .entry[draggable="true"] {
        cursor: grab;
      }
      .entry.dragging {
        opacity: 0.4;
      }

      /* days gone by, small screens: one short line each */
      .phone .past .entry,
      .loose .entry {
        flex-direction: row;
        align-items: center;
      }
      .phone .past .media,
      .loose .media {
        width: 72px;
        flex: none;
        align-self: stretch;
      }
      .phone .past .entry-row {
        align-items: center;
        padding: 8px 4px 8px 12px;
      }
      .past .media {
        opacity: 0.7;
      }
      .past .entry-text .t3 {
        color: var(--ef-ink-2);
      }

      /* a note */
      .notec {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 14px;
      }
      .entry + .notec {
        margin-top: 8px;
      }
      .note-text {
        flex: 1;
        min-width: 0;
        min-height: 48px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        font-size: 17px;
        line-height: 1.3;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .tablet .notec.alone,
      .desk .notec.alone {
        flex: 1;
        flex-direction: column;
        align-items: stretch;
        padding: 14px 14px 10px 16px;
      }
      .tablet .alone .note-text,
      .desk .alone .note-text {
        flex: 1;
        align-items: flex-start;
        font-family: var(--ef-font-narrow);
        font-size: 22px;
        line-height: 1.2;
        font-weight: 750;
        font-stretch: 88%;
      }
      .tablet .alone .note-text .ic,
      .desk .alone .note-text .ic {
        margin-top: 4px;
      }
      .desk .notec.alone {
        padding: 12px 10px 6px;
      }
      .desk .alone .note-text {
        gap: 8px;
        font-size: 19px;
      }
      .desk .notec .btn {
        margin-left: -8px;
        padding: 0 8px;
      }
      .notec .btn {
        align-self: flex-start;
        margin-left: -12px;
      }

      /* an empty day */
      .empty {
        flex: 1;
        display: flex;
        min-width: 0;
        padding: 0;
      }
      .pick {
        flex: 1;
        min-height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 8px 12px;
        font-weight: 650;
        transition: background-color 0.15s, color 0.15s;
      }
      .empty .btn {
        border-left: 2px dashed var(--ef-ink-2);
        border-radius: 0;
        padding: 0 16px;
        color: var(--ef-ink-2);
      }
      .tablet .empty,
      .desk .empty {
        flex-direction: column;
        min-height: 220px;
      }
      .tablet .pick,
      .desk .pick {
        flex-direction: column;
      }
      .tablet .empty .btn,
      .desk .empty .btn {
        border-left: 0;
        border-top: 2px dashed var(--ef-ink-2);
        min-height: 48px;
      }
      .desk .pick {
        padding: 8px 6px;
        text-align: center;
      }

      /* dishes that are in the plan without a day: one green tab on one green edge, and below it one panel with a
         short line for each dish, the lines parted by rules (the rule above the first line hides under the edge) */
      .loose {
        display: flex;
        flex-direction: column;
        margin-top: 30px;
      }
      .loose ul {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
        gap: 0 16px;
        overflow: hidden;
      }
      .loose li {
        display: flex;
        min-width: 0;
        margin-top: -1px;
        border-top: 1px solid var(--ef-rule);
      }
      .loose .media efa-photo {
        height: 100%;
        min-height: 72px;
      }
      /* the name first; where the card is narrow, the two actions stand on a line of their own below it */
      .loose-row {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 4px;
        padding: 8px 4px 8px 12px;
      }
      .loose-row .entry-text {
        flex: 1 1 140px;
        align-content: center;
        padding-top: 0;
      }
      .loose-acts {
        display: flex;
        align-items: center;
        margin-left: auto;
      }
      .loose-acts .btn {
        padding: 0 8px;
      }

      /* while a week is on its way: the summary as a plate of its own lines, then the days */
      .state.wait .stub {
        display: inline-block;
        width: 55%;
        height: 0.8em;
        vertical-align: middle;
      }
      .state.wait .stub.short {
        width: 30%;
      }
      /* the line of facts lays out its parts as flex items: each plate keeps the height of a line of text */
      .state.wait .meta .stub {
        margin-block: calc((1.35em - 0.8em) / 2);
      }
      .state.wait .stub.long {
        width: 75%;
      }
      /* the summary wraps to three lines on the phone (dates, then what is missing); on wide screens its main
         button stands beside it */
      .state.wait .stub.btn-place {
        width: 240px;
        height: 56px;
        border-radius: 10px;
      }
      .days .skel {
        min-height: 96px;
      }
      .tablet .days .skel,
      .desk .days .skel {
        min-height: 250px;
      }
    `,
  ];

  protected updated(): void {
    // The tabs name the panel they open (an id cannot reach into their shadow root; the element can).
    const tabs = this.renderRoot.querySelector<EfaTabs>("efa-tabs");
    const panel = this.renderRoot.querySelector<HTMLElement>("[role=tabpanel]");
    if (tabs && tabs.panel !== panel) tabs.panel = panel;
    if (this.refocus) {
      this.refocus = false;
      const line = this.renderRoot.querySelector<HTMLElement>(".state .t3");
      if (line && !this.renderRoot.querySelector(".state .primary, .bar .primary")) {
        line.tabIndex = -1;
        line.focus({ preventScroll: true });
      }
    }
  }

  private get monday(): string {
    return this.chosen ?? store.thisMonday;
  }

  private choose(monday: string): void {
    this.chosen = monday === store.thisMonday ? null : monday;
    store.needWeek(monday);
  }

  private drop(to: string): void {
    const from = this.drag;
    this.drag = null;
    this.overDate = "";
    const entry = from && store.entry(from);
    if (!from || !entry || from.date === to) return;
    move(entry, from.date, to);
  }

  private entry(e: PlanEntry, date: string, ratio: string, sizes: string): TemplateResult {
    const { title } = titleParts(e.name);
    const board = ui.layout === "desk";
    // An entry that is on its way into the cookbook has no number yet: it shows, and takes taps a moment later.
    const page = e.id > 0 ? link({ name: "rezept", ref: own(e.id) }) : nothing;
    const time = minutes(store.cook(e.id)?.minutes);
    return html`<article
      class="card entry ${this.drag?.id === e.id && this.drag.date === date ? "dragging" : ""}"
      draggable=${board && e.id > 0 ? "true" : "false"}
      @dragstart=${(ev: DragEvent) => {
        this.drag = { id: e.id, date };
        ev.dataTransfer?.setData("text/plain", title);
        if (ev.dataTransfer) ev.dataTransfer.effectAllowed = "move";
      }}
      @dragend=${() => {
        this.drag = null;
        this.overDate = "";
      }}
    >
      <a class="media" href=${page} tabindex="-1" aria-hidden="true" draggable="false">
        <efa-photo .photo=${e.photo} ratio=${ratio} sizes=${sizes} label=${e.name}></efa-photo>
      </a>
      <div class="entry-row">
        <a class="entry-text" href=${page} draggable="false">
          <h3 class="t3"><efa-clamp ?reserve=${ui.layout === "tablet"} .lines=${board ? 3 : 2} .text=${title}></efa-clamp></h3>
          <p class="facts">${time ? html`<span>${time}</span>` : nothing}${e.servings ? html`<span>${servingsText(e.servings)}</span>` : nothing}</p>
        </a>
        <button class="icon-btn" aria-label=${t("entry_more", { title })} ?disabled=${e.id <= 0} @click=${() => ui.openSheet({ kind: "entry", id: e.id, date })}>${icon("more")}</button>
      </div>
    </article>`;
  }

  private day(d: PlanDay, today: string): TemplateResult {
    const phone = ui.layout === "phone";
    const past = d.date < today;
    const now = d.date === today;
    const name = dayName(d.date);
    const filled = d.entries.length > 0 || !!d.note;
    const board = ui.layout === "desk";
    const ratio = phone ? (past ? "1 / 1" : "16 / 9") : board ? "4 / 5" : "4 / 3";
    const sizes = phone ? (past ? "72px" : "100vw") : board ? "14vw" : "31vw";
    // On the board of seven the tab has room for the short name of the day only.
    const label = board ? dayShort(d.date) : name;
    const pick = (): void => ui.openSheet({ kind: "pick", date: d.date });
    const note = (): void => ui.openSheet({ kind: "note", date: d.date });
    return html`<section
      class="day ${past ? "past" : ""} ${now ? "now" : ""} ${filled ? "" : "free"} ${d.note && !d.entries.length ? "noted" : ""} ${this.overDate === d.date ? "over" : ""}"
      aria-label="${name}, ${dayMonth(d.date)}"
      @dragover=${(ev: DragEvent) => {
        if (!this.drag) return;
        ev.preventDefault();
        this.overDate = d.date;
      }}
      @drop=${(ev: DragEvent) => {
        ev.preventDefault();
        this.drop(d.date);
      }}
    >
      <h2 class="dtab">${now ? html`<b>${t("today")}</b> ${label}` : html`<b>${label}</b>`} ${dayMonth(d.date)}</h2>
      ${d.entries.map((e) => this.entry(e, d.date, ratio, sizes))}
      ${d.note
        ? html`<div class="card senf notec ${d.entries.length ? "" : "alone"}">
            <button class="note-text" aria-label=${t("note_edit", { note: d.note })} @click=${note}>${icon("note", "s")}<span>${d.note}</span></button>
            ${d.entries.length
              ? nothing
              : phone
                ? html`<button class="icon-btn" aria-label=${t("dish_for", { day: name })} @click=${pick}>${icon("plus")}</button>`
                : html`<button class="btn quiet small" aria-label=${t("dish_for", { day: name })} @click=${pick}>${t("pick_dish")}</button>`}
          </div>`
        : nothing}
      ${filled
        ? nothing
        : html`<div class="slot empty">
            <button class="pick" aria-label=${t("dish_for", { day: name })} @click=${pick}>${icon("plus")}<span>${t("pick_dish")}</span></button>
            <button class="btn quiet small" aria-label=${t("note_for", { day: name })} @click=${note}>${t("note_word")}</button>
          </div>`}
    </section>`;
  }

  /** Dishes in the plan that have no day. They show under every week, as long as there are any. */
  private loose(list: PlanEntry[]): TemplateResult {
    return html`<section class="loose" aria-label=${t("loose_title")}>
      <h2 class="dtab"><b>${t("loose_title")}</b></h2>
      <ul class="card">
        ${list.map((e) => {
          const { title } = titleParts(e.name);
          const page = link({ name: "rezept", ref: own(e.id) });
          return html`<li>
            <article class="entry">
              <a class="media" href=${page} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio="fill" sizes="72px" label=${e.name}></efa-photo></a>
              <div class="loose-row">
                <a class="entry-text" href=${page}><h3 class="t3"><efa-clamp .lines=${2} .text=${title}></efa-clamp></h3></a>
                <div class="loose-acts">
                  <button class="btn quiet small" aria-label=${t("loose_day_for", { title })} @click=${() => ui.openSheet({ kind: "plan", dish: { ref: own(e.id), title: e.name, photo: e.photo, servings: e.servings } })}>
                    ${t("loose_day")}
                  </button>
                  <button class="icon-btn" aria-label=${t("loose_remove", { title })} @click=${() => removeLoose(e)}>${icon("trash")}</button>
                </div>
              </div>
            </article>
          </li>`;
        })}
      </ul>
    </section>`;
  }

  render(): TemplateResult {
    const today = store.today;
    const first = store.thisMonday;
    const last = addDays(first, -7);
    const monday = this.monday;
    // The tabs stand once the current week is read; a week gone back to keeps them while it is read.
    const tabs = store.boardState() === "ready" || this.monday !== store.thisMonday;
    // Four tabs: a week gone by (the last one, or the one gone back to), this week and the two after it.
    const mondays = [monday < first ? monday : last, first, addDays(first, 7), addDays(first, 14)];
    const names = [mondays[0] === last ? t("week_last") : t("week_from", { date: dayMonth(mondays[0]) }), t("week_this"), t("week_next"), t("week_from", { date: dayMonth(mondays[3]) })];
    const weekState = store.boardState(monday);
    const pending = weekState === "ready" ? store.pending(monday) : [];
    const days = store.week(monday);
    const listed = !pending.length && days.some((d) => d.date >= today && d.entries.length);
    const inBar = pending.length > 0 && !ui.navTop;
    const loose = store.unscheduled;
    const put = (): void => {
      this.refocus = true;
      void toList(pending);
    };
    const panel =
      weekState === "ready"
        ? html`<div class="card state">
              <div class="txt">
                <p class="t3">${t("week_days_planned", { n: store.plannedDays(monday) })}</p>
                <p class="meta">
                  <span class="num">${weekRange(monday)}</span>
                  ${pending.length ? html`<span>${tn("week_missing", pending.length)}</span>` : nothing}
                  ${listed ? html`<span>${t("week_listed")}</span>${icon("check", "s")}` : nothing}
                </p>
              </div>
              ${monday < first
                ? html`<div class="weeknav">
                    <button class="btn quiet small" @click=${() => this.choose(addDays(monday, -7))}>${icon("back", "s")} ${t("week_before")}</button>
                    ${monday < last ? html`<button class="btn quiet small" @click=${() => this.choose(addDays(monday, 7))}>${t("week_after")} ${icon("right", "s")}</button>` : nothing}
                  </div>`
                : pending.length && ui.navTop
                  ? html`<button class="btn primary" @click=${put}>${t("to_list")}</button>`
                  : nothing}
            </div>
            <div class="days">${days.map((d) => this.day(d, today))}</div>
            ${loose.length ? this.loose(loose) : nothing}`
        : weekState === "error"
          ? failureCard(store.weekFailure(monday), "week_failed", () => (monday === first ? store.retry() : store.retryWeek(monday)))
          : html`${waiting()}
              <div class="card state wait" aria-hidden="true">
                <div class="txt">
                  <p class="t3"><span class="skel stub"></span></p>
                  <p class="meta"><span class="skel stub short"></span>${ui.layout === "phone" ? html`<span class="skel stub long"></span><span class="skel stub"></span>` : nothing}</p>
                </div>
                ${ui.navTop ? html`<span class="skel stub btn-place"></span>` : nothing}
              </div>
              <div class="days" aria-hidden="true">${Array.from({ length: 7 }, () => html`<div class="skel"></div>`)}</div>`;
    return html`<div class="page ${ui.layout} ${ui.navTop ? "top" : ""}" style=${inBar ? "--ef-bar-h: 81px" : ""}>
      <header class="field">
        <div class="field-in">
          <div class="word-row"><h1 class="word">${t("week_word")}</h1></div>
          ${tabs
            ? html`<efa-tabs
                fit
                label=${t("week_choose")}
                .options=${mondays.map((m, i) => ({ value: m, label: names[i], sub: store.weekState(m) === "ready" ? t("week_count", { n: store.plannedDays(m) }) : "" }))}
                .value=${monday}
                @change=${(e: CustomEvent<string>) => this.choose(e.detail)}
              ></efa-tabs>`
            : html`<div class="tabs wait" aria-hidden="true">${store.boardState() === "error" ? nothing : Array.from({ length: 4 }, () => html`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        <div class="panel ${tabs || weekState === "loading" || weekState === "idle" ? "" : "bare"}" role="tabpanel" aria-label="${names[mondays.indexOf(monday)]}, ${weekRange(monday)}" aria-busy=${weekState === "loading" || weekState === "idle" ? "true" : "false"}>${panel}</div>
      </div>
      ${inBar ? html`<div class="bar"><button class="btn primary block" @click=${put}>${t("to_list")}</button></div>` : nothing}
    </div>`;
  }
}
