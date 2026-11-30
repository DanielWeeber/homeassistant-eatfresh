/** Data shapes of the EatFresh WebSocket API (see websocket_api.py). */

export interface HomeAssistant {
  language?: string;
  locale?: { language?: string };
  themes?: { darkMode?: boolean };
  config?: { time_zone?: string };
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}

export interface PanelRoute {
  prefix: string;
  path: string;
}

export interface SourceInfo {
  id: string;
  name: string;
  enabled: boolean;
  searchable: boolean;
}

export interface SearchHit {
  key: string;
  source: string;
  id: string;
  title: string;
  url: string;
  image: string | null;
  total_time: number | null;
  rating: number | null;
  favorite: boolean;
}

export interface SourceErrorInfo {
  source: string;
  message: string;
}

export interface Ingredient {
  name: string;
  amount: number | null;
  unit: string | null;
  note: string | null;
  raw: string;
  /** How the core scaled this ingredient to the chosen servings (0.5.0). Absent on older integrations. */
  portion?: IngredientPortion;
}

export interface IngredientPortion {
  scaled: boolean;
  /** Exact number before rounding up to whole pieces, with a dot ("1.5"), or null. */
  rounded_from: string | null;
}

/** Servings of a recipe of the collection (0.5.0). Absent on older integrations. */
export interface Portions {
  servings: number | null;
  base: number | null;
  default: number;
  start: number | null;
  scalable: boolean;
}

export interface Recipe {
  key: string;
  source: string;
  id: string;
  url: string;
  title: string;
  description: string | null;
  image: string | null;
  servings: number | null;
  prep_time: number | null;
  cook_time: number | null;
  total_time: number | null;
  ingredients: Ingredient[];
  steps: string[];
  tags: string[];
}

export interface RecipeResponse {
  recipe: Recipe;
  favorite: boolean;
  kitchenowl_id: number | null;
}

export interface CollectionRecipe {
  kitchenowl_id: number;
  name: string;
  image: string | null;
  source: string | null;
  time: number | null;
  yields: number | null;
  tags: string[];
  hidden: boolean;
  /** Number of ingredients missing in KitchenOwl (EatFresh remembers them). Absent on older integrations. */
  missing?: number;
}

/** Answer of `eatfresh/collection/recipe` (read from KitchenOwl only). */
export interface CollectionRecipeResponse {
  recipe: Recipe;
  kitchenowl_id: number;
  tags: string[];
  hidden: boolean;
  /** Names of ingredients that are gone from KitchenOwl; `recipe.ingredients` still has them. Absent on older integrations. */
  missing?: string[];
  /** Servings shown and the recipe's own number (0.5.0). Absent on older integrations. */
  portions?: Portions;
}

/** Answer of `eatfresh/collection/restore`: names written back, and names still missing afterwards. */
export interface CollectionRestoreResponse {
  restored: string[];
  missing: string[];
}

/** Answer of `eatfresh/collection/forget`: names EatFresh forgot, and names still missing afterwards. */
export interface CollectionForgetResponse {
  removed: string[];
  missing: string[];
}

export interface TagsResponse {
  categories: string[];
  tags: string[];
}

export interface PlannerEntry {
  kitchenowl_id: number;
  name: string;
  image: string | null;
  /** Servings of this entry (0.5.0): its own number, else the start value of the recipe, else null. */
  servings?: number | null;
  /** `yields` of the recipe in KitchenOwl (0.5.0), or null. */
  base?: number | null;
}

export interface PlannerDay {
  date: string;
  entries: PlannerEntry[];
}

export interface PlannerResponse {
  week_start: string;
  /** Today in the time zone of Home Assistant. */
  today: string;
  days: PlannerDay[];
  unscheduled: PlannerEntry[];
  /** When the week went to the shopping list (ISO time), on any device. */
  shopping_list_at?: string | null;
  /** Option of the integration (0.5.0). */
  default_servings?: number;
  /** Own notes of the days of this week, `{date: text}` (0.6.2). */
  notes?: Record<string, string>;
}

export interface WeekShoppingResponse {
  added: number;
  recipes: number;
  /** Time of this transfer. */
  at?: string | null;
  /** Set instead when the week went to the list before; nothing was sent. */
  already_added_at?: string;
}

export interface WsError {
  code?: string;
  message?: string;
  translation_key?: string;
  translation_placeholders?: Record<string, string>;
}

/** A Picnic product as EatFresh shows it (`price` in cent, or null). */
export interface PicnicProduct {
  id: string;
  name: string;
  unit_quantity: string;
  price: number | null;
}

/** A hit of `eatfresh/picnic/search`; `fits_rest` only when asked with a rest (0.5.0). */
export interface PicnicHit extends PicnicProduct {
  fits_rest?: boolean;
}

export interface PicnicStatus {
  available: boolean;
  search: boolean;
  /** English reason, only a fallback. */
  reason: string | null;
  /** Stable code of the reason; the panel translates it. */
  reason_code: string | null;
}

/** One open entry of the KitchenOwl shopping list, with what EatFresh remembers. */
export interface ShoppingItem {
  item_id: number;
  name: string;
  description: string;
  product: PicnicProduct | null;
  amount: number;
  skip: boolean;
  /** When the product went to the Picnic cart (ISO time), or null. */
  sent_at: string | null;
  /** Picnic did not answer in time: it may or may not be in the cart. */
  sent_uncertain?: boolean;
  /** What the last package only has to cover, for example "200 ml" (0.5.0), or null. */
  rest?: string | null;
  /** Exact number of packages from the scaled recipes, with a dot ("1.5") (0.5.0), or null. */
  exact?: string | null;
  /** A smaller package for the rest (0.5.0), or null. */
  small?: PicnicProduct | null;
  /** Pieces of the smaller package (0.5.0). */
  small_amount?: number;
  /** Open again after a later transfer added to it: the quantity text that went to the cart, dot as decimal mark (0.5.0), or null. */
  cart_hint?: string | null;
  /** Key of the group (department) the entry belongs to (0.5.0, shopping); missing on an older core. */
  department?: string;
}

/** A group of the shopping list in shop order, `name` with emoji (0.5.0). */
export interface ShopDepartment {
  key: string;
  name: string;
}

/** An entry ticked off the list; EatFresh still shows it for `done_days` days (0.5.0). */
export interface ShopDone {
  item_id: number;
  name: string;
  description: string;
  department: string;
  /** When it was ticked off (ISO, UTC). */
  at: string;
}

/** Answer of `eatfresh/shopping` (reads KitchenOwl and the store, never Picnic). */
export interface ShoppingResponse {
  picnic: PicnicStatus;
  items: ShoppingItem[];
  /** All groups in order (0.5.0). Missing on an older core: the list shows without groups and without ticking. */
  departments?: ShopDepartment[];
  /** Ticked-off entries, newest first (0.5.0). */
  done?: ShopDone[];
  done_days?: number;
}

export interface PicnicSendResponse {
  sent: { item_id: number; product_id: string; amount: number; small_amount?: number }[];
  /** `code` is translated by the panel; `message` is English, only a fallback. */
  failed: { item_id: number; code?: string; message: string }[];
}

export type Tab = "search" | "collection" | "planner" | "shopping";

export type View =
  | { name: "search" }
  | { name: "collection" }
  | { name: "planner" }
  | { name: "shopping" }
  | { name: "recipe"; key?: string; url?: string }
  /** `servings`: open with this number (from the week plan); not part of the URL. */
  | { name: "korecipe"; id: number; servings?: number };

/** Dinner idea from the collection (0.6.0, `eatfresh/suggestions`). */
export interface CollectionSuggestion {
  kind: "collection";
  recipe_id: number;
  title: string;
  image: string | null;
  total_time: number | null;
  /** Start servings for the plan; absent when the core does not send them. */
  servings?: number | null;
  group: string;
}

/** Dinner idea that is not in the collection yet: a search hit of a recipe site (0.6.0). */
export interface NewSuggestion {
  kind: "new";
  key: string;
  source: string;
  id: string;
  title: string;
  url: string;
  image: string | null;
  total_time: number | null;
  group: string;
}

export type Suggestion = CollectionSuggestion | NewSuggestion;

export interface SuggestionsResponse {
  suggestions: Suggestion[];
  /** False when the recipe sites could not be asked; then only the collection is in the list. */
  sources_ok: boolean;
}
