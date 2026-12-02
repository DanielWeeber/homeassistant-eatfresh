import { css, html, nothing, type TemplateResult } from "lit";
import { store } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { t } from "../../i18n";
import { waiting } from "./blocks";
import "./recipe-card";

/**
 * "Ideen fürs Abendessen": a row of cards from the core, with "Andere Ideen", and what is said while they load,
 * when there are none and when they could not be read. Start and Rezepte show the same row.
 * Styles: `surface` (.sec-head, .row, .hint), `controls` (.btn, .icon-btn) and `ideasCss`.
 */
export const ideasSection = (): TemplateResult => {
  const state = store.ideasState;
  const n = ui.layout === "desk" ? 4 : 6;
  const list = store.ideas.slice(0, n);
  const sizes = "(min-width: 1100px) 25vw, (min-width: 700px) 34vw, 72vw";
  let body: TemplateResult;
  if (state === "ready" && list.length) {
    body = html`${store.ideasFromSites ? nothing : html`<p class="hint sites">${t("ideas_sites_down")}</p>`}
      <div class="row ${store.ideasBusy ? "busy" : ""}" aria-busy=${store.ideasBusy ? "true" : "false"}>
        ${list.map((d) => html`<efa-recipe-card .dish=${d} ratio="4 / 3" sizes=${sizes} sub></efa-recipe-card>`)}
      </div>`;
  } else if (state === "ready") {
    body = html`<p class="hint">${t("ideas_empty")}</p>`;
  } else if (state === "error") {
    body = html`<div class="quiet" role="alert">
      <p class="hint">${t("ideas_failed")}</p>
      <button class="btn secondary small" @click=${() => store.needIdeas()}>${t("retry")}</button>
    </div>`;
  } else {
    body = html`${waiting()}
      <div class="row" aria-hidden="true">${Array.from({ length: n }, () => html`<div class="skel"></div>`)}</div>`;
  }
  return html`<section>
    <header class="sec-head">
      <h2 class="t2">${t("ideas_title")}</h2>
      ${state === "ready" ? html`<button class="icon-btn" aria-label=${t("ideas_more")} ?disabled=${store.ideasBusy} @click=${() => store.otherIdeas()}>${icon("refresh")}</button>` : nothing}
    </header>
    ${body}
  </section>`;
};

/** What the row of ideas needs beyond `surface`. */
export const ideasCss = css`
  .quiet {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 18px;
  }
  .sites {
    margin-bottom: 12px;
  }
  .row.busy {
    opacity: 0.5;
  }
  .row .skel {
    aspect-ratio: 4 / 3.9;
  }
`;
