import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { failText, picnicText } from "../api/errors";
import type { WsShopItem, WsShopping } from "../api/types";
import { PIECES_MAX, SEND_MAX, euro, linePrice, localQty, packText, picnic, qtyText, type SendResult, type Totals } from "../app/picnic";
import { link, router } from "../app/router";
import { listFailure, notInCart } from "../app/shop-actions";
import { Watch, inCart, store } from "../app/store";
import { ui } from "../app/ui";
import { failureCard, waiting } from "../components/blocks";
import "../components/clamp";
import "../components/controls";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { pieces, t, tn } from "../../i18n";
import { element } from "../define";

/**
 * The folds stay as the user left them while the panel is open; null follows the list. A choice by hand for "Kaufst
 * du selbst" counts only while "Für Picnic" is as empty (or not) as when it was made: once nothing is left for
 * Picnic, the fold stands open again.
 */
const memo: { self: boolean | null; selfEmpty: boolean; never: boolean } = { self: null, selfEmpty: false, never: false };

/**
 * Picnic (/eatfresh/picnic): what goes into the Picnic cart, with its product, its pieces and what it costs,
 * and the one button that puts it there after a question. EatFresh never orders, and nothing here calls Picnic
 * unless the user taps: opening the view and reading the list again (every 20 seconds, only reading) do not.
 */
@element("efa-picnic")
export class ViewPicnic extends LitElement {
  @state() private showSelf = memo.self;
  @state() private selfEmpty = memo.selfEmpty;
  @state() private showNever = memo.never;
  private stop: Array<() => void> = [];

  constructor() {
    super();
    new Watch(this, store, ui, picnic);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stop = [store.watchShop(), picnic.watch()];
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const stop of this.stop) stop();
    this.stop = [];
  }

  protected willUpdate(): void {
    picnic.see(store.shop);
  }

  /** The result of a run last on screen (see updated). */
  private shownResult: SendResult | null = null;
  protected updated(): void {
    // A new result where the button that started the run is gone (nothing left to send): the focus would be on the
    // page itself, so it goes to the way on in the result card.
    const r = picnic.result;
    if (r && r !== this.shownResult && (!document.activeElement || document.activeElement === document.body))
      this.renderRoot.querySelector<HTMLElement>("section.said a, section.said button")?.focus();
    this.shownResult = r;
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      /* the field: the way back, the word, and what the ticked rows come to */
      .field-in {
        padding-top: 6px;
        padding-bottom: 22px;
      }
      .top .field-in {
        padding-top: 0;
      }
      .back {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-height: 44px;
        margin-left: -10px;
        padding: 0 12px 0 6px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: 650;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .back:hover {
          background: var(--ef-linen-2);
        }
      }
      .word-row,
      .top .word-row {
        padding-top: 2px;
      }
      .sum {
        min-height: 24px;
        margin-top: 10px;
        font-size: 17px;
        line-height: 1.4;
        color: var(--ef-on-linen-2);
      }
      .sum b {
        font-weight: 700;
        color: var(--ef-on-linen);
        font-variant-numeric: tabular-nums;
      }

      /* the body: the cards of the list, and on a wide panel the card of the cart beside them */
      .pc {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      .tablet .pc {
        gap: 16px;
      }
      .desk .pc {
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: 20px 28px;
        align-items: start;
      }
      .main {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        container: picnic-list / inline-size;
      }
      .tablet .main {
        gap: 16px;
      }
      .desk .main {
        gap: 20px;
      }
      .main > .card:first-child {
        border-top: 0;
      }
      .sect {
        padding: 6px 16px 10px;
      }
      .tablet .sect,
      .desk .sect {
        padding: 8px 24px 14px;
      }
      /* A step that is on its way keeps its place for the keyboard: it only looks and acts disabled. */
      .btn[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }
      .ghead {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 44px;
      }
      /* The caps label of a card is no control: on the phone it takes a line of 32px. */
      .phone .ghead {
        min-height: 32px;
      }
      .ghead h2 {
        flex: 1;
        min-width: 0;
      }
      .ghead .n {
        font-size: 14px;
        font-weight: 600;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
      }
      .rows > li {
        border-top: 1px solid var(--ef-rule);
      }

      /*
       * a row on a narrow list, in two bands: the tick "senden" with the ingredient, its amount and the pieces; below
       * it the product with its pack (a tap changes it) and the price. A smaller pack or a rest adds its own line.
       */
      .prow {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        column-gap: 12px;
        align-items: center;
        padding: 6px 0;
      }
      /* The band of the product keeps a target of 44px and lies 2px into the space above and below it. */
      .band > .prod {
        margin-block: -2px;
      }
      .prow > .pick {
        grid-column: 1;
        grid-row: 1;
      }
      .below,
      .pline.whole {
        display: contents;
      }
      .pline.whole > efa-stepper {
        grid-column: 2;
        grid-row: 1;
      }
      .below > :not(.pline.whole),
      .pline.whole > .band {
        grid-column: 1 / -1;
        margin-left: 42px;
      }
      /* product and price on one band */
      .band {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .band > .prod {
        flex: 1 1 auto;
      }
      /* the smaller pack: its band, and its pieces below it at the right */
      .pline.small {
        display: grid;
        justify-items: end;
      }
      .pline.small > .band {
        justify-self: stretch;
      }
      .pick {
        width: 100%;
        min-height: 48px;
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 17px;
        line-height: 1.3;
      }
      .pick[aria-disabled="true"] {
        cursor: default;
      }
      .pick[aria-disabled="true"] .box {
        opacity: 0.4;
      }
      .box.open {
        border-style: dashed;
        border-color: var(--ef-ink-2);
      }
      .txt {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 2px;
      }
      .what {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 10px;
      }
      /* a name wraps at spaces; a single word breaks only when it cannot fit at all */
      .name {
        overflow-wrap: break-word;
      }
      .qty {
        color: var(--ef-ink-2);
        font-size: 16px;
        font-variant-numeric: tabular-nums;
      }
      .sub {
        font-size: 14px;
        line-height: 1.3;
        color: var(--ef-ink-2);
        overflow-wrap: anywhere;
      }
      /* the product: name and pack on one line on a narrow list (the name shortened by whole words); a tap changes it */
      .prod {
        min-width: 0;
        min-height: 44px;
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0 -8px;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 15px;
        line-height: 1.35;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .prod:hover:not([disabled]) {
          background: var(--ef-card-2);
        }
        .prod:hover:not([disabled]) .pn {
          text-decoration: underline;
          text-decoration-thickness: 1.5px;
          text-underline-offset: 4px;
        }
      }
      .prod[disabled] {
        cursor: default;
      }
      .prod[disabled] > .ic {
        opacity: 0.4;
      }
      .prod .pt {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 8px;
      }
      /*
       * The name takes what the pack leaves, shortened by whole words; the pack stands beside the arrow. Where that
       * would leave the name less than about two words (a long pack, a smaller pack), the pack goes below the name.
       */
      .pn {
        flex: 1 1 0;
        min-width: min(100%, 7em);
        font-weight: 600;
      }
      .pm {
        flex: none;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .prod > .ic {
        flex: none;
        width: 16px;
        height: 16px;
        color: var(--ef-ink-2);
      }
      .price {
        justify-self: end;
        font-size: 16px;
        line-height: 1.3;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        text-align: right;
      }
      /* What does not go along is not part of the sum: its price steps back. So does a price Picnic did not give. */
      .prow:not(.on) .price,
      .price.none,
      .pline.zero .pn {
        font-weight: 500;
        color: var(--ef-ink-2);
      }
      .rest .btn,
      .plain .btn {
        flex: none;
        margin-right: -12px;
      }
      .rest {
        display: flex;
        align-items: center;
        gap: 4px 12px;
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .rest p {
        flex: 1;
        min-width: 0;
      }
      .below .error {
        margin-top: 0;
      }
      /*
       * a row without a product: an open place, and the one step that fills it (quiet beside the name on a narrow
       * list). The open place and the name are one button to the same sheet, with the look of an open slot.
       */
      .prow.empty {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 4px 0;
      }
      .prow.empty .pick {
        flex: 1;
        min-width: 0;
      }
      .prow.empty .below {
        display: block;
        flex: none;
        margin-left: 0;
      }
      .fill .box {
        transition: background-color 0.15s, border-color 0.15s;
      }
      @media (hover: hover) {
        .fill:hover:not([disabled]) .box.open {
          background: var(--ef-ground-2);
          border-style: solid;
          border-color: var(--ef-ink);
        }
      }
      .fill[disabled] {
        cursor: default;
      }
      .fill[disabled] .box {
        opacity: 0.4;
      }
      .choose {
        justify-self: start;
        margin-right: -12px;
        padding: 0 12px;
        font-weight: 650;
        white-space: nowrap;
        text-decoration: underline;
        text-decoration-thickness: 1.5px;
        text-underline-offset: 4px;
      }
      .choose .ic {
        display: none;
      }
      @media (hover: hover) {
        .choose:hover:not([disabled]) {
          background: color-mix(in srgb, currentColor 10%, transparent);
        }
      }
      .skipped {
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }

      @container picnic-list (width < 560px) {
        /* the step of a row without a product stands right beside the name, not under the column of the products */
        .prow.empty .below > .choose {
          margin-left: 0;
        }
        /*
         * with a smaller pack both packs read the same way: the product with its pack below the name, then its pieces
         * below it at the right. Each pack and its pieces are one pair: the text of the product sits at the foot of its
         * 44px target, the pieces follow at a fixed gap, and the next pack stands clearly apart.
         */
        .prow.twin .pline.whole {
          display: grid;
          justify-items: end;
          grid-column: 1 / -1;
          margin-left: 42px;
        }
        .prow.twin .pline.whole,
        .prow.twin .pline.small {
          row-gap: 5px;
        }
        .prow.twin .pline.small {
          margin-top: 12px;
        }
        .prow.twin .band,
        .prow.twin .band > .prod {
          align-items: flex-end;
        }
        .prow.twin .prod .pt {
          flex-direction: column;
          align-items: stretch;
        }
        /* the arrow belongs to the line of the pack: lifted from the foot of the target to the middle of that line */
        .prow.twin .prod > .ic {
          margin-bottom: 3px;
        }
        .prow.twin .pn {
          flex: none;
        }
        .prow.twin .pline.whole > .band {
          justify-self: stretch;
          margin-left: 0;
        }
        .prow.twin .pline.whole > efa-stepper {
          grid-column: auto;
          grid-row: auto;
        }
      }
      /* from a middle width on the ingredient stands beside its product, and a product line is one line */
      @container picnic-list (min-width: 560px) {
        .prow {
          grid-template-columns: minmax(170px, 0.62fr) minmax(0, 1.38fr);
          column-gap: 24px;
          align-items: start;
          padding: 6px 0 8px;
        }
        .below {
          grid-column: 2;
          grid-row: 1;
          display: grid;
          gap: 4px;
        }
        .pline.whole,
        .pline.small {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto 92px;
          grid-template-areas: "prod step price";
          justify-items: stretch;
          align-items: center;
          min-height: 48px;
          column-gap: 16px;
        }
        .pline > .band {
          display: contents;
        }
        .band > .prod {
          grid-area: prod;
        }
        .pline.whole > efa-stepper,
        .pline.small > efa-stepper {
          grid-area: step;
        }
        .band > .price {
          grid-area: price;
        }
        .below > :not(.pline.whole),
        .pline.whole > .band {
          grid-column: auto;
          margin-left: 0;
        }
        /* There is room for the name on two lines, and the pack below it. */
        .prod .pt {
          flex-direction: column;
          align-items: stretch;
        }
        .pn {
          flex: none;
        }

        .prow.empty {
          display: grid;
          column-gap: 24px;
          padding: 8px 0 10px;
        }
        .prow.empty .below {
          padding-top: 2px;
        }
        .choose {
          margin: 0 0 0 -12px;
        }
        /* What Picnic should bring and has no product yet: the step stands out. */
        .choose.wanted {
          margin: 0;
          padding: 0 14px;
          border-color: var(--ef-ink);
          text-decoration: none;
        }
        .choose.wanted .ic {
          display: block;
        }
      }
      /* on a wide list a row is one line: ingredient, product, pieces, price */
      @container picnic-list (min-width: 780px) {
        .prow,
        .prow.empty {
          grid-template-columns: 216px minmax(0, 1fr);
          column-gap: 20px;
        }
      }

      /* rows without a tick: maybe in the cart, never at Picnic */
      .plain > li {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 56px;
        padding: 6px 0;
        font-size: 17px;
        line-height: 1.3;
      }
      .note {
        margin: 6px 0 4px;
        font-size: 15px;
        line-height: 1.4;
      }
      .fold {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 52px;
      }
      .fold .ic {
        transition: transform 0.16s;
      }
      .fold[aria-expanded="true"] .ic {
        transform: rotate(180deg);
      }
      .folded {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
      }
      .folded .sect {
        padding-top: 0;
      }
      .folded .rows > li:first-child {
        border-top: 0;
      }

      /* a card that says something: nothing set aside, the result of a run, Picnic not there */
      .said {
        display: grid;
        gap: 14px;
        justify-items: start;
        padding: 24px 16px 26px;
      }
      .tablet .said,
      .desk .said {
        padding: 36px 24px 38px;
      }
      .sect .said {
        padding: 14px 0 16px;
      }
      .tablet .sect .said,
      .desk .sect .said {
        padding: 18px 0 20px;
      }
      .said .t1 {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }
      .said .t1 .ic {
        width: 32px;
        height: 32px;
        margin-top: 1px;
        stroke-width: 2.5;
      }
      .desk .said .t1 .ic {
        width: 40px;
        height: 40px;
        margin-top: 3px;
      }
      .said p {
        max-width: 60ch;
        line-height: 1.45;
      }
      .said .hint {
        max-width: 52ch;
      }
      .said ul {
        display: grid;
        gap: 6px;
        max-width: 60ch;
        line-height: 1.45;
      }
      .said li b {
        font-weight: 650;
      }
      .stack {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 4px;
      }
      .stack > .quiet:first-child,
      .phone .stack > .quiet {
        margin-left: -12px;
      }
      /* On a narrow screen the steps of a card stand below each other, each at the left edge. */
      .phone .stack {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }
      .notice {
        padding: 14px 16px;
        font-size: 15px;
        line-height: 1.45;
      }
      .tablet .notice,
      .desk .notice {
        padding: 16px 24px;
      }
      .list {
        padding: 10px 16px 16px;
      }
      .tablet .list,
      .desk .list {
        padding: 8px 24px 24px;
      }
      .skel.line {
        height: 22px;
        margin: 17px 0;
      }
      .skel.line:nth-child(3n) {
        width: 64%;
      }
      .skel.line:nth-child(3n + 1) {
        width: 82%;
      }

      /* the cart: what goes in, what it costs, the one main button, and the sentence that nothing is ordered */
      .go {
        position: sticky;
        top: calc(84px + var(--ef-safe-top));
        display: grid;
        gap: 16px;
        border-top: 0;
        padding: 20px 24px 24px;
      }
      .tot {
        display: grid;
        gap: 2px;
      }
      .tot div {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        min-height: 30px;
        font-size: 16px;
      }
      .tot dt {
        color: var(--ef-ink-2);
      }
      .tot dd {
        margin: 0;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
      .tot .total {
        margin-top: 4px;
        padding-top: 8px;
        border-top: 1px solid var(--ef-rule);
        font-size: 17px;
      }
      .tot .total dt {
        color: var(--ef-ink);
        font-weight: 600;
      }
      .go .hint {
        font-size: 15px;
        line-height: 1.45;
      }
      .progress {
        font-size: 15px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .bar {
        align-items: center;
        gap: 14px;
      }
      .bar .mini {
        flex: 0 1 auto;
        min-width: 0;
        display: grid;
        gap: 1px;
        font-size: 14px;
        line-height: 1.3;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
      }
      .bar .mini b {
        font-size: 17px;
        font-weight: 700;
        color: var(--ef-ink);
        white-space: nowrap;
      }
      .bar .btn {
        flex: 1 1 0;
        min-width: 0;
        max-width: 440px;
        margin-left: auto;
        padding: 0 14px;
      }
      .foot {
        margin-top: 4px;
        font-size: 15px;
        line-height: 1.45;
      }
    `,
  ];

  private field(sum: TemplateResult | typeof nothing = nothing, missing = 0): TemplateResult {
    return html`<header class="field">
      <div class="field-in">
        <button class="back" @click=${() => router.back({ name: "einkauf" })}>${icon("back", "s")} ${t("picnic_back")}</button>
        <div class="word-row">
          <h1 class="word">${t("picnic_word")}</h1>
          ${missing ? html`<p class="status">${tn("picnic_missing", missing)}</p>` : nothing}
        </div>
        ${sum}
      </div>
    </header>`;
  }

  /** What the ticked rows come to; nothing while none is ticked (the bar or the card beside the list says so). */
  private sum(totals: Totals): TemplateResult | typeof nothing {
    if (!totals.entries) return nothing;
    return html`<p class="sum">
      <b>${tn("picnic_products", totals.products)}</b> · ${pieces("picnic_about", { sum: html`<b>${euro(totals.cents)}</b>` })}${totals.unpriced ? ` (${tn("picnic_unpriced", totals.unpriced)})` : ""}
    </p>`;
  }

  /**
   * One product of a row: its name and pack (a tap opens the sheet to change it), what its pieces cost, and the
   * pieces. On a narrow list the pieces of the main product stand on the line of the tick (see the styles).
   */
  private line(item: WsShopItem, small: boolean, locked: boolean): TemplateResult {
    const product = (small ? item.small : item.product)!;
    const main = picnic.amountOf(item);
    const less = picnic.smallOf(item);
    const n = small ? less : main;
    const meta = [small ? t("picnic_small_tag") : "", packText(product, n)].filter(Boolean).join(" · ");
    return html`<div class="pline ${small ? "small" : "whole"} ${n < 1 ? "zero" : ""}">
      <div class="band">
      <button
        class="prod"
        aria-label=${`${product.name}${meta ? `, ${meta}` : ""}. ${t(small ? "picnic_small_change_for" : "picnic_change_for", { name: item.name })}`}
        aria-haspopup="dialog"
        ?disabled=${locked}
        @click=${() => ui.openSheet({ kind: "picnic-product", id: item.item_id, small })}
      >
        <span class="pt">
          <span class="pn"><efa-clamp .lines=${ui.layout === "phone" ? 1 : 2} .text=${product.name}></efa-clamp></span>
          ${meta ? html`<span class="pm">${meta}</span>` : nothing}
        </span>
        ${icon("right", "s")}
      </button>
      <span class="price ${n >= 1 && product.price === null ? "none" : ""}">${linePrice(product, n)}</span>
      </div>
      <efa-stepper
        .value=${n}
        .min=${(small ? main : less) >= 1 ? 0 : 1}
        .max=${PIECES_MAX}
        label=${t("picnic_qty", { name: product.name })}
        less=${t(small ? "picnic_small_less" : "picnic_less")}
        more=${t(small ? "picnic_small_more" : "picnic_more")}
        ?disabled=${locked}
        @change=${(e: CustomEvent<number>) => (small ? picnic.setSmallAmount(item, e.detail) : picnic.setAmount(item, e.detail))}
      ></efa-stepper>
    </div>`;
  }

  private row(item: WsShopItem, shop: WsShopping, locked: boolean, wanted = true): TemplateResult {
    const on = picnic.picked(item);
    const can = picnic.sendable(item) && !locked;
    const qty = item.description ? qtyText(item.description) : "";
    const said = qty ? `${item.name}, ${qty}` : item.name;
    const failure = picnic.failureOf(item.item_id);
    const choose = (): void => ui.openSheet({ kind: "picnic-product", id: item.item_id, small: false });
    const what = html`<span class="txt">
      <span class="what"><span class="name">${item.name}</span>${qty ? html`<span class="qty">${qty}</span>` : nothing}</span>
      ${item.cart_hint ? html`<span class="sub">${t("shop_cart_hint", { qty: qtyText(item.cart_hint) })}</span>` : nothing}
    </span>`;
    return html`<li class="prow ${on ? "on" : ""} ${item.product ? "" : "empty"} ${item.product && item.small ? "twin" : ""}">
      ${item.product
        ? html`<button class="pick ${on ? "on" : ""}" role="checkbox" aria-checked=${on ? "true" : "false"} aria-label=${t("picnic_take", { name: said })} aria-disabled=${can ? "false" : "true"} @click=${() => can && picnic.setPicked(item, !on)}>
            <span class="box">${on ? icon("check", "s") : nothing}</span>${what}
          </button>`
        : html`<button class="pick fill" aria-label=${t("picnic_choose_for", { name: item.name })} aria-haspopup="dialog" ?disabled=${locked || !shop.picnic.search} @click=${choose}>
            <span class="box open" aria-hidden="true"></span>${what}
          </button>`}
      <div class="below">
        ${item.product
          ? this.line(item, false, locked)
          : html`<button
              class="btn small choose ${wanted ? "wanted" : ""}"
              tabindex="-1"
              aria-haspopup="dialog"
              ?disabled=${locked || !shop.picnic.search}
              @click=${choose}
            >
              ${icon("search", "s")} ${t("picnic_choose")}
            </button>`}
        ${item.product && item.small
          ? this.line(item, true, locked)
          : item.product && item.rest
            ? html`<div class="rest">
                <p>${t("picnic_rest", { rest: localQty(item.rest) })}</p>
                <button
                  class="btn quiet small"
                  aria-label=${t("picnic_rest_choose_for", { name: item.name })}
                  aria-haspopup="dialog"
                  ?disabled=${locked || !shop.picnic.search}
                  @click=${() => ui.openSheet({ kind: "picnic-product", id: item.item_id, small: true })}
                >
                  ${t("picnic_rest_choose")}
                </button>
              </div>`
            : nothing}
        ${failure
          ? failure.code === "picnic_not_tried"
            ? html`<p class="skipped">${failText(failure)}</p>`
            : html`<p class="error" role="alert">${icon("x", "s")}<span>${t("picnic_row_failed", { message: failText(failure, "picnic_code_error") })}</span></p>`
          : nothing}
      </div>
    </li>`;
  }

  /** What a run came to: all in, a part in, or nothing. It stands until the view is left. */
  private result(r: SendResult, primary: boolean): TemplateResult {
    const toList = (cls: string): TemplateResult => html`<a class="btn ${cls}" href=${link({ name: "einkauf" })}>${t("picnic_to_list")}</a>`;
    const undoAll = r.sent.length
      ? html`<button class="btn quiet" aria-disabled=${picnic.undoing ? "true" : "false"} @click=${() => picnic.undoAll()}>${picnic.undoing ? t("picnic_undoing") : t("picnic_undo_all")}</button>`
      : nothing;
    if (r.undo) {
      const u = r.undo;
      return html`<section class="card said" role="alert" aria-label=${t("picnic_result_label")}>
        <h2 class="t2">${u.back ? tn("picnic_undo_part", u.back, { total: u.total }) : t("picnic_undo_none")}</h2>
        <ul>
          ${u.kept.map((k) => html`<li><b>${k.name}:</b> ${k.text}</li>`)}
          ${u.untried ? html`<li>${tn("picnic_undo_untried", u.untried)}</li>` : nothing}
        </ul>
        <div class="stack">${toList(primary ? "primary" : "secondary")} ${undoAll}</div>
      </section>`;
    }
    if (r.kind === "done")
      return html`<section class="card said" role="status" aria-label=${t("picnic_result_label")}>
        <h2 class="t1">${icon("check")}<span>${tn("picnic_done", r.products)}</span></h2>
        <p class="hint">${t("picnic_done_hint")}</p>
        <div class="stack">${toList(primary ? "primary" : "secondary")} ${undoAll}</div>
      </section>`;
    if (r.kind === "unclear")
      return html`<section class="card said" role="alert" aria-label=${t("picnic_result_label")}>
        <h2 class="t2">${t("picnic_unclear_title")}</h2>
        ${r.why ? html`<p>${r.why}</p>` : nothing}
        <p class="hint">${t("picnic_unclear_hint")}</p>
        <div class="stack">${toList(primary ? "primary" : "secondary")}</div>
      </section>`;
    if (r.kind === "failed")
      return html`<section class="card said" role="alert" aria-label=${t("picnic_result_label")}>
        <h2 class="t2">${t("picnic_failed_title")}</h2>
        <p>${r.why}</p>
        ${r.stopped ? html`<p>${t("picnic_stopped")}</p>` : nothing}
      </section>`;
    return html`<section class="card said" role="alert" aria-label=${t("picnic_result_label")}>
      <h2 class="t2">${t(r.other || r.smallFailed || r.why ? "picnic_partial_lead" : "picnic_partial_lead_maybe")}</h2>
      <ul>
        ${r.whole > 0 ? html`<li>${tn("picnic_partial_head", r.whole, { total: r.total })}</li>` : nothing}
        ${r.maybe ? html`<li>${tn("picnic_maybe", r.maybe)}</li>` : nothing}
        ${r.other ? html`<li>${tn("picnic_partial_rest", r.other)}</li>` : nothing}
        ${r.smallFailed ? html`<li>${tn("picnic_small_missing", r.smallFailed)}</li>` : nothing}
        ${r.why ? html`<li>${r.why}</li>` : nothing}
        ${r.stopped ? html`<li>${t("picnic_stopped")}</li>` : nothing}
      </ul>
      <div class="stack">${undoAll}</div>
    </section>`;
  }

  private skeleton(): TemplateResult {
    return html`<div class="card list" aria-busy="true">
      ${waiting()}
      <div aria-hidden="true">${Array.from({ length: 6 }, () => html`<div class="skel line"></div>`)}</div>
    </div>`;
  }

  /** The main button with what it is about: beside the list on a wide panel, in the bar above the navigation else. */
  private action(totals: Totals, blocked: boolean, desk: boolean): TemplateResult {
    const run = picnic.sending;
    const label = run ? t("picnic_sending") : desk ? t("picnic_send") : t("picnic_send_short");
    const button = html`<button
      class="btn primary ${desk ? "block" : ""}"
      aria-label=${run ? t("picnic_sending") : t("picnic_send")}
      aria-haspopup="dialog"
      aria-busy=${run ? "true" : "false"}
      aria-disabled=${run ? "true" : "false"}
      ?disabled=${!run && (blocked || !totals.entries)}
      @click=${() => !run && ui.openSheet({ kind: "picnic-send" })}
    >
      ${label}
    </button>`;
    // Progress is known per part of 60 entries: it is told only where a run has more than one part.
    const parts = !!run && run.total > SEND_MAX;
    const progress = run && parts ? html`<p class="progress" role="status">${t("picnic_sending_progress", { done: run.done, total: run.total })}</p>` : nothing;
    if (desk)
      return html`<aside class="card go" aria-label=${t("picnic_cart_label")}>
        ${totals.entries
          ? html`<dl class="tot">
              <div><dt>${t("picnic_confirm_products")}</dt><dd>${totals.products}</dd></div>
              ${totals.unpriced ? html`<div><dt>${t("picnic_confirm_unpriced")}</dt><dd>${totals.unpriced}</dd></div>` : nothing}
              <div class="total"><dt>${t("picnic_confirm_sum")}</dt><dd>${t("picnic_about", { sum: euro(totals.cents) })}</dd></div>
            </dl>`
          : html`<p class="t3">${t("picnic_none_chosen")}</p>
              <p class="hint">${t("picnic_none_hint")}</p>`}
        ${button} ${progress}
        <p class="hint">${t("picnic_never_order")}</p>
      </aside>`;
    return html`<div class="bar ${ui.navTop ? "safe" : ""}">
      <p class="mini">${totals.entries ? html`<b>${t("picnic_about", { sum: euro(totals.cents) })}</b><span role=${parts ? "status" : nothing}>${run && parts ? t("picnic_sending_progress", { done: run.done, total: run.total }) : tn("picnic_products", totals.products)}</span>` : html`<span>${t("picnic_none_chosen")}</span>`}</p>
      ${button}
    </div>`;
  }

  render(): TemplateResult {
    const cls = `page ${ui.layout} ${ui.navTop ? "top" : ""}`;
    const loadState = store.shopState;
    const shop = loadState === "ready" ? store.shop : null;
    if (!shop)
      return html`<div class=${cls}>
        ${this.field()}
        <div class="body">
          <div class="pc"><div class="main">${loadState === "error" ? failureCard(listFailure(store.shopFailure).failure, listFailure(store.shopFailure).place, () => store.retryShop()) : this.skeleton()}</div></div>
        </div>
      </div>`;
    if (shop.picnic.reason_code === "not_set_up")
      return html`<div class=${cls}>
        ${this.field()}
        <div class="body">
          <div class="pc">
            <div class="main">
              <div class="card said">
                <h2 class="t2">${t("picnic_not_set_up_title")}</h2>
                <p class="hint">${t("picnic_not_set_up_hint")}</p>
                <div class="stack"><a class="btn secondary" href=${link({ name: "einkauf" })}>${t("picnic_to_list")}</a></div>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    const available = shop.picnic.available;
    const locked = !available || !!picnic.sending || picnic.undoing;
    const open = shop.items.filter((i) => !inCart(i));
    const maybe = open.filter((i) => i.sent_uncertain);
    const never = open.filter((i) => i.skip && !i.sent_uncertain);
    const rest = open.filter((i) => !i.skip && !i.sent_uncertain);
    const theirs = rest.filter((i) => i.buyer === "picnic");
    const mine = rest.filter((i) => i.buyer !== "picnic");
    const totals = picnic.totals(rest);
    const r = picnic.result;
    const desk = ui.layout === "desk";
    // After a run that put everything in, with nothing ticked: the result card and its way back to the list are the
    // view; the bar comes back once a row is ticked.
    const settled = r?.kind === "done" && !totals.entries && !picnic.sending;
    const hasAction = (rest.some((i) => picnic.sendable(i)) || !!picnic.sending) && !settled;
    const empty = theirs.length === 0;
    const byHand = this.showSelf !== null && this.selfEmpty === empty ? this.showSelf : null;
    const showSelf = byHand ?? (empty && !r);
    const missing = available ? theirs.filter((i) => !i.product).length : 0;
    const foldSelf = (): void => {
      this.showSelf = memo.self = !showSelf;
      this.selfEmpty = memo.selfEmpty = empty;
    };
    const foldNever = (): void => {
      this.showNever = memo.never = !this.showNever;
    };
    return html`<div class=${cls} style=${hasAction && !desk ? "--ef-bar-h: 81px" : ""}>
      ${this.field(available ? this.sum(totals) : nothing, missing)}
      <div class="body">
        <div class="pc">
          <div class="main">
            ${r ? this.result(r, !hasAction) : nothing}
            ${!available
              ? html`<div class="card said" role="status">
                  <h2 class="t2">${t("picnic_off_title")}</h2>
                  <p>${picnicText(shop.picnic.reason_code)}</p>
                  <p class="hint">${t("picnic_off_hint")}</p>
                </div>`
              : !shop.picnic.search
                ? html`<p class="card notice" role="status">${t("picnic_no_search")}</p>`
                : nothing}
            ${theirs.length || r?.kind !== "done"
              ? html`<section class="card sect" aria-label=${t("picnic_for")}>
                  ${theirs.length
                    ? html`<header class="ghead"><h2 class="label">${t("picnic_for")}</h2><span class="n">${theirs.length}</span></header>
                        <ul class="rows">${theirs.map((i) => this.row(i, shop, locked))}</ul>`
                    : html`<div class="said">
                        <h2 class="t2">${t("picnic_empty_title")}</h2>
                        <p class="hint">${t("picnic_empty_hint")}</p>
                        <div class="stack"><a class="btn secondary" href=${link({ name: "einkauf" })}>${t("picnic_to_list")}</a></div>
                      </div>`}
                </section>`
              : nothing}
            ${maybe.length
              ? html`<section class="card sect" aria-label=${t("picnic_maybe_head")}>
                  <header class="ghead"><h2 class="label">${t("picnic_maybe_head")}</h2><span class="n">${maybe.length}</span></header>
                  <ul class="rows plain">
                    ${maybe.map(
                      (i) => html`<li>
                        <span class="txt"><span class="what"><span class="name">${i.name}</span>${i.description ? html`<span class="qty">${qtyText(i.description)}</span>` : nothing}</span>${i.product ? html`<span class="sub">${i.product.name}</span>` : nothing}</span>
                        <button class="btn quiet small" aria-label=${t("shop_not_in_cart_for", { name: i.name })} ?disabled=${store.shopPending(i.item_id) || !!picnic.sending} @click=${() => notInCart(i)}>${t("shop_not_in_cart")}</button>
                      </li>`,
                    )}
                  </ul>
                  <p class="note hint">${t("shop_maybe")}</p>
                </section>`
              : nothing}
            ${mine.length
              ? html`<div class="folded">
                  <button class="fold t3" aria-expanded=${showSelf ? "true" : "false"} aria-controls="picnic-self" @click=${foldSelf}>${t("picnic_self_fold", { n: mine.length })} ${icon("down", "s")}</button>
                  ${showSelf
                    ? html`<section class="card sect" id="picnic-self" aria-label=${t("picnic_self_fold", { n: mine.length })}>
                        <ul class="rows">${mine.map((i) => this.row(i, shop, locked, false))}</ul>
                      </section>`
                    : nothing}
                </div>`
              : nothing}
            ${never.length
              ? html`<div class="folded">
                  <button class="fold t3" aria-expanded=${this.showNever ? "true" : "false"} aria-controls="picnic-never" @click=${foldNever}>${t("picnic_never_fold", { n: never.length })} ${icon("down", "s")}</button>
                  ${this.showNever
                    ? html`<section class="card sect" id="picnic-never" aria-label=${t("picnic_never_fold", { n: never.length })}>
                        <ul class="rows plain">
                          ${never.map(
                            (i) => html`<li>
                              <span class="txt"><span class="what"><span class="name">${i.name}</span>${i.description ? html`<span class="qty">${qtyText(i.description)}</span>` : nothing}</span></span>
                              <button class="btn quiet small" aria-label=${t("picnic_take_back_for", { name: i.name })} ?disabled=${!!picnic.sending} @click=${() => picnic.skip(i, false)}>${t("picnic_take_back")}</button>
                            </li>`,
                          )}
                        </ul>
                      </section>`
                    : nothing}
                </div>`
              : nothing}
            ${hasAction && !desk ? html`<p class="hint foot">${t("picnic_never_order")}</p>` : nothing}
          </div>
          ${hasAction && desk ? this.action(totals, locked, true) : nothing}
        </div>
      </div>
      ${hasAction && !desk ? this.action(totals, locked, false) : nothing}
    </div>`;
  }
}
