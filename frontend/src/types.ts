/** Data shapes of the EatFresh WebSocket API read by the dashboard cards (see websocket_api.py). */

export interface HomeAssistant {
  language?: string;
  locale?: { language?: string };
  themes?: { darkMode?: boolean };
  config?: { time_zone?: string };
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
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
