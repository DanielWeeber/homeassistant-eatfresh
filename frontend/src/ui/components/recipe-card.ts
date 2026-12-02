import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { heart } from "../app/actions";
import { hostOf, minutes, titleParts } from "../app/format";
import { link } from "../app/router";
import { Watch, store, type Idea } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t } from "../../i18n";
import "./clamp";
import "./photo";
import { element } from "../define";

/**
 * A dish as a card: photo, name on two lines, one line of facts. Heart keeps it, plus plans it.
 * Photo, name and facts take the same room on every card, so a row of cards stands on the same lines.
 */
@element("efa-recipe-card")
export class EfaRecipeCard extends LitElement {
  @property({ attribute: false }) dish!: Idea;
  @property() ratio = "4 / 3";
  @property() sizes = "50vw";
  /** Show the second line of the name too (wide cards). */
  @property({ type: Boolean }) sub = false;
  /** Inside the cookbook every recipe is kept: the heart would only repeat itself. */
  @property({ type: Boolean }) kept = false;
  /** The quiet word after the time; empty: where the dish comes from. */
  @property() where = "";

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      :host {
        min-width: 0;
      }
      article {
        position: relative;
        height: 100%;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .media {
        position: relative;
      }
      .media a {
        display: block;
      }
      .on-photo {
        position: absolute;
        right: 8px;
        width: 44px;
        height: 44px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        transition: background-color 0.15s, transform 0.1s;
      }
      .on-photo:active {
        transform: translateY(1px);
      }
      .on-photo:focus-visible {
        box-shadow: 0 0 0 2px var(--ef-card);
      }
      .heart {
        top: 8px;
        background: var(--ef-card);
        color: var(--ef-ink);
      }
      .heart[aria-pressed="true"] {
        color: var(--ef-red);
      }
      .add {
        bottom: 8px;
        background: var(--ef-primary);
        color: var(--ef-on-primary);
      }
      @media (hover: hover) {
        .add:hover {
          background: var(--ef-primary-2);
        }
        .text:hover .t3 {
          text-decoration: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
      }
      .text {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 12px 14px 14px;
      }
      .t3 {
        hyphens: auto;
        hyphenate-limit-chars: 16 5 5;
        -webkit-hyphenate-limit-before: 5;
        -webkit-hyphenate-limit-after: 5;
      }
      .subline {
        margin-top: 2px;
        font-size: 15px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      /* One line at every width: the time keeps its room, the source shortens by whole words or drops. */
      .line {
        display: flex;
        align-items: baseline;
        gap: 0 8px;
        margin-top: auto;
        padding-top: 8px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      .line b {
        flex: none;
        white-space: nowrap;
        font-weight: 600;
        color: var(--ef-ink);
      }
      .line .where {
        flex: 1;
        min-width: 0;
      }
    `,
  ];

  render(): TemplateResult {
    const d = this.dish;
    const ref = store.resolve(d.ref);
    const saved = store.isSaved(ref);
    const { title, sub } = titleParts(d.title);
    const href = link({ name: "rezept", ref });
    const where = this.where || (saved ? t("cookbook") : store.sourceName(d.sourceId) || hostOf(d.url));
    const time = minutes(d.minutes);
    return html`<article class="card">
      <div class="media">
        <a href=${href} tabindex="-1" aria-hidden="true"><efa-photo .photo=${d.photo} ratio=${this.ratio} sizes=${this.sizes} label=${d.title}></efa-photo></a>
        ${this.kept
          ? nothing
          : html`<button class="on-photo heart" aria-pressed=${saved ? "true" : "false"} aria-label=${t(saved ? "heart_off_named" : "heart_on_named", { title })} @click=${() => heart(ref, d.title)}>
              ${icon("heart", saved ? "fill" : "")}
            </button>`}
        <button class="on-photo add" aria-label=${t("plan_named", { title })} @click=${() => ui.openSheet({ kind: "plan", dish: { ref, title: d.title, photo: d.photo, servings: d.servings } })}>${icon("plus")}</button>
      </div>
      <a class="text" href=${href}>
        <h3 class="t3"><efa-clamp .lines=${2} .text=${title}></efa-clamp></h3>
        ${this.sub && sub ? html`<p class="subline"><efa-clamp .lines=${1} .text=${sub}></efa-clamp></p>` : nothing}
        <p class="line">${time ? html`<b>${time}</b>` : nothing}<efa-clamp class="where" drop .lines=${1} .text=${where}></efa-clamp></p>
      </a>
    </article>`;
  }
}
