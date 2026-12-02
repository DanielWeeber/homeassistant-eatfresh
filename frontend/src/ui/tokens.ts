/**
 * Colour and type tokens of the interface ("Karteikasten"), light and dark, plus the frame of the panel.
 * They sit on the panel element (:host), so nothing leaks into Home Assistant; the shadow roots of the
 * building blocks inherit them. This file is the only place with colour values.
 *
 * Light or dark follows Home Assistant (attribute data-ha-dark, set from hass.themes.darkMode).
 * Gutters follow the width of the panel (container query), not of the window: the sidebar takes part of it.
 * Room for a notch and the home indicator comes from the variables of Home Assistant, which know the sidebar.
 * The panel clips (overflow: clip) instead of hiding its overflow: a box that clips cannot scroll, so a sheet that
 * takes the focus while it still lies below the edge (it comes up from there) does not move the whole panel up.
 */
export const TOKENS_CSS = `
:host {
  --ef-linen: #1f4b3f;
  --ef-linen-2: #2b5e50;
  --ef-on-linen: #fcfbf7;
  --ef-on-linen-2: #c5d6cc;
  --ef-ground: #e7ede3;
  --ef-ground-2: #d7e0d2;
  --ef-card: #fcfbf7;
  --ef-card-2: #eef0e8;
  --ef-ink: #1b1f23;
  --ef-ink-2: #56605a;
  --ef-rule: #c7d3c1;
  --ef-red: #d0473b;
  --ef-on-red: #ffffff;
  --ef-senf: #e3a417;
  --ef-on-senf: #1b1f23;
  --ef-primary: #1b1f23;
  --ef-primary-2: #30373d;
  --ef-on-primary: #fcfbf7;
  --ef-danger: #ad3227;
  --ef-tab: #fcfbf7;
  --ef-on-tab: #1b1f23;
  --ef-tab-done: #99aca4;
  --ef-on-tab-done: #1b1f23;
  --ef-scrim: rgba(17, 28, 24, 0.5);
  --ef-shadow-sheet: 0 -10px 36px rgba(17, 28, 24, 0.2);
  --ef-shadow-pop: 0 2px 6px rgba(17, 28, 24, 0.12), 0 10px 30px rgba(17, 28, 24, 0.22);

  --ef-font: "Archivo EF", Archivo, "Archivo EF Fallback", "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif;
  --ef-font-narrow: "Archivo EF", Archivo, "Archivo EF Fallback Narrow", "Arial Narrow", "Roboto Condensed", "Archivo EF Fallback", "Helvetica Neue", Arial, sans-serif;

  --ef-max: 1440px;
  --ef-edge: 4px;
  --ef-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
  --ef-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
  --ef-safe-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, env(safe-area-inset-left, 0px)));
  --ef-safe-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, env(safe-area-inset-right, 0px)));
  --ef-gl: max(16px, var(--ef-safe-left));
  --ef-gr: max(16px, var(--ef-safe-right));

  color-scheme: light;
  scrollbar-color: var(--ef-ink-2) transparent;
}
:host([data-ha-dark]) {
  --ef-linen: #235447;
  --ef-linen-2: #2f6657;
  --ef-on-linen: #f3f1e8;
  --ef-on-linen-2: #b9cdc2;
  --ef-ground: #0f1513;
  --ef-ground-2: #1c2622;
  --ef-card: #19231f;
  --ef-card-2: #25312c;
  --ef-ink: #f1efe6;
  --ef-ink-2: #a9b6ad;
  --ef-rule: #2e3c37;
  --ef-red: #d0473b;
  --ef-on-red: #ffffff;
  --ef-senf: #e3a417;
  --ef-on-senf: #1b1f23;
  --ef-primary: #f1efe6;
  --ef-primary-2: #fbfaf2;
  --ef-on-primary: #141a18;
  --ef-danger: #ff9285;
  --ef-tab: #151d1a;
  --ef-on-tab: #f1efe6;
  --ef-tab-done: #6a9182;
  --ef-on-tab-done: #141a18;
  --ef-scrim: rgba(0, 0, 0, 0.64);
  --ef-shadow-sheet: 0 -10px 36px rgba(0, 0, 0, 0.5);
  --ef-shadow-pop: 0 2px 6px rgba(0, 0, 0, 0.4), 0 10px 30px rgba(0, 0, 0, 0.5);
  color-scheme: dark;
}
@container ef-panel (min-width: 700px) {
  .ef-scroll {
    --ef-gl: max(28px, var(--ef-safe-left));
    --ef-gr: max(28px, var(--ef-safe-right));
  }
}
@container ef-panel (min-width: 1100px) {
  .ef-scroll {
    --ef-gl: max(56px, var(--ef-safe-left));
    --ef-gr: max(56px, var(--ef-safe-right));
    --ef-edge: 5px;
  }
}
:host {
  display: block;
  position: relative;
  height: 100%;
  overflow: hidden;
  overflow: clip;
  contain: layout paint;
  container: ef-panel / inline-size;
  background: var(--ef-ground);
  color: var(--ef-ink);
  -webkit-tap-highlight-color: transparent;
}
.ef-scroll {
  position: absolute;
  inset: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
  background: var(--ef-ground);
  color: var(--ef-ink);
  font-family: var(--ef-font);
  font-size: 16px;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}
::selection {
  background: var(--ef-senf);
  color: var(--ef-on-senf);
}
img { max-width: 100%; }
[hidden] { display: none !important; }
`;
