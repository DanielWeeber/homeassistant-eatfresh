import type {
  WsCollectionRecipe,
  WsCreateAnswer,
  WsEditAnswer,
  WsFavorite,
  WsHitRecipe,
  WsListAnswer,
  WsMissingAnswer,
  WsOwnRecipe,
  WsPhoto,
  WsPlanRange,
  WsRecipeFields,
  WsRecipeForm,
  WsSearch,
  WsSource,
  WsSuggestions,
  WsTags,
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
  /** A recipe of any web page, by its address. */
  recipeByUrl(url: string): Promise<WsHitRecipe>;
  /** Keeps a hit in the cookbook. */
  favorite(key: string): Promise<WsFavorite>;
  /** Forgets that a hit was kept; the recipe itself stays in the store. */
  unfavorite(key: string): Promise<void>;
  hide(id: number): Promise<void>;
  unhide(id: number): Promise<void>;
  restore(id: number): Promise<WsMissingAnswer>;
  forget(id: number): Promise<WsMissingAnswer>;
  /** The fixed categories and every tag of the household. */
  tags(): Promise<WsTags>;
  /** Replaces the categories of a recipe; returns them as stored. */
  setTags(id: number, tags: string[]): Promise<string[]>;
  /** A recipe of the cookbook as it is stored, for the form that changes it. */
  recipeForm(id: number): Promise<WsRecipeForm>;
  /** Changes a recipe: only the fields given, and only while `revision` still names the stored state. */
  updateRecipe(id: number, revision: string, changes: WsRecipeFields): Promise<WsEditAnswer>;
  /** A recipe of one's own; the same `requestId` never creates a second one. */
  createRecipe(requestId: string, fields: WsRecipeFields): Promise<WsCreateAnswer>;
  /** Takes the last change of a recipe back. */
  undoUpdate(token: string): Promise<WsEditAnswer>;
  /** Hands a photo to the core, which keeps it for ten minutes; rejects with `{code}`. */
  uploadPhoto(photo: Blob): Promise<WsPhoto>;
  /** Ingredients of one recipe on the shopping list; returns how many went there. */
  recipeToList(id: number, servings: number | null): Promise<number>;

  search(query: string): Promise<WsSearch>;
  suggestions(count: number): Promise<WsSuggestions>;
  sources(): Promise<WsSource[]>;
  /** Number of open things on the shopping list. */
  listOpen(): Promise<number>;
}
