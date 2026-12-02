/**
 * The address of a recipe page in a comparable form: the same rule as `normalize_source` of the core
 * (custom_components/eatfresh/kitchenowl.py), written once more for the browser. Both read the examples in
 * tests/fixtures/source_examples.json; the core in tests/test_v100_source_examples.py.
 *
 * This module imports nothing, so that a check can load it on its own.
 */

// Query parameters that only track where a click came from (the list of the core).
const TRACKING = new Set([
  "fbclid",
  "gclid",
  "gclsrc",
  "dclid",
  "gbraid",
  "wbraid",
  "msclkid",
  "yclid",
  "twclid",
  "ttclid",
  "igshid",
  "igsh",
  "li_fat_id",
  "mc_cid",
  "mc_eid",
  "mkt_tok",
  "_ga",
  "_gl",
  "_hsenc",
  "_hsmi",
  "oly_anon_id",
  "oly_enc_id",
  "vero_id",
  "s_cid",
  "ncid",
  "amp",
  "ref",
  "share",
]);
const TRACKING_PREFIXES = ["utm_", "pk_", "mtm_", "hsa_"];
const DEFAULT_PORTS = [":80", ":443"];
const SCHEME = /^[A-Za-z][A-Za-z0-9+\-.]*$/;

const isTracking = (name: string): boolean => {
  const key = name.trim().toLowerCase();
  return TRACKING.has(key) || TRACKING_PREFIXES.some((p) => key.startsWith(p));
};

/** Python's str.strip(): what Python counts as whitespace, at both ends. */
const SPACE = "[\\t\\n\\u000b\\f\\r\\u001c-\\u001f \\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]";
const STRIP = new RegExp(`^${SPACE}+|${SPACE}+$`, "g");
const strip = (s: string): string => s.replace(STRIP, "");

/** urllib.parse.unquote: %XX sequences as UTF-8 bytes, a broken sequence becomes U+FFFD, "%zz" stays as it is. */
function unquote(s: string): string {
  if (!s.includes("%")) return s;
  return s.replace(/(?:%[0-9A-Fa-f]{2})+/g, (run) => {
    const bytes = new Uint8Array(run.length / 3);
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(run.slice(i * 3 + 1, i * 3 + 3), 16);
    return new TextDecoder("utf-8").decode(bytes);
  });
}

/** urllib.parse.quote_plus with safe="": letters, digits and "_.-~" stay, a space becomes "+". */
const quotePlus = (s: string): string =>
  encodeURIComponent(s)
    .replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");

/** urllib.parse.parse_qsl(query, keep_blank_values=True). */
const parseQuery = (query: string): [string, string][] =>
  query
    .split("&")
    .filter(Boolean)
    .map((part) => {
      const at = part.indexOf("=");
      const [name, value] = at < 0 ? [part, ""] : [part.slice(0, at), part.slice(at + 1)];
      return [unquote(name.replace(/\+/g, " ")), unquote(value.replace(/\+/g, " "))];
    });

/** Python orders text by code points, JavaScript by UTF-16 units; they differ above U+FFFF. */
const byCodePoint = (a: string, b: string): number => {
  const x = [...a];
  const y = [...b];
  for (let i = 0; i < Math.min(x.length, y.length); i += 1) {
    const d = x[i].codePointAt(0)! - y[i].codePointAt(0)!;
    if (d) return d;
  }
  return x.length - y.length;
};
const byPair = (a: [string, string], b: [string, string]): number => byCodePoint(a[0], b[0]) || byCodePoint(a[1], b[1]);

/** The parts of urllib.parse.urlsplit the rule reads: netloc, path and query. */
function split(url: string): { netloc: string; path: string; query: string } {
  let rest = url.replace(/^[\u0000- ]+/, "").replace(/[\t\r\n]/g, "");
  const colon = rest.indexOf(":");
  if (colon > 0 && SCHEME.test(rest.slice(0, colon))) rest = rest.slice(colon + 1);
  let netloc = "";
  if (rest.startsWith("//")) {
    const ends = ["/", "?", "#"].map((c) => rest.indexOf(c, 2)).filter((i) => i >= 0);
    const end = ends.length ? Math.min(...ends) : rest.length;
    netloc = rest.slice(2, end);
    rest = rest.slice(end);
    // The core refuses such an address (ValueError); here it compares as nothing.
    if (netloc.includes("[") !== netloc.includes("]")) throw new Error("bracket");
  }
  const hash = rest.indexOf("#");
  if (hash >= 0) rest = rest.slice(0, hash);
  const ask = rest.indexOf("?");
  return ask >= 0 ? { netloc, path: rest.slice(0, ask), query: rest.slice(ask + 1) } : { netloc, path: rest, query: "" };
}

/**
 * A comparable form of the address of a recipe page: the scheme, the case of the host, a leading "www.", a default
 * port, a trailing slash, an "amp" segment at the start or the end, percent encoding in the path, the fragment and
 * tracking parameters do not matter. Other query parameters stay, in sorted order. "" when there is no address.
 */
export function sameSource(url: string): string {
  const text = strip(url);
  if (!text) return "";
  try {
    const parts = split(text.includes("//") ? text : `//${text}`);
    let host = parts.netloc.slice(parts.netloc.lastIndexOf("@") + 1).toLowerCase().replace(/\.+$/, "");
    for (const port of DEFAULT_PORTS) if (host.endsWith(port)) host = host.slice(0, -port.length);
    if (host.startsWith("www.")) host = host.slice(4);
    // Each segment on its own; an encoded slash stays "%2F".
    const segments = parts.path
      .split("/")
      .filter(Boolean)
      .map((s) => unquote(s).replace(/\//g, "%2F"));
    if (segments.length && segments[segments.length - 1].toLowerCase() === "amp") segments.pop();
    if (segments.length && segments[0].toLowerCase() === "amp") segments.shift();
    const path = segments.length ? `/${segments.join("/")}` : "";
    const params = parseQuery(parts.query)
      .filter(([name]) => !isTracking(name))
      .sort(byPair);
    const query = params.length ? `?${params.map(([k, v]) => `${quotePlus(k)}=${quotePlus(v)}`).join("&")}` : "";
    return `${host}${path}${query}`;
  } catch {
    return "";
  }
}
