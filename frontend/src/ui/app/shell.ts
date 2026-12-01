import type { Hass } from "../api/types";

/**
 * Where the app lives: a panel inside Home Assistant. It scrolls its own area and keeps its tokens on the panel
 * element; bars and sheets stay inside the panel and never cover the sidebar.
 */
class Shell {
  /** The panel element; carries the theme attribute and is the place of everything fixed. */
  host: HTMLElement | null = null;
  /** The panel's own scroll area. */
  scroller: HTMLElement | null = null;
  /** The connection to Home Assistant; replaced on every state update. */
  hass: Hass | null = null;
  /** Path of the panel, without a slash at the end. */
  prefix = "/eatfresh-neu";

  /** Time zone of Home Assistant. */
  get zone(): string | undefined {
    return this.hass?.config?.time_zone;
  }
  scrollY(): number {
    return this.scroller?.scrollTop ?? 0;
  }
  scrollTo(y: number): void {
    this.scroller?.scrollTo(0, y);
  }
  /** Keeps the page still behind an open sheet. */
  lockScroll(on: boolean): void {
    if (this.scroller) this.scroller.style.overflowY = on ? "hidden" : "";
  }
  /** Opens or closes the sidebar of Home Assistant. */
  toggleMenu(): void {
    this.host?.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }
  /** Goes to an address of Home Assistant outside this panel, the way its own links do (no reload). */
  leave(path: string): void {
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }
}

export const shell = new Shell();
