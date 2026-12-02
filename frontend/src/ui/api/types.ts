/** Shapes of the EatFresh WebSocket API as the new interface reads them (see websocket_api.py). */

export interface Hass {
  language?: string;
  locale?: { language?: string };
  themes?: { darkMode?: boolean };
  config?: { time_zone?: string };
  /** "docked", "auto" or "always_hidden". */
  dockedSidebar?: string;
  /** The signed-in user; its id names the unsaved input of a form in the browser. */
  user?: { id?: string };
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  /** A call to the HTTP API of Home Assistant as the signed-in user; `init.headers` is a plain object. */
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
}

export interface PanelRoute {
  prefix: string;
  path: string;
}

export interface PanelInfo {
  url_path?: string;
}

/** Every answer with a picture carries it in two fixed widths and with its average colour (1.0.0). */
export interface WsImage {
  image: string | null;
  /** 480 px wide; the same as `image` when the core cannot scale. */
  image_small?: string | null;
  /** 1200 px wide. */
  image_large?: string | null;
  /** "#rrggbb" or null. */
  color?: string | null;
}

export interface WsPlanEntry extends WsImage {
  kitchenowl_id: number;
  name: string | null;
  /** Servings of this entry: its own number, else the start value of the recipe, else null. */
  servings?: number | null;
  /** Servings the recipe is written for, or null. */
  base?: number | null;
  /** EatFresh put the ingredients of this entry on the shopping list. */
  on_list?: boolean;
}

export interface WsPlanDay {
  date: string;
  entries: WsPlanEntry[];
}

export interface WsPlanWeek {
  week_start: string;
  shopping_list_at: string | null;
  days: WsPlanDay[];
}

/** Answer of `eatfresh/planner/range`. */
export interface WsPlanRange {
  /** Today in the time zone of Home Assistant. */
  today: string;
  default_servings: number;
  weeks: WsPlanWeek[];
  unscheduled: WsPlanEntry[];
  /** Own notes of the days of the range, `{date: text}`. */
  notes: Record<string, string>;
}

export interface WsListResult {
  kitchenowl_id: number;
  date: string;
  status: "added" | "skipped" | "failed";
  /** Error code of a failed entry, else null. */
  error: string | null;
}

/** Answer of `eatfresh/planner/shopping_list` with `entries`. */
export interface WsListAnswer {
  added: number;
  results: WsListResult[];
}

export interface WsCollectionRecipe extends WsImage {
  kitchenowl_id: number;
  name: string;
  /** Address of the recipe page, or null. */
  source: string | null;
  time: number | null;
  yields: number | null;
  tags: string[];
  hidden: boolean;
  missing?: number;
  /** Names of the ingredients (1.0.0). */
  items?: string[];
  group?: string | null;
}

export interface WsIngredient {
  name: string;
  amount: number | null;
  unit: string | null;
  note: string | null;
  raw: string;
  /** How the core scaled this ingredient to the chosen servings. */
  portion?: { scaled: boolean; rounded_from: string | null };
}

export interface WsRecipe extends WsImage {
  key: string;
  source: string;
  id: string;
  url: string;
  title: string;
  description: string | null;
  servings: number | null;
  prep_time: number | null;
  cook_time: number | null;
  total_time: number | null;
  ingredients: WsIngredient[];
  steps: string[];
  tags: string[];
}

export interface WsPortions {
  servings: number | null;
  base: number | null;
  default: number;
  start: number | null;
  scalable: boolean;
}

/** Answer of `eatfresh/collection/recipe`. */
export interface WsOwnRecipe {
  recipe: WsRecipe;
  kitchenowl_id: number;
  tags: string[];
  hidden: boolean;
  /** Names of ingredients that are gone from the recipe; `recipe.ingredients` still has them. */
  missing?: string[];
  portions?: WsPortions;
}

/** Answer of `eatfresh/recipe`. */
export interface WsHitRecipe {
  recipe: WsRecipe;
  favorite: boolean;
  kitchenowl_id: number | null;
}

export interface WsSearchHit extends WsImage {
  key: string;
  source: string;
  id: string;
  title: string;
  url: string;
  total_time: number | null;
  favorite: boolean;
}

/** A recipe site that failed in a search. `code` (1.0.0): "source_blocked", "source_error" or "not_found". */
export interface WsSearchError {
  source: string;
  message: string;
  code?: string;
}

export interface WsSearch {
  hits: WsSearchHit[];
  errors: WsSearchError[];
}

export type WsSuggestion = WsImage &
  (
    | { kind: "collection"; recipe_id: number; title: string; total_time: number | null; servings?: number | null; group?: string | null }
    | { kind: "new"; key: string; source: string; id: string; title: string; url: string; total_time: number | null; group?: string | null }
  );

export interface WsSuggestions {
  suggestions: WsSuggestion[];
  /** False when the recipe sites could not be asked; then only the cookbook is in the list. */
  sources_ok: boolean;
}

export interface WsSource {
  id: string;
  name: string;
  enabled: boolean;
  searchable: boolean;
}

export interface WsFavorite {
  kitchenowl_id: number;
  created: boolean;
  tags?: string[];
}

/** Answer of `eatfresh/tags`: the fixed categories in the language of Home Assistant, and every tag of the household. */
export interface WsTags {
  categories: string[];
  tags: string[];
}

export interface WsMissingAnswer {
  restored?: string[];
  removed?: string[];
  missing: string[];
}

/** An ingredient as the store holds it: the amount is free text ("200 g", "1 Pck.", "etwas"), never scaled. */
export interface WsFormIngredient {
  name: string;
  amount_text: string;
  optional: boolean;
  /** Gone from the recipe in the store; EatFresh remembered it. */
  missing: boolean;
}

/** Answer of `eatfresh/collection/recipe_form`: a recipe as it is stored, for the form that changes it. */
export interface WsRecipeForm extends WsImage {
  kitchenowl_id: number;
  /** Names the stored state; a change is only written when it still fits. */
  revision: string;
  title: string;
  intro: string | null;
  steps: string[];
  /** 1 to 99, or null. */
  servings: number | null;
  /** Minutes, or null. */
  time: number | null;
  ingredients: WsFormIngredient[];
  tags: string[];
  source: string | null;
  own: boolean;
}

/** The photo of a change: a new one by its token, or none any more. */
export type WsPhotoChange = { token: string } | { remove: true };

/** The fields of a recipe a change or a new recipe sends. A change sends only what differs. */
export interface WsRecipeFields {
  title?: string;
  intro?: string | null;
  steps?: string[];
  servings?: number | null;
  time?: number | null;
  /** Always the whole list. */
  ingredients?: Array<{ name: string; amount_text: string; optional: boolean }>;
  tags?: string[];
  photo?: WsPhotoChange;
}

/** Answer of `eatfresh/collection/update` and `eatfresh/collection/undo_update`. */
export interface WsEditAnswer extends WsImage {
  kitchenowl_id: number;
  revision: string;
  /** Takes the change back within ten minutes, once; null when nothing was written or after an undo. */
  undo_token: string | null;
  missing?: string[];
  tags?: string[];
  /** The rest is stored, the photo is not. */
  photo_missing?: boolean;
}

/** Answer of `eatfresh/collection/create`. */
export interface WsCreateAnswer extends WsImage {
  kitchenowl_id: number;
  /** False when the same request created the recipe before. */
  created: boolean;
  revision: string;
  tags?: string[];
  photo_missing?: boolean;
}

/** Answer of `POST /api/eatfresh/photo`. */
export interface WsPhoto {
  photo_token: string;
  width: number;
  height: number;
  bytes: number;
}

export interface WsError {
  code?: string | number;
  message?: string;
  translation_key?: string;
  translation_placeholders?: Record<string, string>;
}

// ---- shopping list and Picnic (stage 3: S12 to S17, and the Picnic commands of 0.4.0 to 0.5.0)

/** A Picnic product as EatFresh remembers it; `price` in cent, or null. */
export interface WsPicnicProduct {
  id: string;
  name: string;
  unit_quantity: string | null;
  price: number | null;
}

/** A hit of `eatfresh/picnic/search`; `fits_rest` is true for a smaller pack that covers the rest asked for. */
export interface WsPicnicHit extends WsPicnicProduct {
  fits_rest?: boolean;
}

/** Whether Picnic can be used. `reason_code`: "not_set_up", "not_loaded", "unknown_form", "no_search" or null. */
export interface WsPicnicStatus {
  available: boolean;
  search: boolean;
  /** English, only a fallback. */
  reason: string | null;
  reason_code: string | null;
}

/** A recipe whose ingredient EatFresh put on an entry, once per recipe and day. */
export interface WsShopOrigin {
  kitchenowl_id: number;
  name: string | null;
  /** "YYYY-MM-DD", or null for a recipe put on the list without a day. */
  date: string | null;
}

/** Who buys a group: oneself in the shop, or Picnic. */
export type WsBuyer = "self" | "picnic";

/** One open entry of the shopping list (answer of `eatfresh/shopping`, and the `item` of S12, S13 and S15). */
export interface WsShopItem {
  item_id: number;
  name: string;
  /** The amount as the list holds it ("2l", "3L", "1 Prise", ""): shown as it is, and sent back as it is in `expect`. */
  description: string;
  product: WsPicnicProduct | null;
  amount: number;
  /** "Nie bei Picnic". */
  skip: boolean;
  /** When it went into the Picnic cart (ISO), or null. */
  sent_at: string | null;
  /** Picnic did not answer clearly: it may or may not be in the cart. */
  sent_uncertain: boolean;
  /** Open again after the amount changed: the amount text that went into the cart, or null. */
  cart_hint: string | null;
  rest: string | null;
  exact: string | null;
  small: WsPicnicProduct | null;
  small_amount: number;
  /** Key of the aisle (a key of `departments`). */
  department: string;
  from: WsShopOrigin[];
  /** A part of it does not come from a recipe (typed in, from another app, or of unknown origin). */
  free: boolean;
  /** "recipe:<id>" of the first recipe of `from`, else "free". */
  group: string;
  buyer: WsBuyer;
}

/** An aisle of the shopping list in shop order; the core may put an emoji in front of the name. */
export interface WsShopDepartment {
  key: string;
  name: string;
}

/** An entry ticked off within the last `done_days` days. */
export interface WsShopDone {
  item_id: number;
  name: string;
  description: string;
  department: string;
  /** When it was ticked off (ISO, UTC). */
  at: string;
}

/** A group of "Nach Rezept": a recipe, or "free" (last). Only groups with an open entry. */
export interface WsShopGroup {
  key: string;
  kitchenowl_id: number | null;
  /** Name of the recipe when its ingredients went on the list, or null. */
  name: string | null;
  dates: string[];
  buyer: WsBuyer;
  /** Open entries (not surely in the Picnic cart). */
  count: number;
}

/** Answer of `eatfresh/shopping` (S17). */
export interface WsShopping {
  picnic: WsPicnicStatus;
  items: WsShopItem[];
  departments: WsShopDepartment[];
  done: WsShopDone[];
  done_days: number;
  groups: WsShopGroup[];
}

/** Answer of `eatfresh/shopping/add` (S12). */
export interface WsShopAdd {
  status: "added" | "merged" | "set" | "exists";
  item: WsShopItem;
  /** null for "exists": nothing was written. */
  undo_token: string | null;
  /** What the core read from the text. */
  parsed: { name: string; description: string };
}

/** Answer of `eatfresh/shopping/update` (S13); `undo_token` is null when nothing was written. */
export interface WsShopUpdate {
  item: WsShopItem;
  undo_token: string | null;
}

/** Answer of `eatfresh/shopping/remove` (S14). */
export interface WsShopRemove {
  item_id: number;
  undo_token: string;
}

/** Answer of `eatfresh/shopping/undo` (S15); `item` is null when the entry is not on the list afterwards. */
export interface WsShopUndo {
  kind: "add" | "update" | "remove";
  item: WsShopItem | null;
}

/** One entry of `eatfresh/picnic/send`: the main product `amount` times (0 to 20), the smaller one `small_amount` times. */
export interface WsPicnicSendItem {
  item_id: number;
  product_id: string;
  amount: number;
  small_amount?: number;
}

/** Answer of `eatfresh/picnic/send`. `code` of a failed entry is one of the Picnic codes; `message` is English. */
export interface WsPicnicSend {
  sent: Array<{ item_id: number; product_id: string; amount: number; small_amount?: number }>;
  failed: Array<{ item_id: number; code?: string; message: string }>;
}
