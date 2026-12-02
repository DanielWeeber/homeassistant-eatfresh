import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import type { WsShopDone, WsShopGroup, WsShopItem, WsShopping } from "../api/types";
import { whenText } from "../app/actions";
import { titleParts } from "../app/format";
import { picnic, qtyText } from "../app/picnic";
import { link } from "../app/router";
import { shell } from "../app/shell";
import { addText, cartUndo, checkItem, chooseBuyer, listFailure, notInCart, recipesOf, requestId, someNames, uncheckItem } from "../app/shop-actions";
import { Watch, aisleName, inCart, store } from "../app/store";
import { moving, ui } from "../app/ui";
import { failureCard, waiting } from "../components/blocks";
import "../components/clamp";
import "../components/controls";
import type { EfaTabs } from "../components/controls";
import "../components/photo";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t, tn } from "../../i18n";
import { element } from "../define";

type Mode = "laden" | "rezept";
/** The tab chosen stays while the panel is open. */
const memo: { mode: Mode; done: boolean } = { mode: "laden", done: false };
/** How far a pull at the top of the list has to go before it reloads. */
const PULL_PX = 72;
const lower = (s: string): string => s.trim().toLocaleLowerCase();
/** A ticked row stands filled and struck through this long before it goes (also under reduced motion). */
const HOLD_MS = 200;
/** Then it folds shut (not under reduced motion); an entry put back opens the same way. */
const FOLD_MS = 160;
const FOLD_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/** An entry put back on the list is marked this long. */
const BACK_MS = 600;

/**
 * One line of the list: tick box, name, amount, small photos of its recipes, and the button for its menu. The lines
 * below the name ("auch für …") run under name and amount, so the name keeps the width beside the amount.
 */
const rowCss = css`
  .rows > li {
    display: flex;
    align-items: center;
    gap: 4px;
    border-top: 1px solid var(--ef-rule);
  }
  .item {
    --gap: 14px;
    flex: 1;
    min-width: 0;
    min-height: 56px;
    padding: 8px 0;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) fit-content(45%) auto;
    align-items: center;
    row-gap: 2px;
    font-size: 17px;
    line-height: 1.3;
  }
  .phone .item {
    --gap: 10px;
    min-height: 48px;
    padding: 2px 0;
  }
  /* A row with a line below the name keeps the air of a system row; its menu stands on the line of the name. */
  .phone .item:has(.sub) {
    padding: 8px 0 6px;
  }
  .phone .rows > li:has(.sub) {
    align-items: flex-start;
  }
  /* an entry just put back on the list: marked for a moment, then the mark fades */
  .rows > li {
    transition: background-color 0.4s;
  }
  .rows > li.back {
    background: var(--ef-card-2);
    transition: none;
  }
  .item > .box {
    grid-row: 1;
    grid-column: 1;
    margin-right: var(--gap);
  }
  .item .txt {
    display: contents;
  }
  .item .name {
    grid-row: 1;
    grid-column: 2;
  }
  .item .sub {
    grid-column: 2 / -1;
  }
  .item .qty {
    grid-row: 1;
    grid-column: 3;
    margin-left: var(--gap);
  }
  .item .from {
    grid-row: 1;
    grid-column: 4;
    margin-left: var(--gap);
  }
  .txt {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .name {
    overflow-wrap: anywhere;
    text-wrap: pretty;
  }
  .sub {
    font-size: 14px;
    line-height: 1.3;
    color: var(--ef-ink-2);
    overflow-wrap: anywhere;
    text-wrap: pretty;
  }
  .qty {
    color: var(--ef-ink-2);
    font-size: 16px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .from {
    display: flex;
    flex: none;
  }
  .from efa-photo {
    width: 28px;
    box-shadow: 0 0 0 2px var(--ef-card);
  }
  .from efa-photo + efa-photo {
    margin-left: -8px;
  }
  .item.on .name,
  .item.on .qty {
    color: var(--ef-ink-2);
    text-decoration: line-through;
  }
  .rows .icon-btn {
    margin-right: -10px;
    color: var(--ef-ink-2);
  }
  /* On the phone the menu button takes a column of 32px; its target stays 44px wide. */
  .phone .rows .icon-btn {
    margin-left: -6px;
  }
  @media (hover: hover) {
    .rows .icon-btn:hover {
      color: var(--ef-ink);
    }
  }
  .item[aria-disabled="true"] {
    cursor: progress;
  }
`;

/**
 * The one shopping list: by aisle for the shop, by recipe for planning, with a field that takes anything typed in.
 * Opening it reads the list and tidies; while it is on screen it is read again every 20 seconds, only reading.
 */
@element("efa-view-shopping")
export class ViewShopping extends LitElement {
  @state() private mode: Mode = memo.mode;
  @state() private text = "";
  /** The field (or a suggestion) has the focus: the row of suggestions shows. */
  @state() private adding = false;
  /** A free entry is on its way: a second Enter sends nothing. */
  @state() private sending = false;
  /** What the core could not read in the field ("invalid_text"); the input stays. */
  @state() private fieldError = "";
  /**
   * The text and request id of a free entry that failed without a clear answer: Enter with the same text sends the
   * same id, so the core counts it once should the first call have gone through. Only in the memory of the page.
   */
  private unsure: { text: string; id: string } | null = null;
  @state() private showDone = memo.done;
  /** Ticked a moment ago: shown ticked before it moves to "Erledigt". */
  @state() private leaving = new Set<number>();
  /** Rows folding shut: the rows below move under the finger, so the list takes no tick meanwhile. */
  private folding = 0;
  /** The entry just put back on the list (marked for a moment). */
  @state() private back: number | null = null;
  private backSeen = store.shopBack?.n ?? 0;
  private backTimer = 0;
  private grow = false;
  /** How far the list is pulled down at its top (touch). */
  @state() private pull = 0;
  @state() private reloading = false;
  private blurTimer = 0;
  private stopWatch?: () => void;
  private pullFrom: number | null = null;
  private panelEl: Element | null = null;

  constructor() {
    super();
    new Watch(this, store, ui, picnic);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stopWatch = store.watchShop();
    this.addEventListener("touchstart", this.onTouchStart, { passive: true });
    this.addEventListener("touchmove", this.onTouchMove, { passive: true });
    this.addEventListener("touchend", this.onTouchEnd);
    this.addEventListener("touchcancel", this.onTouchEnd);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopWatch?.();
    window.clearTimeout(this.blurTimer);
    window.clearTimeout(this.backTimer);
    this.removeEventListener("touchstart", this.onTouchStart);
    this.removeEventListener("touchmove", this.onTouchMove);
    this.removeEventListener("touchend", this.onTouchEnd);
    this.removeEventListener("touchcancel", this.onTouchEnd);
  }

  protected willUpdate(): void {
    const b = store.shopBack;
    if (b && b.n !== this.backSeen) {
      this.backSeen = b.n;
      this.back = b.id;
      this.grow = moving();
      window.clearTimeout(this.backTimer);
      this.backTimer = window.setTimeout(() => (this.back = null), BACK_MS);
    }
  }

  protected updated(): void {
    if (this.grow) {
      this.grow = false;
      const li = this.renderRoot.querySelector<HTMLElement>(".rows > li.back");
      if (li) this.fold(li, false);
    }
    const panel = this.renderRoot.querySelector(".panel");
    if (panel !== this.panelEl) {
      this.panelEl = panel;
      const tabs = this.renderRoot.querySelector<EfaTabs>("efa-tabs");
      if (tabs) tabs.panel = panel;
    }
  }

  // ---- pulling down at the top reads the list anew, as "Neu laden" does
  private onTouchStart = (e: TouchEvent): void => {
    this.pullFrom = shell.scrollY() <= 0 && e.touches.length === 1 && !ui.sheet ? e.touches[0].clientY : null;
  };
  private onTouchMove = (e: TouchEvent): void => {
    if (this.pullFrom === null) return;
    const d = e.touches[0].clientY - this.pullFrom;
    if (shell.scrollY() > 0 || d <= 0) {
      if (this.pull) this.pull = 0;
      return;
    }
    this.pull = Math.min(PULL_PX + 24, Math.round(d * 0.6));
  };
  private onTouchEnd = (): void => {
    const go = this.pull >= PULL_PX;
    this.pullFrom = null;
    this.pull = 0;
    if (go) void this.reload();
  };

  /** "Neu laden" and the pull: read the list with tidying; a failure is told in one sentence. */
  private async reload(): Promise<void> {
    if (this.reloading) return;
    this.reloading = true;
    const res = await store.loadShop(true);
    this.reloading = false;
    if (!res.ok && store.shop) ui.fail(t("shop_reload_failed"));
  }

  private onFocusIn = (): void => {
    window.clearTimeout(this.blurTimer);
    this.adding = true;
  };
  private onFocusOut = (e: FocusEvent): void => {
    const to = e.relatedTarget as Node | null;
    if (to && (e.currentTarget as HTMLElement).contains(to)) return;
    // A tap on a suggestion takes the focus away first; the row must still stand when the tap arrives.
    this.blurTimer = window.setTimeout(() => (this.adding = false), 250);
  };

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>("#shop-add");
  }

  /** One tap on Enter or a suggestion: one request id. A second Enter while it is on its way sends nothing. */
  private submit(text: string, suggestion = false): void {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean || this.sending) return;
    if (suggestion) this.input?.focus();
    void this.send(clean, this.unsure?.text === clean ? this.unsure.id : requestId(), suggestion);
  }
  private async send(text: string, id: string, suggestion: boolean): Promise<void> {
    if (this.sending) return;
    this.sending = true;
    this.fieldError = "";
    const res = await addText(text, id, () => void this.send(text, id, suggestion));
    this.sending = false;
    if (res.ok) {
      this.unsure = null;
      // What was typed meanwhile stays.
      if (!suggestion && this.text.replace(/\s+/g, " ").trim() === text) this.text = "";
    } else if (res.failure.code === "invalid_text") {
      this.unsure = null;
      this.fieldError = t("shop_invalid_add");
      if (suggestion) this.text = text;
    } else this.unsure = { text, id };
  }

  /**
   * Keyboard and screen reader: a row that leaves the list takes the focus with it. When it had the focus, the focus
   * goes to the row now in its place (or the last one; else to `fallback`).
   */
  private keepFocus(id: number, rows: string, fallback: string): () => void {
    const list = [...this.renderRoot.querySelectorAll<HTMLElement>(rows)];
    const at = list.findIndex((r) => r.dataset.id === String(id));
    if (at < 0 || (this.renderRoot as ShadowRoot).activeElement !== list[at]) return () => undefined;
    return () =>
      void this.updateComplete.then(() => {
        const now = [...this.renderRoot.querySelectorAll<HTMLElement>(rows)];
        (now[Math.min(at, now.length - 1)] ?? this.renderRoot.querySelector<HTMLElement>(fallback))?.focus();
      });
  }

  /**
   * A row folds shut (`shut`) or opens (an entry put back). The row element is reused by the next entry once the
   * list has changed, so a fold that stays shut is taken off only after that render. The 1px rule on top of the row
   * stays (a border between 0 and 1px is drawn as 1px, so it cannot fold away smoothly); a margin of -1px takes its
   * place back, so a shut row adds nothing to the list and the rows below do not step when it is removed.
   */
  private fold(li: HTMLElement, shut: boolean): Animation {
    const h = li.getBoundingClientRect().height;
    const open = { height: `${h}px`, opacity: 1, marginBottom: "0px" };
    const closed = { height: "0px", opacity: 0, marginBottom: "-1px" };
    li.style.overflow = "hidden";
    const anim = li.animate(shut ? [open, closed] : [closed, open], { duration: FOLD_MS, easing: FOLD_EASE, fill: shut ? "forwards" : "none" });
    if (!shut) void anim.finished.then(() => li.style.removeProperty("overflow"), () => li.style.removeProperty("overflow"));
    return anim;
  }

  private check(item: WsShopItem): void {
    if (this.leaving.has(item.item_id) || this.folding || store.shopPending(item.item_id)) return;
    const refocus = this.keepFocus(item.item_id, ".cols [role=checkbox]", "#shop-add");
    // The row stands ticked for a moment (also under reduced motion: that is no movement), then folds shut.
    this.leaving = new Set(this.leaving).add(item.item_id);
    window.setTimeout(() => {
      const li = moving() ? this.renderRoot.querySelector<HTMLElement>(`[role=checkbox][data-id="${item.item_id}"]`)?.closest("li") : null;
      const anim = li ? this.fold(li, true) : null;
      if (anim) this.folding += 1;
      const gone = (): void => {
        checkItem(item);
        const next = new Set(this.leaving);
        next.delete(item.item_id);
        this.leaving = next;
        refocus();
        if (!anim || !li) return;
        void this.updateComplete.then(() => {
          anim.cancel();
          li.style.removeProperty("overflow");
          this.folding -= 1;
        });
      };
      if (anim) void anim.finished.then(gone, gone);
      else gone();
    }, HOLD_MS);
  }

  private uncheck(entry: WsShopDone): void {
    const refocus = this.keepFocus(entry.item_id, ".done [role=checkbox]", ".fold");
    uncheckItem(entry);
    refocus();
  }

  static styles = [
    base,
    controls,
    surface,
    rowCss,
    css`
      .word-row {
        justify-content: flex-start;
        gap: 12px;
      }
      .word-row .word {
        margin-right: auto;
      }
      .desk .word-row .word {
        margin-right: 0;
      }
      .desk .status {
        margin-bottom: 14px;
      }
      .word-row .icon-btn {
        margin-bottom: -2px;
        color: var(--ef-on-linen);
      }
      /* The button stands on the centre line of the count beside it (both 44px high). */
      .desk .word-row .icon-btn {
        margin-bottom: 14px;
      }
      @media (hover: hover) {
        .word-row .icon-btn:hover:not([disabled]) {
          background: var(--ef-linen-2);
        }
      }
      .spin .ic {
        animation: spin 0.9s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      /* pulling down: a quiet line grows above the word */
      .pull {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: 8px;
        overflow: hidden;
        font-size: 15px;
        font-weight: 600;
        color: var(--ef-on-linen-2);
      }
      .pull.go {
        color: var(--ef-on-linen);
      }

      /* adding: one field, and below it what was bought or cooked before */
      .field .input {
        border-color: transparent;
      }
      .adder {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        margin-top: 12px;
      }
      .tablet .adder {
        grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
        align-items: start;
        gap: 14px;
      }
      .desk .adder {
        flex: 0 1 780px;
        min-width: 0;
        grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
        align-items: start;
        gap: 14px;
        margin: 0 0 14px auto;
      }
      .input.bad {
        border-color: var(--ef-danger);
        border-radius: 10px 10px 0 0;
      }
      /* The sentence of the field hangs under it on card white, so that it reads on the green. */
      .field .error {
        margin: 0;
        padding: 10px 14px 12px;
        border: 2px solid var(--ef-danger);
        border-top: 0;
        border-radius: 0 0 10px 10px;
        background: var(--ef-card);
      }
      .input[aria-busy="true"] .ic {
        opacity: 0.45;
      }
      .sugg {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        margin: 0 calc(-1 * var(--ef-gr)) 0 calc(-1 * var(--ef-gl));
        padding: 4px var(--ef-gr) 4px var(--ef-gl);
        scrollbar-width: none;
      }
      /* From the tablet on the suggestions stand on one line beside the field and scroll sideways, as on the phone:
         the field keeps its height and nothing moves when it gets the focus. The padding keeps the focus ring. */
      .tablet .sugg,
      .desk .sugg {
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        margin: 0;
        padding: 4px;
      }
      .sugg::-webkit-scrollbar {
        display: none;
      }
      .sugg button {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 44px;
        padding: 0 14px 0 10px;
        border-radius: 10px;
        border: 2px dashed color-mix(in srgb, var(--ef-on-linen) 60%, transparent);
        font-size: 15px;
        font-weight: 650;
        white-space: nowrap;
        transition: background-color 0.15s, border-color 0.15s;
      }
      @media (hover: hover) {
        .sugg button:hover {
          background: var(--ef-linen-2);
          border-color: var(--ef-on-linen);
        }
      }
      efa-tabs {
        display: block;
        margin-top: 14px;
      }
      .tablet efa-tabs {
        margin-top: 24px;
      }
      .desk efa-tabs {
        margin-top: 22px;
      }

      :host {
        container: shop-view / inline-size;
      }
      /* the list: one card under the chosen tab, its groups in one, two or three columns; the red tab is its edge */
      .list,
      .panel > .msg {
        border-top: 0;
      }
      .list {
        padding: 10px 16px 16px;
      }
      .tablet .list,
      .desk .list {
        padding: 8px 24px 24px;
      }
      .list-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px 24px;
        padding: 12px 0 16px;
        border-bottom: 1px solid var(--ef-rule);
      }
      .phone .list-top {
        flex-wrap: nowrap;
        gap: 10px;
        padding: 4px 0 10px;
      }
      .phone .list-top .btn {
        min-height: 44px;
        padding: 0 14px;
        font-size: 15px;
        white-space: nowrap;
      }
      .tablet .cols {
        columns: 2;
        column-gap: 40px;
        column-rule: 1px solid var(--ef-rule);
      }
      .desk .cols {
        columns: 3;
        column-gap: 44px;
        column-rule: 1px solid var(--ef-rule);
      }
      .desk .cols.by,
      .tablet .cols.by {
        columns: 2;
      }
      /* Three columns only where they are wide enough (a panel of 1280px and more). */
      @container shop-view (max-width: 1279px) {
        .desk .cols {
          columns: 2;
        }
      }
      .group {
        break-inside: avoid;
        padding-top: 14px;
      }
      .phone .group {
        padding-top: 1px;
      }
      .ghead {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 40px;
      }
      .phone .ghead:not(.by) {
        min-height: 26px;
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
      .group.by {
        padding-top: 18px;
      }
      .group.by + .group.by {
        margin-top: 6px;
      }
      .ghead.by {
        flex-wrap: wrap;
        row-gap: 10px;
        min-height: 56px;
        padding-bottom: 12px;
      }
      .gthumb {
        width: 48px;
        flex: none;
      }
      .gmark {
        width: 48px;
        height: 48px;
        flex: none;
        display: grid;
        place-items: center;
        background: var(--ef-ground-2);
        color: var(--ef-ink-2);
      }
      .gtxt {
        flex: 1 1 150px;
        min-width: 0;
      }
      .gtxt .meta {
        margin-top: 2px;
      }
      .buyer {
        width: 188px;
        flex: none;
      }
      .phone .ghead.by .gtxt {
        flex: 1 1 calc(100% - 60px);
      }
      .phone .buyer {
        width: 100%;
      }
      .quiet .item {
        color: var(--ef-ink-2);
      }
      .group.quiet .ghead h2 {
        color: var(--ef-ink-2);
      }
      .after {
        margin-top: 16px;
        padding: 6px 16px 12px;
      }
      .tablet .after,
      .desk .after {
        padding: 8px 24px 16px;
      }
      .after .ghead {
        min-height: 44px;
      }
      /* Below a list in columns the cards "Im Picnic-Warenkorb" and "Erledigt" keep the same columns. */
      .tablet .after .rows {
        columns: 2;
        column-gap: 40px;
        column-rule: 1px solid var(--ef-rule);
      }
      .desk .after .rows {
        columns: 3;
        column-gap: 44px;
        column-rule: 1px solid var(--ef-rule);
      }
      @container shop-view (max-width: 1279px) {
        .desk .after .rows {
          columns: 2;
        }
      }
      .after .rows > li {
        break-inside: avoid;
      }
      .cart .rows > li {
        min-height: 56px;
        padding: 6px 0;
        gap: 12px;
      }
      .cart .txt {
        font-size: 17px;
        line-height: 1.3;
      }
      .cart .btn {
        flex: none;
        margin-right: -12px;
      }
      .cart .note {
        max-width: 65ch;
        margin: 6px 0 4px;
        font-size: 15px;
        line-height: 1.4;
      }
      .fold {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 52px;
        margin-top: 12px;
      }
      .fold .ic {
        transition: transform 0.16s;
      }
      .fold[aria-expanded="true"] .ic {
        transform: rotate(180deg);
      }
      .fold + .after {
        margin-top: 0;
      }
      .done .hint {
        max-width: 65ch;
        padding: 8px 0 10px;
        font-size: 15px;
      }
      .none {
        display: grid;
        gap: 14px;
        justify-items: start;
        padding: 28px 16px 30px;
      }
      .tablet .none,
      .desk .none {
        padding: 44px 24px 48px;
      }
      .none .hint {
        margin-bottom: 4px;
      }
      .stale {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: 12px 0 0;
        font-size: 15px;
        line-height: 1.4;
        font-weight: 600;
        color: var(--ef-danger);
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
    `,
  ];

  /** "auch für Linsen-Dal, Shakshuka +1": the other recipes of an entry that stands in the group of its first. */
  private alsoFor(item: WsShopItem): string {
    const own = item.group.startsWith("recipe:") ? Number(item.group.slice(7)) : null;
    const others = recipesOf(item).filter((r) => r.id !== own && r.name);
    return others.length ? t("shop_also_for", { names: someNames(others.map((r) => r.name)) }) : "";
  }

  private row(item: WsShopItem, by: boolean): TemplateResult {
    const on = this.leaving.has(item.item_id);
    const busy = store.shopPending(item.item_id);
    const photos = by
      ? []
      : recipesOf(item)
          .map((r) => store.cook(r.id))
          .filter((c) => !!c?.photo)
          .slice(0, 2);
    const subs = [
      item.sent_uncertain ? t("shop_maybe_short") : "",
      item.cart_hint ? t("shop_cart_hint", { qty: qtyText(item.cart_hint) }) : "",
      by ? this.alsoFor(item) : "",
    ].filter(Boolean);
    // The amount as a cook reads it ("320 g", "4 Zehen"), as in Picnic; the field of the sheet keeps the text of the list.
    const qty = item.description ? qtyText(item.description) : "";
    const label = qty ? `${item.name}, ${qty}` : item.name;
    return html`<li class=${this.back === item.item_id ? "back" : ""}>
      <button class="item ${on ? "on" : ""}" role="checkbox" data-id=${item.item_id} aria-checked=${on ? "true" : "false"} aria-label=${label} aria-disabled=${busy ? "true" : "false"} @click=${() => this.check(item)}>
        <span class="box">${on ? icon("check", "s") : nothing}</span>
        <span class="txt"><span class="name">${item.name}</span>${subs.map((s) => html`<span class="sub">${s}</span>`)}</span>
        ${qty ? html`<span class="qty">${qty}</span>` : nothing}
        ${photos.length ? html`<span class="from" aria-hidden="true">${photos.map((c) => html`<efa-photo .photo=${c!.photo} ratio="1 / 1" sizes="28px" label=${c!.name}></efa-photo>`)}</span>` : nothing}
      </button>
      <button class="icon-btn" aria-label=${t("shop_more_about", { name: item.name })} aria-haspopup="dialog" @click=${() => ui.openSheet({ kind: "shop-item", id: item.item_id })}>${icon("kebab")}</button>
    </li>`;
  }

  private byAisle(shop: WsShopping, open: WsShopItem[]): TemplateResult {
    const picnic = store.picnicSetUp;
    const mine = open.filter((i) => !picnic || i.buyer !== "picnic");
    const theirs = picnic ? open.filter((i) => i.buyer === "picnic") : [];
    const keys = shop.departments.map((d) => d.key);
    const last = keys[keys.length - 1] ?? "other";
    const aisle = (i: WsShopItem): string => (keys.includes(i.department) ? i.department : last);
    return html`<div class="cols">
      ${shop.departments.map((d) => {
        const items = mine.filter((i) => aisle(i) === d.key);
        if (!items.length) return nothing;
        return html`<section class="group">
          <header class="ghead"><h2 class="label">${aisleName(d.name)}</h2><span class="n">${items.length}</span></header>
          <ul class="rows">${items.map((i) => this.row(i, false))}</ul>
        </section>`;
      })}
      ${theirs.length
        ? html`<section class="group quiet">
            <header class="ghead"><h2 class="label">${t("shop_comes_picnic")}</h2><span class="n">${theirs.length}</span></header>
            <ul class="rows">${theirs.map((i) => this.row(i, false))}</ul>
          </section>`
        : nothing}
    </div>`;
  }

  private byRecipe(shop: WsShopping, open: WsShopItem[]): TemplateResult {
    const picnic = store.picnicSetUp;
    // The groups in the order of the core; an entry whose group the core does not list (yet) stands under "Ohne Rezept".
    const groups: WsShopGroup[] = shop.groups.filter((g) => g.key !== "free");
    const known = new Set(groups.map((g) => g.key));
    const free = shop.groups.find((g) => g.key === "free") ?? { key: "free", kitchenowl_id: null, name: null, dates: [], buyer: "self" as const, count: 0 };
    const of = (g: WsShopGroup): WsShopItem[] => open.filter((i) => (g.key === "free" ? !known.has(i.group) : i.group === g.key));
    return html`<div class="cols by">
      ${[...groups, free].map((g) => {
        const items = of(g);
        if (!items.length) return nothing;
        const cook = g.kitchenowl_id !== null ? store.cook(g.kitchenowl_id) : undefined;
        const title = g.key === "free" ? t("shop_without_recipe") : titleParts(cook?.name ?? g.name ?? "").title || t("shop_without_recipe");
        const when = g.dates.length ? g.dates.map((d) => whenText(d)).join(", ") : tn("shop_things", items.length);
        return html`<section class="group by" aria-label=${title}>
          <header class="ghead by">
            ${g.key === "free" ? html`<span class="gmark">${icon("list")}</span>` : html`<efa-photo class="gthumb" .photo=${cook?.photo ?? null} ratio="1 / 1" sizes="48px" label=${title}></efa-photo>`}
            <div class="gtxt">
              <h2 class="t3"><efa-clamp .lines=${2} .text=${title}></efa-clamp></h2>
              <p class="meta">${when}</p>
            </div>
            ${picnic
              ? html`<efa-segmented
                  class="buyer"
                  label=${t("shop_buyer_label", { name: title })}
                  .options=${[
                    { value: "self", label: t("shop_buyer_self") },
                    { value: "picnic", label: t("shop_buyer_picnic") },
                  ]}
                  .value=${g.buyer}
                  @change=${(e: CustomEvent<string>) => chooseBuyer(g.key, e.detail === "picnic" ? "picnic" : "self")}
                ></efa-segmented>`
              : nothing}
          </header>
          <ul class="rows">${items.map((i) => this.row(i, true))}</ul>
        </section>`;
      })}
    </div>`;
  }

  /** What is in the Picnic cart (or maybe is): the way out again, never an order. */
  private cart(items: WsShopItem[]): TemplateResult | typeof nothing {
    const sure = items.filter(inCart);
    const maybe = items.filter((i) => i.sent_uncertain);
    if (!sure.length && !maybe.length) return nothing;
    return html`<section class="card after cart" aria-label=${t("shop_cart")}>
      <header class="ghead"><h2 class="label">${t("shop_cart")}</h2><span class="n">${sure.length + maybe.length}</span></header>
      <ul class="rows">
        ${sure.map(
          (i) => html`<li>
            <span class="txt"><span class="name">${i.name}</span></span>
            ${i.description ? html`<span class="qty">${qtyText(i.description)}</span>` : nothing}
            <button class="btn quiet small" aria-label=${t("shop_cart_undo", { name: i.name })} ?disabled=${store.shopPending(i.item_id)} @click=${() => cartUndo(i)}>${t("undo")}</button>
          </li>`,
        )}
        ${maybe.map(
          (i) => html`<li>
            <span class="txt"><span class="name">${i.name}</span></span>
            <button class="btn quiet small" aria-label=${t("shop_not_in_cart_for", { name: i.name })} ?disabled=${store.shopPending(i.item_id) || !!picnic.sending} @click=${() => notInCart(i)}>${t("shop_not_in_cart")}</button>
          </li>`,
        )}
      </ul>
      ${maybe.length ? html`<p class="note hint">${t("shop_maybe")}</p>` : nothing}
    </section>`;
  }

  private done(shop: WsShopping): TemplateResult | typeof nothing {
    if (!shop.done.length) return nothing;
    const toggle = (): void => {
      this.showDone = memo.done = !this.showDone;
    };
    return html`<button class="fold t3" aria-expanded=${this.showDone ? "true" : "false"} aria-controls="shop-done" @click=${toggle}>${t("shop_done_fold", { n: shop.done.length })} ${icon("down", "s")}</button>
      ${this.showDone
        ? html`<section class="card after done" id="shop-done" aria-label=${t("shop_done_fold", { n: shop.done.length })}>
            <p class="hint">${tn("shop_done_hint", shop.done_days)}</p>
            <ul class="rows">
              ${shop.done.map(
                (d) => html`<li>
                  <button class="item on" role="checkbox" data-id=${d.item_id} aria-checked="true" aria-label=${t("shop_back_on_list", { name: d.name })} ?disabled=${store.shopPending(d.item_id)} @click=${() => this.uncheck(d)}>
                    <span class="box">${icon("check", "s")}</span>
                    <span class="txt"><span class="name">${d.name}</span></span>
                    ${d.description ? html`<span class="qty">${qtyText(d.description)}</span>` : nothing}
                  </button>
                </li>`,
              )}
            </ul>
          </section>`
        : nothing}`;
  }

  /** The head of the list: what is set aside for Picnic, and the way there. Only where Picnic is set up. */
  private listTop(open: WsShopItem[]): TemplateResult | typeof nothing {
    if (!store.picnicSetUp) return nothing;
    const n = open.filter((i) => i.buyer === "picnic").length;
    const phone = ui.layout === "phone";
    const to = link({ name: "picnic" });
    if (!n)
      return html`<div class="list-top">
        <p class="meta">${t("shop_picnic_none")}</p>
        <a class="btn secondary small" href=${to}>${t("shop_picnic_open")}</a>
      </div>`;
    return html`<div class="list-top">
      <p class="meta">${phone ? tn("shop_for_picnic", n) : tn("shop_for_picnic_long", n)}</p>
      <a class="btn primary" href=${to} aria-label=${tn("shop_to_picnic_n", n)}>${phone ? t("shop_to_picnic") : tn("shop_to_picnic_n", n)}</a>
    </div>`;
  }

  /** Suggestions while typing: what was done lately and the ingredients of the cookbook, not what is on the list. */
  private suggestions(shop: WsShopping | null): string[] {
    const q = lower(this.text);
    const onList = new Set((shop?.items ?? []).filter((i) => !inCart(i)).map((i) => lower(i.name)));
    const seen = new Set<string>();
    const out: string[] = [];
    const known = [...(shop?.done ?? []).map((d) => d.name), ...store.saved.flatMap((r) => r.items)];
    for (const name of known) {
      const k = lower(name);
      if (!k || seen.has(k) || onList.has(k) || (q && !k.includes(q)) || k === q) continue;
      seen.add(k);
      out.push(name.trim());
      if (out.length === 6) break;
    }
    return out;
  }

  private adder(shop: WsShopping | null): TemplateResult {
    const sugg = this.adding || this.text.trim() ? this.suggestions(shop) : [];
    const bad = !!this.fieldError;
    return html`<div class="adder" @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}>
      <form
        @submit=${(e: Event) => {
          e.preventDefault();
          this.submit(this.text);
        }}
      >
        <label class="input ${bad ? "bad" : ""}" aria-busy=${this.sending ? "true" : "false"}>
          ${icon("plus")}
          <input
            id="shop-add"
            type="text"
            placeholder=${t("shop_add_placeholder")}
            aria-label=${t("shop_add_label")}
            aria-invalid=${bad ? "true" : "false"}
            aria-describedby=${bad ? "shop-add-error" : nothing}
            enterkeyhint="done"
            autocomplete="off"
            maxlength="200"
            .value=${this.text}
            @input=${(e: Event) => {
              this.text = (e.target as HTMLInputElement).value;
              if (this.fieldError) this.fieldError = "";
            }}
          />
          ${this.sending ? html`<span class="sr" role="status">${t("shop_adding")}</span>` : nothing}
        </label>
        ${bad ? html`<p class="error" id="shop-add-error" role="alert">${icon("x", "s")}<span>${this.fieldError}</span></p>` : nothing}
      </form>
      ${sugg.length
        ? html`<div class="sugg" role="group" aria-label=${t("shop_suggest_label")}>
            ${sugg.map((n) => html`<button type="button" aria-label=${t("shop_suggest_add", { name: n })} @click=${() => this.submit(n, true)}>${icon("plus", "s")} ${n}</button>`)}
          </div>`
        : nothing}
    </div>`;
  }

  private skeleton(): TemplateResult {
    return html`<div class="card list" aria-busy="true">
      ${waiting()}
      <div aria-hidden="true">${Array.from({ length: 7 }, () => html`<div class="skel line"></div>`)}</div>
    </div>`;
  }

  render(): TemplateResult {
    const state = store.shopState;
    const shop = state === "ready" ? store.shop : null;
    const open = shop ? shop.items.filter((i) => !inCart(i)) : [];
    const inRow = ui.layout === "desk";
    const adder = this.adder(shop);
    const pulled = this.pull >= PULL_PX;
    const busy = this.reloading || (store.shopBusyReading && state !== "ready");
    return html`<div class="page ${ui.layout} ${ui.navTop ? "top" : ""}">
      <header class="field">
        <div class="field-in">
          ${this.pull
            ? html`<div class="pull ${pulled ? "go" : ""}" style="height: ${this.pull}px" role="status">${icon("refresh", "s")} ${pulled ? t("shop_pull") : ""}</div>`
            : nothing}
          <div class="word-row">
            <h1 class="word">${t("shop_word")}</h1>
            ${shop ? html`<p class="status">${tn("shop_open", open.length)}</p>` : nothing}
            <button class="icon-btn ${busy ? "spin" : ""}" aria-label=${t("shop_reload")} ?disabled=${this.reloading} @click=${() => this.reload()}>${icon("refresh")}</button>
            ${inRow ? adder : nothing}
          </div>
          ${inRow ? nothing : adder}
          <efa-tabs
            label=${t("shop_tabs_label")}
            .options=${[
              { value: "laden", label: t("shop_by_aisle") },
              { value: "rezept", label: t("shop_by_recipe") },
            ]}
            .value=${this.mode}
            @change=${(e: CustomEvent<string>) => {
              this.mode = memo.mode = e.detail === "rezept" ? "rezept" : "laden";
            }}
          ></efa-tabs>
        </div>
      </header>
      <div class="body">
        <div class="panel" role="tabpanel" aria-label=${this.mode === "laden" ? t("shop_by_aisle") : t("shop_by_recipe")}>
          ${state === "error"
            ? failureCard(listFailure(store.shopFailure).failure, listFailure(store.shopFailure).place, () => store.retryShop())
            : !shop
              ? this.skeleton()
              : open.length
                ? html`<div class="card list">${this.listTop(open)} ${this.mode === "laden" ? this.byAisle(shop, open) : this.byRecipe(shop, open)}</div>`
                : html`<div class="card list none">
                    <h2 class="t1">${t("shop_all_done")}</h2>
                    <p class="hint">${t("shop_empty_hint")}</p>
                    <a class="btn secondary" href=${link({ name: "woche" })}>${t("shop_to_week")}</a>
                  </div>`}
        </div>
        ${shop && store.shopFailure ? html`<p class="stale" role="status">${icon("x", "s")}<span>${t("shop_reload_failed")}</span></p>` : nothing}
        ${shop ? this.cart(shop.items) : nothing} ${shop ? this.done(shop) : nothing}
      </div>
    </div>`;
  }
}
