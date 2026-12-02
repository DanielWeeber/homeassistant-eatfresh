import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { failText } from "../api/errors";
import { titleParts } from "../app/format";
import { pathOf, refKey, router, type RecipeRef } from "../app/router";
import { Watch, store } from "../app/store";
import { ui } from "../app/ui";
import { waiting } from "../components/blocks";
import "../components/clamp";
import "../components/ingredients";
import { icon } from "../icons";
import { base, controls, surface } from "../styles";
import { t, tn } from "../../i18n";
import { element } from "../define";

interface WakeLockSentinelLike {
  release(): Promise<void>;
}

/** Cooking: one step at a time, large type, ingredients always within reach, the screen stays on. */
@element("efa-view-cook")
export class ViewCook extends LitElement {
  @property({ attribute: false }) ref!: RecipeRef;
  /** 0 is the ingredients page (phone only), 1..n are the steps. */
  @state() private step = -1;
  private lock: WakeLockSentinelLike | null = null;
  private startX = 0;
  /** The servings of the plan are in (or were not wanted). */
  private synced = false;

  constructor() {
    super();
    new Watch(this, store, ui);
  }

  static styles = [
    base,
    controls,
    surface,
    css`
      .cook {
        position: fixed;
        inset: 0;
        z-index: 30;
        display: flex;
        flex-direction: column;
        background: var(--ef-card);
      }
      header {
        flex: none;
        padding: var(--ef-safe-top) var(--ef-gr) 0 var(--ef-gl);
      }
      .top-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 56px;
        padding-top: 4px;
      }
      .top-row > .icon-btn:first-child {
        margin-left: -10px;
      }
      .name {
        flex: 1;
        min-width: 0;
        font-family: var(--ef-font-narrow);
        font-size: 17px;
        line-height: 1.25;
        font-weight: 700;
        font-stretch: 88%;
      }
      .ing-btn {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        padding: 0 14px;
        border-radius: 10px;
        border: 2px solid color-mix(in srgb, var(--ef-on-linen) 50%, transparent);
        font-size: 15px;
        font-weight: 650;
        transition: background-color 0.15s, border-color 0.15s;
      }
      @media (hover: hover) {
        .ing-btn:hover {
          background: var(--ef-linen-2);
          border-color: var(--ef-on-linen);
        }
      }
      /* progress: one mark per step; past steps, the current step and coming steps each look different */
      .ticks {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 26px;
        margin-top: 6px;
      }
      .tick {
        flex: 1 1 0;
        max-width: 72px;
        min-width: 0;
        height: 14px;
        border-radius: 5px 5px 0 0;
        background: var(--ef-tab);
        /* Form carries the change: the tick that comes up is red at once and only grows; only the tick that is done
           changes its colour (red to done). */
        transition: height 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .tick.done {
        background: var(--ef-tab-done);
        transition: height 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s;
      }
      .tick.todo {
        background: transparent;
        border: 2px dashed color-mix(in srgb, var(--ef-on-linen) 60%, transparent);
        border-bottom: 0;
      }
      .tick.on {
        height: 26px;
        background: var(--ef-red);
      }
      main {
        flex: 1;
        min-height: 0;
        display: flex;
        border-top: var(--ef-edge, 4px) solid var(--ef-red);
      }
      .stage {
        flex: 1;
        min-width: 0;
        overflow-y: auto;
        padding: 22px var(--ef-gr) 28px var(--ef-gl);
        scrollbar-color: var(--ef-ink-2) transparent;
      }
      .count {
        display: flex;
        align-items: baseline;
        gap: 10px;
        margin-bottom: 14px;
      }
      .count b {
        font-size: 64px;
        line-height: 0.9;
        font-weight: 800;
        font-family: var(--ef-font-narrow);
        font-stretch: 78%;
        color: var(--ef-red);
        font-variant-numeric: proportional-nums;
      }
      .text {
        max-width: 30em;
        font-size: 24px;
        line-height: 1.42;
        font-weight: 450;
        text-wrap: pretty;
      }
      .ready {
        margin-bottom: 4px;
      }
      .ready + .meta {
        margin-bottom: 18px;
      }
      .said {
        display: grid;
        gap: 18px;
        justify-items: start;
      }
      aside {
        width: 360px;
        flex: none;
        overflow-y: auto;
        padding: 26px 28px 28px var(--ef-gl);
        background: var(--ef-ground);
        scrollbar-color: var(--ef-ink-2) transparent;
      }
      aside .meta {
        margin: 2px 0 14px;
      }
      footer {
        flex: none;
        display: flex;
        gap: 10px;
        padding: 12px var(--ef-gr) calc(12px + var(--ef-safe-bottom)) var(--ef-gl);
        border-top: 1px solid var(--ef-rule);
      }
      footer .btn {
        min-height: 60px;
      }
      footer .primary {
        flex: 1;
        font-size: 19px;
      }
      .plate {
        width: 64px;
        height: 58px;
        margin-bottom: 18px;
      }
      .plate.line {
        width: min(100%, 26em);
        height: 30px;
        margin-bottom: 12px;
      }
      .tablet .text,
      .desk .text {
        font-size: 31px;
        line-height: 1.38;
      }
      .tablet .stage,
      .desk .stage {
        display: grid;
        align-content: center;
        padding: 40px 56px;
      }
      .tablet .count b,
      .desk .count b {
        font-size: 96px;
      }
      .tablet .count,
      .desk .count {
        margin-bottom: 22px;
      }
      .tablet footer,
      .desk footer {
        justify-content: space-between;
      }
      .tablet footer .primary,
      .desk footer .primary {
        flex: 0 1 460px;
      }
      .desk aside {
        width: 440px;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    void this.awake();
    document.addEventListener("visibilitychange", this.onVisible);
    window.addEventListener("keydown", this.onKey);
    // From the page of this recipe the amounts stay as that page showed them; from anywhere else the plan decides.
    const from = router.previous;
    const keep = from !== null && (from === pathOf({ name: "rezept", ref: this.ref }) || from === pathOf({ name: "rezept", ref: store.resolve(this.ref) }));
    this.synced = keep || store.planState === "ready";
    store.wantRecipe(this.ref, keep ? null : store.plannedServings(this.ref), keep);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisible);
    window.removeEventListener("keydown", this.onKey);
    void this.lock?.release().catch(() => undefined);
    this.lock = null;
  }

  protected updated(): void {
    if (this.synced || store.planState !== "ready") return;
    this.synced = true;
    const n = store.plannedServings(this.ref);
    if (n !== null) store.wantRecipe(this.ref, n);
  }

  private onVisible = (): void => {
    if (document.visibilityState === "visible") void this.awake();
  };
  private onKey = (e: KeyboardEvent): void => {
    if (ui.sheet) return;
    if (e.key === "ArrowRight") this.move(1);
    if (e.key === "ArrowLeft") this.move(-1);
  };

  /** Keeps the screen on while cooking, where the browser allows it. */
  private async awake(): Promise<void> {
    try {
      const wl = (navigator as Navigator & { wakeLock?: { request(type: "screen"): Promise<WakeLockSentinelLike> } }).wakeLock;
      const lock = (await wl?.request("screen")) ?? null;
      // Cooking was left while the browser was asked: the screen may go dark again.
      if (!this.isConnected) {
        void lock?.release().catch(() => undefined);
        return;
      }
      this.lock = lock;
    } catch {
      this.lock = null;
    }
  }

  private get first(): number {
    return ui.layout === "phone" ? 0 : 1;
  }
  private get current(): number {
    return Math.max(this.first, this.step);
  }
  private move(by: number): void {
    const n = store.recipe(this.ref).recipe?.steps.length ?? 0;
    this.step = Math.min(n, Math.max(this.first, this.current + by));
  }
  private leave(done: boolean): void {
    router.back({ name: "start" });
    if (done) ui.say(t("cook_enjoy"));
  }

  private frame(body: TemplateResult): TemplateResult {
    return html`<div class="cook ${ui.layout}">
      <header class="field">
        <div class="top-row"><button class="icon-btn" aria-label=${t("cook_end")} @click=${() => this.leave(false)}>${icon("x")}</button></div>
        <div class="ticks"></div>
      </header>
      <main><section class="stage">${body}</section></main>
    </div>`;
  }

  render(): TemplateResult {
    const v = store.recipe(this.ref);
    const r = v.recipe;
    if (!r) {
      if (v.state === "error") {
        const gone = v.failure?.code === "not_found";
        return this.frame(
          html`<div class="said" role="alert">
            <h2 class="t1">${gone ? t("recipe_gone") : failText(v.failure, "recipe_failed")}</h2>
            ${gone ? nothing : html`<button class="btn secondary" @click=${() => store.wantRecipe(this.ref, store.plannedServings(this.ref))}>${t("retry")}</button>`}
          </div>`,
        );
      }
      return this.frame(html`${waiting()}
        <div aria-hidden="true">
          <div class="skel plate"></div>
          <div class="skel plate line"></div>
          <div class="skel plate line"></div>
        </div>`);
    }
    const phone = ui.layout === "phone";
    const n = r.steps.length;
    const step = Math.min(n, this.current);
    const servings = v.servings;
    const key = refKey(store.resolve(this.ref));
    const { title } = titleParts(r.title);
    const list = html`<efa-ingredients large .lines=${r.ingredients} of=${key} ?busy=${v.busy}></efa-ingredients>`;
    return html`<div
      class="cook ${ui.layout}"
      @pointerdown=${(e: PointerEvent) => (this.startX = e.clientX)}
      @pointerup=${(e: PointerEvent) => {
        const dx = e.clientX - this.startX;
        if (e.pointerType === "touch" && Math.abs(dx) > 70) this.move(dx < 0 ? 1 : -1);
      }}
    >
      <header class="field">
        <div class="top-row">
          <button class="icon-btn" aria-label=${t("cook_end")} @click=${() => this.leave(false)}>${icon("x")}</button>
          <h1 class="name"><efa-clamp .lines=${1} .text=${title}></efa-clamp></h1>
          ${phone && step > 0 ? html`<button class="ing-btn" @click=${() => ui.openSheet({ kind: "ingredients", ref: this.ref })}>${t("ingredients")}</button>` : nothing}
        </div>
        <div
          class="ticks"
          role="progressbar"
          aria-label=${t("cook_progress")}
          aria-valuemin="0"
          aria-valuemax=${n}
          aria-valuenow=${step}
          aria-valuetext=${step === 0 ? t("ingredients") : t("cook_step", { n: step, total: n })}
        >
          ${r.steps.map((_, i) => html`<span class="tick ${i + 1 < step ? "done" : i + 1 === step ? "on" : "todo"}"></span>`)}
        </div>
      </header>
      <main>
        ${phone
          ? nothing
          : html`<aside>
              <h2 class="t2">${t("ingredients")}</h2>
              <p class="meta">${servings !== null ? tn("for_servings", servings) : nothing}</p>
              ${list}
            </aside>`}
        <section class="stage" aria-live="polite">
          ${step > 0
            ? html`<div>
                <p class="count"><b aria-hidden="true">${step}</b><span class="label" aria-hidden="true">${t("cook_of", { total: n })}</span><span class="sr">${t("cook_step", { n: step, total: n })}</span></p>
                <p class="text">${r.steps[step - 1]}</p>
              </div>`
            : phone
              ? html`<h2 class="t1 ready">${t("cook_ready")}</h2>
                  <p class="meta">${[servings !== null ? tn("cook_for", servings) : "", n ? "" : t("cook_no_steps")].filter(Boolean).join(". ")}</p>
                  ${list}`
              : html`<p class="text">${t("cook_no_steps")}</p>`}
        </section>
      </main>
      <footer>
        <button class="btn secondary" ?disabled=${step <= this.first} @click=${() => this.move(-1)}>${icon("back")} ${t("back")}</button>
        ${step < n
          ? html`<button class="btn primary" @click=${() => this.move(1)}>${step === 0 ? t("cook_go") : t("cook_next")} ${icon("arrow")}</button>`
          : html`<button class="btn primary" @click=${() => this.leave(true)}>${icon("check")} ${t("cook_done")}</button>`}
      </footer>
    </div>`;
  }
}
