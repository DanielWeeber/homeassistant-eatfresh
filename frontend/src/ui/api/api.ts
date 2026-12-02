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
  WsBuyer,
  WsPicnicHit,
  WsPicnicProduct,
  WsPicnicSend,
  WsPicnicSendItem,
  WsPlanRange,
  WsRecipeFields,
  WsRecipeForm,
  WsSearch,
  WsShopAdd,
  WsShopping,
  WsShopRemove,
  WsShopUndo,
  WsShopUpdate,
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

  // ---- shopping list (stage 3). Every call that writes is sent only after a tap.
  /** The list with its groups (S17). `tidy` false only reads; true also takes entries of the cart off after 3 days. */
  shopping(tidy: boolean): Promise<WsShopping>;
  /** A free entry from a text (S12); the same `requestId` never writes twice. */
  shopAdd(text: string, requestId: string): Promise<WsShopAdd>;
  /** The amount of an entry (S13), only while it still reads `expect`. */
  shopUpdate(itemId: number, description: string, expect: string): Promise<WsShopUpdate>;
  /** Takes an entry off the list without "Erledigt" (S14), only while it still reads `expect`. */
  shopRemove(itemId: number, expect: string): Promise<WsShopRemove>;
  /** Takes back S12, S13 or S14 (S15, ten minutes, once). */
  shopUndo(token: string): Promise<WsShopUndo>;
  /** "Selbst" or "Picnic" for a group of "Nach Rezept" (S16): "recipe:<id>" or "free". */
  setBuyer(group: string, buyer: WsBuyer): Promise<void>;
  /** Ticks an entry off: it leaves the list and stands under "Erledigt". */
  shopCheck(itemId: number): Promise<void>;
  /** Puts an entry of "Erledigt" back on the list. */
  shopUncheck(itemId: number): Promise<void>;
  /** Puts an ingredient into another aisle (remembered by its name). */
  setDepartment(itemId: number, name: string, department: string): Promise<void>;

  // ---- Picnic (never orders; every call only after a tap)
  /** Products for a query; with `rest` each hit says whether it is a smaller pack that covers it. */
  picnicSearch(query: string, rest?: string | null, mainUnitQuantity?: string | null): Promise<WsPicnicHit[]>;
  /** Remembers the product of an ingredient; `amount` 1 to 20 fixes the number of pieces. */
  picnicMap(name: string, product: WsPicnicProduct, amount?: number): Promise<void>;
  /** Remembers the smaller product of an ingredient, or forgets it with null. */
  picnicMapSmall(name: string, product: WsPicnicProduct | null): Promise<void>;
  /** Forgets the product of an ingredient. */
  picnicUnmap(name: string): Promise<void>;
  /** "Nie bei Picnic", or (false) back in. */
  picnicSkip(name: string, skip: boolean): Promise<void>;
  /** Puts products into the Picnic cart (at most 60 entries per call). Nothing is ever ordered. */
  picnicSend(items: WsPicnicSendItem[]): Promise<WsPicnicSend>;
  /** Takes an entry out of the cart again; with `remove` false only the mark goes ("Ist nicht im Warenkorb"). */
  picnicUndo(itemId: number, remove?: boolean): Promise<void>;
}
