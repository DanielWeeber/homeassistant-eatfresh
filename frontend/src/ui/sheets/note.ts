import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, query, state } from "lit/decorators.js";
import { tell } from "../app/actions";
import { Watch, store } from "../app/store";
import { ui } from "../app/ui";
import { icon } from "../icons";
import { base, controls } from "../styles";
import { t } from "../../i18n";
import { sheetCss } from "./styles";
import { element } from "../define";

/** A note is one line of at most 120 signs (the core counts the same way). */
const NOTE_MAX = 120;
/** As the core keeps a note: line breaks, control signs and runs of white space become one space, trimmed. */
const clean = (s: string): string =>
  s
    .replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
/** Length as the core counts it: signs, not UTF-16 units. */
const length = (s: string): number => [...s].length;

/** One line of your own for a day. The sheet stays open until the core has the note: a typed text must not get lost. */
@element("efa-sheet-note")
export class SheetNote extends LitElement {
  @property() date = "";
  @state() private text: string | null = null;
  @state() private busy = false;
  @state() private error = "";
  @query("input") private input!: HTMLInputElement;

  constructor() {
    super();
    new Watch(this, store);
  }

  static styles = [
    base,
    controls,
    sheetCss,
    css`
      .count {
        text-align: right;
        font-size: 14px;
        color: var(--ef-ink-2);
        margin-top: 6px;
        font-variant-numeric: tabular-nums;
      }
    `,
  ];

  firstUpdated(): void {
    queueMicrotask(() => this.input?.focus());
  }

  private get had(): string {
    return store.day(this.date).note;
  }

  /** This sheet is still the one open (it was not closed, and no other took its place while the core answered). */
  private get open(): boolean {
    const sheet = ui.sheet;
    return this.isConnected && sheet?.kind === "note" && sheet.date === this.date;
  }

  /** Writes the note (an empty text removes it) and closes the sheet once the core has it. */
  private async write(text: string, had: string): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = "";
    const date = this.date;
    const res = await store.planNote(date, text);
    this.busy = false;
    if (!res.ok) {
      // The sheet is gone meanwhile: the line says it, and "Nochmal" sends the same text again.
      if (this.open) this.error = tell("note_failed", res.failure);
      else ui.fail(tell("note_failed", res.failure), { label: t("retry"), run: () => SheetNote.send(date, text, had) });
      return;
    }
    if (this.open) ui.closeSheet();
    SheetNote.told(date, text, had);
  }

  /** Sends a note again from the toast. */
  private static async send(date: string, text: string, had: string): Promise<void> {
    const res = await store.planNote(date, text);
    if (res.ok) SheetNote.told(date, text, had);
    else ui.fail(tell("note_failed", res.failure), { label: t("retry"), run: () => SheetNote.send(date, text, had) });
  }

  /** The line after a note was written or removed; removing offers "Rückgängig". */
  private static told(date: string, text: string, had: string): void {
    if (text) ui.say(t("note_saved"));
    else
      ui.say(t("note_deleted"), {
        label: t("undo"),
        run: async () => {
          const back = await store.planNote(date, had);
          if (back.ok) ui.say(t("note_saved"));
          else ui.fail(tell("note_failed", back.failure));
        },
      });
  }

  private save(e: Event): void {
    e.preventDefault();
    const had = this.had;
    const text = clean(this.text ?? had);
    if (text === had) ui.closeSheet();
    else if (length(text) <= NOTE_MAX) void this.write(text, had);
  }

  render(): TemplateResult {
    const had = this.had;
    const text = this.text ?? had;
    return html`<form @submit=${this.save}>
      <label class="input ${this.error ? "bad" : ""}">
        <input
          id="note-text"
          type="text"
          placeholder=${t("note_placeholder")}
          aria-label=${t("note_word")}
          aria-describedby=${this.error ? "note-error" : nothing}
          autocomplete="off"
          enterkeyhint="done"
          ?disabled=${this.busy}
          .value=${text}
          @input=${(e: Event) => {
            // At most 120 signs as the core counts them (an attribute maxlength would count UTF-16 units: an emoji
            // takes two). What goes beyond is cut off, as maxlength would do.
            const input = e.target as HTMLInputElement;
            const signs = [...input.value];
            if (signs.length > NOTE_MAX) input.value = signs.slice(0, NOTE_MAX).join("");
            this.text = input.value;
            this.error = "";
          }}
        />
      </label>
      ${this.error ? html`<p class="error" id="note-error" role="alert">${icon("x", "s")}<span>${this.error}</span></p>` : nothing}
      <p class="count">${t("note_count", { n: length(text), max: NOTE_MAX })}</p>
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy ? t("saving") : t("save")}</button>
        ${had ? html`<button class="btn quiet danger block" type="button" ?disabled=${this.busy} @click=${() => this.write("", had)}>${t("note_delete")}</button>` : nothing}
      </div>
    </form>`;
  }
}
