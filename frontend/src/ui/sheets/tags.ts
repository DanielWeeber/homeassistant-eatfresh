import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, query, state } from "lit/decorators.js";
import { saveTags } from "../app/actions";
import { own } from "../app/router";
import { Watch, store } from "../app/store";
import { ui } from "../app/ui";
import { waiting } from "../components/blocks";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** Limits of the core (eatfresh/collection/set_tags). */
const TAGS_MAX = 30;
const TAG_LEN = 64;
const tidy = (s: string): string => s.replace(/\s+/g, " ").trim();
const same = (a: string, b: string): boolean => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/**
 * "Kategorien": every category a recipe can get as a row to tick, and one of your own. Saving shows at once,
 * "Rückgängig" puts the old ones back.
 */
@element("efa-sheet-tags")
export class SheetTags extends LitElement {
  @property({ type: Number }) recipe = 0;
  /** Chosen so far; null until the first tick (then the recipe's own categories count). */
  @state() private chosen: string[] | null = null;
  /** Own categories typed in this sheet. */
  @state() private added: string[] = [];
  @state() private error = "";
  @query("#tag-new") private input!: HTMLInputElement;

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      .rows li {
        border-top: 1px solid var(--ef-rule);
      }
      .tick {
        width: 100%;
        min-height: 56px;
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 17px;
        line-height: 1.25;
      }
      .tick .name {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      @media (hover: hover) {
        .tick:hover {
          background: var(--ef-card-2);
        }
      }
      .own {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .own .input {
        flex: 1;
        min-width: 0;
      }
      .add {
        width: 52px;
        height: 52px;
        border: 2px solid var(--ef-ink);
      }
      .said {
        display: grid;
        gap: 10px;
        justify-items: start;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    store.needTags();
  }

  /** The categories the recipe has now. */
  private get had(): string[] {
    return store.cook(this.recipe)?.tags ?? store.recipe(own(this.recipe)).recipe?.tags ?? [];
  }

  private toggle(tag: string): void {
    const now = this.chosen ?? this.had;
    const on = now.some((x) => same(x, tag));
    if (!on && now.length >= TAGS_MAX) {
      this.error = t("tags_too_many", { max: TAGS_MAX });
      return;
    }
    this.error = "";
    this.chosen = on ? now.filter((x) => !same(x, tag)) : [...now, tag];
  }

  private addOwn(): void {
    const tag = tidy(this.input.value);
    if (!tag) {
      this.input.focus();
      return;
    }
    if ([...tag].length > TAG_LEN) {
      this.error = t("tags_too_long", { max: TAG_LEN });
      this.input.focus();
      return;
    }
    const known = [...store.allTags, ...this.added].find((x) => same(x, tag));
    const name = known ?? tag;
    if (!known) this.added = [...this.added, name];
    const now = this.chosen ?? this.had;
    if (!now.some((x) => same(x, name))) this.toggle(name);
    if (!this.error) this.input.value = "";
    this.input.focus();
  }

  private save(e: Event): void {
    e.preventDefault();
    const before = this.had;
    const tags = this.chosen ?? before;
    ui.closeSheet();
    const unchanged = tags.length === before.length && tags.every((x) => before.some((y) => same(x, y)));
    if (!unchanged) saveTags(this.recipe, tags, before);
  }

  render(): TemplateResult {
    const chosen = this.chosen ?? this.had;
    const all = store.order([...new Set([...store.allTags, ...this.had, ...this.added])]);
    const list = store.tagsSettled || all.length
      ? all.length
        ? html`<ul class="rows">
            ${all.map((tag) => {
              const on = chosen.some((x) => same(x, tag));
              return html`<li>
                <button type="button" class="tick ${on ? "on" : ""}" role="checkbox" aria-checked=${on ? "true" : "false"} @click=${() => this.toggle(tag)}>
                  <span class="box">${on ? icon("check", "s") : nothing}</span><span class="name">${tag}</span>
                </button>
              </li>`;
            })}
          </ul>`
        : html`<p class="hint">${t("tags_none")}</p>`
      : html`${waiting()}<div class="skel" style="height: 168px" aria-hidden="true"></div>`;
    return html`<form @submit=${this.save}>
      ${list}
      <h3 class="sec">${t("tags_own")}</h3>
      <div class="own">
        <label class="input ${this.error ? "bad" : ""}">
          <input
            id="tag-new"
            type="text"
            placeholder=${t("tags_own_placeholder")}
            aria-label=${t("tags_own")}
            aria-describedby=${this.error ? "tags-error" : nothing}
            autocomplete="off"
            enterkeyhint="done"
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Enter") {
                e.preventDefault();
                this.addOwn();
              }
            }}
            @input=${() => (this.error = "")}
          />
        </label>
        <button type="button" class="icon-btn add" aria-label=${t("tags_add")} @click=${() => this.addOwn()}>${icon("plus")}</button>
      </div>
      ${this.error ? html`<p class="error" id="tags-error" role="alert">${icon("x", "s")}<span>${this.error}</span></p>` : nothing}
      <div class="stack">
        <button class="btn primary block" type="submit">${t("save")}</button>
      </div>
    </form>`;
  }
}
