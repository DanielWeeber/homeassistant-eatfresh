import { LitElement, html, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { refKey, type RecipeRef } from "../app/router";
import { Watch, store } from "../app/store";
import "../components/ingredients";
import { base } from "../styles";
import { element } from "../define";

/** Ingredients while cooking on a phone. */
@element("efa-sheet-ingredients")
export class SheetIngredients extends LitElement {
  @property({ attribute: false }) ref!: RecipeRef;

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [base];

  render(): TemplateResult {
    const v = store.recipe(this.ref);
    return v.recipe ? html`<efa-ingredients large .lines=${v.recipe.ingredients} of=${refKey(store.resolve(this.ref))} ?busy=${v.busy}></efa-ingredients>` : html``;
  }
}
