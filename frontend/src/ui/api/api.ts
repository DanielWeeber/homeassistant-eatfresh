import type {
  WsCollectionRecipe,
  WsFavorite,
  WsHitRecipe,
  WsListAnswer,
  WsMissingAnswer,
  WsOwnRecipe,
  WsPlanRange,
  WsSearch,
  WsSource,
  WsSuggestions,
} from "./types";

/**
 * Everything the interface asks of the core. HassApi maps the calls to the WebSocket commands of the
 * integration; a call that fails rejects with the error of the core (see errors.ts).
 */
export interface Api {
  /** Several weeks of the plan; `start` null means the current week of Home Assistant. */
  planRange(start: string | null, weeks: number): Promise<WsPlanRange>;
  /** `servings` null lets the core take the start value of the recipe. */
  planAdd(id: number, date: string, servings: number | null): Promise<void>;
  /** `date` null removes the entry without a day. */
  planRemove(id: number, date: string | null): Promise<void>;
  planMove(id: number, from: string, to: string): Promise<void>;
  planServings(id: number, date: string, servings: number): Promise<void>;
  /** An empty text removes the note. */
  planNote(date: string, text: string): Promise<void>;
  /** Puts the ingredients of these plan entries on the shopping list, each with its own servings. */
  planToList(entries: Array<{ kitchenowl_id: number; date: string }>): Promise<WsListAnswer>;

  /** The cookbook without steps, hidden recipes included. */
  cookbook(): Promise<WsCollectionRecipe[]>;
  /** A recipe of the cookbook, its amounts scaled by the core. */
  ownRecipe(id: number, servings?: number): Promise<WsOwnRecipe>;
  /** A recipe of a recipe site, by the key of a hit. */
  hitRecipe(key: string): Promise<WsHitRecipe>;
  /** Keeps a hit in the cookbook. */
  favorite(key: string): Promise<WsFavorite>;
  hide(id: number): Promise<void>;
  unhide(id: number): Promise<void>;
  restore(id: number): Promise<WsMissingAnswer>;
  forget(id: number): Promise<WsMissingAnswer>;
  /** Ingredients of one recipe on the shopping list; returns how many went there. */
  recipeToList(id: number, servings: number | null): Promise<number>;

  search(query: string): Promise<WsSearch>;
  suggestions(count: number): Promise<WsSuggestions>;
  sources(): Promise<WsSource[]>;
  /** Number of open things on the shopping list. */
  listOpen(): Promise<number>;
}
