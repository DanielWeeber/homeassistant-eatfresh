/** Shapes of the EatFresh WebSocket API as the new interface reads them (see websocket_api.py). */

export interface Hass {
  language?: string;
  locale?: { language?: string };
  themes?: { darkMode?: boolean };
  config?: { time_zone?: string };
  /** "docked", "auto" or "always_hidden". */
  dockedSidebar?: string;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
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

export interface WsSearch {
  hits: WsSearchHit[];
  errors: Array<{ source: string; message: string }>;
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

export interface WsMissingAnswer {
  restored?: string[];
  removed?: string[];
  missing: string[];
}

export interface WsError {
  code?: string | number;
  message?: string;
  translation_key?: string;
  translation_placeholders?: Record<string, string>;
}
