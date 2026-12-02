import { LitElement, html, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { remove, tell } from "../app/actions";
import { own } from "../app/router";
import { SERVINGS_MAX, SERVINGS_MIN, Watch, store } from "../app/store";
import { ui } from "../app/ui";
import "../components/controls";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** What can be done with a planned dish. */
@element("efa-sheet-entry")
export class SheetEntry extends LitElement {
  @property({ type: Number }) recipe = 0;
  @property() date = "";

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [base, controls, sheetCss];

  disconnectedCallback(): void {
    super.disconnectedCallback();
    // Servings tapped a moment ago do not wait for the end of the pause.
    store.flushPlanServings();
  }

  protected updated(): void {
    // The entry is gone (moved or taken out on another device): nothing is left to do here.
    if (!store.entry({ id: this.recipe, date: this.date })) ui.closeSheet();
  }

  render(): TemplateResult {
    const key = { id: this.recipe, date: this.date };
    const e = store.entry(key);
    if (!e) return html``;
    const note = store.day(this.date).note;
    const date = this.date;
    return html`
      ${e.servings === null
        ? nothing
        : html`<div class="line">
            <span>${t("servings_label")}</span>
            <efa-stepper
              .value=${e.servings}
              .min=${SERVINGS_MIN}
              .max=${SERVINGS_MAX}
              @change=${(ev: CustomEvent<number>) => {
                const listed = e.onList;
                store.setPlanServings(key, ev.detail, (failure) => {
                  if (failure) ui.fail(tell("entry_servings_failed", failure));
                  else if (listed) ui.say(t("entry_servings_listed"));
                });
              }}
            ></efa-stepper>
          </div>`}
      <button class="act" @click=${() => ui.openSheet({ kind: "plan", dish: { ref: own(e.id), title: e.name, photo: e.photo, servings: e.servings }, move: key })}>${icon("move")} ${t("entry_move")}</button>
      <button class="act" @click=${() => ui.openSheet({ kind: "note", date })}>${icon("note")} ${note ? t("note_change") : t("entry_note")}</button>
      <button class="act" @click=${() => ui.openSheet({ kind: "pick", date })}>${icon("plus")} ${t("entry_more_dish")}</button>
      <button
        class="act danger"
        @click=${() => {
          // Servings tapped a moment ago go to the core first, while the entry is still there.
          store.flushPlanServings();
          ui.closeSheet();
          remove(e, date);
        }}
      >
        ${icon("trash")} ${t("entry_remove")}
      </button>
    `;
  }
}
