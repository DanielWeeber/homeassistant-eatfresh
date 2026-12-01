import { LitElement, html, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { ui } from "../app/ui";
import { base, controls } from "../styles";
import { t } from "../texts";
import { sheetCss } from "./styles";

/**
 * The question before a form with unsaved input is left. Staying is the main step and what closing the sheet
 * does; "Verwerfen" goes on to where the user wanted to go.
 */
@customElement("efa-sheet-leave")
export class SheetLeave extends LitElement {
  @property({ attribute: false }) leave: () => void = () => undefined;

  static styles = [base, controls, sheetCss];

  render(): TemplateResult {
    return html`<div class="stack">
      <button class="btn primary block" @click=${() => ui.closeSheet()}>${t("leave_stay")}</button>
      <button class="btn quiet danger block" @click=${() => this.leave()}>${t("leave_go")}</button>
    </div>`;
  }
}
