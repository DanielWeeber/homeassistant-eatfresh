import { html, type TemplateResult } from "lit";
import { failText, type Failure } from "../api/errors";
import { t, type TextKey } from "../../i18n";

/**
 * A card that says in one sentence what is wrong, with "Nochmal". `place` names the thing that did not load, for
 * a failure the core gave no better words for. Styles: `surface` (.card, .msg) and `controls` (.btn).
 */
export const failureCard = (failure: Failure | null, place: TextKey, retry: () => void): TemplateResult =>
  html`<div class="card msg" role="alert">
    <h2 class="t2">${failText(failure, place)}</h2>
    <button class="btn secondary" @click=${retry}>${t("retry")}</button>
  </div>`;

/** Tells a screen reader that the place is being filled; the plates beside it are hidden from it. */
export const waiting = (): TemplateResult => html`<span class="sr" role="status">${t("loading")}</span>`;
