import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { move, plan } from "../app/actions";
import { addDays, dayMonth, dayShort, isPlanDay, shortTitle, startServings, weekDays } from "../app/format";
import { SERVINGS_MAX, SERVINGS_MIN, Watch, store } from "../app/store";
import { ui, type Dish } from "../app/ui";
import "../components/clamp";
import "../components/controls";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** "Einplanen" and "Verschieben": the days of this and the next week; one tap decides. Moving also takes any date. */
@element("efa-sheet-plan")
export class SheetPlan extends LitElement {
  @property({ attribute: false }) dish!: Dish;
  /** Set when a planned dish moves: the entry it is now. */
  @property({ attribute: false }) from: { id: number; date: string } | null = null;
  /** Servings chosen here; 0 while the stepper was not touched. */
  @state() private servings = 0;
  @state() private other = "";
  @state() private wrong: "" | "invalid" | "same" = "";

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      .days {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      /* a day as a place for the dish: framed when something stands there, dashed while free */
      .day {
        min-height: 64px;
        min-width: 0;
        padding: 9px 12px;
        border-radius: 10px;
        border: 2px solid var(--ef-ink);
        display: grid;
        gap: 2px;
        align-content: center;
        transition: background-color 0.15s;
      }
      .day.free {
        border-style: dashed;
        border-color: var(--ef-ink-2);
      }
      .day.now {
        border-color: var(--ef-red);
      }
      @media (hover: hover) {
        .day:hover:not([disabled]) {
          background: var(--ef-card-2);
        }
      }
      .day[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      .dn {
        font-family: var(--ef-font-narrow);
        font-size: 17px;
        line-height: 1.2;
        font-weight: 700;
        font-stretch: 85%;
      }
      .dn span {
        font-family: var(--ef-font);
        font-weight: 450;
        font-stretch: 100%;
        color: var(--ef-ink-2);
      }
      .what {
        font-size: 14px;
        line-height: 1.3;
        color: var(--ef-ink-2);
      }
      /* any other day: a date and the one button that moves */
      .date {
        display: flex;
        gap: 8px;
      }
      .date .input {
        position: relative;
        flex: 1;
        min-width: 0;
      }
      .date input {
        min-width: 0;
        font-variant-numeric: tabular-nums;
      }
      /* The field keeps the browser's own date control, but shows the drawn calendar in front: the browser's own
         symbol is made invisible and laid over the drawn one, so a tap there still opens the calendar (48 px wide,
         as high as the field). Safari on the iPhone draws no symbol; there the whole field opens it. */
      .date .input .ic {
        position: absolute;
        left: 14px;
        top: 50%;
        margin-top: -12px;
        pointer-events: none;
      }
      .date .input input {
        position: relative;
        align-self: stretch;
        height: auto;
        margin-left: -14px;
        padding-left: 48px;
      }
      .date input::-webkit-calendar-picker-indicator {
        position: absolute;
        left: 0;
        top: 0;
        width: 48px;
        height: 100%;
        margin: 0;
        padding: 0;
        opacity: 0;
        cursor: pointer;
      }
      .date .btn {
        min-height: 52px;
      }
      /* Brought into view below the field, the sentence keeps the room of the sheet's foot (and of the home indicator). */
      .error {
        scroll-margin-bottom: calc(22px + var(--ef-safe-bottom));
      }
    `,
  ];

  protected updated(): void {
    // What is wrong with the date stands below the field: bring it into view.
    if (this.wrong) this.renderRoot.querySelector(".error")?.scrollIntoView({ block: "nearest" });
  }

  private choose(date: string): void {
    const from = this.from;
    if (from) {
      const entry = store.entry(from);
      ui.closeSheet();
      if (entry) move(entry, from.date, date);
      return;
    }
    ui.closeSheet();
    plan(this.dish, date, this.servings || null);
  }

  /** "Anderes Datum": any day the plan can hold. */
  private submit(e: Event): void {
    e.preventDefault();
    const date = this.other;
    if (!isPlanDay(date)) this.wrong = "invalid";
    else if (date === this.from?.date || (this.from && store.entry({ id: this.from.id, date }))) this.wrong = "same";
    else this.choose(date);
  }

  private day(date: string, id: number | null): TemplateResult {
    const d = store.day(date);
    const today = store.today;
    const same = id !== null && d.entries.some((e) => e.id === id);
    const here = this.from?.date === date;
    const free = !d.entries.length && !d.note;
    const what = here
      ? t("here_now")
      : same
        ? t("planned_lc")
        : d.entries.length
          ? html`<efa-clamp .lines=${1} .text=${shortTitle(d.entries[0].name)}></efa-clamp>`
          : d.note
            ? html`<efa-clamp .lines=${1} .text=${d.note}></efa-clamp>`
            : t("free_lc");
    return html`<button class="day ${free ? "free" : ""} ${date === today ? "now" : ""}" ?disabled=${same || here} @click=${() => this.choose(date)}>
      <span class="dn">${date === today ? t("today") : dayShort(date)} <span>${dayMonth(date)}</span></span>
      <span class="what">${what}</span>
    </button>`;
  }

  render(): TemplateResult {
    const ref = store.resolve(this.dish.ref);
    const id = ref.kind === "own" ? ref.id : null;
    const today = store.today;
    const monday = store.thisMonday;
    const rest = weekDays(monday).filter((d) => d >= today);
    const next = weekDays(addDays(monday, 7));
    const start = this.dish.servings ?? (id !== null ? startServings(store.cook(id)?.yields, store.defaultServings) : null);
    return html`
      ${this.from || start === null
        ? nothing
        : html`<div class="line">
            <span>${t("servings_label")}</span>
            <efa-stepper .value=${this.servings || start} .min=${SERVINGS_MIN} .max=${SERVINGS_MAX} @change=${(e: CustomEvent<number>) => (this.servings = e.detail)}></efa-stepper>
          </div>`}
      <h3 class="sec">${t("week_this")}</h3>
      <div class="days">${rest.map((d) => this.day(d, id))}</div>
      <h3 class="sec">${t("next_week")}</h3>
      <div class="days">${next.map((d) => this.day(d, id))}</div>
      ${this.from
        ? html`<h3 class="sec">${t("other_date")}</h3>
            <form class="date" novalidate @submit=${this.submit}>
              <label class="input ${this.wrong ? "bad" : ""}">
                ${icon("calendar")}
                <input
                  id="move-date"
                  type="date"
                  min="2000-01-01"
                  max="2100-12-31"
                  aria-label=${t("date_label")}
                  aria-invalid=${this.wrong ? "true" : "false"}
                  aria-describedby=${this.wrong ? "move-date-error" : nothing}
                  .value=${this.other}
                  @input=${(e: Event) => {
                    this.other = (e.target as HTMLInputElement).value;
                    this.wrong = "";
                  }}
                />
              </label>
              <button class="btn secondary" type="submit">${t("move_go")}</button>
            </form>
            ${this.wrong ? html`<p class="error" id="move-date-error" role="alert">${icon("x", "s")}<span>${t(this.wrong === "same" ? "date_same" : "date_invalid")}</span></p>` : nothing}`
        : nothing}
    `;
  }
}
