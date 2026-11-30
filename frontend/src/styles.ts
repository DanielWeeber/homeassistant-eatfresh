import { css } from "lit";

/**
 * Panel styles. Only Home Assistant theme variables are used, each with a
 * light fallback so the panel also renders without a theme.
 */
export const panelStyles = css`
  :host {
    --ef-primary: var(--primary-color, #03a9f4);
    --ef-on-primary: var(--text-primary-color, #fff);
    --ef-bg: var(--primary-background-color, #fafafa);
    --ef-card: var(--card-background-color, #fff);
    --ef-text: var(--primary-text-color, #212121);
    --ef-text2: var(--secondary-text-color, #727272);
    --ef-divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --ef-error: var(--error-color, #db4437);
    --ef-success: var(--success-color, #43a047);
    --ef-radius: var(--ha-card-border-radius, 12px);
    --ef-header-bg: var(--app-header-background-color, var(--ef-bg));
    --ef-header-text: var(--app-header-text-color, var(--ef-text));
    --ef-tint: color-mix(in srgb, var(--ef-primary) 14%, transparent);
    --ef-tint-strong: color-mix(in srgb, var(--ef-primary) 24%, transparent);
    --ef-hover: color-mix(in srgb, var(--ef-text) 7%, transparent);
    display: block;
    height: 100dvh;
    max-width: 100%;
    overflow: hidden;
    background: var(--ef-bg);
    color: var(--ef-text);
    font-family: var(--ha-font-family-body, var(--mdc-typography-font-family, Roboto, system-ui, -apple-system, "Segoe UI", sans-serif));
    font-size: clamp(14px, calc(13px + 0.25vw), 16px);
    line-height: 1.45;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }

  .shell { display: flex; flex-direction: column; height: 100%; min-width: 0; }

  /* Header */
  .top {
    flex: none;
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 56px;
    padding: 0 8px 0 4px;
    background: var(--ef-header-bg);
    color: var(--ef-header-text);
    border-bottom: 1px solid var(--ef-divider);
  }
  .top h1 {
    flex: 1;
    min-width: 0;
    margin: 0 0 0 12px;
    font-size: 1.25em;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .top .icon-btn + h1 { margin-left: 4px; }
  .top-nav { display: flex; gap: 4px; }

  /* Body with scrolling main area and toast layer */
  .body { position: relative; flex: 1; min-height: 0; display: flex; }
  main {
    flex: 1;
    min-width: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }
  .content { width: 100%; max-width: 1120px; margin: 0 auto; padding: 16px; }

  /* Bottom navigation (narrow layouts) */
  .bottom-nav {
    flex: none;
    display: flex;
    background: var(--ef-card);
    border-top: 1px solid var(--ef-divider);
  }
  .bottom-nav .nav-btn {
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-height: 56px;
    border-radius: 0;
    font-size: 0.8em;
  }

  /* Buttons */
  button, a.btn { font: inherit; color: inherit; }
  button { cursor: pointer; }
  button:disabled { cursor: default; opacity: 0.5; }
  .icon-btn {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
  }
  .icon-btn:hover { background: var(--ef-hover); }
  .nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 44px;
    min-width: 44px;
    padding: 0 14px;
    border: 0;
    border-radius: 22px;
    background: transparent;
    color: var(--ef-text2);
    font-weight: 500;
  }
  .nav-btn[aria-current="page"] { color: var(--ef-primary); }
  .top-nav .nav-btn[aria-current="page"] { background: var(--ef-tint); }
  .nav-btn span { white-space: nowrap; }
  /* Between tablet and laptop width: icon above the label, so four tabs fit. */
  .mid .top-nav { gap: 2px; }
  .mid .top-nav .nav-btn { flex-direction: column; gap: 0; min-height: 52px; padding: 2px 10px; border-radius: 12px; font-size: 0.78em; }
  .nav-btn:hover { background: var(--ef-hover); }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 18px;
    border: 1px solid var(--ef-divider);
    border-radius: 22px;
    background: var(--ef-card);
    color: var(--ef-text);
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
  }
  .btn:hover { background: color-mix(in srgb, var(--ef-card) 90%, var(--ef-text)); }
  .btn.primary { background: var(--ef-primary); border-color: var(--ef-primary); color: var(--ef-on-primary); }
  .btn.primary:hover { background: color-mix(in srgb, var(--ef-primary) 88%, #000); }
  .btn.small { min-height: 44px; padding: 0 14px; }
  :focus-visible { outline: 2px solid var(--ef-primary); outline-offset: 2px; }
  svg.i { width: 24px; height: 24px; fill: currentColor; flex: none; }
  svg.i.s { width: 18px; height: 18px; }

  /* Search form */
  .search-form { display: flex; gap: 8px; }
  .field {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 48px;
    padding: 0 6px 0 12px;
    border: 1px solid var(--ef-divider);
    border-radius: 24px;
    background: var(--ef-card);
    color: var(--ef-text2);
  }
  .field:focus-within { border-color: var(--ef-primary); box-shadow: 0 0 0 1px var(--ef-primary); }
  .field input {
    flex: 1;
    min-width: 0;
    height: 46px;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ef-text);
    font: inherit;
    font-size: max(16px, 1em); /* 16px stops iOS from zooming */
  }
  .field input::placeholder { color: var(--ef-text2); opacity: 0.8; }
  .search-form .btn { min-height: 48px; }

  .chips { min-width: 0; display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 0; padding: 0; border: 0; }
  .chips legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid var(--ef-divider);
    border-radius: 22px;
    background: transparent;
    color: var(--ef-text);
    font-size: 0.93em;
  }
  .chip[aria-pressed="true"] { background: var(--ef-tint); border-color: transparent; color: var(--ef-text); }
  .chip svg.i { width: 18px; height: 18px; }


  /* Status messages */
  .note { margin: 28px auto; max-width: 34em; text-align: center; color: var(--ef-text2); }
  .note > svg.i { display: block; margin: 0 auto 8px; width: 40px; height: 40px; opacity: 0.6; }
  .note .btn { margin-top: 12px; }
  .banner {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--ef-error) 12%, transparent);
    color: var(--ef-text);
    font-size: 0.93em;
  }
  .banner svg.i { color: var(--ef-error); width: 20px; height: 20px; margin-top: 1px; }
  .banner.info { background: var(--ef-tint); }
  .banner.info svg.i { color: var(--ef-primary); }
  .error-text { color: var(--ef-error); }
  .panel-box > .miss-notice { margin: 0 0 8px; }
  .miss-body { flex: 1; min-width: 0; }
  .miss-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .miss-actions .btn { flex: 1 1 auto; white-space: normal; text-align: center; }
  .banner.info .miss-actions .btn svg.i { color: inherit; margin-top: 0; }
  .ingredients li.missing { color: var(--ef-text2); }
  .ingredients .miss-mark { display: inline-flex; vertical-align: text-bottom; margin-left: 6px; color: var(--ef-text2); }
  .ingredients .miss-mark svg.i { width: 16px; height: 16px; }

  /* Recipe cards */
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr));
    gap: 12px;
    margin-top: 16px;
  }
  .wide .grid { grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; }
  .card {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: var(--ef-radius);
    background: var(--ef-card);
    border: 1px solid var(--ef-divider);
    box-shadow: var(--ha-card-box-shadow, none);
  }
  .card-link {
    display: flex;
    flex-direction: column;
    flex: 1;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: left;
    text-decoration: none;
  }
  .card-link:hover .card-title { color: var(--ef-primary); }
  .photo {
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    background: color-mix(in srgb, var(--ef-primary) 10%, var(--ef-card));
    color: color-mix(in srgb, var(--ef-primary) 55%, var(--ef-card));
  }
  .photo svg.i { width: 36px; height: 36px; }
  .photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .card-body { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px 12px; min-width: 0; }
  .card-title {
    margin: 0;
    font-size: 1em;
    font-weight: 500;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
  }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; color: var(--ef-text2); font-size: 0.86em; min-width: 0; }
  .meta span { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
  .meta .src { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .meta svg.i { width: 16px; height: 16px; }
  .heart {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #fff;
  }
  .heart::before {
    content: "";
    position: absolute;
    inset: 4px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.38);
  }
  .heart svg.i { position: relative; width: 22px; height: 22px; transition: transform 0.15s ease; }
  .heart[aria-pressed="true"] svg.i { color: #ff5a70; }
  .heart:active svg.i { transform: scale(0.85); }
  .heart.busy svg.i { opacity: 0.75; }

  /* Collection cards: tap opens, the box selects, actions below */
  .card.selected { border-color: var(--ef-primary); box-shadow: 0 0 0 2px var(--ef-primary); }
  .check-btn {
    position: absolute;
    top: 0;
    left: 0;
    width: 52px;
    height: 52px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    background: transparent;
  }
  .check {
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 2px solid #fff;
    background: rgba(0, 0, 0, 0.3);
    color: #fff;
  }
  .card.selected .check { background: var(--ef-primary); border-color: var(--ef-primary); color: var(--ef-on-primary); }
  .check svg.i { width: 18px; height: 18px; }
  .intro { margin: 12px 0 0; color: var(--ef-text2); font-size: 0.93em; }
  .card-actions {
    display: flex;
    justify-content: flex-end;
    gap: 2px;
    margin-top: auto;
    padding: 0 4px;
    border-top: 1px solid var(--ef-divider);
    color: var(--ef-text2);
  }
  .card-actions .icon-btn:hover { color: var(--ef-text); }
  .card-actions .icon-btn.unhide { color: var(--ef-primary); }
  .card-actions svg.i { width: 22px; height: 22px; }
  .card.is-hidden .photo { opacity: 0.45; }
  .card.is-hidden .card-title { color: var(--ef-text2); }
  .tag-list { display: flex; flex-wrap: wrap; gap: 4px 6px; margin: 4px 0 0; padding: 0; list-style: none; }
  .tag-list li {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 10px;
    border-radius: 12px;
    background: var(--ef-tint);
    font-size: 0.86em;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tag-list.small li { padding: 1px 8px; font-size: 0.78em; }
  .tag-list .badge { background: color-mix(in srgb, var(--ef-text) 12%, transparent); }
  .tag-list svg.i { width: 16px; height: 16px; }
  .tag-list:not(.small) { margin-top: 12px; }
  .chip.toggle { border-style: dashed; color: var(--ef-text2); }
  .chip.toggle[aria-pressed="true"] { border-style: solid; border-color: transparent; color: var(--ef-text); }
  .field .icon-btn.clear { margin-right: -2px; color: var(--ef-text2); }

  /* Selection bar: sticks to the top of the list, right under the header. */
  .action-bar {
    position: sticky;
    top: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: -16px -16px 12px;
    padding: 8px 16px 8px 8px;
    background: color-mix(in srgb, var(--ef-card) 94%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--ef-divider);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
  .action-bar .count { flex: 1; min-width: 0; font-weight: 500; }
  .action-bar .btn.primary { flex: none; }

  /* Recipe view */
  /* Phone: title and actions first, then the photo. Wide: photo on the left. */
  .recipe-head { display: grid; gap: 14px; grid-template-areas: "top" "photo" "rest"; }
  .recipe-top { grid-area: top; min-width: 0; }
  .recipe-head > .hero { grid-area: photo; }
  .recipe-rest { grid-area: rest; min-width: 0; }
  .recipe-rest:empty { display: none; }
  .wide .recipe-head {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    grid-template-areas: "photo top" "photo rest";
    grid-template-rows: auto 1fr;
    align-items: start;
    gap: 8px 24px;
  }
  .recipe-top .meta { margin-top: 4px; }
  .hero { border-radius: var(--ef-radius); aspect-ratio: 16 / 9; }
  .wide .hero { aspect-ratio: 16 / 10; }
  .hero svg.i { width: 48px; height: 48px; }
  .recipe-title { margin: 0; font-size: 1.5em; font-weight: 500; line-height: 1.25; overflow-wrap: anywhere; }
  .recipe-desc { margin: 0; color: var(--ef-text2); }
  .facts { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 0; padding: 0; list-style: none; }
  .facts li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 16px;
    background: var(--ef-tint);
    font-size: 0.9em;
  }
  .facts svg.i { width: 16px; height: 16px; color: var(--ef-primary); }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .btn.fav[aria-pressed="true"] svg.i { color: #e2405a; }
  .hint { margin: 10px 0 0; color: var(--ef-text2); font-size: 0.9em; }
  .recipe-body { display: grid; gap: 16px; margin-top: 20px; }
  .wide .recipe-body { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 24px; align-items: start; }
  .panel-box { padding: 16px; border-radius: var(--ef-radius); background: var(--ef-card); border: 1px solid var(--ef-divider); min-width: 0; }
  .panel-box h2 { margin: 0 0 8px; font-size: 1.1em; font-weight: 500; }
  .ingredients { margin: 0; padding: 0; list-style: none; }
  .ingredients li { display: flex; gap: 12px; padding: 9px 0; border-bottom: 1px solid var(--ef-divider); overflow-wrap: anywhere; }
  .ingredients li:last-child { border-bottom: 0; }
  .ingredients .qty { flex: none; width: 6.5em; color: var(--ef-text2); font-variant-numeric: tabular-nums; }
  .ingredients .note { margin: 0; text-align: left; color: var(--ef-text2); }
  .steps { margin: 0; padding: 0; list-style: none; counter-reset: step; }
  .steps li { position: relative; padding: 4px 0 14px 44px; counter-increment: step; overflow-wrap: anywhere; }
  .steps li::before {
    content: counter(step);
    position: absolute;
    left: 0;
    top: 0;
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--ef-tint);
    color: var(--ef-primary);
    font-weight: 500;
    font-size: 0.9em;
  }
  .back-row { margin: -4px 0 12px -8px; }
  .back-row .nav-btn { color: var(--ef-text); padding-left: 8px; }

  /* Skeletons */
  .skel { background: var(--ef-hover); border-radius: 6px; animation: pulse 1.4s ease-in-out infinite; }
  .skel.line { height: 0.9em; margin: 6px 0; }
  .skel.line.short { width: 55%; }
  @keyframes pulse { 50% { opacity: 0.45; } }
  @media (prefers-reduced-motion: reduce) {
    .skel { animation: none; }
    .heart svg.i { transition: none; }
  }

  /* Toast */
  .toast {
    position: absolute;
    left: 50%;
    bottom: 16px;
    z-index: 5;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    width: max-content;
    max-width: calc(100% - 32px);
    padding: 4px 4px 4px 16px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--ef-text) 90%, var(--ef-bg));
    color: var(--ef-bg);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  }
  .toast-action {
    flex: none;
    min-height: 44px;
    padding: 0 12px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: color-mix(in srgb, var(--ef-primary) 55%, var(--ef-bg));
    font-weight: 600;
  }
  .toast-action:hover { background: rgba(127, 127, 127, 0.25); }
  .toast .msg { flex: 1; min-width: 0; padding: 8px 0; overflow-wrap: anywhere; }
  .toast .acts { display: contents; }
  /* Two actions: the buttons get their own row under the text. */
  .toast.multi { flex-wrap: wrap; row-gap: 0; padding-bottom: 0; }
  .toast.multi .close { order: 2; }
  .toast.multi .acts { order: 3; display: flex; flex-basis: 100%; justify-content: flex-end; gap: 4px; padding: 0 0 4px; }
  /* Leave room under the content, so the hint never hides the end of the page. */
  .content.with-toast { padding-bottom: 168px; }
  .toast .icon-btn:hover { background: rgba(127, 127, 127, 0.25); }
  .toast.error .lead { color: color-mix(in srgb, var(--ef-error) 70%, var(--ef-bg)); }
  .toast.ok .lead { color: color-mix(in srgb, var(--ef-success) 70%, var(--ef-bg)); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  /* Week plan */
  .week-head { display: flex; flex-direction: column; gap: 8px; }
  .wide .week-head { flex-direction: row; align-items: center; justify-content: space-between; }
  .week-nav { display: flex; align-items: center; gap: 4px; min-width: 0; }
  .week-label { flex: 1; min-width: 0; margin: 0; text-align: center; font-size: 1.1em; font-weight: 500; }
  .wide .week-label { flex: none; min-width: 14em; }
  .week-actions { display: flex; gap: 8px; min-width: 0; }
  .btn.grow { flex: 1; min-width: 0; }
  .btn.grow span { overflow: hidden; text-overflow: ellipsis; }
  .wide .btn.grow { flex: none; }
  .days {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
    gap: 12px;
    margin-top: 16px;
  }
  .day {
    min-width: 0;
    padding: 4px 4px 8px 14px;
    border-radius: var(--ef-radius);
    background: var(--ef-card);
    border: 1px solid var(--ef-divider);
  }
  .day > .skel { margin: 12px 10px 12px 0; }
  .day.today { border-color: var(--ef-primary); box-shadow: 0 0 0 1px var(--ef-primary); }
  .day.unscheduled { margin-top: 16px; padding-top: 8px; }
  .day-head { display: flex; align-items: center; gap: 4px; min-height: 44px; }
  .day-head h3 { flex: 1; min-width: 0; margin: 0; font-size: 1em; font-weight: 500; display: flex; align-items: center; flex-wrap: wrap; gap: 2px 8px; }
  .day-head .dt { color: var(--ef-text2); font-weight: 400; }
  .day.today .wd { color: var(--ef-primary); }
  .today-badge {
    padding: 1px 8px;
    border-radius: 10px;
    background: var(--ef-primary);
    color: var(--ef-on-primary);
    font-size: 0.78em;
    font-weight: 500;
  }
  .day-head .add { color: var(--ef-primary); }
  .empty-inline { flex-basis: 100%; color: var(--ef-text2); font-weight: 400; font-size: 0.9em; }
  .day:has(.empty-inline) { padding-bottom: 4px; }
  .day:has(.empty-inline) .day-head { min-height: 52px; }
  /* Phone: filter chips in one row that scrolls sideways. */
  .chips.scroll {
    min-width: 0; /* a fieldset is as wide as its content otherwise */
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-left: -16px;
    margin-right: -16px;
    padding: 0 16px;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .chips.scroll::-webkit-scrollbar { display: none; }
  .chips.scroll .chip { flex: none; }
  .empty-day { margin: 0 0 4px; color: var(--ef-text2); font-size: 0.93em; }
  /* Own note of a day (0.6.2): above the recipes, no photo, no servings. */
  .day-head .note-btn svg.i { color: var(--ef-text2); }
  .day-note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: calc(100% - 10px);
    min-height: 44px;
    margin: 0 10px 6px 0;
    padding: 10px 12px;
    border: 1px dashed var(--ef-divider);
    border-radius: 8px;
    background: var(--ef-tint);
    text-align: start;
    line-height: 1.35;
  }
  .day-note:hover { background: var(--ef-hover); }
  .day-note svg.i { margin-top: 1px; color: var(--ef-primary); }
  .day-note-text { flex: 1; min-width: 0; overflow-wrap: anywhere; font-style: italic; }
  .note-form { display: flex; flex-direction: column; gap: 4px; }
  .note-count { margin: 0 12px; color: var(--ef-text2); font-size: 0.85em; text-align: end; }
  .note-count.full { color: var(--ef-error); }
  .dlg-foot .note-delete { margin-inline-end: auto; }
  .entries { margin: 0; padding: 0; list-style: none; }
  .entry { display: flex; align-items: center; gap: 4px; min-width: 0; }
  .entry + .entry { border-top: 1px solid var(--ef-divider); }
  .entry-link, .pick {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 56px;
    padding: 4px 0;
    color: inherit;
    text-decoration: none;
  }
  .entry-link:hover .entry-name { color: var(--ef-primary); }
  .photo.thumb { flex: none; width: 48px; height: 48px; aspect-ratio: auto; border-radius: 8px; }
  .photo.thumb svg.i { width: 22px; height: 22px; }
  .entry-name {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Dialogs (native <dialog>, styled here) */
  dialog.dlg {
    width: min(520px, calc(100vw - 32px));
    max-width: calc(100vw - 32px);
    max-height: calc(100dvh - 96px);
    margin: 72px auto auto;
    padding: 0;
    border: 0;
    border-radius: var(--ef-radius);
    background: var(--ef-card);
    color: var(--ef-text);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }
  dialog.dlg[open] { display: flex; flex-direction: column; }
  dialog.dlg::backdrop { background: rgba(0, 0, 0, 0.45); }
  .dlg-head { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 6px 2px 20px; }
  .dlg-head h2 { flex: 1; min-width: 0; margin: 0; font-size: 1.1em; font-weight: 500; overflow-wrap: anywhere; }
  .dlg-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 20px 20px; }
  .dlg-body > .chips { margin-top: 4px; }
  .dlg-foot { flex: none; display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--ef-divider); }
  /* Phone: long button texts wrap into a second row instead of leaving the dialog. */
  .narrow .dlg-foot { flex-wrap: wrap; }
  .narrow .dlg-foot .btn { flex: 1 1 auto; }
  .dlg-hint { margin: 0 0 12px; color: var(--ef-text2); font-size: 0.93em; }
  .dlg-sub { margin: 12px 0 8px; font-size: 0.9em; font-weight: 500; color: var(--ef-text2); }
  .dlg-sub:first-child { margin-top: 4px; }
  .day-picks { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; }
  .btn.day-pick { flex-direction: column; gap: 0; min-height: 56px; padding: 6px 8px; border-radius: 12px; line-height: 1.25; }
  .day-pick .dt { color: var(--ef-text2); font-size: 0.85em; font-weight: 400; }
  .btn.day-pick.today { border-color: var(--ef-primary); }
  .day-pick .mark { font-size: 0.75em; font-weight: 500; color: var(--ef-primary); text-transform: lowercase; }
  .btn.day-pick.today .wd { color: var(--ef-primary); }
  .btn.day-pick.own { border-style: dashed; opacity: 1; color: var(--ef-text2); background: transparent; }
  .btn.day-pick.own .mark { color: var(--ef-text2); }
  .move-picks .btn.day-pick { min-width: 0; }
  .move-date { margin-top: 0; }
  .move-date input[type="date"] { min-width: 0; }
  .custom-tag { margin-top: 16px; }
  .custom-tag .field { min-height: 44px; padding-left: 14px; }
  .custom-tag .field input { height: 42px; }
  .custom-tag .btn { min-height: 44px; }
  .pick-list { margin: 12px 0 0; padding: 0; list-style: none; }
  .pick { width: 100%; padding: 4px 8px; border: 0; border-radius: 10px; background: transparent; font: inherit; text-align: left; }
  .pick:hover { background: var(--ef-hover); }
  .pick svg.i { color: var(--ef-primary); }
  .pick-list .empty-day { padding: 8px; }

  /* Shopping list to Picnic */
  .shop { max-width: 760px; margin: 0 auto; }
  .shop-bar { gap: 4px; padding: 8px 8px 8px 16px; }
  .shop-bar .btn.send { flex: 1; min-width: 0; }
  .shop-bar .btn.send span { overflow: hidden; text-overflow: ellipsis; }
  .count-badge {
    flex: none;
    display: inline-grid;
    place-items: center;
    min-width: 26px;
    height: 26px;
    padding: 0 7px;
    border-radius: 13px;
    background: var(--ef-on-primary);
    color: var(--ef-primary);
    font-size: 0.86em;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .btn.send:disabled .count-badge { opacity: 0.8; }
  .shop-status { margin: 4px 0 0; font-weight: 500; }
  .shop-status:empty { display: none; }
  .shop-status .sub { display: block; font-weight: 400; color: var(--ef-text2); font-size: 0.93em; }
  .shop-list {
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
    border-radius: var(--ef-radius);
    background: var(--ef-card);
    border: 1px solid var(--ef-divider);
    overflow: hidden;
  }
  .shop-item {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    align-items: start;
    gap: 4px 6px;
    padding: 6px 4px 10px;
  }
  .shop-item + .shop-item { border-top: 1px solid var(--ef-divider); }
  .shop-item .check-btn { position: static; width: 44px; height: 44px; }
  .shop-item .check {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: 2px solid var(--ef-text2);
    background: transparent;
    color: var(--ef-on-primary);
  }
  .shop-item.picked .check { background: var(--ef-primary); border-color: var(--ef-primary); }
  .shop-body { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding-top: 10px; }
  .shop-item > .skel, .shop-body .skel { width: 100%; }
  .shop-name { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; min-width: 0; overflow-wrap: anywhere; }
  .shop-name .nm { font-weight: 500; }
  .shop-name .desc { color: var(--ef-text2); font-size: 0.93em; }
  .product {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    min-height: 44px;
    padding: 5px 12px;
    border: 1px solid var(--ef-divider);
    border-radius: 10px;
    background: transparent;
    text-align: left;
    line-height: 1.3;
  }
  .product:hover { background: var(--ef-hover); }
  .prod-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; width: 100%; min-width: 0; }
  .prod-row .product { flex: 1 1 240px; width: auto; min-width: 0; }
  .prod-row .stepper { flex: none; }
  .product.static { min-height: 0; padding: 0; border: 0; }
  .pname { overflow-wrap: anywhere; }
  .pmeta { color: var(--ef-text2); font-size: 0.88em; font-variant-numeric: tabular-nums; }
  .stepper { display: inline-flex; align-items: center; border: 1px solid var(--ef-divider); border-radius: 22px; }
  .stepper output { min-width: 2.2em; text-align: center; font-weight: 600; font-variant-numeric: tabular-nums; }
  .btn.pick-product { border-color: var(--ef-primary); color: var(--ef-primary); padding: 0 16px 0 12px; }
  .item-menu { color: var(--ef-text2); }
  .lead-ico { width: 44px; height: 44px; display: grid; place-items: center; color: var(--ef-text2); }
  .shop-item.sent .lead-ico { color: var(--ef-success); }
  .shop-item .btn.small { align-self: center; padding: 0 12px; gap: 6px; }
  .shop-item.failed { background: color-mix(in srgb, var(--ef-error) 8%, transparent); }
  .item-error { margin: 0; font-size: 0.9em; }
  .sent-line { color: var(--ef-text2); font-size: 0.88em; }
  .shop-item.maybe { background: color-mix(in srgb, var(--ef-error) 6%, transparent); }
  .shop-item.sent.maybe .lead-ico { color: var(--ef-error); }
  .maybe-text { margin: 0; font-size: 0.9em; color: var(--ef-text); }
  .maybe-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
  .shop-item .maybe-actions .btn.small { align-self: auto; }
  .shop-sub { display: flex; align-items: center; gap: 8px; margin: 24px 0 0; font-size: 1em; font-weight: 500; color: var(--ef-text2); }
  .shop-sub svg.i { width: 20px; height: 20px; }
  .shop > .chips { margin-top: 16px; }
  .shop .empty-day { margin: 6px 0 0; }
  .explain {
    margin: 24px auto;
    max-width: 34em;
    padding: 20px;
    border-radius: var(--ef-radius);
    background: var(--ef-card);
    border: 1px solid var(--ef-divider);
    text-align: center;
  }
  .explain > svg.i { width: 40px; height: 40px; color: var(--ef-primary); }
  .explain h2 { margin: 8px 0; font-size: 1.15em; font-weight: 500; }
  .explain p { margin: 0 0 8px; color: var(--ef-text2); }
  .banner > span { flex: 1; min-width: 0; }
  .banner > .icon-btn { margin: -10px -8px -10px 0; }
  .banner > .icon-btn svg.i { color: var(--ef-text2); }
  .menu-list { display: flex; flex-direction: column; }
  .menu-item {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 52px;
    padding: 0 12px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    text-align: left;
  }
  .menu-item:hover { background: var(--ef-hover); }
  .menu-item svg.i { color: var(--ef-text2); }
  .product-form { margin-bottom: 4px; }
  .dlg-body > .banner { margin: 0 0 12px; }
  .pick.product-hit { justify-content: space-between; min-height: 56px; }
  .hit-text { display: flex; flex-direction: column; min-width: 0; line-height: 1.3; }
  .chosen { flex: none; display: inline-flex; align-items: center; gap: 4px; color: var(--ef-primary); font-size: 0.88em; font-weight: 500; }
  .pick.product-hit[aria-pressed="true"] { background: var(--ef-tint); }
  .send-count { margin: 0 0 12px; font-size: 1.05em; font-weight: 500; }
  .send-safe { display: flex; align-items: flex-start; gap: 10px; margin: 0; padding: 10px 12px; border-radius: 10px; background: var(--ef-tint); }
  .send-safe svg.i { color: var(--ef-primary); width: 20px; height: 20px; margin-top: 1px; }
  /* Servings (0.5.0) */
  .stepper .icon-btn[aria-disabled="true"] { opacity: 0.4; cursor: default; }
  .stepper .icon-btn[aria-disabled="true"]:hover { background: transparent; }
  .portions { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; margin-top: 12px; }
  .stepper.counter { background: var(--ef-card); }
  .stepper.counter output { min-width: 7em; padding: 0 2px; }
  .stepper.compact output { min-width: 1.8em; padding: 0; }
  .stepper.compact .icon-btn { width: 40px; height: 40px; }
  .portions-base { color: var(--ef-text2); font-size: 0.85em; }
  .ingredients.pending { opacity: 0.55; transition: opacity 0.15s; }
  .ingredients .calc { display: block; font-size: 0.8em; line-height: 1.3; }
  .shop-name .calc { color: var(--ef-text2); font-size: 0.85em; }
  .entry.has-servings { flex-wrap: wrap; }
  .entry-servings { flex: 1 0 100%; display: flex; align-items: center; gap: 8px; margin-top: -6px; padding: 0 0 6px 58px; }
  .entry-servings-label { color: var(--ef-text2); font-size: 0.88em; }
  .plan-for { margin-top: 0; }
  .small-tag { color: var(--ef-text2); font-size: 0.88em; }
  .rest-line { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; width: 100%; color: var(--ef-text2); font-size: 0.9em; }
  .shop-item .rest-line .btn.small { align-self: auto; color: var(--ef-primary); border-color: var(--ef-primary); }
  .fits-mark { display: inline-flex; align-items: center; gap: 4px; margin-top: 2px; color: var(--ef-success); font-size: 0.85em; font-weight: 500; }
  @media (prefers-reduced-motion: reduce) { .ingredients.pending { transition: none; } }
  /* Shopping list in groups, ticking off (0.5.0) */
  .shop.v5 .shop-status { font-weight: 400; color: var(--ef-text2); font-size: 0.93em; }
  .shop-bar.plain { padding-left: 16px; }
  .plain-hint { flex: 1; min-width: 0; margin: 0; color: var(--ef-text2); font-size: 0.93em; }
  .dept { margin-top: 20px; }
  .dept-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin: 0 6px 8px 8px;
    font-size: 0.95em;
    font-weight: 500;
    color: var(--ef-text2);
  }
  .dept-name { min-width: 0; overflow-wrap: anywhere; }
  .dept-count { flex: none; min-width: 1.6em; text-align: right; font-variant-numeric: tabular-nums; font-weight: 400; }
  .dept .shop-list { margin-top: 0; }
  .shop-item.v5 { grid-template-columns: 44px minmax(0, 1fr) auto; gap: 0 6px; padding: 4px 4px 4px 2px; }
  .shop-item.v5 .row-end { display: flex; align-items: center; }
  .shop-item.v5 .menu-gap { width: 44px; }
  .shop-item.v5 .shop-body { align-items: stretch; gap: 8px; padding: 11px 0 9px; }
  /* Name first: it breaks only between words; a long quantity wraps or moves below the name (0.5.0). */
  .shop-name.v5 { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; overflow-wrap: normal; }
  .shop-name.v5 .nm { flex: 1 1 auto; min-width: 0; overflow-wrap: break-word; }
  .shop-name.v5 .qty {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    max-width: 12em;
    text-align: right;
    color: var(--ef-text2);
    font-size: 0.93em;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .shop-name.v5 .desc { font-size: 1em; }
  .shop-name.v5 .calc { font-size: 0.88em; }
  .shop-item.v5 .product { min-height: 40px; padding: 4px 12px; }
  .shop-item.v5 .prod-row .product { flex: 1 1 220px; }
  .take-row { display: flex; align-items: center; gap: 8px; flex: none; }
  .take-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 14px 0 10px;
    border: 1px solid var(--ef-divider);
    border-radius: 20px;
    background: transparent;
    color: var(--ef-text);
    font: inherit;
    font-size: 0.9em;
    cursor: pointer;
  }
  .take-btn:hover { background: var(--ef-hover); }
  .take-btn .box {
    width: 20px;
    height: 20px;
    display: grid;
    place-items: center;
    border: 2px solid var(--ef-text2);
    border-radius: 5px;
    color: var(--ef-on-primary);
  }
  .take-btn .box svg.i { width: 14px; height: 14px; }
  .take-btn[aria-checked="true"] { border-color: var(--ef-primary); background: var(--ef-tint); }
  .take-btn[aria-checked="true"] .box { background: var(--ef-primary); border-color: var(--ef-primary); }
  .shop-item.v5 .pick-product { color: var(--ef-primary); font: inherit; font-size: 0.9em; cursor: pointer; }
  .shop-item.v5 .pick-product svg.i { width: 22px; height: 22px; }
  .shop-item.v5 .pick-product:hover { background: var(--ef-tint); }
  .shop-item.v5 .pick-text { display: none; }
  @media (min-width: 700px) {
    .shop-item.v5 .pick-product { width: auto; height: 40px; display: inline-flex; gap: 6px; padding: 0 12px 0 10px; border-radius: 20px; }
    .shop-item.v5 .pick-text { display: inline; }
  }
  .cart-hint { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--ef-text2); font-size: 0.88em; }
  .cart-hint svg.i { color: var(--ef-text2); }
  .done-btn {
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ef-text2);
    cursor: pointer;
  }
  .done-btn .ring {
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border: 2px solid currentColor;
    border-radius: 50%;
    transition: border-color 0.15s, background 0.15s;
  }
  .done-btn .ring svg.i { width: 16px; height: 16px; opacity: 0; color: var(--ef-success); transition: opacity 0.15s; }
  .done-btn:hover:not(:disabled) .ring, .done-btn:focus-visible .ring { border-color: var(--ef-success); }
  .done-btn:hover:not(:disabled) .ring svg.i, .done-btn:focus-visible .ring svg.i { opacity: 0.8; }
  .done-btn:disabled { opacity: 0.4; cursor: default; }
  .shop-item.pending { opacity: 0.6; }
  .shop-item.skipped .done-btn { align-self: start; }
  .maybe-list { margin-top: 20px; }
  .done-sec { margin-top: 24px; }
  .done-toggle {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
    width: 100%;
    min-height: 44px;
    padding: 6px 8px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--ef-text2);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .done-toggle:hover { background: var(--ef-hover); }
  .done-toggle .chev { width: 20px; height: 20px; transform: rotate(-90deg); transition: transform 0.15s; }
  .done-toggle[aria-expanded="true"] .chev { transform: none; }
  .done-title { font-weight: 500; color: var(--ef-text); }
  .done-hint { font-size: 0.88em; }
  .done-list { margin-top: 4px; }
  .shop-list[hidden] { display: none; }
  .done-item .nm { color: var(--ef-text2); text-decoration: line-through; font-weight: 400; }
  .done-item .lead-ico { color: var(--ef-success); }
  .done-item .when { color: var(--ef-text2); font-size: 0.85em; }
  .shop.v5 .shop-body { align-items: stretch; }
  .shop.v5 .shop-item > .btn.small { align-self: start; margin-top: 2px; }
  .done-list .shop-item.sent .product.static { font-size: 0.9em; }
  .done-list .shop-item.sent .product.static .pname { color: var(--ef-text2); }
  .pick.dept-pick { justify-content: space-between; min-height: 48px; }
  .pick.dept-pick[aria-pressed="true"] { background: var(--ef-tint); }
  @media (prefers-reduced-motion: reduce) {
    .done-toggle .chev, .done-btn .ring, .done-btn .ring svg.i { transition: none; }
  }

  /* Dinner ideas (0.6.0): a swipe row on the phone, a grid on wide screens */
  .sugg { margin-top: 20px; }
  .sugg-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 12px; }
  .sugg-head h2 { margin: 0; font-size: 1.1em; font-weight: 500; line-height: 1.3; }
  .sugg-more { min-height: 40px; padding: 0 12px 0 10px; margin-right: -4px; border-color: transparent; background: transparent; color: var(--ef-primary); }
  .sugg-more:hover { background: var(--ef-tint); }
  .sugg-more svg.i { width: 20px; height: 20px; }
  .sugg-more[aria-busy="true"] svg.i { animation: sugg-spin 1s linear infinite; }
  @keyframes sugg-spin { to { transform: rotate(360deg); } }
  .sugg-list {
    display: flex;
    gap: 12px;
    margin: 10px -16px 0;
    padding: 2px 16px 10px;
    list-style: none;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding: 0 16px;
    scrollbar-width: none;
  }
  .sugg-list::-webkit-scrollbar { display: none; }
  .sugg-list > .sugg-item, .sugg-list > .sugg-card { flex: 0 0 min(60%, 220px); min-width: 0; scroll-snap-align: start; display: flex; }
  .sugg-card .photo { aspect-ratio: 16 / 10; }
  .sugg-foot { margin-top: 2px; }
  .sugg-foot .sugg-more { margin: 0 0 0 -10px; }
  .sugg-item > .sugg-card { flex: 1; }
  .wide .sugg-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 16px;
    margin: 12px 0 0;
    padding: 0;
    overflow: visible;
  }
  .wide:not(.mid) .sugg-list { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .sugg-card .card-body { flex: 1; }
  .sugg-card .meta .src { display: inline-block; max-width: 100%; }
  .sugg-saved { color: var(--ef-success); }
  .sugg-saved svg.i { vertical-align: -3px; margin-right: 2px; }
  .sugg-act { padding: 0 12px 12px; }
  .btn.sugg-btn, .sugg-btn {
    width: 100%;
    min-height: 44px;
    padding: 0 8px;
    gap: 6px;
    font-size: 0.94em;
    justify-content: center;
    white-space: normal;
    text-align: center;
    line-height: 1.2;
  }
  .sugg-btn svg.i { flex: none; width: 20px; height: 20px; }
  .sugg-btn.busy svg.i { animation: sugg-spin 1s linear infinite; }
  .sugg-done { display: flex; align-items: center; gap: 6px; color: var(--ef-success); font-size: 0.92em; }
  .sugg-skel-btn { height: 44px; margin-top: 8px; border-radius: 22px; }
  .skel-card .card-body { padding-bottom: 12px; }
  .sugg-note, .sugg-down { display: flex; align-items: center; gap: 8px; color: var(--ef-text2); font-size: 0.92em; }
  .sugg-note { flex-wrap: wrap; margin-top: 10px; padding: 12px 14px; border: 1px dashed var(--ef-divider); border-radius: var(--ef-radius); }
  .sugg-note > span { flex: 1 1 12em; }
  .sugg-note svg.i, .sugg-down svg.i { flex: none; width: 20px; height: 20px; opacity: 0.8; }
  .sugg-down { margin: 8px 0 0; }
  @media (prefers-reduced-motion: reduce) {
    .sugg-more[aria-busy="true"] svg.i, .sugg-btn.busy svg.i { animation: none; }
    .sugg-list { scroll-behavior: auto; }
  }
`;
