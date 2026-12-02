/**
 * Registers the custom elements of the panel, one helper for all of them (instead of the decorator of Lit).
 *
 * After an update of EatFresh, a window that already runs an older build of the panel may load the new file (a new
 * address, so the browser runs it as a module of its own). The names of the elements are taken by then: the new
 * file then registers nothing at all, the window goes on with the build it has, and Home Assistant shows once per
 * window the note "EatFresh was updated." with the action "Reload". Nothing in `customElements` itself and nothing
 * of other elements is changed.
 *
 * This module runs before any element of the panel is registered (each of them imports it), so it sees the window
 * as the older build left it.
 */
import { setLanguage, t } from "../i18n";

/** Names an older build has registered: the panel (also that of 0.6.3) and the frame of the interface. */
const OLDER = ["eatfresh-panel", "efa-frame"];

/** True when an older build of the panel runs in this window. */
export const stale = OLDER.some((name) => customElements.get(name) !== undefined);

/** Global mark (one per window, shared by every build): the note has been shown. */
const NOTED = Symbol.for("eatfresh.update-noted");

interface HassHost extends HTMLElement {
  hass?: { locale?: { language?: string }; language?: string };
}

/** Asks Home Assistant to show its note (event hass-notification), once per window. */
function noteUpdate(): void {
  const marks = window as unknown as Record<symbol, boolean>;
  if (marks[NOTED]) return;
  marks[NOTED] = true;
  const root = document.querySelector<HassHost>("home-assistant");
  // The language of Home Assistant; its page carries it as well.
  setLanguage(root?.hass?.locale?.language ?? root?.hass?.language ?? document.documentElement.lang);
  const detail = {
    message: t("update_note"),
    action: { text: t("update_reload"), action: () => location.reload() },
    duration: -1,
    dismissable: true,
  };
  (root ?? window).dispatchEvent(new CustomEvent("hass-notification", { detail, bubbles: true, composed: true }));
}

/** Registers an element, unless an older build runs in this window. */
export function define(name: string, cls: CustomElementConstructor): void {
  if (stale) {
    noteUpdate();
    return;
  }
  // A name taken although no older build runs: two classes of this build under one name, or an element of
  // someone else. Said in the console, so it shows in every check of the panel.
  if (customElements.get(name)) console.error(`EatFresh: the element name ${name} is already taken`);
  else customElements.define(name, cls);
}

/** Class decorator: `@element("efa-…")` registers the class under that name (see define). */
export const element =
  (name: string) =>
  (cls: CustomElementConstructor): void =>
    define(name, cls);
