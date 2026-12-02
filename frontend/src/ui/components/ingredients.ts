import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { describe, localNumber, quantity } from "../app/format";
import { Watch, type Ingredient } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { element } from "../define";

/** Amount for the narrow column, and what goes quietly after the name. The core has done the arithmetic. */
const lineOf = (i: Ingredient): { qty: string; note: string } => {
  const aside = i.note ? `(${i.note})` : "";
  if (i.amount !== null || i.unit) {
    const qty = quantity(i.amount, i.unit);
    // A free text instead of an amount ("nach Geschmack") goes after the name, so the amount column stays narrow.
    return i.amount === null && qty.length > 8 ? { qty: "", note: [qty, aside].filter(Boolean).join(" ") } : { qty, note: aside };
  }
  const d = describe(i.desc);
  return { qty: d.qty, note: [d.note, aside].filter(Boolean).join(" ") };
};

/** Ingredients, one ruled line each. A tap ticks one off (for this visit only). */
@element("efa-ingredients")
export class EfaIngredients extends LitElement {
  @property({ attribute: false }) lines: Ingredient[] = [];
  /** Name of the recipe the ticks belong to. */
  @property() of = "";
  @property({ type: Boolean, reflect: true }) large = false;
  /** New amounts are on their way: the old ones step back. */
  @property({ type: Boolean, reflect: true }) busy = false;

  constructor() {
    super();
    new Watch(this, ui);
  }

  static styles = [
    base,
    controls,
    css`
      ul {
        display: grid;
        grid-template-columns: 28px max-content minmax(0, 1fr);
        column-gap: 14px;
        border-bottom: 1px solid var(--ef-rule);
      }
      li,
      button {
        display: grid;
        grid-template-columns: subgrid;
        grid-column: 1 / -1;
      }
      li {
        border-top: 1px solid var(--ef-rule);
      }
      button {
        min-height: 52px;
        padding: 10px 0;
        align-items: center;
        font-size: 17px;
        line-height: 1.3;
      }
      :host([large]) button {
        min-height: 60px;
        font-size: 20px;
      }
      .q {
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        transition: opacity 0.15s;
      }
      :host([busy]) .q {
        opacity: 0.4;
      }
      .n {
        overflow-wrap: anywhere;
      }
      .note {
        color: var(--ef-ink-2);
      }
      /* the number that explains the rounding moves to the next line with its word, never alone */
      .note.calc {
        white-space: nowrap;
      }
      .gone {
        margin-left: 6px;
        font-family: var(--ef-font-narrow);
        font-size: 12px;
        font-weight: 700;
        font-stretch: 80%;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--ef-danger);
        white-space: nowrap;
      }
      .on .q,
      .on .n,
      .on .note {
        color: var(--ef-ink-2);
        text-decoration: line-through;
      }
    `,
  ];

  render(): TemplateResult {
    return html`<ul aria-busy=${this.busy ? "true" : "false"}>
      ${this.lines.map((i, index) => {
        const key = `${index}:${i.name}`;
        const on = ui.isChecked(this.of, key);
        const { qty, note } = lineOf(i);
        return html`<li>
          <button role="checkbox" aria-checked=${on ? "true" : "false"} class=${on ? "on" : ""} @click=${() => ui.toggleChecked(this.of, key)}>
            <span class="box">${on ? icon("check", "s") : nothing}</span>
            <span class="q">${qty}</span>
            <span class="n"
              >${i.name}${note ? html` <span class="note">${note}</span>` : nothing}${i.roundedFrom
                ? html` <span class="note calc">(${t("calculated", { n: localNumber(i.roundedFrom) })})</span>`
                : nothing}${i.missing ? html`<span class="gone">${t("missing_mark")}</span>` : nothing}</span
            >
          </button>
        </li>`;
      })}
    </ul>`;
  }
}
