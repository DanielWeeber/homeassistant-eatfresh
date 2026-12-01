/**
 * The type of the interface: Archivo as a variable font (width 62 to 125, weight 400 to 800), two files that
 * Home Assistant serves from the folder of the integration (custom_components/eatfresh/frontend/fonts/, with
 * OFL.txt). Nothing is fetched from another host.
 *
 * A @font-face rule inside a shadow root does not register a font, so the rules go into the document once.
 */

const FONT_PATH = "/eatfresh_static/fonts/";
const STYLE_ID = "eatfresh-app-fonts";

/** Subsets as the font is cut: the browser fetches the second file only for letters outside the first. */
const FILES = [
  {
    file: "archivo-latin-ext.woff2",
    range: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
  },
  {
    file: "archivo-latin.woff2",
    range: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
  },
];

/**
 * Stand-ins for the moment before the font file has arrived (or if it never does): fonts already on the device,
 * scaled so that words take the same room and stand on the same line.
 */
const FALLBACKS = `@font-face {
  font-family: "Archivo EF Fallback Narrow";
  src: local("HelveticaNeue-CondensedBold"), local("Helvetica Neue Condensed Bold"), local("Arial Narrow Bold"), local("ArialNarrow-Bold"), local("AvenirNextCondensed-Bold"), local("Roboto Condensed Bold"), local("RobotoCondensed-Bold");
  font-weight: 100 900;
  font-stretch: 50% 200%;
  size-adjust: 105%;
  ascent-override: 83.8%;
  descent-override: 20%;
  line-gap-override: 0%;
}
@font-face {
  font-family: "Archivo EF Fallback";
  src: local("Helvetica Neue"), local("HelveticaNeue"), local("Arial"), local("ArialMT");
  font-weight: 100 549;
  font-stretch: 50% 200%;
  size-adjust: 98%;
  ascent-override: 89.8%;
  descent-override: 21.4%;
  line-gap-override: 0%;
}
@font-face {
  font-family: "Archivo EF Fallback";
  src: local("Helvetica Neue Bold"), local("HelveticaNeue-Bold"), local("Arial Bold"), local("Arial-BoldMT");
  font-weight: 550 900;
  font-stretch: 50% 200%;
  size-adjust: 96%;
  ascent-override: 91.7%;
  descent-override: 21.9%;
  line-gap-override: 0%;
}
`;

/** The @font-face rules; `version` is added to the addresses so a new release fetches its own files. */
export function fontCss(version: string): string {
  const query = version ? `?v=${encodeURIComponent(version)}` : "";
  const faces = FILES.map(
    (f) => `@font-face {
  font-family: "Archivo EF";
  font-style: normal;
  font-weight: 400 800;
  font-stretch: 62% 125%;
  font-display: swap;
  src: url("${FONT_PATH}${f.file}${query}") format("woff2");
  unicode-range: ${f.range};
}
`,
  ).join("");
  return faces + FALLBACKS;
}

/** Announces the font in the document, once. `moduleUrl` is the address of the panel file (it carries the version). */
export function installFonts(moduleUrl: string): void {
  if (document.getElementById(STYLE_ID)) return;
  let version = "";
  try {
    version = new URL(moduleUrl).searchParams.get("v") ?? "";
  } catch {
    /* no version: the plain address works as well */
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = fontCss(version);
  document.head.appendChild(style);
}
