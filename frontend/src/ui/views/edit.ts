import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { failText, type Failure } from "../api/errors";
import type { WsPhotoChange, WsRecipeFields, WsRecipeForm } from "../api/types";
import { tell } from "../app/actions";
import { draftKey, draftOfStored, dropDraft, handDraft, readDraft, storedOf, takeHandedDraft, writeDraft, type StoredDraft } from "../app/form-draft";
import { shrinkPhoto } from "../app/photo";
import {
  FIELD_NAMES,
  LIMITS,
  changed,
  check,
  clean,
  draftOf,
  emptyDraft,
  faultOf,
  filled,
  newRow,
  newStep,
  oneLine,
  signs,
  type Clean,
  type Draft,
  type Fault,
  type FieldName,
  type Faults,
  type Fields,
  type IngredientRow,
  type StepRow,
} from "../app/recipe-form";
import { link, own, router, type Guard, type Route } from "../app/router";
import { shell } from "../app/shell";
import { Watch, photoOf, store, type Load, type Photo } from "../app/store";
import { ui } from "../app/ui";
import { waiting } from "../components/blocks";
import "../components/photo";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t, tn, type TextKey } from "../../i18n";
import { element } from "../define";

/** The photo of the form: the one that is stored, none, or one from the device that waits in the core. */
type PhotoState = { kind: "stored" } | { kind: "none" } | { kind: "new"; url: string; blob: Blob; token: string; at: number };

/** The core keeps a photo for ten minutes; a little before that it is handed over again. */
const TOKEN_MS = 9 * 60 * 1000;

/** What the photo call says when it fails, as a sentence. */
const PHOTO_SENTENCES: Record<string, TextKey> = {
  photo_unreadable: "photo_bad",
  invalid_format: "photo_bad",
  photo_too_large: "photo_big",
  photo_timeout: "photo_slow",
  upload_expired: "photo_expired",
  photo_auth: "photo_auth",
};

/** Unsaved input is kept in the browser this long after the last change (and at once when the page goes). */
const KEEP_MS = 400;

let pen: CanvasRenderingContext2D | null | undefined;
/** Width the text of a field takes in its own font, in px; null where the browser cannot measure it. */
const textWidth = (input: HTMLInputElement): number | null => {
  if (pen === undefined) pen = document.createElement("canvas").getContext("2d");
  if (!pen) return null;
  const s = getComputedStyle(input);
  pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return pen.measureText(input.value).width;
};

/** One save of a new recipe and its repetition after upload_expired: its number and the first try it is judged by. */
interface Attempt {
  request: string;
  firstSent: string | null;
  firstBlob: Blob | null;
  /** The beginning of the form this try was made in (ViewEdit.round). */
  round: number;
  retried?: boolean;
}

const same = (a: string, b: string): boolean => a.toLocaleLowerCase() === b.toLocaleLowerCase();

const requestId = (): string => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
};

/**
 * "Rezept ändern" and "Neues Rezept": the card of a recipe while it is written. It keeps the build of the recipe
 * page (photo, name, ingredients, steps) and puts a field where that page shows a text. Saving and leaving stand
 * in a bar at the lower edge, above the keyboard of a phone.
 */
@element("efa-view-edit")
export class ViewEdit extends LitElement {
  /** Number of the recipe to change; null writes a new one. */
  @property({ attribute: false }) recipe: number | null = null;
  @state() private load: Load = "loading";
  @state() private failure: Failure | null = null;
  @state() private draft: Draft = emptyDraft();
  @state() private faults: Faults = new Map();
  @state() private photo: PhotoState = { kind: "none" };
  @state() private photoBusy = false;
  @state() private saving = false;
  /** The recipe was changed elsewhere: the bar asks what to do. */
  @state() private conflict = false;
  /** Read out at once: what stops the saving. */
  @state() private said = "";
  /** Height the keyboard of a phone takes from the lower edge. */
  @state() private keyboard = 0;
  /** Input of an earlier visit that was not saved: the bar offers to bring it back. */
  @state() private offer: StoredDraft | null = null;
  /** The input brought back had a photo that was not kept: it has to be chosen again. */
  @state() private photoAgain = false;
  @query("input[type=file]") private file!: HTMLInputElement;

  /** The fields as they were loaded; only what differs from them is sent. */
  private loaded: Fields = clean(emptyDraft()).fields;
  private revision = "";
  private stored: Photo | null = null;
  /** Categories typed in this form. */
  private ownTags: string[] = [];
  private request = requestId();
  /** What the first try of a new recipe sent, to tell a later answer "known already" apart. */
  private firstSent: string | null = null;
  /** The photo file that first try sent (null: none). */
  private firstBlob: Blob | null = null;
  /** Counts the beginnings of this form (start()): a save still on its way knows that the form began anew. */
  private round = 0;
  /** The page may go without a question (saved, or the user said so). */
  private free = false;
  private photoSeq = 0;
  /** Heights of the text areas are measured anew after the next render. */
  private refit = true;
  private width = "";
  /** The first fault is shown and read out after the next render in which the form takes focus again. */
  private faultDue = false;
  /** Where the unsaved input of this form is kept in the browser (null: not kept). */
  private key: string | null = null;
  private keepTimer = 0;
  /** The toast this form showed last for a failed save. */
  private failToast = 0;

  constructor() {
    super();
    new Watch(this, store, ui);
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      .edit {
        padding-bottom: calc(81px + var(--ef-safe-bottom));
      }
      .sheet {
        padding-bottom: 36px;
        background: var(--ef-card);
      }
      .top {
        margin-top: 22px;
      }
      .head {
        padding: 22px var(--ef-gr) 0 var(--ef-gl);
      }
      .head h1 {
        overflow-wrap: break-word;
      }
      /* the heading takes the focus after "Neu laden"; it is no control and shows no ring */
      .head h1:focus-visible {
        outline: none;
      }
      .part {
        padding: 0 var(--ef-gr) 0 var(--ef-gl);
      }
      section.part {
        margin-top: 38px;
      }
      section > .t2 {
        margin-bottom: 14px;
      }
      textarea {
        font: inherit;
        color: inherit;
        caret-color: var(--ef-red);
      }

      /* a field: its name above it, what is wrong below it */
      .f + .f {
        margin-top: 18px;
      }
      .lab {
        display: block;
        margin-bottom: 6px;
        font-size: 15px;
        line-height: 1.35;
        font-weight: 650;
      }
      .note {
        max-width: 46ch;
        margin-top: 6px;
      }
      /* a number field is narrow, and grows with what was typed up to the column, so a wrong entry stays readable:
         by the measured width of its text (--text), else by its number of characters */
      .input.num {
        width: min(100%, max(112px, calc(var(--text, calc(var(--chars, 0) * 1.15ch)) + 44px)));
      }
      .input.num input {
        font-variant-numeric: tabular-nums;
      }
      .input.area {
        align-items: stretch;
        padding: 12px 14px;
      }
      .input textarea {
        flex: 1;
        min-width: 0;
        min-height: 24px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--ef-ink);
        font-size: 16px;
        line-height: 1.5;
        resize: none;
        overflow: hidden;
      }
      .input textarea:focus-visible {
        outline: none;
      }
      .input textarea::placeholder {
        color: var(--ef-ink-2);
        opacity: 1;
      }
      .add {
        margin-top: 12px;
      }

      /* the photo: the frame the recipe page will show it in, or an open place for one */
      .hero {
        margin-top: 18px;
      }
      .pic {
        position: relative;
        background: var(--ef-ground-2);
      }
      .pic img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hero .under {
        padding: 0 var(--ef-gr) 0 var(--ef-gl);
      }
      .pick {
        width: 100%;
        min-height: 124px;
        padding: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        text-align: left;
      }
      .pick .words {
        display: grid;
        gap: 2px;
      }
      .pick b {
        font-size: 17px;
        font-weight: 650;
        color: var(--ef-ink);
      }
      .pic-acts {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        margin-top: 12px;
      }
      .working {
        margin-top: 10px;
      }

      /* ingredients: amount and name of one ingredient share one frame, under the names of the two columns */
      .cols,
      .pair {
        display: grid;
        grid-template-columns: minmax(0, 7.25rem) minmax(0, 1fr);
      }
      .cols {
        margin: 22px 48px 0 0;
      }
      .rows {
        display: grid;
        gap: 8px;
      }
      .line {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 44px;
        column-gap: 4px;
        align-items: center;
      }
      .pair {
        min-height: 52px;
        border: 2px solid var(--ef-ink);
        border-radius: 10px;
        background: var(--ef-card);
        /* the tint of the field in use ends at the round corners of the frame */
        overflow: hidden;
      }
      .pair:focus-within {
        outline: 3px solid var(--ef-focus, var(--ef-ink));
        outline-offset: 2px;
      }
      .pair input {
        width: 100%;
        min-width: 0;
        height: 48px;
        padding: 0 14px;
        border: 0;
        border-radius: 0;
        background: none;
        color: var(--ef-ink);
        font-size: 16px;
        font-weight: 650;
        transition: background-color 0.15s;
      }
      .pair input + input {
        border-left: 1px solid var(--ef-rule);
        font-weight: 400;
      }
      /* the frame shows that the row is in use, the tint which of its two fields */
      .pair input:focus-visible {
        outline: none;
        background: var(--ef-card-2);
      }
      .pair input::placeholder {
        color: var(--ef-ink-2);
        opacity: 1;
        font-weight: 400;
      }
      .pair.bad {
        border-color: var(--ef-danger);
      }
      .ing-row .mark {
        margin-top: 6px;
      }
      .ing-row .error {
        margin-bottom: 6px;
      }
      /* an ingredient that is gone from the recipe: an open place, like every open place here */
      .ing-row.gone .pair {
        border-style: dashed;
      }
      /* the mark belongs to the row above it: more room below than above */
      .ing-row.gone {
        padding-bottom: 8px;
      }
      /* a plain sentence: the dashed frame belongs to the missing rows below, not to the words about them */
      .gone-note {
        max-width: 46ch;
        margin-top: 22px;
        font-size: 16px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .gone-note + .cols {
        margin-top: 16px;
      }

      /* steps: each a field of its own, with its place in the order */
      .step + .step {
        margin-top: 10px;
      }
      .step-top {
        display: flex;
        align-items: center;
        min-height: 44px;
      }
      .step-top .lab {
        flex: 1;
        margin: 0;
      }
      /* the place of a step: the large narrow numeral of the recipe page */
      .step-top .n {
        font-family: var(--ef-font-narrow);
        font-size: 30px;
        line-height: 1;
        font-weight: 800;
        font-stretch: 78%;
        font-variant-numeric: tabular-nums;
        color: var(--ef-ink);
      }

      /* categories: boxes to tick, in columns */
      .ticks {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: 16px;
      }
      .ticks li {
        border-top: 1px solid var(--ef-rule);
      }
      .tick {
        width: 100%;
        min-height: 54px;
        padding: 6px 0;
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 17px;
        line-height: 1.25;
      }
      .tick .name {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .own {
        margin-top: 18px;
        max-width: 420px;
      }
      .own-row {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .own-row .input {
        flex: 1;
        min-width: 0;
      }
      .addtag {
        width: 52px;
        height: 52px;
        border: 2px solid var(--ef-ink);
      }
      @media (hover: hover) {
        .tick:hover {
          background: var(--ef-card-2);
        }
      }

      /* the bar: saving and leaving, and the question when the recipe changed elsewhere */
      .bar {
        bottom: var(--kb, 0px);
      }
      .bar .primary {
        flex: 1;
      }
      .bar .secondary {
        min-height: 56px;
      }
      .ask {
        flex: 1;
        display: grid;
        gap: 10px;
      }
      .ask p {
        max-width: 60ch;
        font-size: 16px;
        line-height: 1.35;
        font-weight: 600;
      }
      .ask p:focus-visible {
        outline: none;
      }
      /* the second sentence of the offer adds a detail: regular weight */
      .ask .aside {
        font-weight: 400;
      }
      .ask div {
        display: flex;
        gap: 10px;
      }
      /* above the keyboard the bar is as low as it can be */
      .typing .bar {
        padding-top: 6px;
        padding-bottom: 6px;
      }
      .typing .bar .btn {
        min-height: 44px;
      }

      /* could not be read, or on its way */
      .gone-page {
        display: grid;
        gap: 16px;
        justify-items: start;
        padding: 20px var(--ef-gr) 44px var(--ef-gl);
      }
      .wait-photo {
        margin-top: 18px;
        aspect-ratio: 4 / 3;
      }
      .wait {
        display: grid;
        gap: 18px;
        padding: 22px var(--ef-gr) 40px var(--ef-gl);
      }
      .wait .skel {
        height: 52px;
      }
      .wait .skel.short {
        width: 46%;
      }
      .form {
        display: contents;
      }
      /* the fields wait for the answer to the offer: they look as they are, not to be used (as a disabled control) */
      .form.held > * {
        opacity: 0.4;
      }

      /* tablet: the card stands in the middle, as the recipe does */
      .tablet.edit {
        padding: 28px var(--ef-gr) calc(112px + var(--ef-safe-bottom)) var(--ef-gl);
      }
      .tablet .sheet {
        max-width: 860px;
        margin: 0 auto;
        border-top: var(--ef-edge, 4px) solid var(--ef-linen);
      }
      .tablet .head,
      .tablet .part,
      .tablet .hero .under {
        padding-left: 28px;
        padding-right: 28px;
      }
      .tablet .head {
        padding-top: 28px;
      }
      .tablet .gone-page,
      .tablet .wait {
        padding: 20px 28px 12px;
      }
      .tablet .wait-photo {
        aspect-ratio: 16 / 9;
      }
      .tablet .sheet {
        padding-bottom: 40px;
      }
      .tablet .cols,
      .tablet .pair,
      .desk .cols,
      .desk .pair {
        grid-template-columns: minmax(0, 9.5rem) minmax(0, 1fr);
      }
      .tablet .ticks {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        column-gap: 24px;
      }
      .tablet .bar {
        padding-left: max(var(--ef-gl), calc(50% - 430px));
        padding-right: max(var(--ef-gr), calc(50% - 430px));
      }

      /* desk: photo and ingredients left, name and steps right, as the recipe page has them */
      .desk.edit {
        max-width: var(--ef-max);
        margin: 0 auto;
        padding: 32px var(--ef-gr) calc(128px + var(--ef-safe-bottom)) var(--ef-gl);
      }
      .desk .sheet {
        border-top: var(--ef-edge, 5px) solid var(--ef-linen);
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
        grid-template-areas: "hero head" "hero top" "ing steps" "tags tags";
        grid-template-rows: auto 1fr auto auto;
        column-gap: 48px;
        padding-bottom: 48px;
      }
      .desk .sheet.plain {
        display: block;
        padding: 0 44px 40px;
      }
      .desk .hero {
        grid-area: hero;
        margin-top: 0;
      }
      .desk .hero .under {
        padding: 0 0 0 44px;
      }
      .desk .hero.open .under {
        padding-top: 36px;
      }
      .desk .pick {
        min-height: 0;
        aspect-ratio: 16 / 9;
      }
      .desk .head {
        grid-area: head;
        padding: 30px 44px 0 0;
      }
      .desk .plain .head {
        padding-right: 0;
      }
      .desk .ask p {
        max-width: none;
      }
      .desk .top {
        grid-area: top;
        margin-top: 24px;
        padding: 0 44px 0 0;
      }
      .desk .part {
        padding: 0;
      }
      .desk .ing {
        grid-area: ing;
        margin-top: 44px;
        padding-left: 44px;
      }
      .desk .steps {
        grid-area: steps;
        margin-top: 44px;
        padding-right: 44px;
      }
      .desk .tags {
        grid-area: tags;
        margin-top: 48px;
        padding: 0 44px;
      }
      .desk .ticks {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        column-gap: 28px;
      }
      .desk .gone-page {
        padding: 20px 0 12px;
      }
      .desk .wait-photo {
        grid-area: hero;
        margin-top: 0;
      }
      .desk .wait {
        grid-area: top;
        align-content: start;
        padding: 24px 44px 12px 0;
      }
      .desk .bar {
        padding-left: max(var(--ef-gl), calc(50% - var(--ef-max) / 2 + var(--ef-gl)));
        padding-right: max(var(--ef-gr), calc(50% - var(--ef-max) / 2 + var(--ef-gr)));
      }
      .desk .bar .primary {
        flex: 0 0 auto;
        min-width: 300px;
      }
      .desk .ask {
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 24px;
      }
      .desk .ask .primary {
        min-width: 0;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    router.hold(this.guard);
    window.addEventListener("beforeunload", this.onUnload);
    window.visualViewport?.addEventListener("resize", this.onViewport);
    window.visualViewport?.addEventListener("scroll", this.onViewport);
    window.addEventListener("pagehide", this.keepNow);
    document.addEventListener("visibilitychange", this.onHidden);
    void this.start();
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    // Another panel, another language: what was typed is kept for the next visit.
    this.keepNow();
    window.removeEventListener("pagehide", this.keepNow);
    document.removeEventListener("visibilitychange", this.onHidden);
    router.hold(null);
    window.removeEventListener("beforeunload", this.onUnload);
    window.visualViewport?.removeEventListener("resize", this.onViewport);
    window.visualViewport?.removeEventListener("scroll", this.onViewport);
    // The photo from the device is not needed any more: its memory goes back.
    this.photoSeq += 1;
    this.dropPhoto();
  }

  protected willUpdate(): void {
    if (ui.layout !== this.width) {
      this.width = ui.layout;
      this.refit = true;
    }
  }

  protected updated(changedProps: PropertyValues): void {
    if (this.refit) {
      this.refit = false;
      for (const area of this.renderRoot.querySelectorAll("textarea")) this.fit(area);
    }
    for (const input of this.renderRoot.querySelectorAll<HTMLInputElement>(".input.num input")) {
      const width = textWidth(input);
      if (width !== null) (input.parentElement as HTMLElement).style.setProperty("--text", `${Math.ceil(width)}px`);
    }
    if (changedProps.has("keyboard") && this.keyboard > 0) this.keepInSight();
    if (changedProps.has("draft") || changedProps.has("photo")) this.keepSoon();
    if (this.faultDue && !this.saving) {
      this.faultDue = false;
      this.showFault();
    }
  }

  // ------------------------------------------------------------------ loading

  private async start(): Promise<void> {
    this.round += 1;
    this.key = draftKey(shell.hass?.user?.id, this.recipe);
    if (this.recipe === null) {
      // A form that begins anew (also the same element put in again by Home Assistant) saves with a number of its
      // own and remembers no earlier try; only "Wiederherstellen" brings them back. A save still on its way judges
      // its answer by its own values (create()).
      this.request = requestId();
      this.firstSent = null;
      this.firstBlob = null;
      this.draft = emptyDraft();
      this.loaded = clean(this.draft).fields;
      this.offer = null;
      this.photoAgain = false;
      this.load = "ready";
      this.findDraft();
      return;
    }
    this.load = "loading";
    this.failure = null;
    const res = await store.recipeForm(this.recipe);
    if (!this.isConnected) return;
    if (!res.ok) {
      this.failure = res.failure;
      this.load = "error";
      return;
    }
    this.take(res.value);
  }

  private take(form: WsRecipeForm): void {
    this.dropPhoto();
    this.draft = draftOf(form);
    this.loaded = clean(this.draft).fields;
    this.revision = form.revision;
    this.stored = photoOf(form);
    this.photo = this.stored ? { kind: "stored" } : { kind: "none" };
    this.faults = new Map();
    this.ownTags = [];
    this.conflict = false;
    this.offer = null;
    this.photoAgain = false;
    this.said = "";
    this.refit = true;
    this.load = "ready";
    this.findDraft();
  }

  // ------------------------------------------------------------------ unsaved input of an earlier visit

  /** Input handed over by the form of a new recipe goes in at once; input kept in the browser is offered. */
  private findDraft(): void {
    const handed = takeHandedDraft(this.recipe);
    if (handed) {
      this.apply(handed, false);
      ui.say(t("new_known_edit"));
      return;
    }
    const kept = readDraft(this.key);
    if (!kept) return;
    const base = this.recipe !== null && kept.base ? kept.base : this.loaded;
    if (!kept.photoNew && !kept.photoGone && JSON.stringify(clean(draftOfStored(kept)).fields) === JSON.stringify(base)) {
      dropDraft(this.key);
      return;
    }
    this.offer = kept;
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".ask p")?.focus({ preventScroll: true }));
  }

  /**
   * Puts kept input into the form. With `own` the input keeps the revision and the fields it was made on, so that
   * a change made elsewhere since then is asked about when saving (recipe_changed) and never overwritten quietly.
   */
  private apply(kept: StoredDraft, own: boolean): void {
    this.draft = draftOfStored(kept);
    if (this.recipe !== null && own) {
      if (kept.revision) this.revision = kept.revision;
      if (kept.base) this.loaded = kept.base;
    }
    // A new recipe goes on with the saving of the kept input: a try that got through answers again (created false)
    // and does not become a second recipe. The photo file of that try is not known any more (photos are never kept).
    // Input that was never sent keeps the number of this form.
    if (this.recipe === null && own && kept.request && kept.firstSent) {
      this.request = kept.request;
      this.firstSent = kept.firstSent;
      this.firstBlob = null;
    }
    if (kept.photoGone && this.recipe !== null && this.photo.kind !== "none") {
      this.dropPhoto();
      this.photo = { kind: "none" };
    }
    this.photoAgain = kept.photoNew;
    this.faults = new Map();
    this.offer = null;
    this.refit = true;
  }

  private restore(): void {
    if (!this.offer) return;
    this.apply(this.offer, true);
    this.said = t("draft_restored");
    this.focusField("f-title");
  }

  private discardKept(): void {
    this.offer = null;
    dropDraft(this.key);
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>("h1")?.focus());
  }

  /** Keeps what was typed in the browser a moment after the last change. */
  private keepSoon(): void {
    window.clearTimeout(this.keepTimer);
    this.keepTimer = window.setTimeout(this.keepNow, KEEP_MS);
  }

  /** Keeps what was typed now; input that equals what was loaded is not kept. */
  private keepNow = (): void => {
    window.clearTimeout(this.keepTimer);
    // An offer not answered yet keeps the input it offers; a form that is done keeps nothing.
    if (!this.key || this.load !== "ready" || this.offer || this.free) return;
    if (!this.dirty) {
      dropDraft(this.key);
      return;
    }
    const photoGone = this.photo.kind === "none" && !!this.stored && this.recipe !== null;
    const own = this.recipe !== null;
    // A new recipe keeps its request_id and what its first try sent, both from that first try on: saving again after
    // "Wiederherstellen" is the same.
    const save = !own && this.firstSent !== null ? { request: this.request, firstSent: this.firstSent } : undefined;
    writeDraft(this.key, storedOf(this.draft, this.photo.kind === "new" || this.photoAgain, photoGone, own ? this.revision : undefined, own ? this.loaded : undefined, save));
  };

  private onHidden = (): void => {
    if (document.visibilityState === "hidden") this.keepNow();
  };

  /** The form is done (saved or discarded): nothing is kept, and its failed-save toast goes. */
  private forget(): void {
    window.clearTimeout(this.keepTimer);
    dropDraft(this.key);
    if (this.failToast && ui.toast?.id === this.failToast) ui.hush();
    this.failToast = 0;
  }

  // ------------------------------------------------------------------ leaving

  /** What a save would send beyond the fields: the new photo, or that the old one goes. */
  private photoChange(): WsPhotoChange | undefined {
    if (this.photo.kind === "new") return { token: this.photo.token };
    if (this.photo.kind === "none" && this.stored && this.recipe !== null) return { remove: true };
    return undefined;
  }

  /** Something was typed, ticked or chosen that is not saved. */
  private get dirty(): boolean {
    if (this.load !== "ready") return false;
    return !!this.photoChange() || JSON.stringify(clean(this.draft).fields) !== JSON.stringify(this.loaded);
  }

  private guard: Guard = (leave) => {
    if (this.free || !this.dirty) return true;
    // What is on its way cannot be called back: the page stays until the answer.
    if (this.saving) return false;
    ui.openSheet({
      kind: "leave",
      leave: () => {
        this.free = true;
        this.forget();
        router.hold(null);
        ui.closeSheet();
        leave();
      },
    });
    return false;
  };

  /** Reloading or closing the window: the browser asks in its own words. */
  private onUnload = (e: BeforeUnloadEvent): void => {
    if (this.free || !this.dirty) return;
    e.preventDefault();
    e.returnValue = "";
  };

  /** Where "Abbrechen" and a finished change lead when the form was opened by its address. */
  private get home(): Route {
    return this.recipe === null ? { name: "rezepte" } : { name: "rezept", ref: own(this.recipe) };
  }

  private cancel(): void {
    router.close(this.home);
  }

  // ------------------------------------------------------------------ the keyboard of a phone

  /** The keyboard covers the lower edge without making the page shorter: the bar moves up by its height. */
  private onViewport = (): void => {
    const vv = window.visualViewport;
    if (!vv) return;
    const hidden = Math.round(window.innerHeight - vv.height - vv.offsetTop);
    // A bar of the browser that slides in and out is no keyboard, and neither is a page that is zoomed in.
    this.keyboard = hidden > 120 && vv.scale < 1.02 ? hidden : 0;
  };

  /** The field that is typed into stays above the bar. */
  private keepInSight(): void {
    void this.updateComplete.then(() => {
      const el = this.renderRoot.querySelector<HTMLElement>("input:focus, textarea:focus");
      const bar = this.renderRoot.querySelector<HTMLElement>(".bar");
      if (!el || !bar) return;
      const over = el.getBoundingClientRect().bottom + 12 - bar.getBoundingClientRect().top;
      if (over > 0) shell.scrollTo(shell.scrollY() + over);
    });
  }

  // ------------------------------------------------------------------ fields

  private set(patch: Partial<Draft>, ...cleared: string[]): void {
    this.draft = { ...this.draft, ...patch };
    this.clear(...cleared);
  }

  private clear(...places: string[]): void {
    if (!places.some((p) => this.faults.has(p))) return;
    const next = new Map(this.faults);
    for (const p of places) next.delete(p);
    this.faults = next;
  }

  /** A text area is as high as its text. */
  private fit(area: HTMLTextAreaElement): void {
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }

  private focusField(id: string): void {
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(`#${id}`)?.focus());
  }

  private setRow(key: number, patch: Partial<IngredientRow>): void {
    this.set({ rows: this.draft.rows.map((r) => (r.key === key ? { ...r, ...patch } : r)) }, `amount-${key}`, `name-${key}`, "ingredients");
  }

  private addRow(): void {
    if (this.draft.rows.length >= LIMITS.ingredients) {
      this.faults = new Map(this.faults).set("ingredients", { text: "e_ing_many", vars: { max: LIMITS.ingredients } });
      return;
    }
    const row = newRow();
    this.set({ rows: [...this.draft.rows, row] }, "ingredients");
    this.focusField(`f-amount-${row.key}`);
  }

  /** Takes a row out; the line that says so brings it back to its place. */
  private removeRow(key: number): void {
    const at = this.draft.rows.findIndex((r) => r.key === key);
    if (at < 0) return;
    const row = this.draft.rows[at];
    const next = this.draft.rows[at + 1] ?? this.draft.rows[at - 1];
    this.set({ rows: this.draft.rows.filter((r) => r.key !== key) }, `amount-${key}`, `name-${key}`, "ingredients");
    this.focusField(next ? `x-row-${next.key}` : "add-row");
    if (!oneLine(row.name) && !oneLine(row.amount)) return;
    ui.say(t("ing_removed"), {
      label: t("undo"),
      run: () => {
        if (!this.isConnected || this.draft.rows.some((r) => r.key === key)) return;
        const rows = [...this.draft.rows];
        rows.splice(Math.min(at, rows.length), 0, row);
        this.set({ rows });
        this.focusField(`f-name-${key}`);
      },
    });
  }

  /** Enter leads on: from the amount to the name, from the name to the next row (a new one after the last). */
  private rowKey(e: KeyboardEvent, row: IngredientRow, field: "amount" | "name"): void {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    if (field === "amount") {
      this.focusField(`f-name-${row.key}`);
      return;
    }
    const next = this.draft.rows[this.draft.rows.findIndex((r) => r.key === row.key) + 1];
    if (next) this.focusField(`f-amount-${next.key}`);
    else this.addRow();
  }

  private setStep(key: number, text: string): void {
    this.set({ steps: this.draft.steps.map((s) => (s.key === key ? { ...s, text } : s)) }, `step-${key}`, "steps");
  }

  private addStep(): void {
    if (this.draft.steps.length >= LIMITS.steps) {
      this.faults = new Map(this.faults).set("steps", { text: "e_steps_many", vars: { max: LIMITS.steps } });
      return;
    }
    const step = newStep();
    this.set({ steps: [...this.draft.steps, step] }, "steps");
    this.focusField(`f-step-${step.key}`);
  }

  private removeStep(key: number): void {
    const at = this.draft.steps.findIndex((s) => s.key === key);
    if (at < 0) return;
    const step = this.draft.steps[at];
    const next = this.draft.steps[at + 1] ?? this.draft.steps[at - 1];
    this.set({ steps: this.draft.steps.filter((s) => s.key !== key) }, `step-${key}`, "steps");
    this.focusField(next ? `x-step-${next.key}` : "add-step");
    if (!oneLine(step.text)) return;
    ui.say(t("step_removed"), {
      label: t("undo"),
      run: () => {
        if (!this.isConnected || this.draft.steps.some((s) => s.key === key)) return;
        const steps = [...this.draft.steps];
        steps.splice(Math.min(at, steps.length), 0, step);
        this.refit = true;
        this.set({ steps });
        this.focusField(`f-step-${key}`);
      },
    });
  }

  /** Moves a step one place; the focus stays on the step that moved. */
  private moveStep(key: number, by: -1 | 1): void {
    const steps = [...this.draft.steps];
    const at = steps.findIndex((s) => s.key === key);
    const to = at + by;
    if (at < 0 || to < 0 || to >= steps.length) return;
    [steps[at], steps[to]] = [steps[to], steps[at]];
    this.set({ steps });
    this.said = t("step_moved", { n: to + 1 });
    const wanted = by < 0 ? (to === 0 ? "down" : "up") : to === steps.length - 1 ? "up" : "down";
    this.focusField(`${wanted}-step-${key}`);
  }

  /** Enter ends a step and leads to the next one (the core keeps a step as one line). */
  private stepKey(e: KeyboardEvent, step: StepRow): void {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    const next = this.draft.steps[this.draft.steps.findIndex((s) => s.key === step.key) + 1];
    if (next) this.focusField(`f-step-${next.key}`);
    else this.addStep();
  }

  /** A method pasted in one piece: every line becomes a step of its own, a number in front goes. */
  private stepPaste(e: ClipboardEvent, step: StepRow): void {
    const text = e.clipboardData?.getData("text/plain") ?? "";
    const lines = text
      .split(/\r?\n/)
      .map((l) => oneLine(l.replace(/^\s*(?:\d{1,2}[.):]|[-–•*])\s+/, "")))
      .filter(Boolean);
    if (lines.length < 2) return;
    e.preventDefault();
    const area = e.target as HTMLTextAreaElement;
    const head = area.value.slice(0, area.selectionStart);
    const tail = area.value.slice(area.selectionEnd);
    const texts = [...lines];
    texts[0] = `${head}${texts[0]}`;
    texts[texts.length - 1] = `${texts[texts.length - 1]}${tail}`;
    const at = this.draft.steps.findIndex((s) => s.key === step.key);
    const room = LIMITS.steps - (this.draft.steps.length - 1);
    const added = texts.slice(0, Math.max(1, room)).map((line, i) => (i === 0 ? { ...step, text: line } : newStep(line)));
    const steps = [...this.draft.steps];
    steps.splice(at, 1, ...added);
    this.refit = true;
    this.set({ steps }, `step-${step.key}`);
    this.focusField(`f-step-${added[added.length - 1].key}`);
  }

  // ------------------------------------------------------------------ categories

  private toggleTag(tag: string): void {
    const now = this.draft.tags;
    const on = now.some((x) => same(x, tag));
    if (!on && now.length >= LIMITS.tags) {
      this.faults = new Map(this.faults).set("tags", { text: "tags_too_many", vars: { max: LIMITS.tags } });
      return;
    }
    this.set({ tags: on ? now.filter((x) => !same(x, tag)) : [...now, tag] }, "tags");
  }

  private addTag(): void {
    const input = this.renderRoot.querySelector<HTMLInputElement>("#f-tag");
    if (!input) return;
    const tag = oneLine(input.value);
    input.focus();
    if (!tag) return;
    if (signs(tag) > LIMITS.tag) {
      this.faults = new Map(this.faults).set("tags", { text: "tags_too_long", vars: { max: LIMITS.tag } });
      return;
    }
    const name = [...store.allTags, ...this.draft.tags, ...this.ownTags].find((x) => same(x, tag)) ?? tag;
    if (!this.ownTags.some((x) => same(x, name))) this.ownTags = [...this.ownTags, name];
    if (!this.draft.tags.some((x) => same(x, name))) this.toggleTag(name);
    else this.requestUpdate();
    if (!this.faults.has("tags")) input.value = "";
  }

  // ------------------------------------------------------------------ photo

  private dropPhoto(): void {
    if (this.photo.kind === "new") URL.revokeObjectURL(this.photo.url);
  }

  private photoFault(code: string): void {
    this.faults = new Map(this.faults).set("photo", { text: PHOTO_SENTENCES[code] ?? "photo_failed" });
  }

  /** A photo was chosen: it is made small and upright here, handed to the core, and shown from the device. */
  private async onFile(): Promise<void> {
    const file = this.file.files?.[0];
    this.file.value = "";
    if (!file) return;
    const seq = ++this.photoSeq;
    this.photoBusy = true;
    this.clear("photo");
    let blob: Blob;
    try {
      blob = await shrinkPhoto(file);
    } catch (err) {
      if (seq !== this.photoSeq) return;
      this.photoBusy = false;
      this.photoFault((err as Failure)?.code ?? "photo_unreadable");
      this.said = t(this.faults.get("photo")?.text ?? "photo_failed");
      return;
    }
    const res = await store.uploadPhoto(blob);
    if (seq !== this.photoSeq) return;
    this.photoBusy = false;
    if (!res.ok) {
      this.photoFault(res.failure.code);
      this.said = t(this.faults.get("photo")?.text ?? "photo_failed");
      return;
    }
    this.dropPhoto();
    this.photo = { kind: "new", url: URL.createObjectURL(blob), blob, token: res.value.photo_token, at: Date.now() };
    this.photoAgain = false;
    this.focusField("photo-change");
  }

  private removePhoto(): void {
    this.photoSeq += 1;
    this.photoBusy = false;
    this.dropPhoto();
    this.photo = { kind: "none" };
    this.clear("photo");
    this.focusField("photo-pick");
  }

  /** The core does not hold the photo any more: it is handed over again from what the device gave. */
  private async again(): Promise<boolean> {
    if (this.photo.kind !== "new") return false;
    const { blob, url } = this.photo;
    const res = await store.uploadPhoto(blob);
    if (!res.ok) {
      this.photoFault(res.failure.code === "upload_expired" ? "upload_expired" : res.failure.code);
      return false;
    }
    this.photo = { kind: "new", url, blob, token: res.value.photo_token, at: Date.now() };
    return true;
  }

  // ------------------------------------------------------------------ saving

  /**
   * Goes to the first place that is wrong and says what stops the saving. While a save runs the form takes no
   * focus; the step waits for the render after it (see updated).
   */
  private toFault(): void {
    this.faultDue = true;
    this.requestUpdate();
  }

  private showFault(): void {
    const first = this.renderRoot.querySelector<HTMLElement>("[data-fault]");
    const lines = [...this.renderRoot.querySelectorAll<HTMLElement>(".error")].map((e) => e.textContent?.replace(/\s+/g, " ").trim() ?? "");
    this.said = lines.length > 1 ? t("e_several", { n: lines.length, first: lines[0] }) : (lines[0] ?? "");
    if (!first) return;
    first.scrollIntoView({ block: "center" });
    first.focus({ preventScroll: true });
  }

  /** The fields a change of the recipe sends: what differs from what was loaded. */
  private changesOf(now: Clean): WsRecipeFields {
    const changes: WsRecipeFields = changed(this.loaded, now.fields);
    // An ingredient that is gone from the recipe and still stands in the list goes back into it.
    if (!changes.ingredients && this.draft.rows.some((r) => r.missing && oneLine(r.name))) changes.ingredients = now.fields.ingredients;
    return changes;
  }

  /** The limits hold for what is sent: a new recipe sends every field, a change only the changed ones. */
  private checkDraft(): Faults {
    if (this.recipe === null) return check(this.draft);
    const sent = Object.keys(this.changesOf(clean(this.draft))) as FieldName[];
    return check(this.draft, new Set(sent.filter((n) => (FIELD_NAMES as readonly string[]).includes(n))));
  }

  /** The form is still the one on screen and not done: a late "Nochmal" of a discarded form writes nothing. */
  private get live(): boolean {
    return this.isConnected && !this.free;
  }

  private async save(): Promise<void> {
    if (!this.live || this.saving || this.photoBusy || this.load !== "ready" || this.offer) return;
    // A photo that did not get through was told when it happened; it does not stand in the way of saving.
    this.faults = this.checkDraft();
    if (this.faults.size) {
      this.toFault();
      return;
    }
    this.said = "";
    this.saving = true;
    try {
      if (this.photo.kind === "new" && Date.now() - this.photo.at > TOKEN_MS && !(await this.again())) {
        this.toFault();
        return;
      }
      if (!this.live) return;
      if (this.recipe === null) await this.create(clean(this.draft));
      else await this.change(this.recipe, clean(this.draft));
    } finally {
      this.saving = false;
    }
  }

  /** The core refused a field: it says so at the field. True when the fault has a place in the form. */
  private refused(failure: Failure, sent: Clean): boolean {
    const found = faultOf(failure, sent);
    if (!found) return false;
    this.faults = new Map(this.faults).set(found.at, found.fault);
    this.toFault();
    return true;
  }

  private async change(id: number, now: Clean, retried = false): Promise<void> {
    const changes = this.changesOf(now);
    const photo = this.photoChange();
    if (photo) changes.photo = photo;
    // Nothing differs from what is stored: there is nothing to write.
    if (!Object.keys(changes).length) {
      this.free = true;
      this.forget();
      router.hold(null);
      router.close(this.home);
      return;
    }
    const res = await store.updateRecipe(id, this.revision, changes);
    // Saved: nothing is kept, also when the panel was left while the answer was on its way.
    if (res.ok) {
      this.free = true;
      this.forget();
    }
    if (!this.isConnected) return;
    if (res.ok) {
      const { undo_token: token, photo_missing: lost } = res.value;
      router.hold(null);
      ui.say(
        t(lost ? "edit_saved_no_photo" : "edit_saved"),
        token
          ? {
              label: t("undo"),
              run: async () => {
                const back = await store.undoUpdate(id, token);
                if (back.ok) ui.say(t(back.value.photo_missing ? "edit_undone_no_photo" : "edit_undone"));
                else if (back.failure.code === "undo_expired") ui.fail(t("undo_expired"));
                else if (back.failure.code === "recipe_changed") ui.fail(t("undo_changed"));
                else ui.fail(tell("link_undo_failed", back.failure));
              },
            }
          : undefined,
      );
      router.close(this.home);
      return;
    }
    const failure = res.failure;
    if (failure.code === "recipe_changed") {
      this.conflict = true;
      void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".ask p")?.focus());
      return;
    }
    if (failure.code === "upload_expired") {
      if (!retried && (await this.again())) return this.change(id, now, true);
      if (!this.faults.has("photo")) this.photoFault("upload_expired");
      this.toFault();
      return;
    }
    if (this.refused(failure, now)) return;
    if (failure.code === "not_found") {
      ui.fail(t("recipe_gone"));
      return;
    }
    // The store may have written a part before it failed: then what is stored now is the state the next try starts
    // from. A change made elsewhere in the meantime keeps the old revision, so that saving asks again.
    if (failure.code === "kitchenowl_error") {
      const fresh = await store.recipeForm(id);
      if (fresh.ok && this.isConnected && this.wrotePart(changes, fresh.value)) this.revision = fresh.value.revision;
    }
    this.failToast = ui.fail(tell("edit_failed", failure), { label: t("retry"), run: () => this.save() });
  }

  /**
   * After a failed write: the recipe as it is stored now differs from what was loaded only in fields that were
   * sent, and at least one of them holds what was sent. That is a part of this save, not a change from elsewhere.
   */
  private wrotePart(changes: WsRecipeFields, form: WsRecipeForm): boolean {
    const now = clean(draftOf(form)).fields;
    let moved = false;
    for (const name of FIELD_NAMES) {
      const was = JSON.stringify(this.loaded[name]);
      const is = JSON.stringify(now[name]);
      if (is === was) continue;
      if (!(name in changes) || is !== JSON.stringify(changes[name])) return false;
      moved = true;
    }
    return moved;
  }

  private async create(now: Clean, attempt?: Attempt): Promise<void> {
    const fields: WsRecipeFields = filled(now.fields);
    if (this.photo.kind === "new") fields.photo = { token: this.photo.token };
    const sent = JSON.stringify({ ...fields, photo: undefined });
    // The photo counts as input too: the chosen file, the same through a new upload of it (again()).
    const blob = this.photo.kind === "new" ? this.photo.blob : null;
    if (!attempt) {
      if (this.firstSent === null) {
        this.firstSent = sent;
        this.firstBlob = blob;
        // Kept before it goes out: input that comes back after the page went knows what was sent, and with which number.
        this.keepNow();
      }
      attempt = { request: this.request, firstSent: this.firstSent, firstBlob: this.firstBlob, round: this.round };
    }
    // The number, the first try and the answer belong to this try, also to its repetition after upload_expired: the
    // form may begin anew (start()) while it is on its way, with a number and a first try of its own.
    const { request, firstSent, firstBlob } = attempt;
    // The same number for every try of this form: a first try that got through never becomes a second recipe.
    const res = await store.createRecipe(request, fields);
    // Saved: nothing is kept, also when the panel was left while the answer was on its way.
    if (res.ok) {
      this.free = true;
      this.forget();
    }
    if (res.ok && !res.value.created && (sent !== firstSent || blob !== firstBlob)) {
      // A first try got through with other input: the recipe exists. What was typed since then is not lost; it
      // opens as unsaved changes of that recipe. A photo chosen since then has to be chosen again (photoNew), also
      // the photo of the first try when the store did not take it (photo_missing); one taken out since then goes
      // out of the recipe (photoGone).
      const id = res.value.kitchenowl_id;
      const again = blob !== null && (blob !== firstBlob || !!res.value.photo_missing);
      const kept = storedOf(this.draft, again, blob === null && firstBlob !== null);
      if (!this.isConnected) {
        // The panel was left meanwhile: the form of that recipe offers the input on the next visit.
        writeDraft(draftKey(shell.hass?.user?.id, id), kept);
        return;
      }
      router.hold(null);
      handDraft(id, kept);
      router.replace({ name: "aendern", id }, true);
      return;
    }
    if (!this.isConnected) return;
    if (res.ok) {
      const { kitchenowl_id: id, photo_missing: lost } = res.value;
      router.hold(null);
      const text = lost ? "new_saved_no_photo" : "new_saved";
      ui.say(t(text), {
        label: t("undo"),
        // EatFresh never deletes: the recipe is taken out of sight.
        run: async () => {
          const back = await store.setSaved(own(id), false);
          if (back.ok) ui.say(t("link_undone"));
          else ui.fail(tell("link_undo_failed", back.failure));
        },
      });
      router.replace({ name: "rezept", ref: own(id) }, true);
      return;
    }
    // The form began anew while this try was on its way: its input stands in the offer (kept before it went out,
    // with its number); the fields shown now are not the ones it sent, so nothing of it is told at them or tried again.
    if (attempt.round !== this.round) return;
    const failure = res.failure;
    if (failure.code === "upload_expired") {
      if (!attempt.retried && (await this.again())) return this.create(now, { ...attempt, retried: true });
      if (!this.faults.has("photo")) this.photoFault("upload_expired");
      this.toFault();
      return;
    }
    if (this.refused(failure, now)) return;
    this.failToast = ui.fail(tell("edit_failed", failure), { label: t("retry"), run: () => this.save() });
  }

  /** "Trotzdem speichern": the state that is stored now is read, then what was typed here is written over it. */
  private async overwrite(): Promise<void> {
    if (!this.live || this.saving || this.photoBusy || this.recipe === null) return;
    const id = this.recipe;
    const faults = this.checkDraft();
    if (faults.size) {
      this.faults = faults;
      this.toFault();
      return;
    }
    this.saving = true;
    try {
      const fresh = await store.recipeForm(id);
      if (!this.live) return;
      if (!fresh.ok) {
        ui.fail(failText(fresh.failure, "recipe_failed"), { label: t("retry"), run: () => this.overwrite() });
        return;
      }
      this.revision = fresh.value.revision;
      this.conflict = false;
      await this.change(id, clean(this.draft));
    } finally {
      this.saving = false;
    }
  }

  /** "Neu laden": what was typed goes, the form shows the recipe as it is stored now. */
  private reload(): void {
    if (this.saving) return;
    // What was typed goes: it is not offered again.
    dropDraft(this.key);
    this.conflict = false;
    this.photoSeq += 1;
    this.photoBusy = false;
    void this.start().then(() => this.renderRoot.querySelector<HTMLElement>("h1")?.focus());
  }

  // ------------------------------------------------------------------ rendering

  private fault(place: string): TemplateResult | typeof nothing {
    const f: Fault | undefined = this.faults.get(place);
    return f ? html`<p class="error" id="e-${place}">${icon("x", "s")}<span>${t(f.text, f.vars)}</span></p>` : nothing;
  }

  private hero(layout: string): TemplateResult {
    const ratio = layout === "tablet" ? "16 / 9" : "4 / 3";
    const p = this.photo;
    const has = p.kind === "new" || (p.kind === "stored" && !!this.stored);
    const frame =
      p.kind === "new"
        ? html`<div class="pic" style="aspect-ratio: ${ratio}" role="img" aria-label=${t("photo_shown")}><img src=${p.url} alt="" draggable="false" /></div>`
        : has
          ? html`<div role="img" aria-label=${t("photo_shown")}><efa-photo .photo=${this.stored} ratio=${ratio} sizes=${layout === "desk" ? "50vw" : "100vw"} eager></efa-photo></div>`
          : nothing;
    const bad = this.faults.has("photo");
    return html`<section class="hero ${has ? "" : "open"}" aria-label=${t("photo_label")}>
      ${frame}
      <div class="under">
        ${has
          ? html`<div class="pic-acts">
              <button type="button" class="btn secondary small" id="photo-change" ?disabled=${this.photoBusy} ?data-fault=${bad} aria-describedby=${bad ? "e-photo" : nothing} @click=${() => this.file.click()}>
                ${t("photo_change")}
              </button>
              <button type="button" class="btn quiet small" ?disabled=${this.photoBusy} @click=${() => this.removePhoto()}>${t("photo_remove")}</button>
            </div>`
          : html`<button type="button" class="slot pick" id="photo-pick" ?disabled=${this.photoBusy} ?data-fault=${bad} aria-describedby=${bad ? "e-photo" : nothing} @click=${() => this.file.click()}>
              ${icon("photo")}
              <span class="words"><b>${t("photo_add")}</b><span class="meta">${t("photo_add_hint")}</span></span>
            </button>`}
        ${this.photoBusy ? html`<p class="meta working" role="status">${t("photo_busy")}</p>` : nothing} ${this.fault("photo")}
        ${this.photoAgain && p.kind !== "new" && !this.photoBusy ? html`<p class="meta working" id="h-photo-again">${t("draft_photo_again")}</p>` : nothing}
        <input type="file" accept="image/*" hidden @change=${() => this.onFile()} />
      </div>
    </section>`;
  }

  private top(): TemplateResult {
    const d = this.draft;
    const bad = (place: string): boolean => this.faults.has(place);
    return html`<div class="part">
      <div class="f">
        <label class="lab" for="f-title">${t("f_title")}</label>
        <label class="input ${bad("title") ? "bad" : ""}" for="f-title">
          <input
            id="f-title"
            type="text"
            autocomplete="off"
            enterkeyhint="next"
            aria-required="true"
            aria-invalid=${bad("title") ? "true" : "false"}
            aria-describedby=${bad("title") ? "e-title" : nothing}
            ?data-fault=${bad("title")}
            .value=${d.title}
            @input=${(e: Event) => this.set({ title: (e.target as HTMLInputElement).value }, "title")}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key !== "Enter" || e.isComposing) return;
              e.preventDefault();
              this.focusField("f-intro");
            }}
          />
        </label>
        ${this.fault("title")}
      </div>
      <div class="f">
        <label class="lab" for="f-intro">${t("f_intro")}</label>
        <label class="input area ${bad("intro") ? "bad" : ""}" for="f-intro">
          <textarea
            id="f-intro"
            rows="2"
            aria-invalid=${bad("intro") ? "true" : "false"}
            aria-describedby=${bad("intro") ? "e-intro h-intro" : "h-intro"}
            ?data-fault=${bad("intro")}
            .value=${d.intro}
            @input=${(e: Event) => {
              const area = e.target as HTMLTextAreaElement;
              this.fit(area);
              this.set({ intro: area.value }, "intro");
            }}
          ></textarea>
        </label>
        ${this.fault("intro")}
        <p class="meta note" id="h-intro">${t("f_intro_hint")}</p>
      </div>
      <div class="f">
        <label class="lab" for="f-time">${t("f_time")}</label>
        <label class="input num ${bad("time") ? "bad" : ""}" for="f-time" style="--chars: ${[...d.time].length}">
          <input
            id="f-time"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            autocomplete="off"
            enterkeyhint="next"
            aria-invalid=${bad("time") ? "true" : "false"}
            aria-describedby=${bad("time") ? "e-time" : nothing}
            ?data-fault=${bad("time")}
            .value=${d.time}
            @input=${(e: Event) => this.set({ time: (e.target as HTMLInputElement).value }, "time")}
          />
        </label>
        ${this.fault("time")}
      </div>
    </div>`;
  }

  private ingredients(): TemplateResult {
    const d = this.draft;
    const bad = (place: string): boolean => this.faults.has(place);
    const gone = d.rows.filter((r) => r.missing).length;
    const blank = d.rows.every((r) => !r.name && !r.amount);
    return html`<section class="part ing" aria-labelledby="h-ing">
      <h2 class="t2" id="h-ing">${t("ingredients")}</h2>
      <div class="f">
        <label class="lab" for="f-servings">${t("f_servings")}</label>
        <label class="input num ${bad("servings") ? "bad" : ""}" for="f-servings" style="--chars: ${[...d.servings].length}">
          <input
            id="f-servings"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            autocomplete="off"
            enterkeyhint="next"
            aria-invalid=${bad("servings") ? "true" : "false"}
            aria-describedby=${bad("servings") ? "e-servings h-servings" : "h-servings"}
            ?data-fault=${bad("servings")}
            .value=${d.servings}
            @input=${(e: Event) => this.set({ servings: (e.target as HTMLInputElement).value }, "servings")}
          />
        </label>
        ${this.fault("servings")}
        <p class="meta note" id="h-servings">${t("f_servings_hint")}</p>
      </div>
      ${gone ? html`<p class="gone-note">${tn("ing_gone", gone)}</p>` : nothing}
      ${d.rows.length ? html`<div class="cols" aria-hidden="true"><span class="lab">${t("col_amount")}</span><span class="lab">${t("col_name")}</span></div>` : nothing}
      <ul class="rows">
        ${repeat(
          d.rows,
          (r) => r.key,
          (r, i) => {
            const n = i + 1;
            const badAmount = bad(`amount-${r.key}`);
            const badName = bad(`name-${r.key}`);
            const said = [badName ? `e-name-${r.key}` : "", r.missing ? `m-${r.key}` : ""].filter(Boolean).join(" ");
            return html`<li class="ing-row ${r.missing ? "gone" : ""}">
              <div class="line">
                <div class="pair ${badAmount || badName ? "bad" : ""}">
                  <input
                    id="f-amount-${r.key}"
                    type="text"
                    autocomplete="off"
                    autocapitalize="off"
                    enterkeyhint="next"
                    aria-label=${t("ing_amount", { n })}
                    aria-invalid=${badAmount ? "true" : "false"}
                    aria-describedby=${badAmount ? `e-amount-${r.key}` : nothing}
                    ?data-fault=${badAmount}
                    placeholder=${blank && i === 0 ? t("ing_amount_example") : ""}
                    .value=${r.amount}
                    @input=${(e: Event) => this.setRow(r.key, { amount: (e.target as HTMLInputElement).value })}
                    @keydown=${(e: KeyboardEvent) => this.rowKey(e, r, "amount")}
                  />
                  <input
                    id="f-name-${r.key}"
                    type="text"
                    autocomplete="off"
                    enterkeyhint="next"
                    aria-label=${t("ing_name", { n })}
                    aria-invalid=${badName ? "true" : "false"}
                    aria-describedby=${said || nothing}
                    ?data-fault=${badName}
                    placeholder=${blank && i === 0 ? t("ing_name_example") : ""}
                    .value=${r.name}
                    @input=${(e: Event) => this.setRow(r.key, { name: (e.target as HTMLInputElement).value })}
                    @keydown=${(e: KeyboardEvent) => this.rowKey(e, r, "name")}
                  />
                </div>
                <button type="button" class="icon-btn" id="x-row-${r.key}" aria-label=${oneLine(r.name) ? t("ing_remove_named", { name: oneLine(r.name) }) : t("ing_remove", { n })} @click=${() => this.removeRow(r.key)}>
                  ${icon("x")}
                </button>
              </div>
              ${r.missing ? html`<p class="label mark" id="m-${r.key}">${t("ing_gone_mark")}</p>` : nothing} ${this.fault(`amount-${r.key}`)} ${this.fault(`name-${r.key}`)}
            </li>`;
          },
        )}
      </ul>
      <button type="button" class="btn secondary small add" id="add-row" ?data-fault=${bad("ingredients")} aria-describedby=${bad("ingredients") ? "e-ingredients" : nothing} @click=${() => this.addRow()}>
        ${icon("plus", "s")} ${t("ing_add")}
      </button>
      ${this.fault("ingredients")}
    </section>`;
  }

  private steps(): TemplateResult {
    const d = this.draft;
    const bad = (place: string): boolean => this.faults.has(place);
    return html`<section class="part steps" aria-labelledby="h-steps">
      <h2 class="t2" id="h-steps">${t("method")}</h2>
      <ol>
        ${repeat(
          d.steps,
          (s) => s.key,
          (s, i) => {
            const n = i + 1;
            const wrong = bad(`step-${s.key}`);
            return html`<li class="step">
              <div class="step-top">
                <label class="lab" for="f-step-${s.key}"><span class="n" aria-hidden="true">${n}</span><span class="sr">${t("step_label", { n })}</span></label>
                <button type="button" class="icon-btn" id="up-step-${s.key}" aria-label=${t("step_up", { n })} ?disabled=${i === 0} @click=${() => this.moveStep(s.key, -1)}>${icon("up")}</button>
                <button type="button" class="icon-btn" id="down-step-${s.key}" aria-label=${t("step_down", { n })} ?disabled=${i === d.steps.length - 1} @click=${() => this.moveStep(s.key, 1)}>
                  ${icon("down")}
                </button>
                <button type="button" class="icon-btn" id="x-step-${s.key}" aria-label=${t("step_remove", { n })} @click=${() => this.removeStep(s.key)}>${icon("x")}</button>
              </div>
              <label class="input area ${wrong ? "bad" : ""}" for="f-step-${s.key}">
                <textarea
                  id="f-step-${s.key}"
                  rows="2"
                  enterkeyhint="next"
                  aria-invalid=${wrong ? "true" : "false"}
                  aria-describedby=${wrong ? `e-step-${s.key}` : nothing}
                  ?data-fault=${wrong}
                  .value=${s.text}
                  @input=${(e: Event) => {
                    const area = e.target as HTMLTextAreaElement;
                    this.fit(area);
                    this.setStep(s.key, area.value);
                  }}
                  @keydown=${(e: KeyboardEvent) => this.stepKey(e, s)}
                  @paste=${(e: ClipboardEvent) => this.stepPaste(e, s)}
                ></textarea>
              </label>
              ${this.fault(`step-${s.key}`)}
            </li>`;
          },
        )}
      </ol>
      <button type="button" class="btn secondary small add" id="add-step" ?data-fault=${bad("steps")} aria-describedby=${bad("steps") ? "e-steps" : nothing} @click=${() => this.addStep()}>
        ${icon("plus", "s")} ${t("step_add")}
      </button>
      ${this.fault("steps")}
    </section>`;
  }

  private tags(): TemplateResult {
    const chosen = this.draft.tags;
    const all = store.order([...new Set([...store.allTags, ...chosen, ...this.ownTags])]);
    const wrong = this.faults.has("tags");
    return html`<section class="part tags" aria-labelledby="h-tags">
      <h2 class="t2" id="h-tags">${t("tags_title")}</h2>
      ${all.length
        ? html`<ul class="ticks">
            ${all.map((tag) => {
              const on = chosen.some((x) => same(x, tag));
              return html`<li>
                <button type="button" class="tick ${on ? "on" : ""}" role="checkbox" aria-checked=${on ? "true" : "false"} @click=${() => this.toggleTag(tag)}>
                  <span class="box">${on ? icon("check", "s") : nothing}</span><span class="name">${tag}</span>
                </button>
              </li>`;
            })}
          </ul>`
        : store.tagsSettled
          ? nothing
          : html`${waiting()}
              <div class="skel" style="height: 108px" aria-hidden="true"></div>`}
      <div class="f own">
        <label class="lab" for="f-tag">${t("tags_own")}</label>
        <div class="own-row">
          <label class="input ${wrong ? "bad" : ""}" for="f-tag">
            <input
              id="f-tag"
              type="text"
              placeholder=${t("tags_own_placeholder")}
              autocomplete="off"
              enterkeyhint="done"
              aria-invalid=${wrong ? "true" : "false"}
              aria-describedby=${wrong ? "e-tags" : nothing}
              ?data-fault=${wrong}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key !== "Enter" || e.isComposing) return;
                e.preventDefault();
                this.addTag();
              }}
              @input=${() => this.clear("tags")}
            />
          </label>
          <button type="button" class="icon-btn addtag" aria-label=${t("tags_add")} @click=${() => this.addTag()}>${icon("plus")}</button>
        </div>
        ${this.fault("tags")}
      </div>
    </section>`;
  }

  private bar(): TemplateResult {
    if (this.offer)
      return html`<div class="bar safe">
        <div class="ask">
          <p role="alert" tabindex="-1">${t("draft_ask")}${this.offer.photoNew ? html` <span class="aside">${t("draft_photo")}</span>` : nothing}</p>
          <div>
            <button type="button" class="btn primary" @click=${() => this.restore()}>${t("draft_restore")}</button>
            <button type="button" class="btn secondary" @click=${() => this.discardKept()}>${t("draft_discard")}</button>
          </div>
        </div>
      </div>`;
    if (this.conflict)
      return html`<div class="bar safe">
        <div class="ask">
          <p role="alert" tabindex="-1">${t("changed_ask")}</p>
          <div>
            <button type="button" class="btn primary" ?disabled=${this.saving || this.photoBusy} @click=${() => this.overwrite()}>${this.saving ? t("saving") : t("changed_save")}</button>
            <button type="button" class="btn secondary" ?disabled=${this.saving} @click=${() => this.reload()}>${t("changed_reload")}</button>
          </div>
        </div>
      </div>`;
    return html`<div class="bar safe">
      <button type="button" class="btn primary" ?disabled=${this.saving || this.photoBusy || this.load !== "ready"} @click=${() => this.save()}>${this.saving ? t("saving") : t("save")}</button>
      <button type="button" class="btn secondary" ?disabled=${this.saving} @click=${() => this.cancel()}>${t("cancel")}</button>
    </div>`;
  }

  private body(layout: string): TemplateResult {
    if (this.load === "error") {
      const lost = this.failure?.code === "not_found";
      return html`<div class="gone-page" role="alert">
        <p class="t2">${lost ? t("recipe_gone") : failText(this.failure, "recipe_failed")}</p>
        ${lost
          ? html`<a class="btn primary" href=${link({ name: "rezepte" })}>${t("to_recipes")}</a>`
          : html`<button type="button" class="btn secondary" @click=${() => this.start()}>${t("retry")}</button>`}
      </div>`;
    }
    if (this.load !== "ready") {
      return html`<div class="skel wait-photo" aria-hidden="true"></div>
        <div class="wait" aria-busy="true">
          ${waiting()}
          <div class="skel short" aria-hidden="true"></div>
          <div class="skel" aria-hidden="true"></div>
          <div class="skel" aria-hidden="true"></div>
        </div>`;
    }
    // While the offer stands the fields wait for its answer: input typed now would be replaced by "Wiederherstellen".
    return html`<form class="form ${this.offer ? "held" : ""}" novalidate aria-label=${t("form_label")} ?inert=${this.saving || !!this.offer} @submit=${(e: Event) => e.preventDefault()}>
      ${this.hero(layout)}
      <div class="top">${this.top()}</div>
      ${this.ingredients()} ${this.steps()} ${this.tags()}
    </form>`;
  }

  render(): TemplateResult {
    const layout = ui.layout;
    return html`<div class="edit ${layout} ${this.keyboard ? "typing" : ""}" style=${this.keyboard ? `--kb: ${this.keyboard}px` : ""}>
      <article class="sheet ${this.load === "error" ? "plain" : ""}">
        <header class="head"><h1 class="t1" tabindex="-1">${this.recipe === null ? t("new_title") : t("edit_title")}</h1></header>
        ${this.body(layout)}
      </article>
      ${this.bar()}
      <span class="sr" role="alert">${this.said}</span>
    </div>`;
  }
}
