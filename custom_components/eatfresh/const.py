"""Constants of EatFresh."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "eatfresh"
NAME: Final = "EatFresh"
VERSION: Final = "1.0.0.dev3"

REPOSITORY_URL: Final = "https://github.com/DanielWeeber/homeassistant-eatfresh"
USER_AGENT: Final = f"EatFresh/{VERSION} (+{REPOSITORY_URL})"

# Config entry data
CONF_URL: Final = "url"
CONF_TOKEN: Final = "token"
CONF_HOUSEHOLD_ID: Final = "household_id"
CONF_SHOPPINGLIST_ID: Final = "shoppinglist_id"

# Options
CONF_SOURCES: Final = "sources"
CONF_ACCEPT_CHEFKOCH: Final = "accept_chefkoch_terms"
# Minutes between two fetches of the meal plan. Entries of 0.2.0 have no
# such option and use the default.
CONF_PLANNER_INTERVAL: Final = "planner_interval"
# Servings a recipe of the collection opens with (1 to 12, default 3).
# Entries of 0.4.1 and earlier have no such option and use the default.
CONF_DEFAULT_SERVINGS: Final = "default_servings"
# Write categories to KitchenOwl (default on). Off: EatFresh sorts the list
# only for itself and sends no request that changes a category.
CONF_WRITE_CATEGORIES: Final = "write_categories"
DEFAULT_WRITE_CATEGORIES: Final = True

CHEFKOCH: Final = "chefkoch"
JSONLD: Final = "jsonld"

# Persistent storage
STORAGE_VERSION: Final = 1
# 1.1: EatFresh 0.1.0 (favorites). 1.2: EatFresh 0.2.0 adds hidden recipes.
# 1.3: EatFresh 0.4.0 adds picnic_map, picnic_skip and picnic_sent.
# 1.4: EatFresh 0.4.1 adds ingredients (remembered items of the recipes).
# 1.5: EatFresh 0.5.0 adds list_exact (exact pack counts of the list), the
#      optional smaller Picnic product ("small") in picnic_map and picnic_sent,
#      shop_done (entries ticked off) and shop_departments (own groups).
# 1.6: EatFresh 0.6.2 adds planner_notes (own note per day of the meal plan).
# 1.7: EatFresh 1.0.0 adds planner_on_list (meal plan entries whose
#      ingredients EatFresh put on the shopping list).
STORAGE_MINOR_VERSION: Final = 7
STORAGE_KEY: Final = "eatfresh.favorites"
STORAGE_SAVE_DELAY: Final = 2

# In-memory cache
SEARCH_CACHE_TTL: Final = timedelta(hours=1)
RECIPE_CACHE_TTL: Final = timedelta(hours=24)
CACHE_MAX_ENTRIES: Final = 256

# Search
DEFAULT_SEARCH_LIMIT: Final = 20
MAX_SEARCH_LIMIT: Final = 50

# Meal plan
DEFAULT_PLANNER_INTERVAL: Final = 1
MIN_PLANNER_INTERVAL: Final = 1
MAX_PLANNER_INTERVAL: Final = 60
# ``eatfresh/planner`` for the current week reuses the plan of the
# coordinator while it is younger than this (cards on many screens).
PLANNER_MAX_AGE: Final = timedelta(seconds=60)
# Days outside these years are refused (KitchenOwl stores "no day" as 0001).
MIN_PLANNER_YEAR: Final = 2000
MAX_PLANNER_YEAR: Final = 2100
# Days the sensor "Today" lists in its attribute ``week`` (today included).
WEEK_DAYS: Final = 7
# Days the action ``get_planner`` returns at most / by default.
MAX_PLANNER_DAYS: Final = 31
DEFAULT_PLANNER_DAYS: Final = 7
# How many weeks remember when they went to the shopping list.
MAX_WEEK_LISTS: Final = 26

# Tags of a recipe
MAX_TAGS: Final = 30
MAX_TAG_LENGTH: Final = 64

# Panel
PANEL_URL_PATH: Final = "eatfresh"
PANEL_TITLE: Final = "EatFresh"
PANEL_ICON: Final = "mdi:silverware-fork-knife"
PANEL_ELEMENT: Final = "eatfresh-panel"
PANEL_FILENAME: Final = "eatfresh-panel.js"
# 1.0.0 (until the last stage): the new surface next to the old one.
APP_URL_PATH: Final = "eatfresh-neu"
APP_TITLE: Final = "EatFresh neu"
APP_ELEMENT: Final = "eatfresh-app"
APP_FILENAME: Final = "eatfresh-app.js"
CARDS_FILENAME: Final = "eatfresh-cards.js"
STATIC_URL_PATH: Final = "/eatfresh_static"

# Image proxy
IMAGE_PROXY_PATH: Final = "/api/eatfresh/image"
# 1.0.0, stage 2: own photo of a recipe (POST, signed-in users only).
PHOTO_UPLOAD_PATH: Final = "/api/eatfresh/photo"
IMAGE_SIGN_EXPIRATION: Final = timedelta(hours=24)
# A signed image path is reused until less than this is left of it.
IMAGE_SIGN_RENEW_BEFORE: Final = timedelta(hours=12)
IMAGE_MAX_BYTES: Final = 10 * 1024 * 1024
IMAGE_FETCH_TIMEOUT: Final = 15
# 1.0.0: photos in two fixed widths (pixels), kept in a cache on disk.
IMAGE_WIDTH_SMALL: Final = 480
IMAGE_WIDTH_LARGE: Final = 1200
IMAGE_WIDTHS: Final = (IMAGE_WIDTH_SMALL, IMAGE_WIDTH_LARGE)
IMAGE_CACHE_DIR: Final = "eatfresh"
IMAGE_CACHE_MAX_BYTES: Final = 300 * 1024 * 1024

# Meal plan over several weeks (eatfresh/planner/range).
DEFAULT_RANGE_WEEKS: Final = 4
MAX_RANGE_WEEKS: Final = 6
# Entries of the meal plan sent to the list in one go (eatfresh/planner/shopping_list).
MAX_LIST_ENTRIES: Final = 42

# Actions
SERVICE_IMPORT_RECIPE: Final = "import_recipe"
SERVICE_ADD_TO_SHOPPING_LIST: Final = "add_recipe_to_shopping_list"
SERVICE_SEARCH_COLLECTION: Final = "search_collection"
SERVICE_GET_PLANNER: Final = "get_planner"
SERVICE_PLAN_RECIPE: Final = "plan_recipe"
SERVICE_UNPLAN_RECIPE: Final = "unplan_recipe"
ATTR_URL: Final = "url"
ATTR_RECIPE_ID: Final = "recipe_id"
ATTR_QUERY: Final = "query"
ATTR_START_DATE: Final = "start_date"
ATTR_DAYS: Final = "days"
ATTR_DATE: Final = "date"
ATTR_SERVINGS: Final = "servings"
MAX_QUERY_LENGTH: Final = 100
ATTR_LIMIT: Final = "limit"
ATTR_NAME_ONLY: Final = "name_only"
DEFAULT_COLLECTION_LIMIT: Final = 50
MAX_COLLECTION_LIMIT: Final = 200

# WebSocket error codes
ERR_SOURCE_ERROR: Final = "source_error"
ERR_SOURCE_BLOCKED: Final = "source_blocked"
ERR_NOT_FOUND: Final = "not_found"
ERR_KITCHENOWL_ERROR: Final = "kitchenowl_error"
ERR_KITCHENOWL_AUTH: Final = "kitchenowl_auth"
ERR_NOT_LOADED: Final = "not_loaded"
ERR_PICNIC_UNAVAILABLE: Final = "picnic_unavailable"
ERR_PICNIC_ERROR: Final = "picnic_error"
# 0.5.0: the entry to tick off is not on the shopping list (any more).
ERR_NOT_ON_LIST: Final = "not_on_list"
# The item to put back is gone from KitchenOwl; nothing ticked off to put
# back; a group of the shopping list that does not exist.
ERR_ITEM_GONE: Final = "item_gone"
ERR_NOT_DONE: Final = "not_done"
ERR_UNKNOWN_DEPARTMENT: Final = "unknown_department"
# Changing the servings of a meal plan entry is refused while the same
# recipe is planned without a day as well; the entry got lost while its
# servings were changed (removing worked, planning again twice not).
ERR_UNSCHEDULED_ENTRY: Final = "unscheduled_entry"
ERR_PLAN_ENTRY_LOST: Final = "plan_entry_lost"
# 0.6.1: moving a meal plan entry to a day the same recipe is planned on.
ERR_ALREADY_PLANNED: Final = "already_planned"
# 1.0.0, stage 2: changing and creating own recipes. A field breaks a limit
# (``translation_placeholders.field``), two ingredients share a name, the
# recipe changed since the form was read, the photo token or the undo token
# is unknown or older than 10 minutes, the photo is too large or cannot be
# read, the photo is not JPEG, PNG or WebP.
ERR_INVALID_RECIPE: Final = "invalid_recipe"
ERR_DUPLICATE_INGREDIENT: Final = "duplicate_ingredient"
ERR_RECIPE_CHANGED: Final = "recipe_changed"
ERR_UPLOAD_EXPIRED: Final = "upload_expired"
ERR_UNDO_EXPIRED: Final = "undo_expired"
ERR_PHOTO_TOO_LARGE: Final = "photo_too_large"
ERR_PHOTO_UNREADABLE: Final = "photo_unreadable"
ERR_INVALID_FORMAT: Final = "invalid_format"
# 1.0.0, stage 3: free entries of the shopping list. The typed text has no
# name or is too long; the amount text on the list is not the one the panel
# showed (``translation_placeholders.current`` is the text on the list).
ERR_INVALID_TEXT: Final = "invalid_text"
ERR_ENTRY_CHANGED: Final = "entry_changed"

# Picnic
# Ingredients with a remembered product, excluded ingredients and marks of
# entries put into the cart kept at most.
MAX_PICNIC_MAP: Final = 500
MAX_PICNIC_SKIP: Final = 500
MAX_PICNIC_SENT: Final = 300
# Days an entry ticked off stays under "Done", and days after which an entry
# surely in the Picnic cart is taken off the shopping list (0.5.0).
DONE_DAYS: Final = 3
# Marks of entries put into the cart live this long (0.5.0: 3 days, was 14).
# A mark surely in the cart stays until its entry is off the list.
PICNIC_SENT_MAX_AGE: Final = timedelta(days=DONE_DAYS)
MAX_PICNIC_NAME_LENGTH: Final = 100
MAX_PICNIC_QUERY_LENGTH: Final = 60
MAX_PICNIC_SEND_ITEMS: Final = 60
MAX_PICNIC_AMOUNT: Final = 20
PICNIC_SEARCH_LIMIT: Final = 8
# Smaller pack for the rest (0.5.0): pieces of it per entry, 0 for none.
MAX_PICNIC_SMALL_AMOUNT: Final = 20
# Longest rest and pack size the panel may pass to the search.
MAX_PICNIC_REST_LENGTH: Final = 30
# Remembered exact pack counts of list entries: at most this many, this long.
MAX_LIST_EXACT: Final = 500
LIST_EXACT_MAX_AGE: Final = timedelta(days=14)
# Entries ticked off and own groups of ingredients kept at most (0.5.0).
MAX_SHOP_DONE: Final = 300
MAX_SHOP_DEPARTMENTS: Final = 500
# Categories of the household are read again after this (or after a write).
CATEGORY_CACHE_TTL: Final = timedelta(minutes=5)
# Items whose category is written after one transfer, at most.
MAX_CATEGORY_WRITES: Final = 40
# 1.0.0, stage 3: where an entry of the list comes from (``shop_origin``):
# at most this many entries, contributions per entry and days per
# contribution; the choice "self or Picnic" per group (``shop_buyers``): at
# most this many, this many days.
MAX_SHOP_ORIGIN: Final = 600
MAX_ORIGIN_PARTS: Final = 12
SHOP_ORIGIN_KEEP_DAYS: Final = 60
MAX_SHOP_BUYERS: Final = 200
SHOP_BUYER_KEEP_DAYS: Final = 30
# Free entries: undo marks (memory only) for 10 minutes, at most 20, once;
# request ids against a double tap for one hour, at most 50.
SHOP_UNDO_TTL: Final = 600.0  # seconds
MAX_SHOP_UNDO: Final = 20
SHOP_REQUEST_TTL: Final = 3600.0  # seconds
MAX_SHOP_REQUESTS: Final = 50
