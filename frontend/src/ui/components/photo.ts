import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import type { Photo } from "../app/store";
import { base } from "../styles";
import { element } from "../define";

/**
 * A photo in a fixed frame, cut square: the average colour shows until the image arrives.
 * A dish without a photo (or whose photo cannot be fetched) shows its first letter, set large.
 */
@element("efa-photo")
export class EfaPhoto extends LitElement {
  @property({ attribute: false }) photo: Photo | null = null;
  /** Width to height, e.g. "4 / 3". With "fill" the photo takes the height of its place instead. */
  @property() ratio = "4 / 3";
  /** Title of the dish; its first letter stands in when there is no photo. */
  @property() label = "";
  @property() sizes = "100vw";
  @property({ type: Boolean }) eager = false;
  @state() private broken = false;

  static styles = [
    base,
    css`
      :host {
        overflow: hidden;
        background: var(--ef-ground-2);
      }
      .box {
        position: relative;
        width: 100%;
        max-width: 100%;
        container-type: size;
      }
      .box.fill {
        height: 100%;
      }
      img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .none {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        background: var(--ef-ground-2);
        color: color-mix(in srgb, var(--ef-ink-2) 78%, var(--ef-ground-2));
        font-family: var(--ef-font-narrow);
        font-size: min(44cqw, 72cqh);
        line-height: 1;
        font-weight: 800;
        font-stretch: 78%;
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("photo") && changed.get("photo")?.small !== this.photo?.small) this.broken = false;
  }

  render(): TemplateResult {
    const p = this.broken ? null : this.photo;
    const fill = this.ratio === "fill";
    return html`<div class="box ${fill ? "fill" : ""}" style="${fill ? "" : `aspect-ratio:${this.ratio};`}${p?.color ? `background:${p.color}` : ""}">
      ${p
        ? html`<img
            src=${p.small}
            srcset=${p.large === p.small ? nothing : `${p.small} 480w, ${p.large} 1200w`}
            sizes=${this.sizes}
            alt=""
            draggable="false"
            loading=${this.eager ? "eager" : "lazy"}
            decoding="async"
            @error=${() => (this.broken = true)}
          />`
        : html`<div class="none" aria-hidden="true"><span>${this.label.trim().charAt(0).toUpperCase()}</span></div>`}
    </div>`;
  }
}
