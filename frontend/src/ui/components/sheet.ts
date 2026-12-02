import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, query } from "lit/decorators.js";
import { shell } from "../app/shell";
import { moving } from "../app/ui";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { element } from "../define";

/**
 * A sheet: a card that comes up from the bottom on a phone and sits in the middle on wider panels.
 * The browser's top layer would cover the sidebar of Home Assistant, so the dialog opens in place, inside the
 * panel, with its own scrim; Escape closes it, and the page behind it is inert (see app.ts).
 *
 * Closing asks the frame ("closed"); the page is free again at once. The frame then keeps the sheet a moment longer
 * with `leaving` set: it fades and drops a little (0.15s), takes no input, and says "gone" when it is done. Under
 * reduced motion the frame drops it at once.
 */
@element("efa-sheet")
export class EfaSheet extends LitElement {
  @property() heading = "";
  @property() sub = "";
  @property({ type: Boolean, reflect: true }) wide = false;
  /** Colour of the top edge: "senf" for notes, the green of the field otherwise. */
  @property({ reflect: true }) edge = "";
  /** Closed already: only its exit still runs (set by the frame). */
  @property({ type: Boolean, reflect: true }) leaving = false;
  @query("dialog") private dlg!: HTMLDialogElement;
  private exitTimer = 0;

  static styles = [
    base,
    controls,
    css`
      dialog {
        position: fixed;
        inset: auto 0 0 0;
        z-index: 50;
        margin: 0;
        width: 100%;
        max-width: 100%;
        max-height: 90%;
        padding: 0;
        border: 0;
        border-top: 5px solid var(--ef-linen);
        background: var(--ef-card);
        color: var(--ef-ink);
        box-shadow: var(--ef-shadow-sheet);
        overflow: hidden;
      }
      :host([edge="senf"]) dialog {
        border-top-color: var(--ef-senf);
      }
      dialog[open] {
        display: flex;
        flex-direction: column;
        animation: up 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .scrim {
        position: fixed;
        inset: 0;
        z-index: 49;
        background: var(--ef-scrim);
        animation: fade 0.24s;
      }
      /* the exit: faster than the entry, accelerating, sheet and scrim on one clock */
      :host([leaving]) dialog[open] {
        animation: down 0.15s cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      :host([leaving]) .scrim {
        animation: fade-out 0.15s cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      :host([leaving]) {
        pointer-events: none;
      }
      dialog:focus {
        outline: none;
      }
      :host([wide]) dialog {
        inset: 0;
        margin: auto;
        width: min(560px, calc(100% - 48px));
        max-height: min(760px, 86%);
        box-shadow: var(--ef-shadow-pop);
      }
      header {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        flex: none;
        padding: 12px 10px 8px 20px;
      }
      .titles {
        flex: 1;
        min-width: 0;
        padding-top: 8px;
      }
      h2 {
        font-family: var(--ef-font-narrow);
        font-size: 25px;
        line-height: 1.1;
        font-weight: 750;
        font-stretch: 88%;
        letter-spacing: -0.01em;
        text-wrap: balance;
        overflow-wrap: break-word;
      }
      .sub {
        margin-top: 4px;
        color: var(--ef-ink-2);
        font-size: 15px;
        line-height: 1.35;
      }
      .body {
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 8px 20px calc(22px + var(--ef-safe-bottom));
        scrollbar-color: var(--ef-ink-2) transparent;
      }
      @keyframes up {
        from {
          transform: translateY(40px);
          opacity: 0;
        }
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
      }
      @keyframes down {
        to {
          transform: translateY(16px);
          opacity: 0;
        }
      }
      @keyframes fade-out {
        to {
          opacity: 0;
        }
      }
    `,
  ];

  firstUpdated(): void {
    this.dlg.show();
    this.dlg.focus();
    // On the window, not on the sheet: Escape closes it also when the focus is no longer inside (a button that had it
    // was disabled or went away). The page behind the sheet is inert, so no other Escape is waiting there.
    window.addEventListener("keydown", this.onKey);
    shell.lockScroll(true);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this.exitTimer);
    window.removeEventListener("keydown", this.onKey);
    shell.lockScroll(false);
  }

  protected updated(changed: PropertyValues<this>): void {
    if (!changed.has("leaving") || !this.leaving) return;
    window.removeEventListener("keydown", this.onKey);
    shell.lockScroll(false);
    this.inert = true;
    // The exit ends with its animation; the timer stands in should no animation run (a hidden tab, no motion).
    this.exitTimer = window.setTimeout(() => this.gone(), moving() ? 260 : 0);
  }
  private gone = (): void => {
    window.clearTimeout(this.exitTimer);
    this.dispatchEvent(new CustomEvent("gone"));
  };
  private onExitEnd(e: AnimationEvent): void {
    if (this.leaving && e.animationName === "down") this.gone();
  }
  /** Asks the frame to close the sheet. */
  private close(): void {
    if (!this.leaving) this.dispatchEvent(new CustomEvent("closed"));
  }
  private onKey = (e: KeyboardEvent): void => {
    // Escape in a dialog of Home Assistant above the panel (its search, a more-info dialog) belongs to that dialog:
    // the sheet closes only for a key pressed in the panel or with the focus on the page itself.
    const from = e.composedPath()[0];
    const here = from === document.body || from === document.documentElement || from === document || from === window || (!!shell.host && e.composedPath().includes(shell.host));
    if (e.key === "Escape" && this.dlg.open && here) {
      e.preventDefault();
      this.close();
    }
  };

  /** The dialog was closed some other way than through the frame. */
  private closed(): void {
    shell.lockScroll(false);
    this.close();
  }

  render(): TemplateResult {
    return html`<div class="scrim" @click=${() => this.close()}></div>
      <dialog aria-label=${this.heading} aria-modal="true" tabindex="-1" @close=${this.closed} @animationend=${this.onExitEnd}>
        <header>
          <div class="titles">
            <h2>${this.heading}</h2>
            ${this.sub ? html`<p class="sub">${this.sub}</p>` : nothing}
          </div>
          <button class="icon-btn" aria-label=${t("close")} @click=${() => this.close()}>${icon("x")}</button>
        </header>
        <div class="body"><slot></slot></div>
      </dialog>`;
  }
}
