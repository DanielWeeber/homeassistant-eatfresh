import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { failText, failureOf, type Failure } from "../api/errors";
import type { WsPicnicHit, WsPicnicProduct, WsShopItem } from "../api/types";
import { QUERY_MAX, REST_MAX, euro, localQty, picnic, sumText } from "../app/picnic";
import { Watch, inCart, store } from "../app/store";
import { ui } from "../app/ui";
import { waiting } from "../components/blocks";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

const findItem = (id: number): WsShopItem | undefined => store.shop?.items.find((i) => i.item_id === id);
/** "1 kg · 1,49 €" */
const packAndPrice = (p: WsPicnicProduct): string => [p.unit_quantity ?? "", p.price === null ? "" : euro(p.price)].filter(Boolean).join(" · ");

/**
 * The Picnic product of an ingredient: what is remembered (and forgetting it), a search that runs only on a tap on
 * "Suchen" or on Enter, never while typing, the hits to choose from, the smaller pack for the rest, and "Nie bei
 * Picnic kaufen". With `small` the same sheet chooses the smaller pack.
 */
@element("efa-sheet-picnic-product")
export class SheetPicnicProduct extends LitElement {
  @property({ type: Number }) item = 0;
  @property({ type: Boolean }) small = false;
  /** The search text as typed; null until the user types (the field shows the name of the ingredient). */
  @state() private typed: string | null = null;
  @state() private phase: "idle" | "loading" | "done" | "error" = "idle";
  @state() private hits: WsPicnicHit[] = [];
  @state() private failure: Failure | null = null;
  /** Number of the search on its way: a late answer of an older one is dropped. */
  private seq = 0;

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      .sec:first-child {
        margin-top: 2px;
      }
      /* what is remembered: the product, and the one way to let go of it */
      .kept {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 60px;
        padding: 8px 0;
        border-top: 1px solid var(--ef-rule);
        border-bottom: 1px solid var(--ef-rule);
      }
      .kept .btn {
        flex: none;
        margin-right: -12px;
      }
      .pn {
        font-size: 17px;
        line-height: 1.3;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .meta {
        font-variant-numeric: tabular-nums;
      }
      form {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        margin-top: 22px;
      }
      form:first-child {
        margin-top: 4px;
      }
      label.cap {
        font-size: 17px;
        font-weight: 600;
      }
      .find {
        display: flex;
        gap: 10px;
        align-items: stretch;
      }
      .find .input {
        flex: 1;
        min-width: 0;
      }
      .find .btn {
        flex: none;
      }
      .btn[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }
      .input.off {
        opacity: 0.4;
      }
      .note {
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .error {
        margin-top: 0;
      }
      /* the hits: one choice, as the aisle of an entry; one tap remembers the product and closes the sheet */
      .hits {
        margin-top: 14px;
      }
      .hit {
        width: 100%;
        min-height: 64px;
        padding: 9px 0;
        display: flex;
        align-items: center;
        gap: 14px;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .hit:hover {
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
      [aria-checked="true"] .pn {
        font-weight: 700;
      }
      .hit .price {
        flex: none;
        font-size: 16px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .mark {
        color: var(--ef-ink);
        font-weight: 650;
      }
      .wait {
        margin-top: 14px;
      }
      .skel {
        height: 22px;
        margin: 20px 0;
        background: var(--ef-card-2);
      }
      .skel:nth-child(2n) {
        width: 72%;
      }
      .acts {
        margin-top: 22px;
        border-bottom: 1px solid var(--ef-rule);
      }
      .rest {
        margin: 0 0 12px;
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    // The same sheet now chooses the other product (the smaller pack): the search starts fresh.
    if (changed.has("small") || changed.has("item")) {
      this.seq += 1;
      this.typed = null;
      this.phase = "idle";
      this.hits = [];
      this.failure = null;
    }
  }

  protected updated(changed: PropertyValues<this>): void {
    // Gone from the list, or in the cart meanwhile: nothing is left to choose here.
    const item = findItem(this.item);
    if (!item || inCart(item) || item.sent_uncertain || (this.small && !item.product)) {
      ui.closeSheet();
      return;
    }
    // The row that led to the smaller pack is gone with the change: the focus goes on to the search field (or the
    // first step there is), so that it stays inside the sheet.
    if (changed.has("small") && changed.get("small") !== undefined) {
      const field = this.renderRoot.querySelector<HTMLInputElement>("#picnic-query");
      (field && !field.disabled ? field : this.renderRoot.querySelector<HTMLElement>("button:not([disabled])"))?.focus();
    }
  }

  private queryOf(item: WsShopItem): string {
    return this.typed ?? item.name.slice(0, QUERY_MAX);
  }

  /** Searches Picnic. Only ever called from a tap on "Suchen" or from Enter in the field. */
  private async search(e: Event): Promise<void> {
    e.preventDefault();
    const item = findItem(this.item);
    if (!item || !store.shop?.picnic.search || this.phase === "loading") return;
    const query = this.queryOf(item).replace(/\s+/g, " ").trim().slice(0, QUERY_MAX);
    if (!query) return;
    const seq = ++this.seq;
    this.phase = "loading";
    this.failure = null;
    // For a smaller pack the core marks the hits that cover the rest.
    const rest = this.small ? (item.rest ?? "").trim().slice(0, REST_MAX) : "";
    const main = this.small ? (item.product?.unit_quantity ?? "").trim().slice(0, REST_MAX) : "";
    try {
      const hits = await store.api.picnicSearch(query, rest || null, main || null);
      if (seq !== this.seq) return;
      // Hits that cover the rest come first, otherwise in the order of Picnic.
      this.hits = this.small ? [...hits.filter((h) => h.fits_rest), ...hits.filter((h) => !h.fits_rest)] : hits;
      this.phase = "done";
    } catch (err) {
      if (seq !== this.seq) return;
      this.failure = failureOf(err);
      this.phase = "error";
    }
  }

  private choose(item: WsShopItem, hit: WsPicnicHit): void {
    const product: WsPicnicProduct = { id: hit.id, name: hit.name, unit_quantity: hit.unit_quantity ?? null, price: hit.price ?? null };
    ui.closeSheet();
    if (this.small) void picnic.mapSmall(item, product);
    else void picnic.map(item, product);
  }

  /** Arrow keys move between the hits, as in the sheet of the aisle; Space or Enter chooses. */
  private onHitKey(e: KeyboardEvent): void {
    const radios = [...this.renderRoot.querySelectorAll<HTMLElement>('.hits [role="radio"]')];
    const at = radios.indexOf(e.target as HTMLElement);
    if (at < 0) return;
    let n = at;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (at + 1) % radios.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (at - 1 + radios.length) % radios.length;
    else return;
    e.preventDefault();
    radios[n].focus();
  }

  private kept(product: WsPicnicProduct, label: string, word: string, run: () => void): TemplateResult {
    return html`<div class="kept">
      <span class="txt"><span class="pn">${product.name}</span>${packAndPrice(product) ? html`<span class="meta">${packAndPrice(product)}</span>` : nothing}</span>
      <button class="btn quiet small" aria-label=${label} @click=${run}>${word}</button>
    </div>`;
  }

  render(): TemplateResult {
    const item = findItem(this.item);
    const shop = store.shop;
    if (!item || !shop) return html``;
    const canSearch = shop.picnic.available && shop.picnic.search;
    const query = this.queryOf(item);
    const current = this.small ? item.small : item.product;
    const close = (run: () => void) => () => {
      ui.closeSheet();
      run();
    };
    const hint = !canSearch
      ? html`<p class="note" id="picnic-query-hint">${t(shop.picnic.available ? "picnic_no_search" : "picnic_off_hint")}</p>`
      : this.phase === "error"
        ? html`<p class="error" id="picnic-query-hint" role="alert">${icon("x", "s")}<span>${failText(this.failure, "picnic_search_failed")}</span></p>`
        : this.phase === "done" && !this.hits.length
          ? html`<p class="note" id="picnic-query-hint" role="status">${t("picnic_search_none")}</p>`
          : this.phase === "idle"
            ? html`<p class="note" id="picnic-query-hint">${this.small && item.rest ? t("picnic_small_hint", { rest: localQty(item.rest) }) : t("picnic_search_hint")}</p>`
            : nothing;
    return html`
      ${current
        ? html`<h3 class="sec">${t("picnic_remembered")}</h3>
            ${this.small
              ? this.kept(
                  current,
                  t("picnic_small_remove_for", { name: item.name }),
                  t("picnic_small_remove"),
                  close(() => void picnic.mapSmall(item, null)),
                )
              : this.kept(
                  current,
                  t("picnic_forget_for", { name: item.name }),
                  t("picnic_forget"),
                  close(() => void picnic.unmap(item)),
                )}`
        : nothing}
      <form @submit=${(e: Event) => this.search(e)}>
        <label class="cap" for="picnic-query">${t("picnic_search_label")}</label>
        <div class="find">
          <span class="input ${canSearch ? "" : "off"}">
            ${icon("search")}
            <input
              id="picnic-query"
              type="text"
              inputmode="search"
              enterkeyhint="search"
              autocomplete="off"
              maxlength=${QUERY_MAX}
              .value=${query}
              ?disabled=${!canSearch}
              aria-describedby="picnic-query-hint"
              @input=${(e: Event) => {
                // Typing only changes the text: the search waits for "Suchen" or Enter.
                this.typed = (e.target as HTMLInputElement).value;
              }}
            />
          </span>
          <!-- While a search runs the button stays in place for the keyboard (aria-disabled): a disabled button would drop the focus out of the sheet. -->
          <button class="btn primary" type="submit" ?disabled=${!canSearch || !query.trim()} aria-disabled=${this.phase === "loading" ? "true" : "false"}>${this.phase === "loading" ? t("picnic_searching") : t("picnic_search")}</button>
        </div>
        ${hint}
      </form>
      ${this.phase === "loading"
        ? html`<div class="wait" aria-busy="true">
            ${waiting()}
            <div aria-hidden="true">${Array.from({ length: 3 }, () => html`<div class="skel"></div>`)}</div>
          </div>`
        : nothing}
      ${this.phase === "done" && this.hits.length
        ? html`<ul class="rows hits" role="radiogroup" aria-label=${t("picnic_hits_label")} @keydown=${this.onHitKey}>
            ${this.hits.map((h, i) => {
              const is = current?.id === h.id;
              const pack = h.unit_quantity ?? "";
              const mark = h.fits_rest ? t("picnic_fits_rest") : "";
              // The remembered product is the one in the tab order; without it the first hit.
              const tab = is || (i === 0 && !this.hits.some((x) => x.id === current?.id));
              return html`<li>
                <button class="hit" role="radio" aria-checked=${is ? "true" : "false"} tabindex=${tab ? "0" : "-1"} @click=${() => this.choose(item, h)}>
                  <span class="dot" aria-hidden="true"></span>
                  <span class="txt">
                    <span class="pn">${h.name}</span>
                    ${pack || mark ? html`<span class="meta">${pack}${pack && mark ? " · " : ""}${mark ? html`<span class="mark">${mark}</span>` : nothing}</span>` : nothing}
                  </span>
                  <span class="price">${h.price === null || h.price === undefined ? t("picnic_no_price") : euro(h.price)}</span>
                </button>
              </li>`;
            })}
          </ul>`
        : nothing}
      ${this.small
        ? nothing
        : html`<div class="acts">
            ${item.product && (item.small || item.rest)
              ? html`<button class="act" @click=${() => ui.openSheet({ kind: "picnic-product", id: item.item_id, small: true })}>
                  ${icon("basket")}
                  <span class="grow">${item.small ? t("picnic_small_tag") : t("picnic_small_search")}</span>
                  <span class="meta">${item.small ? item.small.name : item.rest ? t("picnic_small_rest", { rest: localQty(item.rest) }) : ""}</span>
                </button>`
              : nothing}
            <button class="act" @click=${close(() => void picnic.skip(item, true))}>${icon("hide")} ${t("picnic_never")}</button>
          </div>`}
    `;
  }
}

/** The one question before products go into the Picnic cart: how many, what they cost about, and that nothing is ordered. */
@element("efa-sheet-picnic-send")
export class SheetPicnicSend extends LitElement {
  /** A tap on the button counts once. */
  private gone = false;

  constructor() {
    super();
    new Watch(this, store, picnic);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      dl {
        margin: 2px 0 16px;
      }
      dl div {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        min-height: 46px;
        padding: 11px 0;
        border-top: 1px solid var(--ef-rule);
        font-size: 17px;
      }
      dl div:last-child {
        border-bottom: 1px solid var(--ef-rule);
      }
      dt {
        font-weight: 600;
      }
      dd {
        margin: 0;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
    `,
  ];

  protected updated(): void {
    // Nothing is ticked any more (the list changed meanwhile), or a run is on its way: there is nothing to ask.
    const shop = store.shop;
    if (!shop || picnic.sending || !picnic.totals(shop.items).entries) ui.closeSheet();
  }

  private send(): void {
    if (this.gone) return;
    this.gone = true;
    ui.closeSheet();
    void picnic.send();
  }

  render(): TemplateResult {
    const shop = store.shop;
    if (!shop) return html``;
    const totals = picnic.totals(shop.items);
    return html`
      <dl>
        <div><dt>${t("picnic_confirm_products")}</dt><dd>${totals.products}</dd></div>
        <div><dt>${t("picnic_confirm_sum")}</dt><dd>${sumText(totals)}</dd></div>
      </dl>
      <p class="hint">${t("picnic_never_order")}</p>
      <div class="stack">
        <button class="btn primary block" @click=${() => this.send()}>${t("picnic_confirm_go")}</button>
        <button class="btn quiet block" @click=${() => ui.closeSheet()}>${t("cancel")}</button>
      </div>
    `;
  }
}
