/**
 * Entry of the interface ("Karteikasten", 1.0.0) as the Home Assistant panel: element <eatfresh-panel>,
 * registered by the integration under /eatfresh. The paths of the panel before 1.0.0 lead to their new places
 * (see ui/app/router.ts).
 *
 * Home Assistant hands the element hass, narrow, route and panel. The element keeps the tokens on itself,
 * has its own scroll area, follows Home Assistant in language (hass.locale) and light or dark
 * (hass.themes.darkMode), shows the button for the sidebar when the sidebar is out of sight, and keeps its
 * routes as paths below the panel. The font files come from the folder of the integration; nothing is fetched
 * from another host.
 */
import type { Hass, PanelInfo, PanelRoute } from "./ui/api/types";
import "./ui/app/app";
import { router } from "./ui/app/router";
import { shell } from "./ui/app/shell";
import { store } from "./ui/app/store";
import { ui } from "./ui/app/ui";
import { define } from "./ui/define";
import { installFonts } from "./ui/fonts";
import { setLanguage } from "./i18n";
import { TOKENS_CSS } from "./ui/tokens";

const DEFAULT_PATH = "/eatfresh";

class EatFreshPanel extends HTMLElement {
  panel: PanelInfo | null = null;
  private _hass: Hass | null = null;
  private _route: PanelRoute | null = null;
  private _narrow = false;
  private scroller: HTMLElement | null = null;

  /** hass is replaced on every state update of Home Assistant; only what the interface reads from it is looked at. */
  set hass(hass: Hass | null) {
    this._hass = hass;
    if (this.isConnected) this.follow();
  }
  get hass(): Hass | null {
    return this._hass;
  }
  set narrow(narrow: boolean) {
    this._narrow = !!narrow;
    if (this.isConnected) this.follow();
  }
  get narrow(): boolean {
    return this._narrow;
  }
  set route(route: PanelRoute | null) {
    this._route = route;
    if (!this.isConnected) return;
    shell.prefix = this.basePath();
    router.sync();
  }
  get route(): PanelRoute | null {
    return this._route;
  }

  connectedCallback(): void {
    // Home Assistant creates the element anew after another panel was open: the state of the app lives in modules.
    installFonts(import.meta.url);
    if (!this.scroller) {
      const root = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = TOKENS_CSS;
      this.scroller = document.createElement("div");
      this.scroller.className = "ef-scroll";
      root.append(style, this.scroller);
      root.addEventListener("click", (e) => this.onClick(e as MouseEvent));
    }
    shell.host = this;
    shell.scroller = this.scroller;
    shell.prefix = this.basePath();
    ui.followWidth(this);
    router.enter();
    this.follow();
    // A new element on this path (the page loaded, back from another panel) opens the view; the same element put
    // in again (Home Assistant after some time in the background) keeps its frame, which only reads.
    if (!this.scroller.firstElementChild) this.mount(true);
  }

  private basePath(): string {
    if (this._route?.prefix) return this._route.prefix.replace(/\/+$/, "");
    if (this.panel?.url_path) return `/${this.panel.url_path}`;
    return DEFAULT_PATH;
  }

  /** Takes from hass what the interface follows: the connection, light or dark, the sidebar, the language. */
  private follow(): void {
    const hass = this._hass;
    if (!hass) return;
    const first = !shell.hass;
    shell.hass = hass;
    this.toggleAttribute("data-ha-dark", !!hass.themes?.darkMode);
    // Home Assistant shows its own menu button on these two conditions; without it the sidebar could not be opened.
    ui.setMenu(this._narrow || hass.dockedSidebar === "always_hidden");
    // Another language: every text is written anew.
    if (setLanguage(hass.locale?.language ?? hass.language) && this.scroller?.firstElementChild) this.mount();
    if (first) store.visit(router.route, true);
  }

  /** `opening`: the frame opens its view (the list is read with tidy: true); a new language only writes it anew. */
  private mount(opening = false): void {
    const frame = document.createElement("efa-frame") as HTMLElement & { opening?: boolean };
    frame.opening = opening;
    this.scroller?.replaceChildren(frame);
  }

  /** Links change the route without reloading Home Assistant: inside the panel, and over to its other panels. */
  private onClick(e: MouseEvent): void {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.composedPath().find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
    if (!a || !a.hasAttribute("href") || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    const prefix = shell.prefix;
    if (url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)) router.goPath(url.pathname);
    else {
      // A form with unsaved input asks first, also on the way to another panel.
      const leave = (): void => shell.leave(`${url.pathname}${url.search}`);
      if (router.ask(leave)) leave();
    }
  }
}

// An older build in this window keeps its own elements; see ui/define.ts.
define("eatfresh-panel", EatFreshPanel);
