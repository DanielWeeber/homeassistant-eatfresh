import { LitElement, css, html, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { element } from "../define";

/** Elements on the page: a web font arriving moves line breaks without changing any box size. */
const live = new Set<EfaClamp>();
let fontsHooked = false;
const hookFonts = (): void => {
  if (fontsHooked || !document.fonts) return;
  fontsHooked = true;
  const again = (): void => {
    for (const el of live) el.refit(true);
  };
  document.fonts.addEventListener("loadingdone", again);
  void document.fonts.ready.then(again);
};

/** Little words that should not be the last thing before the ellipsis ("… mit Speck und …"). */
const WEAK = new Set([
  ..."und oder mit ohne in im auf an am aus von vom zu zum zur für dazu nach bei".split(" "),
  ..."and or with without on of the to for from".split(" "),
  ..."à la al alla e con &".split(" "),
]);

/** A piece the text may end after: a word, or one part of a compound joined by hyphens. */
interface Unit {
  core: string;
  /** Comma or hyphen at its end; dropped when the text ends here. */
  tail: string;
  /** A space stands before it. */
  space: boolean;
}

const unitsOf = (text: string): Unit[] => {
  const out: Unit[] = [];
  text
    .split(/\s+/)
    .filter(Boolean)
    .forEach((word, i) => {
      // "Bacon-Ciabatta-Sandwich" may end after "Bacon" or after "Ciabatta".
      (word.match(/[^-]+-*|-+/g) ?? [word]).forEach((part, j) => {
        const m = /^(.+?)([-,;:]+)$/.exec(part);
        out.push({ core: m ? m[1] : part, tail: m ? m[2] : "", space: i > 0 && j === 0 });
      });
    });
  return out;
};

/**
 * Text held to a number of lines. What does not fit ends after a whole word with an ellipsis, never inside one.
 * Screen readers get the full text.
 */
@element("efa-clamp")
export class EfaClamp extends LitElement {
  @property() text = "";
  @property({ type: Number }) lines = 2;
  /** Keep the height of all lines even when the text is shorter, so neighbours stand on the same lines. */
  @property({ type: Boolean, reflect: true }) reserve = false;
  /** Where not even the first word fits, show nothing rather than a broken word (small labels). */
  @property({ type: Boolean }) drop = false;

  private observer?: ResizeObserver;
  private fitted = "";
  private units: Unit[] = [];

  static styles = css`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      overflow-wrap: break-word;
      max-height: calc(var(--n, 2) * 1lh);
    }
    :host([reserve]) {
      min-height: calc(var(--n, 2) * 1lh);
    }
    .sr {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .last::after {
      content: " …";
      white-space: nowrap;
    }
    .last .p {
      display: none;
    }
    [hidden] {
      display: none;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    hookFonts();
    live.add(this);
    this.observer = new ResizeObserver(() => this.refit());
    this.observer.observe(this);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    live.delete(this);
    this.observer?.disconnect();
  }

  updated(): void {
    this.style.setProperty("--n", String(this.lines));
    this.refit(true);
  }

  /** Shows as many whole words as the lines hold. */
  refit(force = false): void {
    const box = this.renderRoot.querySelector(".box");
    const width = this.clientWidth;
    if (!box || width <= 0) return;
    const key = `${width}|${this.lines}|${this.text}`;
    if (!force && key === this.fitted) return;
    this.fitted = key;
    const words = [...box.querySelectorAll<HTMLElement>(".w")];
    const show = (n: number): boolean => {
      words.forEach((w, i) => {
        w.hidden = i >= n;
        w.classList.toggle("last", n < words.length && i === n - 1);
      });
      return this.scrollHeight <= this.clientHeight + 1;
    };
    if (show(words.length)) return;
    let lo = 1;
    let hi = words.length - 1;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (show(mid)) lo = mid;
      else hi = mid - 1;
    }
    while (lo > 1 && WEAK.has(this.units[lo - 1]?.core.toLowerCase() ?? "")) lo -= 1;
    lo = Math.min(lo, words.length);
    if (show(lo)) return;
    // Not even the first word fits beside the ellipsis: a label goes, a name stays whole without the ellipsis.
    if (this.drop) show(0);
    else words[lo - 1]?.classList.remove("last");
  }

  render(): TemplateResult {
    this.units = unitsOf(this.text);
    return html`<span class="sr">${this.text}</span><span class="box" aria-hidden="true">${this.units.map(
      (u) => html`${u.space ? " " : ""}<span class="w">${u.core}${u.tail ? html`<span class="p">${u.tail}</span>` : ""}</span>`,
    )}</span>`;
  }
}
