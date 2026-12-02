import { LitElement, html, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { ui } from "../app/ui";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/**
 * The question before a form with unsaved input is left. Staying is the main step and what closing the sheet
 * does; "Verwerfen" goes on to where the user wanted to go.
 */
@element("efa-sheet-leave")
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
