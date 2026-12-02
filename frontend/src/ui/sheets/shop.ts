import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { picnic } from "../app/picnic";
import { moveAisle, notInCart, removeItem, updateAmount } from "../app/shop-actions";
import { Watch, aisleName, inCart, store } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** The longest amount the core takes. */
const AMOUNT_MAX = 60;

const findItem = (id: number) => store.shop?.items.find((i) => i.item_id === id);

/**
 * What can be done with an entry of the shopping list: its amount (the name stays; the same name counts together),
 * its aisle, "Ist nicht im Warenkorb" for an entry that is maybe in the cart, and taking it off the list.
 */
@element("efa-sheet-shop-item")
export class SheetShopItem extends LitElement {
  @property({ type: Number }) item = 0;
  /** The amount as typed; null until the user types (the field shows the amount of the list). */
  @state() private typed: string | null = null;
  /** The amount the field showed when the user began to type: what the change is based on (`expect`). */
  private seen: string | null = null;
  @state() private saving = false;
  /** One sentence at the field: the core refused, or the entry was changed meanwhile. */
  @state() private said = "";

  constructor() {
    super();
    new Watch(this, store, picnic);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      form {
        display: grid;
        gap: 10px;
        margin-top: 4px;
      }
      label.cap {
        font-size: 17px;
        font-weight: 600;
      }
      .amount {
        display: flex;
        gap: 10px;
        align-items: stretch;
      }
      .amount .input {
        flex: 1;
        min-width: 0;
      }
      .amount .btn {
        flex: none;
      }
      .note {
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .error {
        margin-top: 0;
      }
      .acts {
        margin-top: 18px;
      }
      .maybe {
        margin-top: 18px;
        font-size: 15px;
        line-height: 1.45;
        color: var(--ef-ink-2);
      }
    `,
  ];

  protected updated(): void {
    // Gone from the list (ticked, taken off, or on another device), or into the cart: nothing is left to do here.
    const item = findItem(this.item);
    if (!item || inCart(item)) ui.closeSheet();
  }

  private async save(e: Event): Promise<void> {
    e.preventDefault();
    const item = findItem(this.item);
    if (!item || this.saving) return;
    const text = (this.typed ?? item.description).replace(/\s+/g, " ").trim();
    if ([...text].length > AMOUNT_MAX) {
      this.said = t("shop_invalid_amount");
      return;
    }
    if (text === item.description) {
      ui.closeSheet();
      return;
    }
    this.saving = true;
    this.said = "";
    let current: string | null = null;
    const said = await updateAmount(item, text, this.seen ?? undefined, (now) => (current = now ?? null));
    this.saving = false;
    if (said === null) ui.closeSheet();
    else {
      this.said = said;
      // The sentence told what the list holds now: the next save is based on that (without it, on the amount at
      // the next keystroke).
      this.seen = current;
      void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLInputElement>("#shop-amount")?.focus());
    }
  }

  render(): TemplateResult {
    const item = findItem(this.item);
    if (!item) return html``;
    const value = this.typed ?? item.description;
    const dept = store.shop?.departments.find((d) => d.key === item.department);
    return html`
      <form @submit=${(e: Event) => this.save(e)}>
        <label class="cap" for="shop-amount">${t("shop_amount_label")}</label>
        <div class="amount">
          <span class="input ${this.said ? "bad" : ""}">
            <input
              id="shop-amount"
              type="text"
              inputmode="text"
              enterkeyhint="done"
              autocomplete="off"
              .value=${value}
              aria-invalid=${this.said ? "true" : "false"}
              aria-describedby=${this.said ? "shop-amount-error" : "shop-amount-hint"}
              @input=${(e: Event) => {
                if (this.seen === null) this.seen = item.description;
                this.typed = (e.target as HTMLInputElement).value;
                this.said = "";
              }}
            />
          </span>
          <button class="btn primary" type="submit" ?disabled=${this.saving}>${this.saving ? t("saving") : t("save")}</button>
        </div>
        ${this.said ? html`<p class="error" id="shop-amount-error" role="alert">${icon("x", "s")}<span>${this.said}</span></p>` : html`<p class="note" id="shop-amount-hint">${t("shop_amount_hint")}</p>`}
      </form>
      <div class="acts">
        <button class="act" @click=${() => ui.openSheet({ kind: "shop-aisle", id: item.item_id })}>
          ${icon("aisle")} <span class="grow">${t("shop_department")}</span> <span class="meta">${dept ? aisleName(dept.name) : ""}</span>
        </button>
        ${item.sent_uncertain
          ? html`<button
              class="act"
              ?disabled=${!!picnic.sending}
              @click=${() => {
                ui.closeSheet();
                notInCart(item);
              }}
            >
              ${icon("basket")} ${t("shop_not_in_cart")}
            </button>`
          : nothing}
        <button
          class="act danger"
          @click=${() => {
            ui.closeSheet();
            removeItem(item);
          }}
        >
          ${icon("trash")} ${t("shop_remove")}
        </button>
      </div>
      ${item.sent_uncertain ? html`<p class="maybe">${t("shop_maybe")}</p>` : nothing}
    `;
  }
}

/** The aisle of an entry: one choice of all aisles, in the order of the shop. */
@element("efa-sheet-shop-aisle")
export class SheetShopAisle extends LitElement {
  @property({ type: Number }) item = 0;

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      [role="radio"] {
        width: 100%;
        min-height: 52px;
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 17px;
        border-top: 1px solid var(--ef-rule);
        transition: background-color 0.15s;
      }
      li:first-child [role="radio"] {
        border-top: 0;
      }
      @media (hover: hover) {
        [role="radio"]:hover {
          background: var(--ef-card-2);
        }
      }
      .dot {
        width: 24px;
        height: 24px;
        flex: none;
        border: 2px solid var(--ef-ink);
        border-radius: 50%;
        display: grid;
        place-items: center;
      }
      [aria-checked="true"] .dot::after {
        content: "";
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--ef-ink);
      }
      [aria-checked="true"] {
        font-weight: 650;
      }
    `,
  ];

  protected updated(): void {
    if (!findItem(this.item)) ui.closeSheet();
  }

  private pick(key: string): void {
    const item = findItem(this.item);
    ui.closeSheet();
    if (item) moveAisle(item, key);
  }

  private onKey(e: KeyboardEvent): void {
    const radios = [...this.renderRoot.querySelectorAll<HTMLElement>('[role="radio"]')];
    const at = radios.indexOf(e.target as HTMLElement);
    if (at < 0) return;
    let n = at;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (at + 1) % radios.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (at - 1 + radios.length) % radios.length;
    else return;
    e.preventDefault();
    radios[n].focus();
  }

  render(): TemplateResult {
    const item = findItem(this.item);
    const shop = store.shop;
    if (!item || !shop) return html``;
    // An aisle the list does not know any more counts as the last one ("Sonstiges"), as on the list.
    const current = shop.departments.some((d) => d.key === item.department) ? item.department : shop.departments[shop.departments.length - 1]?.key;
    return html`<ul role="radiogroup" aria-label=${t("shop_department_title")} @keydown=${this.onKey}>
      ${shop.departments.map((d) => {
        const on = d.key === current;
        return html`<li>
          <button role="radio" aria-checked=${on ? "true" : "false"} tabindex=${on ? "0" : "-1"} @click=${() => this.pick(d.key)}>
            <span class="dot" aria-hidden="true"></span>${aisleName(d.name)}
          </button>
        </li>`;
      })}
    </ul>`;
  }
}
