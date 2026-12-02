import { LitElement, html, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { hideRecipe } from "../app/actions";
import { own, router } from "../app/router";
import { Watch, store } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/**
 * What else can be done with a recipe of the cookbook (the menu of its page): changing it, its categories, and
 * taking it out of sight.
 */
@element("efa-sheet-recipe")
export class SheetRecipe extends LitElement {
  @property({ type: Number }) recipe = 0;
  @property() heading = "";

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [base, controls, sheetCss];

  render(): TemplateResult {
    const id = this.recipe;
    const shown = store.isSaved(own(id));
    return html`
      <button
        class="act"
        @click=${() => {
          ui.closeSheet();
          router.go({ name: "aendern", id });
        }}
      >
        ${icon("note")} ${t("menu_edit")}
      </button>
      <button class="act" @click=${() => ui.openSheet({ kind: "tags", id, title: this.heading })}>${icon("tag")} ${t("menu_tags")}</button>
      <button
        class="act"
        @click=${() => {
          ui.closeSheet();
          hideRecipe(id, shown);
        }}
      >
        ${icon(shown ? "hide" : "heart")} ${shown ? t("menu_hide") : t("menu_unhide")}
      </button>
    `;
  }
}
