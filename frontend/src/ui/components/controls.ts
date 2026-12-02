import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { Watch } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, surface } from "../styles";
import { t } from "../../i18n";
import { element } from "../define";

/** − 3 + */
@element("efa-stepper")
export class EfaStepper extends LitElement {
  @property({ type: Number }) value = 3;
  @property({ type: Number }) min = 1;
  @property({ type: Number }) max = 99;
  /** Name of the group for screen readers. */
  @property() label = "";
  /** Word after the number; empty shows the number alone. */
  @property() unit = "";
  /** Names of the two buttons for screen readers; empty says servings. */
  @property() less = "";
  @property() more = "";
  @property({ type: Boolean }) disabled = false;

  static styles = [
    base,
    css`
      :host {
        display: inline-block;
      }
      .stepper {
        display: inline-flex;
        align-items: center;
        border: 2px solid var(--ef-ink);
        border-radius: 10px;
      }
      button {
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
        border-radius: 8px;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        button:hover:not([disabled]) {
          background: color-mix(in srgb, var(--ef-ink) 9%, transparent);
        }
      }
      button[disabled] {
        opacity: 0.3;
        cursor: default;
      }
      /* The whole stepper disabled (a locked list): frame and buttons fade to 40%, the number stays readable. At its
         minimum or maximum only the button at the end fades. */
      .stepper.off {
        border-color: color-mix(in srgb, var(--ef-ink) 40%, transparent);
      }
      .stepper.off button[disabled] {
        opacity: 0.4;
      }
      output {
        min-width: 34px;
        padding: 0 4px;
        text-align: center;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
    `,
  ];

  private set(v: number): void {
    const value = Math.min(this.max, Math.max(this.min, v));
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(new CustomEvent<number>("change", { detail: value }));
  }

  render(): TemplateResult {
    return html`<div class="stepper ${this.disabled ? "off" : ""}" role="group" aria-label=${this.label || t("servings_label")}>
      <button aria-label=${this.less || t("servings_less")} ?disabled=${this.disabled || this.value <= this.min} @click=${() => this.set(this.value - 1)}>${icon("minus")}</button>
      <output aria-live="polite">${this.value}${this.unit ? html` ${this.unit}` : nothing}</output>
      <button aria-label=${this.more || t("servings_more")} ?disabled=${this.disabled || this.value >= this.max} @click=${() => this.set(this.value + 1)}>${icon("plus")}</button>
    </div>`;
  }
}

export interface SegOption {
  value: string;
  label: string;
}

/** Two or three choices in one ink frame; the chosen one is filled with ink. A choice, not a navigation. */
@element("efa-segmented")
export class EfaSegmented extends LitElement {
  @property({ attribute: false }) options: SegOption[] = [];
  @property() value = "";
  /** Name of the group for screen readers. */
  @property() label = "";
  @property({ type: Boolean }) disabled = false;

  static styles = [
    base,
    css`
      .seg {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        border: 2px solid var(--ef-ink);
        border-radius: 10px;
      }
      button {
        min-height: 44px;
        min-width: 0;
        padding: 4px 10px;
        display: grid;
        place-items: center;
        text-align: center;
        font-size: 15px;
        font-weight: 650;
        line-height: 1.2;
        transition: background-color 0.15s, color 0.15s;
      }
      button + button {
        border-left: 2px solid var(--ef-ink);
      }
      button:first-child {
        border-radius: 7px 0 0 7px;
      }
      button:last-child {
        border-radius: 0 7px 7px 0;
      }
      @media (hover: hover) {
        button:hover:not([aria-pressed="true"]):not([disabled]) {
          background: color-mix(in srgb, var(--ef-ink) 9%, transparent);
        }
      }
      button[aria-pressed="true"] {
        background: var(--ef-ink);
        color: var(--ef-card);
      }
      button[disabled] {
        cursor: default;
      }
    `,
  ];

  private pick(value: string): void {
    if (value === this.value || this.disabled) return;
    this.value = value;
    this.dispatchEvent(new CustomEvent<string>("change", { detail: value }));
  }

  render(): TemplateResult {
    return html`<div class="seg" role="group" aria-label=${this.label}>
      ${this.options.map((o) => html`<button aria-pressed=${o.value === this.value ? "true" : "false"} ?disabled=${this.disabled} @click=${() => this.pick(o.value)}>${o.label}</button>`)}
    </div>`;
  }
}

export interface TabOption {
  value: string;
  label: string;
  /** A second, quiet word: a count. */
  sub?: string;
  /** A tab set apart from its row (what is hidden): no plate, a dashed outline; its state shows in form, not colour. */
  aside?: boolean;
}

/**
 * Tab row for the header area of a view; the selected tab is taller.
 * Arrow keys move between them. Whatever sits in the slot joins the row at its end.
 * With `fit` the tabs of a narrow screen are as wide as their words need and share what is left, so four of them
 * fit where words differ in length. With `scrolling` a long row keeps every tab as wide as its words and scrolls
 * sideways to the edges of the screen; `ground` gives the tabs the green of the field, for a row on the ground.
 */
@element("efa-tabs")
export class EfaTabs extends LitElement {
  @property({ attribute: false }) options: TabOption[] = [];
  @property() value = "";
  @property() label = "";
  @property({ type: Boolean }) fit = false;
  @property({ type: Boolean }) scrolling = false;
  @property({ type: Boolean }) ground = false;
  /** The panel the chosen tab opens. It lies outside this shadow root, where an id cannot reach. */
  @property({ attribute: false }) panel: Element | null = null;

  constructor() {
    super();
    new Watch(this, ui);
  }

  protected updated(): void {
    if (this.scrolling) this.reveal();
    // aria-controls by reference to the element, where the browser knows it (an older one keeps the panel's own name).
    for (const tab of this.renderRoot.querySelectorAll<HTMLElement & { ariaControlsElements?: Element[] | null }>("[role=tab]")) {
      if (!("ariaControlsElements" in tab)) return;
      tab.ariaControlsElements = tab.getAttribute("aria-selected") === "true" && this.panel ? [this.panel] : null;
    }
  }

  static styles = [
    base,
    surface,
    css`
      [role="tablist"] {
        display: contents;
      }
      .tab {
        cursor: pointer;
      }
      .sub {
        font-size: 13px;
        font-weight: 550;
        font-stretch: 100%;
      }
      .tab.on .sub {
        font-size: 14px;
      }
      /* Small screens: label and count stand above each other. */
      .phone .two {
        --tab-h: 52px;
        --tab-on-h: 62px;
      }
      .phone .two .tab {
        flex-direction: column;
        gap: 1px;
      }
      .phone.fit .tabs {
        display: flex;
        align-items: flex-end;
      }
      .phone.fit .tab {
        flex: 1 1 auto;
      }
      /* Wide screens: tabs keep their own width at the left, the slot goes to the right end. */
      .tablet .tabs,
      .desk .tabs {
        display: flex;
        align-items: flex-end;
      }
      .tablet .tab,
      .desk .tab {
        flex: none;
        min-width: 156px;
        padding: 0 18px;
        gap: 10px;
      }
      .tablet ::slotted(*),
      .desk ::slotted(*) {
        margin-left: auto;
      }
      /* A long row: every tab as wide as its words, the row scrolls sideways and reaches the edges of the screen. */
      .scroll .tabs {
        display: flex;
        align-items: flex-end;
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        margin: 0 calc(-1 * var(--ef-gr)) 0 calc(-1 * var(--ef-gl));
        padding: 6px var(--ef-gr) 0 var(--ef-gl);
        min-height: calc(var(--tab-on-h) + 6px);
      }
      .scroll .tabs::-webkit-scrollbar {
        display: none;
      }
      .scroll .tab,
      .tablet .scroll .tab,
      .desk .scroll .tab {
        flex: none;
        min-width: 0;
        padding: 0 14px;
        gap: 8px;
      }
      .ground .tab {
        background: var(--ef-linen);
        color: var(--ef-on-linen);
      }
      .ground .tab.on {
        background: var(--ef-red);
        color: var(--ef-on-red);
      }
      .ground .tab:focus-visible {
        outline-color: var(--ef-ink);
      }
      .ground .tab.aside:not(.on) {
        background: transparent;
        color: var(--ef-ink);
        border: 2px dashed var(--ef-ink-2);
        border-bottom: 0;
      }
    `,
  ];

  /** Brings the chosen tab fully into the visible part of a row that scrolls. */
  private reveal(): void {
    const row = this.renderRoot.querySelector<HTMLElement>(".tabs");
    const on = row?.querySelector<HTMLElement>(".tab.on");
    if (!row || !on) return;
    const r = row.getBoundingClientRect();
    const t = on.getBoundingClientRect();
    const pad = 16;
    if (t.left < r.left + pad) row.scrollLeft -= r.left + pad - t.left;
    else if (t.right > r.right - pad) row.scrollLeft += t.right - (r.right - pad);
  }

  private pick(value: string): void {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(new CustomEvent<string>("change", { detail: value }));
  }

  private onKey(e: KeyboardEvent): void {
    const len = this.options.length;
    const i = this.options.findIndex((o) => o.value === this.value);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % len;
    else if (e.key === "ArrowLeft") n = (i - 1 + len) % len;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = len - 1;
    else return;
    e.preventDefault();
    this.pick(this.options[n].value);
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
  }

  render(): TemplateResult {
    const two = !this.scrolling && this.options.some((o) => o.sub);
    return html`<div class="${ui.layout} ${this.fit ? "fit" : ""} ${this.scrolling ? "scroll" : ""} ${this.ground ? "ground" : ""}">
      <div class="tabs ${two ? "two" : ""}">
        <div role="tablist" aria-label=${this.label} @keydown=${this.onKey}>
          ${this.options.map((o) => {
            const on = o.value === this.value;
            return html`<button role="tab" class="tab ${on ? "on" : ""} ${o.aside ? "aside" : ""}" aria-selected=${on ? "true" : "false"} tabindex=${on ? "0" : "-1"} @click=${() => this.pick(o.value)}>
              <span>${o.label}</span> ${o.sub ? html`<span class="sub">${o.sub}</span>` : nothing}
            </button>`;
          })}
        </div>
        <slot></slot>
      </div>
    </div>`;
  }
}
