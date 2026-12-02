import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { query, state } from "lit/decorators.js";
import { failText, type Failure } from "../api/errors";
import { linkKept } from "../app/actions";
import { isHttpUrl } from "../app/format";
import { own, router } from "../app/router";
import { store } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t, type TextKey } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** What a link brings when it goes wrong, in the words of this sheet. */
const LINK_SENTENCES: Record<string, TextKey> = {
  source_error: "err_source",
  source_blocked: "err_blocked",
  not_found: "link_no_recipe",
  invalid_format: "link_invalid",
};
const linkText = (f: Failure): string => (LINK_SENTENCES[f.code] ? t(LINK_SENTENCES[f.code]) : failText(f, "link_keep_failed"));

/** An address as it was pasted: without "https://" in front, it gets it ("example.com/rezept"). */
const asUrl = (text: string): string => (/^[a-z][a-z0-9+.-]*:/i.test(text) || !/^[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/.test(text) ? text : `https://${text}`);

/**
 * "Rezept hinzufügen", the two ways. A link: the address of any recipe page; EatFresh reads the recipe and keeps
 * it in the cookbook at once, the toast names its categories and offers "Rückgängig" (the recipe is hidden then,
 * never deleted). Or writing it oneself, which leads to the form of a new recipe.
 */
@element("efa-sheet-link")
export class SheetLink extends LitElement {
  @state() private busy = false;
  @state() private error = "";
  @query("input") private input!: HTMLInputElement;

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      .sec {
        display: block;
      }
      .own {
        margin-top: 22px;
        border-bottom: 1px solid var(--ef-rule);
      }
      .own .txt {
        text-align: left;
      }
      .own .t {
        font-family: var(--ef-font);
        font-stretch: 100%;
        font-weight: 600;
      }
      /* the second line reads like every other secondary line: regular weight */
      .own .meta {
        font-weight: 400;
      }
      .own > .ic:last-child {
        color: var(--ef-ink-2);
      }
    `,
  ];

  firstUpdated(): void {
    // An address handed over (the old path "link/<address>") stands in the field; nothing is fetched yet.
    const spec = ui.sheet;
    if (spec?.kind === "link" && spec.url && this.input) this.input.value = spec.url;
    setTimeout(() => this.input?.focus(), 0);
  }

  private async fetch(e: Event): Promise<void> {
    e.preventDefault();
    if (this.busy) return;
    const raw = this.input.value.trim();
    const url = asUrl(raw);
    this.error = !raw ? t("link_empty") : isHttpUrl(url) ? "" : t("link_invalid");
    if (this.error) {
      this.input.focus();
      return;
    }
    this.busy = true;
    const res = await store.keepLink(url);
    this.busy = false;
    const open = this.isConnected && ui.sheet?.kind === "link";
    if (!res.ok) {
      if (open) {
        this.error = linkText(res.failure);
        void this.updateComplete.then(() => this.input?.focus());
      } else ui.fail(linkText(res.failure));
      return;
    }
    const title = store.recipe(own(res.value.id)).recipe?.title ?? store.cook(res.value.id)?.name ?? "";
    if (open) {
      ui.closeSheet();
      router.go({ name: "rezept", ref: own(res.value.id) });
    }
    linkKept(res.value, title);
  }

  render(): TemplateResult {
    return html`<form novalidate @submit=${this.fetch}>
      <label class="sec" for="link-url">${t("link_sec")}</label>
      <label class="input ${this.error ? "bad" : ""}" for="link-url">
        ${icon("link")}
        <input
          id="link-url"
          type="url"
          inputmode="url"
          placeholder=${t("link_placeholder")}
          aria-invalid=${this.error ? "true" : "false"}
          aria-describedby=${this.error ? "link-error" : nothing}
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          ?disabled=${this.busy}
          @input=${() => (this.error = "")}
        />
      </label>
      ${this.error ? html`<p class="error" id="link-error" role="alert">${icon("x", "s")}<span>${this.error}</span></p>` : nothing}
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy ? t("link_busy") : t("link_go")}</button>
        <p class="hint">${t("link_hint")}</p>
      </div>
      <button
        type="button"
        class="act own"
        ?disabled=${this.busy}
        @click=${() => {
          ui.closeSheet();
          router.go({ name: "neu" });
        }}
      >
        ${icon("note")}
        <span class="txt"><span class="t">${t("write_own")}</span><span class="meta">${t("write_own_hint")}</span></span>
        ${icon("right")}
      </button>
    </form>`;
  }
}
