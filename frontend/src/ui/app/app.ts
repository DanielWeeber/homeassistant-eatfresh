import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import "../components/sheet";
import { icon, type IconName } from "../icons";
import "../sheets/entry";
import "../sheets/ingredients";
import "../sheets/leave";
import "../sheets/link";
import "../sheets/note";
import "../sheets/pick";
import "../sheets/picnic";
import "../sheets/plan";
import "../sheets/recipe-menu";
import "../sheets/shop";
import "../sheets/tags";
import { base, controls } from "../styles";
import { t, tn } from "../../i18n";
import "../views/cook";
import "../views/edit";
import "../views/picnic";
import "../views/recipe";
import "../views/recipes";
import "../views/shopping";
import "../views/start";
import "../views/week";
import { dayAndDate, longDate, titleParts } from "./format";
import { amountSub } from "./picnic";
import { link, router, type Route } from "./router";
import { shell } from "./shell";
import { dishesText } from "./shop-actions";
import { Watch, store } from "./store";
import { moving, ui, type SheetSpec, type Toast } from "./ui";
import { element } from "../define";

type Place = "start" | "woche" | "rezepte" | "einkauf";

/** The four places of the navigation. */
const places = (): Array<{ name: Place; label: string; icon: IconName; href: string }> => [
  { name: "start", label: t("nav_start"), icon: "home", href: link({ name: "start" }) },
  { name: "woche", label: t("nav_week"), icon: "calendar", href: link({ name: "woche" }) },
  { name: "rezepte", label: t("nav_recipes"), icon: "cards", href: link({ name: "rezepte" }) },
  { name: "einkauf", label: t("nav_shopping"), icon: "basket", href: link({ name: "einkauf" }) },
];

/** Place a route belongs to, for the mark in the navigation. */
const placeOf = (r: Route): Place => (r.name === "start" || r.name === "woche" ? r.name : r.name === "einkauf" || r.name === "picnic" ? "einkauf" : "rezepte");

const deepActive = (): HTMLElement | null => {
  let el = document.activeElement as HTMLElement | null;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement as HTMLElement;
  return el;
};

/** Whether `inner` stands inside `outer`, through shadow roots. */
const holds = (outer: Element, inner: Element): boolean => {
  for (let n: Node | null = inner; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (n === outer) return true;
  return false;
};

/** A sheet as it was last drawn: kept for its exit after it closed. */
interface DrawnSheet {
  key: string;
  heading: string;
  sub: string;
  edge: string;
  body: TemplateResult;
}

/** The frame: the green bar with the navigation, the current view, the open sheet and the toast. */
@element("efa-frame")
export class EfaFrame extends LitElement {
  private hadSheet = false;
  private opener: HTMLElement | null = null;
  /** Counts the sheets opened: a sheet opened while the last one still leaves is a new dialog. */
  private sheetSeq = 0;
  private drawn: DrawnSheet | null = null;
  /** The sheet that just closed, during its exit (the page is free already). */
  private leaving: DrawnSheet | null = null;
  /** A change of page closes the sheet without an exit. */
  private noExit = false;
  private offRoute?: () => void;
  /** The page last shown (the router counts pages; a new address of the same page does not count). */
  private page = router.epoch;
  /** Set by the panel on a frame of a new panel element: its first connection opens the view. */
  opening = false;

  constructor() {
    super();
    new Watch(this, store, ui);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.offRoute = router.subscribe(() => this.onRoute());
    // The same panel put in again: router.enter() has counted a new page while this frame was out and could not
    // hear it. The view is built anew now, not at some later render (in the middle of a save, whose answer would
    // then reach a view that is gone).
    if (router.epoch !== this.page) {
      this.page = router.epoch;
      this.requestUpdate();
    }
    document.addEventListener("visibilitychange", this.onReturn);
    window.addEventListener("pagehide", this.onLeave);
    // Home Assistant builds the panel anew when the user comes back from another panel: that opens the view, once.
    // The same panel put in again (after some time in the background) and a new frame after a change of language
    // only read (tidy: false).
    store.visit(router.route, true, this.opening);
    this.opening = false;
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.offRoute?.();
    document.removeEventListener("visibilitychange", this.onReturn);
    window.removeEventListener("pagehide", this.onLeave);
    this.onLeave();
  }

  /**
   * The user comes back to the app: what has grown old is read again. The app goes out of sight (another app, a
   * closed tab on a phone, which may never send "pagehide"): what still waits is sent now, as when the panel goes.
   */
  private onReturn = (): void => {
    if (document.visibilityState === "visible") store.visit(router.route, true);
    else if (document.visibilityState === "hidden") this.onLeave();
  };
  /** The panel goes: what still waits (servings, a change behind "Rückgängig") is sent now. */
  private onLeave = (): void => {
    // Servings first: a removal behind "Rückgängig" that the hint now sends comes after them.
    store.flushPlanServings();
    ui.hush();
  };

  /** A new page starts at the top, "back" returns to the old place. */
  private onRoute(): void {
    const y = router.restore;
    this.noExit = true;
    this.leaving = null;
    ui.closeSheet();
    store.visit(router.route);
    this.requestUpdate();
    const fresh = router.epoch !== this.page;
    this.page = router.epoch;
    void this.updateComplete.then(() =>
      setTimeout(() => {
        shell.scrollTo(y ?? 0);
        if (fresh) void this.focusView();
      }, 0),
    );
  }

  /**
   * After a change of page the focus would fall back to the document (the link that was used has gone): it goes
   * to the heading of the new page instead, so the keyboard and a screen reader carry on there. Focus that stands
   * outside the panel (the sidebar of Home Assistant) stays where it is.
   */
  private async focusView(): Promise<void> {
    const active = deepActive();
    if (active && active !== document.body && !holds(this, active) && !holds(active, this)) return;
    const view = this.renderRoot.querySelector("main")?.firstElementChild as LitElement | null | undefined;
    await view?.updateComplete;
    const h1 = view?.shadowRoot?.querySelector<HTMLElement>("h1");
    if (!h1) return;
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
  }

  static styles = [
    base,
    controls,
    css`
      /* The bar is the top of the green field; each main view continues the field below it. */
      .head {
        background: var(--ef-linen);
        color: var(--ef-on-linen);
        --ef-focus: var(--ef-on-linen);
      }
      .head-in {
        display: flex;
        align-items: center;
        gap: 2px;
        max-width: var(--ef-max);
        min-height: calc(52px + var(--ef-safe-top));
        margin: 0 auto;
        padding: calc(8px + var(--ef-safe-top)) var(--ef-gr) 0 var(--ef-gl);
      }
      .head-in > .icon-btn:first-child {
        margin-left: -10px;
      }
      /* Views without the bar still keep the room for a notch, in the colour of the field. */
      .band {
        height: var(--ef-safe-top);
        background: var(--ef-linen);
      }
      .brand {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        font-size: 17px;
        font-weight: 700;
      }
      .date {
        font-size: 14px;
        font-weight: 500;
        color: var(--ef-on-linen-2);
        white-space: nowrap;
      }
      .head.top {
        position: sticky;
        top: 0;
        z-index: 20;
      }
      .head.top .head-in {
        gap: 0;
        min-height: calc(64px + var(--ef-safe-top));
        padding-top: calc(10px + var(--ef-safe-top));
        padding-bottom: 10px;
      }
      .head.top .icon-btn:first-child {
        margin-right: 6px;
      }
      .head.top .brand {
        margin-right: 34px;
        font-size: 20px;
        font-weight: 800;
      }
      .head nav {
        display: flex;
        gap: 26px;
      }
      .head nav a {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        font-size: 17px;
        font-weight: 600;
      }
      .head nav a::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 5px;
        height: 3px;
        background: transparent;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .head nav a:hover::after {
          background: var(--ef-linen-2);
        }
      }
      .head nav a[aria-current="page"]::after {
        background: var(--ef-red);
      }
      .head.top .date {
        font-size: 16px;
      }

      .tabbar {
        position: fixed;
        inset: auto 0 0 0;
        z-index: 20;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        padding: 0 var(--ef-safe-right) 0 var(--ef-safe-left);
        background: var(--ef-card);
        border-top: 1px solid var(--ef-rule);
      }
      .tabbar a {
        display: grid;
        justify-items: center;
        align-content: start;
        gap: 6px;
        margin-top: -1px;
        padding: 14px 0 max(12px, var(--ef-safe-bottom));
        border-top: 4px solid transparent;
        font-size: 13px;
        line-height: 18px;
        font-weight: 600;
        color: var(--ef-ink-2);
        transition: color 0.15s, border-color 0.15s;
      }
      .tabbar a[aria-current="page"] {
        color: var(--ef-ink);
        border-top-color: var(--ef-red);
      }
      .tabbar a:focus-visible {
        outline-offset: -4px;
      }

      .toast {
        position: fixed;
        left: 50%;
        transform: translateX(-50%);
        z-index: 60;
        display: flex;
        align-items: center;
        gap: 10px;
        width: max-content;
        max-width: min(560px, calc(100% - 24px));
        min-height: 52px;
        padding: 4px 4px 4px 16px;
        border-radius: 10px;
        background: var(--ef-primary);
        color: var(--ef-on-primary);
        --ef-focus: var(--ef-on-primary);
        box-shadow: var(--ef-shadow-pop);
        font-size: 16px;
        font-weight: 600;
        line-height: 1.3;
        animation: pop 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .toast span {
        padding: 8px 12px 8px 0;
      }
      .toast .acts {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 6px;
        margin-left: auto;
      }
      /* two steps: the words and both buttons on one line where the panel is wide enough, else the buttons below */
      .toast.two {
        flex-wrap: wrap;
        max-width: min(760px, calc(100% - 24px));
        padding-bottom: 4px;
      }
      .toast button {
        min-height: 44px;
        padding: 0 14px;
        border-radius: 8px;
        border: 2px solid color-mix(in srgb, var(--ef-on-primary) 55%, transparent);
        font-weight: 700;
        white-space: nowrap;
        transition: border-color 0.15s;
      }
      @media (hover: hover) {
        .toast button:hover {
          border-color: var(--ef-on-primary);
        }
      }
      @keyframes pop {
        from {
          opacity: 0;
          transform: translate(-50%, 10px);
        }
      }
      /* a toast whose time is up fades out; one the user closed goes at once */
      .toast.out {
        animation: toast-out 0.12s cubic-bezier(0.4, 0, 1, 1) forwards;
        pointer-events: none;
      }
      @keyframes toast-out {
        to {
          opacity: 0;
        }
      }
    `,
  ];

  willUpdate(): void {
    if (ui.sheet && !this.hadSheet) {
      this.opener = deepActive();
      this.sheetSeq += 1;
      this.leaving = null;
    }
    // Closed: the sheet stays for its exit, unless the page changed or motion is reduced.
    if (!ui.sheet && this.hadSheet && !this.noExit && moving()) this.leaving = this.drawn;
    this.noExit = false;
  }

  updated(): void {
    // Focus returns to what opened the sheet. Where that is gone (the entry moved away), it goes to the way back.
    const has = !!ui.sheet;
    if (!has && this.hadSheet) {
      const target = this.opener?.isConnected ? this.opener : this.renderRoot.querySelector<HTMLElement>(".toast button");
      target?.focus({ preventScroll: true });
    }
    this.hadSheet = has;
    this.keepRoom();
  }

  /** Room the toast takes at the bottom of the page; 0 while none stands there. */
  private toastRoom = 0;
  /**
   * While a toast stands at the bottom, every view leaves that much more room below its end (`--ef-toast-room`), so
   * its last control (such as "Erledigt" under the shopping list) can stand clear of the toast. At the end of the
   * page the page moves up by as much, so that control does not lie under the toast that just came.
   */
  private keepRoom(): void {
    const toast = ui.sheet ? null : this.renderRoot.querySelector<HTMLElement>(".toast:not(.out)");
    const room = toast ? Math.ceil(toast.getBoundingClientRect().height) + 12 : 0;
    if (room === this.toastRoom) return;
    const sc = shell.scroller;
    const atEnd = !!sc && sc.scrollTop > 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2;
    const grow = room - this.toastRoom;
    this.toastRoom = room;
    this.style.setProperty("--ef-toast-room", `${room}px`);
    if (atEnd && grow > 0) shell.scrollTo(shell.scrollY() + grow);
  }

  private view(r: Route): TemplateResult {
    // The same page keeps its element when only its address changes (a hit that is kept), and gets a new one otherwise.
    switch (r.name) {
      case "woche":
        return html`<efa-view-week></efa-view-week>`;
      case "rezepte":
        return html`<efa-view-recipes></efa-view-recipes>`;
      case "einkauf":
        return html`<efa-view-shopping></efa-view-shopping>`;
      case "picnic":
        return html`<efa-picnic></efa-picnic>`;
      case "rezept":
        return html`${keyed(router.epoch, html`<efa-view-recipe .ref=${r.ref}></efa-view-recipe>`)}`;
      case "kochen":
        return html`${keyed(router.epoch, html`<efa-view-cook .ref=${r.ref}></efa-view-cook>`)}`;
      case "aendern":
        return html`${keyed(router.epoch, html`<efa-view-edit .recipe=${r.id}></efa-view-edit>`)}`;
      case "neu":
        return html`${keyed(router.epoch, html`<efa-view-edit .recipe=${null}></efa-view-edit>`)}`;
      default:
        return html`<efa-view-start></efa-view-start>`;
    }
  }

  private sheet(spec: SheetSpec): TemplateResult {
    let heading = "";
    let sub = "";
    let edge = "";
    let body: TemplateResult;
    switch (spec.kind) {
      case "pick":
        heading = dayAndDate(spec.date);
        sub = t("pick_sub");
        body = html`<efa-sheet-pick .date=${spec.date}></efa-sheet-pick>`;
        break;
      case "plan":
        heading = spec.move ? t("move_title") : t("plan_title");
        sub = titleParts(spec.dish.title).title;
        body = html`<efa-sheet-plan .dish=${spec.dish} .from=${spec.move ?? null}></efa-sheet-plan>`;
        break;
      case "entry":
        heading = titleParts(store.entry(spec)?.name ?? "").title;
        sub = dayAndDate(spec.date);
        body = html`<efa-sheet-entry .recipe=${spec.id} .date=${spec.date}></efa-sheet-entry>`;
        break;
      case "note":
        heading = t("note_word");
        sub = dayAndDate(spec.date);
        edge = "senf";
        body = html`<efa-sheet-note .date=${spec.date}></efa-sheet-note>`;
        break;
      case "ingredients": {
        const servings = store.recipe(spec.ref).servings;
        heading = t("ingredients");
        sub = servings !== null ? tn("for_servings", servings) : "";
        body = html`<efa-sheet-ingredients .ref=${spec.ref}></efa-sheet-ingredients>`;
        break;
      }
      case "link":
        heading = t("recipe_add");
        body = html`<efa-sheet-link></efa-sheet-link>`;
        break;
      case "tags":
        heading = t("tags_title");
        sub = titleParts(spec.title).title;
        body = html`<efa-sheet-tags .recipe=${spec.id}></efa-sheet-tags>`;
        break;
      case "recipe":
        heading = titleParts(spec.title).title;
        body = html`<efa-sheet-recipe .recipe=${spec.id} heading=${spec.title}></efa-sheet-recipe>`;
        break;
      case "leave":
        heading = t("leave_title");
        sub = t("leave_sub");
        body = html`<efa-sheet-leave .leave=${spec.leave}></efa-sheet-leave>`;
        break;
      case "shop-item": {
        const item = store.shop?.items.find((i) => i.item_id === spec.id);
        heading = item?.name ?? "";
        // The amount stands in the field below; the head says what the entry is for.
        sub = item ? dishesText(item) : "";
        body = html`<efa-sheet-shop-item .item=${spec.id}></efa-sheet-shop-item>`;
        break;
      }
      case "shop-aisle":
        heading = t("shop_department_title");
        sub = store.shop?.items.find((i) => i.item_id === spec.id)?.name ?? "";
        body = html`<efa-sheet-shop-aisle .item=${spec.id}></efa-sheet-shop-aisle>`;
        break;
      case "picnic-product": {
        const item = store.shop?.items.find((i) => i.item_id === spec.id);
        heading = t(spec.small ? "picnic_small_title" : "picnic_product_title", { name: item?.name ?? "" });
        sub = spec.small ? (item?.rest ? t("picnic_small_sub", { rest: item.rest }) : "") : item?.description ? amountSub(item.description) : t("shop_no_amount");
        body = html`<efa-sheet-picnic-product .item=${spec.id} .small=${spec.small}></efa-sheet-picnic-product>`;
        break;
      }
      case "picnic-send":
        heading = t("picnic_confirm_title");
        body = html`<efa-sheet-picnic-send></efa-sheet-picnic-send>`;
        break;
    }
    // A new kind gets a new dialog, so focus and scroll start fresh; so does a sheet opened while the last one leaves.
    this.drawn = { key: `${spec.kind}:${this.sheetSeq}`, heading, sub, edge, body };
    return this.sheetOf(this.drawn, false);
  }

  private sheetOf(d: DrawnSheet, leaving: boolean): TemplateResult {
    return html`${keyed(
      d.key,
      html`<efa-sheet
        heading=${d.heading}
        sub=${d.sub}
        edge=${d.edge}
        ?wide=${ui.layout !== "phone"}
        ?leaving=${leaving}
        @closed=${() => ui.closeSheet()}
        @gone=${() => {
          if (this.leaving?.key !== d.key) return;
          this.leaving = null;
          this.requestUpdate();
        }}
        >${d.body}</efa-sheet
      >`,
    )}`;
  }

  /**
   * The toast stands above the navigation and above a fixed action bar (the tab bar already keeps clear of the
   * home indicator; without it the toast does so itself). While a sheet is open it stands at the top instead,
   * above the scrim: there it covers nothing of the sheet and can still be read and used.
   */
  private toast(toast: Toast, lift: number, tabbar: boolean, out = false): TemplateResult {
    const place = ui.sheet ? "top: calc(12px + var(--ef-safe-top))" : `bottom: calc(var(--ef-nav-h, 0px) + ${lift}px${tabbar ? "" : " + var(--ef-safe-bottom)"})`;
    const two = !!toast.more && !!toast.action;
    // Fading out it is no longer news: no role, hidden from screen readers, no input.
    return html`<div class="toast ${two ? "two" : ""} ${out ? "out" : ""}" role=${out ? nothing : toast.alert ? "alert" : "status"} aria-hidden=${out ? "true" : nothing} ?inert=${out} style=${place}>
      <span>${toast.text}</span>
      ${toast.more || toast.action
        ? html`<div class="acts">
            ${toast.more ? html`<button @click=${() => ui.act("more")}>${toast.more.label}</button>` : nothing}
            ${toast.action ? html`<button @click=${() => ui.act()}>${toast.action.label}</button>` : nothing}
          </div>`
        : nothing}
    </div>`;
  }

  private head(top: boolean, active: Place, inert: boolean): TemplateResult {
    const date = html`<span class="date">${longDate(store.today)}</span>`;
    const menu = ui.menu ? html`<button class="icon-btn" aria-label=${t("menu")} @click=${() => shell.toggleMenu()}>${icon("menu")}</button>` : nothing;
    if (ui.navTop) {
      return html`<header class="head top" ?inert=${inert}>
        <div class="head-in">
          ${menu}
          <a class="brand" href=${link({ name: "start" })}>${t("app_name")}</a>
          <nav aria-label=${t("nav_label")}>${places().map((p) => html`<a href=${p.href} aria-current=${active === p.name ? "page" : nothing}>${p.label}</a>`)}</nav>
          <span class="grow"></span>
          ${date}
        </div>
      </header>`;
    }
    if (!top) return html`<div class="band"></div>`;
    return html`<header class="head" ?inert=${inert}>
      <div class="head-in">
        ${menu}
        <span class="brand">${t("app_name")}</span>
        <span class="grow"></span>
        ${date}
      </div>
    </header>`;
  }

  render(): TemplateResult {
    const r = router.route;
    const top = r.name === "start" || r.name === "woche" || r.name === "rezepte" || r.name === "einkauf" || r.name === "picnic";
    const cooking = r.name === "kochen";
    const tabbar = !ui.navTop && top;
    const active = placeOf(r);
    const inert = !!ui.sheet;
    // Views with a fixed action bar push the toast above it.
    const form = r.name === "aendern" || r.name === "neu";
    const lift = !ui.navTop && r.name === "woche" ? 96 : form || (ui.layout !== "desk" && (r.name === "rezept" || r.name === "picnic")) ? 100 : 16;
    return html`<div class="app" style="--ef-nav-h: ${tabbar ? "calc(66px + max(12px, var(--ef-safe-bottom)))" : "0px"}">
      ${cooking ? nothing : this.head(top, active, inert)}
      <main ?inert=${inert}>${this.view(r)}</main>
      ${tabbar
        ? html`<nav class="tabbar" aria-label=${t("nav_label")} ?inert=${inert}>
            ${places().map((p) => html`<a href=${p.href} aria-current=${active === p.name ? "page" : nothing}>${icon(p.icon)}<span>${p.label}</span></a>`)}
          </nav>`
        : nothing}
      ${ui.sheet ? this.sheet(ui.sheet) : this.leaving ? this.sheetOf(this.leaving, true) : nothing}
      ${ui.toast
        ? keyed(ui.toast.id, this.toast(ui.toast, lift, tabbar))
        : ui.faded && moving()
          ? keyed(ui.faded.id, this.toast(ui.faded, lift, tabbar, true))
          : nothing}
    </div>`;
  }
}
