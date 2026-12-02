import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, query } from "lit/decorators.js";
import { shell } from "../app/shell";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { element } from "../define";

/**
 * A sheet: a card that comes up from the bottom on a phone and sits in the middle on wider panels.
 * The browser's top layer would cover the sidebar of Home Assistant, so the dialog opens in place, inside the
 * panel, with its own scrim; Escape closes it, and the page behind it is inert (see app.ts).
 */
@element("efa-sheet")
export class EfaSheet extends LitElement {
  @property() heading = "";
  @property() sub = "";
  @property({ type: Boolean, reflect: true }) wide = false;
  /** Colour of the top edge: "senf" for notes, the green of the field otherwise. */
  @property({ reflect: true }) edge = "";
  @query("dialog") private dlg!: HTMLDialogElement;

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
    window.removeEventListener("keydown", this.onKey);
    shell.lockScroll(false);
  }
  private onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape" && this.dlg.open) {
      e.preventDefault();
      this.dlg.close();
    }
  };

  private closed(): void {
    shell.lockScroll(false);
    this.dispatchEvent(new CustomEvent("closed"));
  }

  render(): TemplateResult {
    return html`<div class="scrim" @click=${() => this.dlg.close()}></div>
      <dialog aria-label=${this.heading} aria-modal="true" tabindex="-1" @close=${this.closed}>
        <header>
          <div class="titles">
            <h2>${this.heading}</h2>
            ${this.sub ? html`<p class="sub">${this.sub}</p>` : nothing}
          </div>
          <button class="icon-btn" aria-label=${t("close")} @click=${() => this.dlg.close()}>${icon("x")}</button>
        </header>
        <div class="body"><slot></slot></div>
      </dialog>`;
  }
}
