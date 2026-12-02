import { html, svg, type TemplateResult } from "lit";

/** Line icons on a 24 grid, drawn for this interface: 2 stroke, square ends, mitred corners. */
const SHAPES = {
  menu: svg`<path d="M3 7h18M3 12h18M3 17h18"/>`,
  search: svg`<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>`,
  plus: svg`<path d="M12 4.5v15M4.5 12h15"/>`,
  minus: svg`<path d="M4.5 12h15"/>`,
  x: svg`<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>`,
  check: svg`<path d="M4.5 12.5l5 5L19.5 7"/>`,
  back: svg`<path d="M15 4.5 7.5 12l7.5 7.5"/>`,
  right: svg`<path d="M9 4.5l7.5 7.5L9 19.5"/>`,
  arrow: svg`<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>`,
  heart: svg`<path d="M12 20.5 3.5 12a5 5 0 0 1 0-7 5 5 0 0 1 7 0L12 6.5 13.5 5a5 5 0 0 1 7 0 5 5 0 0 1 0 7z"/>`,
  home: svg`<path d="M4 20.5v-10l8-6.5 8 6.5v10z"/><path d="M10 20.5V14h4v6.5"/>`,
  calendar: svg`<path d="M3.5 5.5h17v15h-17zM3.5 10.5h17M8 3v5M16 3v5"/>`,
  cards: svg`<path d="M3.5 9h17v11.5h-17z"/><path d="M6 9V5h7v4M7.5 13.5h9M7.5 17h5"/>`,
  basket: svg`<path d="M3.5 9.5h17l-2 11h-13z"/><path d="M8.5 9.5 11 3.5M15.5 9.5 13 3.5"/>`,
  more: svg`<path d="M4 10.5h3v3H4zM10.5 10.5h3v3h-3zM17 10.5h3v3h-3z" fill="currentColor" stroke="none"/>`,
  kebab: svg`<path d="M10.5 4h3v3h-3zM10.5 10.5h3v3h-3zM10.5 17h3v3h-3z" fill="currentColor" stroke="none"/>`,
  list: svg`<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><path d="M3.5 5h3v3h-3zM3.5 10.5h3v3h-3zM3.5 16h3v3h-3z" fill="currentColor" stroke="none"/>`,
  aisle: svg`<path d="M3.5 20.5v-17h17v17"/><path d="M3.5 9h17M3.5 14.5h17"/>`,
  note: svg`<path d="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5z"/><path d="M13.5 7l3.5 3.5"/>`,
  trash: svg`<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13.5h10L18 7"/>`,
  move: svg`<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>`,
  refresh: svg`<path d="M20 4.5V10h-5.5M4 19.5V14h5.5"/><path d="M5 10a7.5 7.5 0 0 1 12.5-3l2.5 3M19 14a7.5 7.5 0 0 1-12.5 3L4 14"/>`,
  external: svg`<path d="M13.5 4.5h6v6M19.5 4.5 10.5 13.5M17.5 14v5.5h-13v-13H10"/>`,
  link: svg`<path d="M10.5 13.5l3-3"/><path d="M9 10.5 6 13.5a3.2 3.2 0 0 0 4.5 4.5l3-3M15 13.5l3-3A3.2 3.2 0 0 0 13.5 6l-3 3"/>`,
  tag: svg`<path d="M3.5 3.5h8l9 9-8 8-9-9z"/><path d="M7.5 6.5h2v2h-2z" fill="currentColor"/>`,
  up: svg`<path d="M4.5 15 12 7.5l7.5 7.5"/>`,
  down: svg`<path d="M4.5 9l7.5 7.5L19.5 9"/>`,
  photo: svg`<path d="M3.5 5.5h17v13h-17z"/><path d="M3.5 16l5-5 4 4 3-3 5 5"/><path d="M15 8h2.5v2.5H15z" fill="currentColor" stroke="none"/>`,
  hide: svg`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M9 12a3 3 0 0 0 6 0 3 3 0 0 0-6 0M4.5 19.5l15-15"/>`,
} as const;

export type IconName = keyof typeof SHAPES;

export const icon = (name: IconName, cls = ""): TemplateResult =>
  html`<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SHAPES[name]}</svg>`;
