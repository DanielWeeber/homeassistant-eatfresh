import { shell } from "../app/shell";
import type { Api } from "./api";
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

/** One WebSocket command of the integration, sent through the connection of Home Assistant. */
function call<T>(type: string, data: Record<string, unknown> = {}): Promise<T> {
  const hass = shell.hass;
  if (!hass) return Promise.reject({ code: "offline" });
  return hass.callWS<T>({ type, ...data });
}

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
  favorite(key: string): Promise<WsFavorite> {
    return call<WsFavorite>("eatfresh/favorite", { key });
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
}
