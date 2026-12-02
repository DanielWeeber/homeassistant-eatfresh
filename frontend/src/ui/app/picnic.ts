/**
 * Picnic: what the view and its sheets know and do. EatFresh never orders. Every call to Picnic (search, send, take
 * out) runs only after a tap; opening the view, reading the list and typing call nothing.
 *
 * Kept here, in the memory of the page only: which rows go along ("senden"), the pieces tapped a moment ago, the
 * pieces of a smaller pack, the run that puts products into the cart and what came of it. A run goes on when the view
 * is left; its result card lives only until the view is left.
 */
import { failText, type Failure } from "../api/errors";
import type { WsPicnicProduct, WsPicnicSend, WsPicnicSendItem, WsShopItem, WsShopping } from "../api/types";
import { lang, locale, t, tn } from "../../i18n";
import { tell } from "./actions";
import { plainAmount } from "./format";
import { inCart, store } from "./store";
import { ui, type Action } from "./ui";

/** The most entries one call of `eatfresh/picnic/send` takes. */
export const SEND_MAX = 60;
export const PIECES_MAX = 20;
/** Pieces tapped are saved once the taps pause this long (one call per burst). */
const PIECES_SAVE_MS = 700;
/** The longest search text, and the longest text of a rest or a pack, the core takes. */
export const QUERY_MAX = 60;
export const REST_MAX = 30;
/** Codes of a failed entry that say something about that entry only: the run went on after it. */
const LIST_CODES = new Set(["twice", "not_on_list", "already_sent"]);
/** Failures of taking out that concern one entry: the next entry is still tried. */
const UNDO_ENTRY_CODES = new Set(["picnic_cart_changed", "picnic_maybe_no_undo", "picnic_nothing_to_undo", "not_found"]);

const lower = (s: string): string => s.trim().replace(/\s+/g, " ").toLocaleLowerCase();
const undo = (run: () => void | Promise<unknown>): Action => ({ label: t("undo"), run });

/** An amount of the core ("0.5 l") as the language writes it. */
export const localQty = (text: string): string => (lang() === "de" ? text.replace(/(\d)\.(\d)/g, "$1,$2") : text);
/** The amount of an entry as a cook reads it: "320g" is "320 g"; text that is no plain amount stays as written. */
export const qtyText = (text: string): string => plainAmount(text) ?? localQty(text);
/** The line under the heading of the sheet "Produkt": "für 320 g", or "6 auf der Liste" for a bare number. */
export const amountSub = (text: string): string => {
  const qty = qtyText(text);
  return /^\d+(?:[.,]\d+)?$/.test(text.trim()) ? t("picnic_product_sub_count", { n: qty }) : t("picnic_product_sub", { amount: qty });
};

let money: { locale: string; format: Intl.NumberFormat } | null = null;
/** A price in cent as the language writes it: "1,49 €". */
export const euro = (cents: number): string => {
  if (!money || money.locale !== locale()) money = { locale: locale(), format: new Intl.NumberFormat(locale(), { style: "currency", currency: "EUR" }) };
  return money.format.format(cents / 100);
};

/** What a run put into the cart, and what not. Counted in entries of the list, as the core answers. */
export interface SendResult {
  /** "unclear": the call itself failed (no answer), so the core may have put products into the cart. */
  kind: "done" | "partial" | "failed" | "unclear";
  /** Entries the run was asked for. */
  total: number;
  /** Entries surely in the cart (with at least their main product): what "Alles rückgängig" takes out again. */
  sent: number[];
  /** Entries in the cart with everything asked for. */
  whole: number;
  /** Products (lines of the cart) that surely went in. */
  products: number;
  /** Entries that are maybe in the cart. */
  maybe: number;
  /** Entries whose main product went in, the smaller pack not. */
  smallFailed: number;
  /** Entries that did not go in. */
  other: number;
  /** The run stopped at an error: entries after it were not tried. */
  stopped: boolean;
  /** Why nothing went in, or why the run broke off (one sentence), else "". */
  why: string;
  /** What "Alles rückgängig" came to, once it ran and something stayed in the cart. */
  undo?: { back: number; total: number; kept: Array<{ name: string; text: string }>; untried: number };
}

export interface Totals {
  /** Entries of the list that go along. */
  entries: number;
  /** Products (lines of the cart). */
  products: number;
  /** Sum of the priced products, in cent. */
  cents: number;
  /** Products without a known price. */
  unpriced: number;
}

class Picnic {
  /** A run is on its way: entries answered so far, of how many. */
  sending: { done: number; total: number } | null = null;
  result: SendResult | null = null;
  /** "Alles rückgängig" is on its way. */
  undoing = false;
  /** Rows the tick was set or taken by hand. */
  private choice = new Map<number, boolean>();
  /** Entries seen in the cart (or maybe there): open again, they go along only on purpose. */
  private wasSent = new Set<number>();
  /** Pieces tapped and not saved yet (by name); a 0 next to a smaller pack is never saved and stays here. */
  private pieces = new Map<string, number>();
  private timers = new Map<string, number>();
  /** Pieces of the smaller pack (by name): they go with the entry and are not saved by themselves. */
  private smalls = new Map<string, number>();
  /** What the last run said about a row that is still open. */
  private rowFailures = new Map<number, Failure>();
  private listeners = new Set<() => void>();
  private watchers = 0;

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  /** The view is on screen. Returns the function that ends it: then the result card and the marks of rows go. */
  watch(): () => void {
    this.watchers += 1;
    let on = true;
    return () => {
      if (!on) return;
      on = false;
      this.watchers -= 1;
      if (this.watchers > 0) return;
      this.flushPieces();
      this.result = null;
      this.rowFailures.clear();
    };
  }

  /** Notes what the list shows now (called before the view renders). */
  see(shop: WsShopping | null): void {
    if (!shop) return;
    for (const i of shop.items) if (i.sent_at !== null) this.wasSent.add(i.item_id);
  }

  // ------------------------------------------------------------------ what a row shows

  /** Pieces of the main product: what was tapped, else what the core says. 0 only next to a smaller pack. */
  amountOf(item: WsShopItem): number {
    const n = this.pieces.get(lower(item.name)) ?? item.amount;
    return item.product && n < 1 && this.smallOf(item) < 1 ? 1 : n;
  }
  /** Pieces of the smaller pack; 0 without one. */
  smallOf(item: WsShopItem): number {
    if (!item.small) return 0;
    return Math.max(0, this.smalls.get(lower(item.name)) ?? item.small_amount ?? 0);
  }
  /** Open on the list, with a product and at least one piece: it can go into the cart. */
  sendable(item: WsShopItem): boolean {
    return !!item.product && !item.skip && item.sent_at === null && this.amountOf(item) + this.smallOf(item) >= 1;
  }
  /**
   * Ticked "senden". By itself only what its recipe hands to Picnic, and never an entry that is partly in the cart
   * already or was there before.
   */
  picked(item: WsShopItem): boolean {
    if (!this.sendable(item)) return false;
    return this.choice.get(item.item_id) ?? (item.buyer === "picnic" && !item.cart_hint && !this.wasSent.has(item.item_id));
  }
  setPicked(item: WsShopItem, on: boolean): void {
    if (this.sending) return;
    this.choice.set(item.item_id, on);
    this.emit();
  }
  failureOf(id: number): Failure | null {
    return this.rowFailures.get(id) ?? null;
  }

  /** What the ticked rows come to. */
  totals(items: WsShopItem[]): Totals {
    const out: Totals = { entries: 0, products: 0, cents: 0, unpriced: 0 };
    for (const i of items) {
      if (!this.picked(i)) continue;
      out.entries += 1;
      const lines: Array<[WsPicnicProduct | null, number]> = [
        [i.product, this.amountOf(i)],
        [i.small, this.smallOf(i)],
      ];
      for (const [product, n] of lines) {
        if (!product || n < 1) continue;
        out.products += 1;
        if (product.price === null) out.unpriced += 1;
        else out.cents += product.price * n;
      }
    }
    return out;
  }

  // ------------------------------------------------------------------ pieces

  /** Pieces show at once and are saved a moment later; 1 to 20, 0 only while a smaller pack goes along. */
  setAmount(item: WsShopItem, amount: number): void {
    if (!item.product || this.sending) return;
    const key = lower(item.name);
    const min = this.smallOf(item) >= 1 ? 0 : 1;
    const value = Math.min(PIECES_MAX, Math.max(min, Math.round(amount)));
    // A count set by hand ends the split of the core; the smaller pack keeps the pieces it shows now.
    if (item.small && !this.smalls.has(key)) this.smalls.set(key, this.smallOf(item));
    this.pieces.set(key, value);
    window.clearTimeout(this.timers.get(key));
    this.timers.set(
      key,
      window.setTimeout(() => this.savePieces(item.name), PIECES_SAVE_MS),
    );
    this.emit();
  }

  private savePieces(name: string): void {
    const key = lower(name);
    window.clearTimeout(this.timers.get(key));
    this.timers.delete(key);
    const amount = this.pieces.get(key);
    const product = store.shop?.items.find((i) => lower(i.name) === key)?.product;
    // The core keeps 1 to 20; a 0 next to a smaller pack stays in the page until it is sent.
    if (amount === undefined || !product || amount < 1) return;
    this.pieces.delete(key);
    void store
      .shopRun(
        (shop) => {
          for (const i of shop.items) if (lower(i.name) === key && i.sent_at === null) i.amount = amount;
        },
        () => store.api.picnicMap(name, product, amount),
      )
      .then((res) => {
        if (!res.ok) ui.fail(tell("picnic_amount_failed", res.failure));
      });
    this.emit();
  }
  /** Pieces tapped a moment ago do not wait for the end of the pause. */
  flushPieces(): void {
    for (const key of [...this.timers.keys()]) {
      const name = store.shop?.items.find((i) => lower(i.name) === key)?.name;
      if (name) this.savePieces(name);
      else {
        window.clearTimeout(this.timers.get(key));
        this.timers.delete(key);
      }
    }
  }

  /** Pieces of the smaller pack: 0 to 20, at least 1 while the main product has none. */
  setSmallAmount(item: WsShopItem, amount: number): void {
    if (!item.small || item.sent_at !== null || this.sending) return;
    const min = this.amountOf(item) >= 1 ? 0 : 1;
    this.smalls.set(lower(item.name), Math.min(PIECES_MAX, Math.max(min, Math.round(amount))));
    this.emit();
  }

  /**
   * The pieces "Rückgängig" remembers again with a product. None while the core splits the amount by itself (a rest,
   * or pieces of a smaller pack): then it goes on doing so. Never 0, which the core does not keep.
   */
  private keptAmount(item: WsShopItem): number | undefined {
    const n = this.amountOf(item);
    return n >= 1 && !item.rest && !(item.small && this.smallOf(item) >= 1) ? n : undefined;
  }

  private forgetLocal(name: string): void {
    const key = lower(name);
    window.clearTimeout(this.timers.get(key));
    this.timers.delete(key);
    this.pieces.delete(key);
    this.smalls.delete(key);
  }

  // ------------------------------------------------------------------ remembering products (the store of EatFresh only)

  /**
   * Remembers a product for an ingredient. Without `amount` the core suggests the pieces (the list is read again).
   * "Rückgängig" brings back what was remembered before.
   */
  async map(item: WsShopItem, product: WsPicnicProduct, amount?: number, quiet = false): Promise<void> {
    const key = lower(item.name);
    const before = { product: item.product, amount: this.keptAmount(item) };
    this.forgetLocal(item.name);
    this.rowFailures.delete(item.item_id);
    const res = await store.shopRun(
      (shop) => {
        for (const i of shop.items) {
          if (lower(i.name) !== key || i.sent_at !== null) continue;
          i.product = { ...product };
          i.amount = amount ?? 1;
          i.rest = null;
        }
      },
      () => store.api.picnicMap(item.name, product, amount),
    );
    if (!res.ok) {
      ui.fail(tell("picnic_map_failed", res.failure));
      return;
    }
    // A row that just got its product goes along, when its recipe hands it to Picnic.
    this.choice.delete(item.item_id);
    if (quiet) return;
    const now = { ...item, product };
    ui.say(t("picnic_mapped", { name: item.name }), undo(() => (before.product ? this.map(now, before.product, before.amount, true) : this.unmap(now, true))));
  }

  /** Forgets the product of an ingredient (and with it its smaller pack). "Rückgängig" remembers both again. */
  async unmap(item: WsShopItem, quiet = false): Promise<void> {
    const key = lower(item.name);
    const before = { product: item.product, amount: this.keptAmount(item), small: item.small };
    if (!before.product) return;
    this.forgetLocal(item.name);
    this.rowFailures.delete(item.item_id);
    const res = await store.shopRun(
      (shop) => {
        for (const i of shop.items) {
          if (lower(i.name) !== key || i.sent_at !== null) continue;
          i.product = null;
          i.small = null;
          i.small_amount = 0;
          i.rest = null;
          i.amount = 1;
        }
      },
      () => store.api.picnicUnmap(item.name),
    );
    if (!res.ok) {
      ui.fail(tell("picnic_forget_failed", res.failure));
      return;
    }
    if (quiet) return;
    const product = before.product;
    ui.say(
      t("picnic_forgot", { name: item.name }),
      undo(async () => {
        const bare = { ...item, product: null, small: null };
        await this.map(bare, product, before.amount, true);
        if (before.small) await this.mapSmall({ ...bare, product }, before.small, true);
      }),
    );
  }

  /** Remembers (or with null forgets) the smaller pack for the rest; the core then splits the amount anew. */
  async mapSmall(item: WsShopItem, product: WsPicnicProduct | null, quiet = false): Promise<void> {
    const key = lower(item.name);
    const zero = this.amountOf(item) < 1;
    this.smalls.delete(key);
    // Without a smaller pack the main product needs at least one piece again.
    if (!product && zero) this.pieces.delete(key);
    this.rowFailures.delete(item.item_id);
    const res = await store.shopRun(
      (shop) => {
        for (const i of shop.items) {
          if (lower(i.name) !== key || i.sent_at !== null) continue;
          i.small = product ? { ...product } : null;
          if (!product) {
            i.small_amount = 0;
            if (i.amount < 1) i.amount = 1;
          }
        }
      },
      () => store.api.picnicMapSmall(item.name, product),
    );
    if (!res.ok) ui.fail(tell(product ? "picnic_small_failed" : "picnic_small_remove_failed", res.failure));
    else if (!quiet) ui.say(t(product ? "picnic_small_mapped" : "picnic_small_removed", { name: item.name }));
  }

  /** "Nie bei Picnic kaufen", or "Wieder aufnehmen". */
  async skip(item: WsShopItem, skip: boolean, quiet = false): Promise<void> {
    const key = lower(item.name);
    this.rowFailures.delete(item.item_id);
    const res = await store.shopRun(
      (shop) => {
        for (const i of shop.items) {
          if (lower(i.name) !== key) continue;
          i.skip = skip;
          // "Nie bei Picnic" goes before the choice of the recipe.
          i.buyer = skip ? "self" : (shop.groups.find((g) => g.key === i.group)?.buyer ?? "self");
        }
      },
      () => store.api.picnicSkip(item.name, skip),
    );
    if (!res.ok) ui.fail(tell("picnic_skip_failed", res.failure));
    else if (!quiet) ui.say(t(skip ? "picnic_skipped" : "picnic_unskipped", { name: item.name }), undo(() => this.skip({ ...item, skip }, !skip, true)));
  }

  // ------------------------------------------------------------------ into the cart, and out again

  /**
   * Puts the ticked rows into the Picnic cart, in parts of at most 60 entries. Runs only from the button of the
   * question "In den Warenkorb?"; a second tap while it runs sends nothing. After an error that stops the run no
   * further part goes.
   */
  async send(): Promise<void> {
    const shop = store.shop;
    if (this.sending || this.undoing || !shop || !shop.picnic.available) return;
    const wanted = shop.items
      .filter((i) => this.picked(i))
      .map((i) => {
        const small = this.smallOf(i);
        // The smaller pack itself comes from the store of the core; the page sends only its pieces.
        const entry: WsPicnicSendItem = { item_id: i.item_id, product_id: (i.product as WsPicnicProduct).id, amount: this.amountOf(i), ...(small ? { small_amount: small } : {}) };
        return { name: i.name, entry };
      });
    if (!wanted.length) return;
    // The list is not read by itself while the run goes: it would show the entry on its way as "maybe in the cart".
    const release = store.holdShopPoll();
    this.sending = { done: 0, total: wanted.length };
    this.result = null;
    this.rowFailures.clear();
    this.emit();
    this.flushPieces();

    // Whatever happens in the run, the button and the reading of the list come back (try/finally).
    let released = false;
    try {
      const sent: WsPicnicSend["sent"] = [];
      const failed: WsPicnicSend["failed"] = [];
      let broken: Failure | null = null;
      let stopped = false;
      let untried = 0;
      for (let at = 0; at < wanted.length; at += SEND_MAX) {
        const part = wanted.slice(at, at + SEND_MAX);
        if (broken || stopped) {
          // The core stopped at an error (or the call itself failed): no further part goes to Picnic.
          untried += part.length;
          if (stopped) for (const p of part) failed.push({ item_id: p.entry.item_id, code: "not_tried", message: "" });
          continue;
        }
        const res = await store.shopRun<WsPicnicSend>(
          null,
          () => store.api.picnicSend(part.map((p) => p.entry)),
          (answer) => (list) => Picnic.mark(list, answer),
        );
        if (res.ok) {
          sent.push(...(res.value.sent ?? []));
          failed.push(...(res.value.failed ?? []));
          if (Picnic.stoppedIn(part.map((p) => p.entry), res.value.failed ?? [])) stopped = true;
        } else {
          broken = res.failure;
          untried += part.length;
        }
        this.sending = { done: Math.min(wanted.length, at + part.length), total: wanted.length };
        this.emit();
      }

      const sentIds = new Set(sent.map((s) => s.item_id));
      const maybeIds = new Set(failed.filter((f) => f.code === "maybe_sent").map((f) => f.item_id));
      const smallFailed = failed.filter((f) => sentIds.has(f.item_id) && !maybeIds.has(f.item_id));
      const other = failed.filter((f) => !sentIds.has(f.item_id) && !maybeIds.has(f.item_id));
      // In the cart, or maybe: the pieces of the page are used up, and the row is ticked again only on purpose.
      for (const id of [...sentIds, ...maybeIds]) {
        this.choice.delete(id);
        this.wasSent.add(id);
        const name = wanted.find((w) => w.entry.item_id === id)?.name;
        if (name) this.forgetLocal(name);
      }
      for (const f of other) {
        this.rowFailures.set(f.item_id, { code: `picnic_${f.code || "error"}` });
        // Surely not in the cart: the row stays as it was ticked, so it can go again.
        this.wasSent.delete(f.item_id);
      }

      const sure = sent.filter((s) => !maybeIds.has(s.item_id));
      // No answer at all (the connection, or a fault of the page): the core may have worked, so nothing is said for sure.
      const unclear = !!broken && (broken.code === "offline" || broken.code === "unknown");
      const result: SendResult = {
        kind: sure.length && !failed.length && !broken ? "done" : sure.length || maybeIds.size ? "partial" : unclear ? "unclear" : "failed",
        total: wanted.length,
        sent: sure.map((s) => s.item_id),
        whole: sure.length - smallFailed.length,
        products: sure.reduce((n, s) => n + (s.amount >= 1 ? 1 : 0) + ((s.small_amount ?? 0) >= 1 ? 1 : 0), 0),
        maybe: maybeIds.size,
        smallFailed: smallFailed.length,
        other: other.filter((f) => f.code !== "not_tried").length,
        stopped: failed.some((f) => f.code === "not_tried") || (!!broken && untried > 0 && sure.length + maybeIds.size > 0),
        why: broken ? failText(broken, "picnic_send_failed") : "",
      };
      if (result.kind === "failed" && !broken) {
        const first = other.find((f) => f.code !== "not_tried") ?? other[0];
        result.why = first ? failText({ code: `picnic_${first.code || "error"}` }, "picnic_send_failed") : t("picnic_send_failed");
      }
      this.sending = null;
      release();
      released = true;
      // The core answered for fewer entries than asked (one left the list meanwhile), or did not answer at all: the
      // list shows what is there.
      if (unclear || (!broken && sent.length + failed.length < wanted.length)) void store.loadShop(false);
      if (this.watchers > 0) this.result = result;
      else this.tellAway(result);
      this.emit();
    } finally {
      if (!released) {
        this.sending = null;
        release();
        this.emit();
      }
    }
  }

  /**
   * The core stopped in this part: it reports the entries after the error as "not_tried", or the error is on the
   * last entry of the part. "error" for an entry that asked only for a smaller pack the core does not have is about
   * that entry alone; the core goes on after it.
   */
  private static stoppedIn(part: WsPicnicSendItem[], failed: WsPicnicSend["failed"]): boolean {
    if (failed.some((f) => f.code === "not_tried")) return true;
    const last = failed[failed.length - 1];
    if (!last || last.item_id !== part[part.length - 1]?.item_id) return false;
    if (last.code && LIST_CODES.has(last.code)) return false;
    const asked = part.find((p) => p.item_id === last.item_id);
    return !(last.code === "error" && asked && asked.amount < 1);
  }

  /** What the core answered, on the list at once: in the cart, or maybe there. */
  private static mark(shop: WsShopping, answer: WsPicnicSend): void {
    const at = new Date().toISOString();
    const maybe = new Set((answer.failed ?? []).filter((f) => f.code === "maybe_sent").map((f) => f.item_id));
    const sent = new Map((answer.sent ?? []).map((s) => [s.item_id, s]));
    for (const i of shop.items) {
      const s = sent.get(i.item_id);
      if (!s && !maybe.has(i.item_id)) continue;
      i.sent_at = at;
      i.sent_uncertain = maybe.has(i.item_id);
      i.cart_hint = null;
      if (s) {
        i.amount = s.amount;
        i.small_amount = s.small_amount ?? 0;
      }
    }
  }

  /** The view is not on screen when the run ends: one line tells how it went. */
  private tellAway(r: SendResult): void {
    if (r.kind === "done") ui.say(`${tn("picnic_done", r.products)}.`);
    else if (r.kind === "unclear") ui.fail(`${t("picnic_unclear_title")} ${t("picnic_unclear_hint")}`);
    else if (r.kind === "partial") ui.fail(t(r.other || r.smallFailed || r.why ? "picnic_partial_lead" : "picnic_partial_lead_maybe"));
    else ui.fail(`${t("picnic_failed_title")} ${r.why}`);
  }

  /**
   * "Alles rückgängig": takes what the last run put into the cart out again, entry by entry. A failure that concerns
   * one entry is told for that entry and the next one is tried; any other failure ends it (no further call to Picnic).
   */
  async undoAll(): Promise<void> {
    const r = this.result;
    if (!r || this.undoing || this.sending || !r.sent.length) return;
    this.undoing = true;
    this.emit();
    let back = 0;
    let untried = 0;
    let broken = false;
    const kept: Array<{ name: string; text: string }> = [];
    const left: number[] = [];
    for (const id of r.sent) {
      const item = store.shop?.items.find((i) => i.item_id === id);
      // Gone from the list or out of the cart already: nothing to take out.
      if (!item || !inCart(item)) continue;
      if (broken) {
        untried += 1;
        left.push(id);
        continue;
      }
      const run = store.picnicUndo(item, true);
      // A call for this entry is on its way already (a tap elsewhere): it settles the entry; the next one goes on.
      if (!run) continue;
      const res = await run;
      if (res.ok) {
        back += 1;
        this.choice.set(id, false);
        continue;
      }
      const failure: Failure = res.failure;
      kept.push({ name: item.name, text: failText(failure, "shop_cart_undo_failed") });
      // What concerns this entry alone is settled (the list shows it as "maybe in the cart"); anything else may work later.
      if (!UNDO_ENTRY_CODES.has(failure.code)) {
        broken = true;
        left.push(id);
      }
    }
    this.undoing = false;
    if (!kept.length && !untried) {
      this.result = null;
      ui.say(t("picnic_undo_all_done"));
    } else if (this.result === r) this.result = { ...r, sent: left, undo: { back, total: back + kept.length + untried, kept, untried } };
    this.emit();
  }
}

export const picnic = new Picnic();

/** "500 g · je 1,39 €" for more than one piece, else the pack alone (the price stands beside it). */
export const packText = (product: WsPicnicProduct, pieces: number): string =>
  [product.unit_quantity ?? "", pieces > 1 && product.price !== null ? t("picnic_each", { price: euro(product.price) }) : ""].filter(Boolean).join(" · ");

/** What the pieces of a product come to; "" for none, "ohne Preis" where Picnic gave none. */
export const linePrice = (product: WsPicnicProduct, pieces: number): string => (pieces < 1 ? "" : product.price === null ? t("picnic_no_price") : euro(product.price * pieces));

/** "etwa 18,40 €", with "(1 ohne Preis)" where a product has no price. */
export const sumText = (totals: Totals): string => {
  const sum = t("picnic_about", { sum: euro(totals.cents) });
  return totals.unpriced ? `${sum} (${tn("picnic_unpriced", totals.unpriced)})` : sum;
};
