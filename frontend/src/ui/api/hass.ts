import { shell } from "../app/shell";
import type { Api } from "./api";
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

/** One WebSocket command of the integration, sent through the connection of Home Assistant. */
function call<T>(type: string, data: Record<string, unknown> = {}): Promise<T> {
  const hass = shell.hass;
  if (!hass) return Promise.reject({ code: "offline" });
  return hass.callWS<T>({ type, ...data });
}

/** Where the core takes a photo (see photo_view.py). */
const PHOTO_PATH = "/api/eatfresh/photo";
/** What the status of the photo call says when its answer carries no code. */
const PHOTO_STATUS: Record<number, string> = { 401: "photo_auth", 408: "photo_timeout", 413: "photo_too_large", 415: "invalid_format", 422: "photo_unreadable", 503: "not_loaded" };

/** The core of EatFresh in Home Assistant. Every method is one command (see websocket_api.py). */
export class HassApi implements Api {
  planRange(start: string | null, weeks: number): Promise<WsPlanRange> {
    return call<WsPlanRange>("eatfresh/planner/range", { ...(start ? { start } : {}), weeks });
  }
  async planAdd(id: number, date: string, servings: number | null): Promise<void> {
    await call("eatfresh/planner/add", { kitchenowl_id: id, date, ...(servings != null ? { servings } : {}) });
  }
  async planRemove(id: number, date: string | null): Promise<void> {
    await call("eatfresh/planner/remove", { kitchenowl_id: id, ...(date ? { date } : {}) });
  }
  async planMove(id: number, from: string, to: string): Promise<void> {
    await call("eatfresh/planner/move", { kitchenowl_id: id, from_date: from, to_date: to });
  }
  async planServings(id: number, date: string, servings: number): Promise<void> {
    await call("eatfresh/planner/set_servings", { kitchenowl_id: id, date, servings });
  }
  async planNote(date: string, text: string): Promise<void> {
    await call("eatfresh/planner/note", { date, text });
  }
  planToList(entries: Array<{ kitchenowl_id: number; date: string }>): Promise<WsListAnswer> {
    return call<WsListAnswer>("eatfresh/planner/shopping_list", { entries });
  }

  async cookbook(): Promise<WsCollectionRecipe[]> {
    const res = await call<{ recipes?: WsCollectionRecipe[] }>("eatfresh/collection", { include_hidden: true });
    return res.recipes ?? [];
  }
  ownRecipe(id: number, servings?: number): Promise<WsOwnRecipe> {
    return call<WsOwnRecipe>("eatfresh/collection/recipe", { kitchenowl_id: id, ...(servings != null ? { servings } : {}) });
  }
  hitRecipe(key: string): Promise<WsHitRecipe> {
    return call<WsHitRecipe>("eatfresh/recipe", { key });
  }
  recipeByUrl(url: string): Promise<WsHitRecipe> {
    return call<WsHitRecipe>("eatfresh/recipe", { url });
  }
  favorite(key: string): Promise<WsFavorite> {
    return call<WsFavorite>("eatfresh/favorite", { key });
  }
  async unfavorite(key: string): Promise<void> {
    await call("eatfresh/unfavorite", { key });
  }
  async hide(id: number): Promise<void> {
    await call("eatfresh/collection/hide", { kitchenowl_id: id });
  }
  async unhide(id: number): Promise<void> {
    await call("eatfresh/collection/unhide", { kitchenowl_id: id });
  }
  restore(id: number): Promise<WsMissingAnswer> {
    return call<WsMissingAnswer>("eatfresh/collection/restore", { kitchenowl_id: id });
  }
  forget(id: number): Promise<WsMissingAnswer> {
    return call<WsMissingAnswer>("eatfresh/collection/forget", { kitchenowl_id: id });
  }
  async tags(): Promise<WsTags> {
    const res = await call<Partial<WsTags>>("eatfresh/tags");
    return { categories: res.categories ?? [], tags: res.tags ?? [] };
  }
  async setTags(id: number, tags: string[]): Promise<string[]> {
    const res = await call<{ tags?: string[] }>("eatfresh/collection/set_tags", { kitchenowl_id: id, tags });
    return res.tags ?? tags;
  }
  recipeForm(id: number): Promise<WsRecipeForm> {
    return call<WsRecipeForm>("eatfresh/collection/recipe_form", { kitchenowl_id: id });
  }
  updateRecipe(id: number, revision: string, changes: WsRecipeFields): Promise<WsEditAnswer> {
    return call<WsEditAnswer>("eatfresh/collection/update", { kitchenowl_id: id, revision, ...changes });
  }
  createRecipe(requestId: string, fields: WsRecipeFields): Promise<WsCreateAnswer> {
    return call<WsCreateAnswer>("eatfresh/collection/create", { request_id: requestId, ...fields });
  }
  undoUpdate(token: string): Promise<WsEditAnswer> {
    return call<WsEditAnswer>("eatfresh/collection/undo_update", { undo_token: token });
  }
  async uploadPhoto(photo: Blob): Promise<WsPhoto> {
    const hass = shell.hass;
    if (!hass?.fetchWithAuth) throw { code: "offline" };
    let res: Response;
    try {
      // The core reads the format from the first bytes; the header is a plain object, as Home Assistant adds its own to it.
      res = await hass.fetchWithAuth(PHOTO_PATH, { method: "POST", body: photo, headers: { "Content-Type": photo.type || "image/jpeg" } });
    } catch {
      throw { code: "offline" };
    }
    if (res.ok) return (await res.json()) as WsPhoto;
    // Too slow is told apart by its status: the core names it like a photo it cannot read.
    if (res.status === 408) throw { code: "photo_timeout" };
    let code = "";
    try {
      code = String(((await res.json()) as { code?: unknown }).code ?? "");
    } catch {
      /* an answer without a body (401) */
    }
    throw { code: code || PHOTO_STATUS[res.status] || "photo_failed" };
  }
  async recipeToList(id: number, servings: number | null): Promise<number> {
    const res = await call<{ added?: number }>("eatfresh/shopping_list/add", { kitchenowl_ids: [id], ...(servings != null ? { servings } : {}) });
    return res.added ?? 0;
  }

  search(query: string): Promise<WsSearch> {
    return call<WsSearch>("eatfresh/search", { query });
  }
  suggestions(count: number): Promise<WsSuggestions> {
    return call<WsSuggestions>("eatfresh/suggestions", { count });
  }
  async sources(): Promise<WsSource[]> {
    const res = await call<{ sources?: WsSource[] }>("eatfresh/sources");
    return res.sources ?? [];
  }
  async listOpen(): Promise<number> {
    const res = await call<{ open?: number }>("eatfresh/shopping/summary");
    return res.open ?? 0;
  }

  // ---- shopping list (stage 3)
  shopping(tidy: boolean): Promise<WsShopping> {
    return call<WsShopping>("eatfresh/shopping", { tidy });
  }
  shopAdd(text: string, requestId: string): Promise<WsShopAdd> {
    return call<WsShopAdd>("eatfresh/shopping/add", { text, request_id: requestId });
  }
  shopUpdate(itemId: number, description: string, expect: string): Promise<WsShopUpdate> {
    return call<WsShopUpdate>("eatfresh/shopping/update", { item_id: itemId, description, expect });
  }
  shopRemove(itemId: number, expect: string): Promise<WsShopRemove> {
    return call<WsShopRemove>("eatfresh/shopping/remove", { item_id: itemId, expect });
  }
  shopUndo(token: string): Promise<WsShopUndo> {
    return call<WsShopUndo>("eatfresh/shopping/undo", { undo_token: token });
  }
  async setBuyer(group: string, buyer: WsBuyer): Promise<void> {
    await call("eatfresh/shopping/set_buyer", { group, buyer });
  }
  async shopCheck(itemId: number): Promise<void> {
    await call("eatfresh/shopping/check", { item_id: itemId });
  }
  async shopUncheck(itemId: number): Promise<void> {
    await call("eatfresh/shopping/uncheck", { item_id: itemId });
  }
  async setDepartment(itemId: number, name: string, department: string): Promise<void> {
    await call("eatfresh/shopping/set_department", { item_id: itemId, name, department });
  }

  // ---- Picnic
  async picnicSearch(query: string, rest?: string | null, mainUnitQuantity?: string | null): Promise<WsPicnicHit[]> {
    const res = await call<{ products?: WsPicnicHit[] }>("eatfresh/picnic/search", {
      query,
      ...(rest ? { rest } : {}),
      ...(mainUnitQuantity ? { main_unit_quantity: mainUnitQuantity } : {}),
    });
    return res.products ?? [];
  }
  async picnicMap(name: string, product: WsPicnicProduct, amount?: number): Promise<void> {
    await call("eatfresh/picnic/map", { name, product: productOf(product), ...(amount != null ? { amount } : {}) });
  }
  async picnicMapSmall(name: string, product: WsPicnicProduct | null): Promise<void> {
    await call("eatfresh/picnic/map_small", { name, product: product ? productOf(product) : null });
  }
  async picnicUnmap(name: string): Promise<void> {
    await call("eatfresh/picnic/unmap", { name });
  }
  async picnicSkip(name: string, skip: boolean): Promise<void> {
    await call("eatfresh/picnic/skip", { name, skip });
  }
  picnicSend(items: WsPicnicSendItem[]): Promise<WsPicnicSend> {
    return call<WsPicnicSend>("eatfresh/picnic/send", { items });
  }
  async picnicUndo(itemId: number, remove = true): Promise<void> {
    await call("eatfresh/picnic/undo", remove ? { item_id: itemId } : { item_id: itemId, remove: false });
  }
}

/** A product as the core takes it (it drops other fields, a search hit's `fits_rest` among them). */
const productOf = (p: WsPicnicProduct): WsPicnicProduct => ({ id: p.id, name: p.name, unit_quantity: p.unit_quantity ?? null, price: p.price ?? null });
