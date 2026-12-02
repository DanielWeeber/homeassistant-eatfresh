"""Runtime state and the shared logic behind WebSocket commands and actions."""

from __future__ import annotations

import asyncio
import logging
import random
import re
import time
from collections.abc import AsyncIterator, Callable, Iterable, Mapping, Sequence
from contextlib import asynccontextmanager
from dataclasses import dataclass, field, replace
from datetime import date, datetime, timedelta
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util
from yarl import URL

from . import kitchenowl as kitchenowl_module
from . import picnic, recipe_edit, shop_memory
from .categories import canonical_category, category_names, suggest_categories
from .const import (
    CATEGORY_CACHE_TTL,
    CHEFKOCH,
    CONF_ACCEPT_CHEFKOCH,
    CONF_DEFAULT_SERVINGS,
    CONF_PLANNER_INTERVAL,
    CONF_SOURCES,
    CONF_WRITE_CATEGORIES,
    DEFAULT_COLLECTION_LIMIT,
    DEFAULT_PLANNER_INTERVAL,
    DEFAULT_WRITE_CATEGORIES,
    DOMAIN,
    DONE_DAYS,
    ERR_ALREADY_PLANNED,
    ERR_ENTRY_CHANGED,
    ERR_INVALID_FORMAT,
    ERR_INVALID_TEXT,
    ERR_ITEM_GONE,
    ERR_NOT_DONE,
    ERR_NOT_FOUND,
    ERR_NOT_ON_LIST,
    ERR_PLAN_ENTRY_LOST,
    ERR_SOURCE_BLOCKED,
    ERR_SOURCE_ERROR,
    ERR_UNDO_EXPIRED,
    ERR_UNKNOWN_DEPARTMENT,
    ERR_UNSCHEDULED_ENTRY,
    JSONLD,
    MAX_CATEGORY_WRITES,
    MAX_PLANNER_INTERVAL,
    MAX_TAG_LENGTH,
    MAX_TAGS,
    MIN_PLANNER_INTERVAL,
    PLANNER_MAX_AGE,
    RECIPE_CACHE_TTL,
    SEARCH_CACHE_TTL,
)
from .departments import (
    DEPARTMENTS,
    KITCHENOWL_DEFAULT_KEYS,
    OTHER,
    classify,
    department_name,
    match_category_name,
)
from .errors import (
    EatFreshError,
    KitchenOwlAuthError,
    KitchenOwlError,
    RecipeNotFound,
    SourceBlocked,
)
from .http import UnsafeAddress, check_public_url, host_matches, split_url
from .kitchenowl import ingredient_key, item_rows, merge_items, normalize_source
from .list_text import (
    MAX_LIST_AMOUNT,
    MAX_LIST_TEXT,
    check_name,
    clean_list_text,
    normalize_amount,
    parse_list_text,
)
from .models import Ingredient, Recipe, SearchHit, split_key
from .picnic_amount import suggest_split
from .portions import (
    DEFAULT_SERVINGS,
    MAX_DEFAULT_SERVINGS,
    MAX_SERVINGS,
    MIN_SERVINGS,
    scale_description,
    start_servings,
)
from .store import (
    Favorite,
    FavoritesStore,
    RememberedItem,
    TTLCache,
    cart_text_changed,
    planner_key,
)
from .suggestions import (
    MIN_SEARCH_BUDGET,
    POOL_MIN_GROUPS,
    POOL_MIN_UNUSED,
    SEARCH_LIMIT,
    SEARCH_TIMEOUT,
    Candidate,
    SuggestionPool,
    choose,
    is_dinner,
    main_group,
)

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

    from .coordinator import PlannerCoordinator
    from .kitchenowl import KitchenOwlClient
    from .sources.base import RecipeSource

_LOGGER = logging.getLogger(__name__)

# Message of ``RecipeNotFound`` for an id outside the own household.
NOT_IN_COLLECTION = "The recipe is not in the collection"


def is_http_url(url: object) -> bool:
    """Return True for an http(s) address with a host (as aiohttp reads it)."""
    if not isinstance(url, str):
        return False
    try:
        scheme, host, _port = split_url(url)
    except UnsafeAddress:
        return False
    return scheme in ("http", "https") and bool(host)


class ShoppingListPartial(KitchenOwlError):
    """Some recipes reached the shopping list before an error stopped the rest."""

    def __init__(self, cause: EatFreshError, done: int, total: int, items: int) -> None:
        """Keep the original error and how far the transfer got."""
        super().__init__(
            f"{error_message(cause)} ({done} of {total} recipes were added before)"
        )
        self.cause = cause
        self.done = done
        self.total = total
        self.items = items


class ShoppingEntryError(EatFreshError):
    """An entry of the shopping list cannot be ticked off or put back.

    ``code`` is the WebSocket error code (the panel shows the message),
    ``placeholders`` the ``translation_placeholders`` (1.0.0, stage 3:
    ``current`` of ``entry_changed``), empty for most codes.
    """

    def __init__(
        self, code: str, message: str, placeholders: dict[str, str] | None = None
    ) -> None:
        super().__init__(message)
        self.code = code
        self.placeholders = placeholders or {}


@dataclass(slots=True)
class PlannerWeek:
    """The meal plan of one week (Monday to Sunday)."""

    week_start: date
    days: list[tuple[date, list[dict[str, Any]]]]
    unscheduled: list[dict[str, Any]]

    @property
    def recipe_ids(self) -> list[int]:
        """Return the KitchenOwl ids planned on the days of the week.

        A recipe planned on two days is in the list twice (it is cooked
        twice); twice on the same day counts once.
        """
        return [recipe_id for _key, recipe_id in self.planned]

    @property
    def planned(self) -> list[tuple[str, int]]:
        """Return ``("YYYY-MM-DD:<id>", id)`` for each recipe on a day.

        Same order and rules as :attr:`recipe_ids`; the key names one
        planned entry, so a partial transfer can remember what went through.
        """
        result: list[tuple[str, int]] = []
        for day, entries in self.days:
            for recipe_id in dict.fromkeys(entry["recipe_id"] for entry in entries):
                result.append((f"{day.isoformat()}:{recipe_id}", recipe_id))
        return result


def week_start_of(day: date) -> date:
    """Return the Monday of the week of a day."""
    return day - timedelta(days=day.weekday())


def today() -> date:
    """Return today in the time zone of Home Assistant."""
    return dt_util.now().date()


def _minutes(value: Any) -> int | None:
    """Return a positive whole number (minutes, servings) or None."""
    if isinstance(value, bool) or not isinstance(value, int) or value <= 0:
        return None
    return value


def planner_date(entry: Mapping[str, Any]) -> date | None:
    """Return the day of a meal plan entry as a date, or None without a day."""
    value = entry.get("date")
    if isinstance(value, date):
        return value
    if isinstance(value, str) and value:
        try:
            return date.fromisoformat(value)
        except ValueError:
            _LOGGER.debug("Ignoring meal plan entry with day %r", value)
    return None


def dated_entries(
    entries: Iterable[Mapping[str, Any]] | None, first: date, days: int
) -> list[tuple[date, dict[str, Any]]]:
    """Return ``(day, entry)`` for the entries from ``first`` on ``days`` days.

    Sorted by day; entries of the same day keep the order of KitchenOwl.
    Entries without a recipe id or without a day are left out.
    """
    end = first + timedelta(days=days)
    result: list[tuple[date, dict[str, Any]]] = []
    for entry in entries or []:
        if not isinstance(entry.get("recipe_id"), int):
            continue
        day = planner_date(entry)
        if day is not None and first <= day < end:
            result.append((day, dict(entry)))
    result.sort(key=lambda item: item[0])
    return result


def unscheduled_entries(
    entries: Iterable[Mapping[str, Any]] | None,
) -> list[dict[str, Any]]:
    """Return the entries planned without a day (not those with a broken day)."""
    return [
        dict(entry)
        for entry in entries or []
        if isinstance(entry.get("recipe_id"), int) and entry.get("date") in (None, "")
    ]


def default_servings(options: Mapping[str, Any]) -> int:
    """Return the servings a recipe of the collection opens with (1 to 12).

    Entries set up with 0.4.1 or earlier have no such option and get the
    default (3). Values outside 1 to 12 are moved into it.
    """
    try:
        servings = int(options.get(CONF_DEFAULT_SERVINGS, DEFAULT_SERVINGS))
    except TypeError, ValueError, OverflowError:
        servings = DEFAULT_SERVINGS
    return min(max(servings, MIN_SERVINGS), MAX_DEFAULT_SERVINGS)


def scalable_start(base: int | None, default: int) -> int | None:
    """Return the start value of a recipe if its servings can be changed.

    None when ``base`` is unknown or the start value is above 99 (then the
    amounts are never scaled and there is no counter).
    """
    start = start_servings(base, default)
    if start is None or start > MAX_SERVINGS:
        return None
    return start


def entry_servings(entry: Mapping[str, Any], default: int) -> int | None:
    """Return the servings of a meal plan entry.

    The number of the entry, else the start value of its recipe (from
    ``base``), else None. None as well when the recipe is not scalable
    (``base`` above 99): its servings are never used.
    """
    base = entry.get("base")
    base = base if isinstance(base, int) and not isinstance(base, bool) else None
    if base is not None and scalable_start(base, default) is None:
        return None
    servings = entry.get("yields")
    if isinstance(servings, int) and not isinstance(servings, bool) and servings >= 1:
        return servings
    return start_servings(base, default)


def plan_item(
    day: date, entry: Mapping[str, Any], default: int = DEFAULT_SERVINGS
) -> dict[str, Any]:
    """Return ``{date, recipe_id, name, servings}`` of a meal plan entry.

    Used by the actions and the sensor; ``servings`` see :func:`entry_servings`.
    """
    return {
        "date": day.isoformat(),
        "recipe_id": entry["recipe_id"],
        "name": str(entry.get("name") or ""),
        "servings": entry_servings(entry, default),
    }


def build_week(entries: Iterable[Mapping[str, Any]], week_start: date) -> PlannerWeek:
    """Sort meal plan entries into the 7 days of a week and the undated ones."""
    start = week_start_of(week_start)
    days: list[tuple[date, list[dict[str, Any]]]] = [
        (start + timedelta(days=offset), []) for offset in range(7)
    ]
    by_day = {day: items for day, items in days}
    entries = list(entries)
    for day, item in dated_entries(entries, start, 7):
        by_day[day].append(item)
    return PlannerWeek(
        week_start=start, days=days, unscheduled=unscheduled_entries(entries)
    )


def planner_interval(options: Mapping[str, Any]) -> timedelta:
    """Return the time between two fetches of the meal plan.

    Entries set up with 0.2.0 or earlier have no such option and get the
    default (one minute). Values outside 1 to 60 minutes are moved into it.
    """
    try:
        minutes = int(options.get(CONF_PLANNER_INTERVAL, DEFAULT_PLANNER_INTERVAL))
    except TypeError, ValueError:
        minutes = DEFAULT_PLANNER_INTERVAL
    minutes = min(max(minutes, MIN_PLANNER_INTERVAL), MAX_PLANNER_INTERVAL)
    return timedelta(minutes=minutes)


def clean_tags(tags: Iterable[str]) -> list[str]:
    """Return tags without blanks and duplicates (case does not matter)."""
    result: list[str] = []
    seen: set[str] = set()
    for tag in tags:
        if not isinstance(tag, str):
            continue
        name = " ".join(tag.split())[:MAX_TAG_LENGTH].strip()
        if not name or name.casefold() in seen:
            continue
        seen.add(name.casefold())
        result.append(name)
    return result[:MAX_TAGS]


@dataclass(slots=True)
class SearchResult:
    """Hits of all sources plus the sources that failed."""

    hits: list[SearchHit]
    errors: list[dict[str, str]]


@dataclass
class EatFreshData:
    """Everything a loaded config entry needs at runtime."""

    client: KitchenOwlClient
    sources: dict[str, RecipeSource]
    store: FavoritesStore
    household_id: int
    shoppinglist_id: int
    search_cache: TTLCache[list[SearchHit]] = field(
        default_factory=lambda: TTLCache(SEARCH_CACHE_TTL)
    )
    recipe_cache: TTLCache[Recipe] = field(
        default_factory=lambda: TTLCache(RECIPE_CACHE_TTL)
    )
    url_cache: TTLCache[str] = field(default_factory=lambda: TTLCache(RECIPE_CACHE_TTL))
    # Recipe address per key of search hits, to find a heart set by link.
    hit_urls: TTLCache[str] = field(default_factory=lambda: TTLCache(RECIPE_CACHE_TTL))
    extra_image_hosts: set[str] = field(default_factory=set)
    # Session for recipe pages and images: connects to public addresses only.
    public_session: aiohttp.ClientSession | None = None
    # Domains of switched-off opt-in sources (Chefkoch): never fetched.
    blocked_hosts: frozenset[str] = frozenset()
    # Meal plan of KitchenOwl for the calendar and the sensor.
    coordinator: PlannerCoordinator | None = None
    # Language of Home Assistant for category names ("de", "en", ...).
    hass: HomeAssistant | None = None
    # One lock per normalized recipe address, so two hearts at the same time
    # create only one recipe in KitchenOwl.
    _save_locks: dict[str, asyncio.Lock] = field(default_factory=dict)
    _save_users: dict[str, int] = field(default_factory=dict)
    # One lock per week (Monday), so two transfers of the ingredients of a
    # week at the same time send them only once; the second one is asked.
    _week_locks: dict[date, asyncio.Lock] = field(default_factory=dict)
    _week_users: dict[date, int] = field(default_factory=dict)
    # The fetch of the meal plan that callers of
    # ``async_current_planner_entries`` share while it runs.
    _planner_fetch: asyncio.Task[list[dict[str, Any]]] | None = None
    # ``plan_generation`` when the shared fetch began.
    _planner_fetch_generation: int = 0
    # One transfer to (or undo in) the Picnic cart at a time.
    _picnic_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # One restore of remembered ingredients at a time (button or transfer),
    # so each one reads what the one before it wrote.
    _restore_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # One change of the servings of a meal plan entry at a time (it removes
    # the entry and plans it again); moving an entry to another day,
    # planning and taking off use the same lock. Holders write through the
    # client only, never through the locked methods (no deadlock).
    _servings_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # Counts changes of the meal plan through EatFresh (1.0.0): raised when
    # a change starts and again when it ends. A plan read that began before
    # the last raise is too old to tidy the "on the list" marks with.
    _plan_generation: int = 0
    # Categories of the household as last read: (monotonic time, rows).
    # Dropped after a category was created.
    _categories: tuple[float, list[dict[str, Any]]] | None = None
    # One look-up or creation of a category at a time, so a missing one is
    # created only once.
    _category_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # Items (id -> name) whose category is written after a transfer, and
    # the background task that writes them.
    _category_queue: dict[int, str] = field(default_factory=dict)
    _category_task: asyncio.Task[None] | None = None
    # One run of taking old cart entries off the list at a time.
    _takeoff_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # One ticking off or putting back at a time, so two calls never write
    # the same entry twice. Every change of the list by EatFresh takes it
    # (1.0.0, stage 3: free entries, undo and transfers as well).
    _shop_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # Counts the changes of the list that ended (see :meth:`_shop_writing`).
    _shop_changes: int = 0
    # Running changes of servings and moves (they finish even if the caller
    # goes).
    _servings_tasks: set[asyncio.Task[None]] = field(default_factory=set)
    # One transfer of single meal plan entries to the list at a time (1.0.0);
    # a transfer of a whole week takes it as well, so no entry goes twice.
    _entry_list_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # Dinner suggestions: new hits in memory and the limits per source.
    suggestion_pool: SuggestionPool = field(default_factory=SuggestionPool)
    # One selection at a time, so two panels never ask a page twice.
    _suggest_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # 1.0.0, stage 2: photos waiting to be saved with a recipe, undo states
    # of changes and results of new recipes (memory only, with limits).
    photos: recipe_edit.PhotoStore = field(default_factory=recipe_edit.PhotoStore)
    undo_states: recipe_edit.UndoStore = field(default_factory=recipe_edit.UndoStore)
    created_requests: recipe_edit.RequestStore = field(
        default_factory=recipe_edit.RequestStore
    )
    # One new own recipe at a time, so a double tap creates only one.
    _create_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # 1.0.0, stage 3: undo marks of free entries and the answers of their
    # request ids (memory only, with limits).
    shop_undo: shop_memory.ShopUndoStore = field(
        default_factory=shop_memory.ShopUndoStore
    )
    shop_requests: shop_memory.ShopRequestStore = field(
        default_factory=shop_memory.ShopRequestStore
    )

    def __post_init__(self) -> None:
        """Let the memory of ingredients learn from KitchenOwl's answers.

        Every recipe list and every full recipe the client gets anyway is
        passed on; no extra request is sent for the memory.
        """
        self.client.on_recipe_list = self._learn_recipe_list
        self.client.on_recipe = self._learn_recipe

    # ----- images -------------------------------------------------------

    @callback
    def allowed_image_hosts(self) -> set[str]:
        """Return the hosts the image proxy may fetch from."""
        hosts = {
            host.lower() for source in self.sources.values() for host in source.hosts
        }
        return {
            host
            for host in hosts | self.extra_image_hosts
            if not host_matches(host, self.blocked_hosts)
        }

    @callback
    def allow_image_of(self, source_id: str, image: str | None) -> None:
        """Allow the image host of a recipe from the generic link source."""
        if source_id != JSONLD or not image:
            return
        parsed = URL(image)
        # Both spellings: the proxy compares the decoded host of the link and
        # the ASCII (IDNA) host of every redirect target.
        for host in (parsed.host, parsed.raw_host):
            if host:
                self.extra_image_hosts.add(host.lower().rstrip("."))

    @callback
    def allow_favorite_images(self) -> None:
        """Allow image hosts of stored favorites (after a restart)."""
        for _key, favorite in self.store.items():
            self.allow_image_of(favorite["source"], favorite.get("image"))

    # ----- sources ------------------------------------------------------

    @callback
    def searchable_ids(self, requested: list[str] | None) -> list[str]:
        """Return the enabled searchable sources, optionally filtered."""
        ids = [sid for sid, src in self.sources.items() if src.searchable]
        if requested is None:
            return ids
        wanted = set(requested)
        return [sid for sid in ids if sid in wanted]

    async def async_search(
        self, query: str, requested: list[str] | None, limit: int
    ) -> SearchResult:
        """Search all requested sources. A failing source never stops the others."""
        source_ids = self.searchable_ids(requested)
        normalized = " ".join(query.split()).casefold()

        async def search_one(source_id: str) -> list[SearchHit]:
            cache_key = (source_id, normalized, limit)
            if (cached := self.search_cache.get(cache_key)) is not None:
                return cached
            found = await self.sources[source_id].search(query.strip(), limit)
            # A link in the panel must be a web address, never javascript: etc.
            hits = [hit for hit in found if is_http_url(hit.url)]
            self.search_cache.set(cache_key, hits)
            return hits

        results = await asyncio.gather(
            *(search_one(sid) for sid in source_ids), return_exceptions=True
        )
        per_source: list[list[SearchHit]] = []
        errors: list[dict[str, str]] = []
        for source_id, result in zip(source_ids, results, strict=True):
            if isinstance(result, BaseException):
                if not isinstance(result, Exception):
                    raise result
                if not isinstance(result, EatFreshError):
                    _LOGGER.exception(
                        "Unexpected error in source %s", source_id, exc_info=result
                    )
                errors.append(
                    {
                        "source": source_id,
                        "message": error_message(result),
                        "code": search_error_code(result),
                    }
                )
                continue
            per_source.append(result)

        # Interleave the sources so the first page shows a mix.
        for items in per_source:
            for hit in items:
                self.hit_urls.set(hit.key, hit.url)
        hits: list[SearchHit] = []
        longest = max((len(items) for items in per_source), default=0)
        for index in range(longest):
            hits.extend(items[index] for items in per_source if index < len(items))
        return SearchResult(hits=hits, errors=errors)

    def _remember(self, recipe: Recipe, url: str | None = None) -> None:
        """Check the address of a recipe and put it into the cache."""
        if not is_http_url(recipe.url):
            raise RecipeNotFound("The source gave no valid recipe address")
        self.recipe_cache.set(recipe.key, recipe)
        self.url_cache.set(recipe.url, recipe.key)
        if url:
            self.url_cache.set(url, recipe.key)
        self.allow_image_of(recipe.source, recipe.image)

    async def async_get_recipe(self, key: str) -> Recipe:
        """Return a recipe by key, from the cache if possible."""
        try:
            source_id, recipe_id = split_key(key)
        except ValueError as err:
            raise RecipeNotFound(str(err)) from err
        if (cached := self.recipe_cache.get(key)) is not None:
            return cached
        source = self.sources.get(source_id)
        if source is None:
            raise RecipeNotFound(f"Source {source_id} is not enabled")
        recipe = await source.get(recipe_id)
        self._remember(recipe)
        if recipe.key != key:
            self.recipe_cache.set(key, recipe)
        return recipe

    async def async_get_recipe_by_url(self, url: str) -> Recipe:
        """Return a recipe by its web address."""
        from .sources import source_for_url  # noqa: PLC0415

        if (key := self.url_cache.get(url)) is not None and (
            cached := self.recipe_cache.get(key)
        ) is not None:
            return cached
        source = source_for_url(self.sources, url)
        recipe = await source.get_by_url(url)
        self._remember(recipe, url)
        return recipe

    # ----- favorites ----------------------------------------------------

    @callback
    def url_of(self, key: str) -> str | None:
        """Return the recipe address behind a key, if it is known."""
        if (favorite := self.store.get(key)) is not None:
            return favorite["url"]
        if (cached := self.recipe_cache.get(key)) is not None:
            return cached.url
        if (hit_url := self.hit_urls.get(key)) is not None:
            return hit_url
        try:
            _source_id, recipe_id = split_key(key)
        except ValueError:
            return None
        if recipe_id.lower().startswith(("http://", "https://")):
            return recipe_id
        return None

    @callback
    def favorite_for(
        self, key: str, url: str | None = None
    ) -> tuple[str, Favorite] | None:
        """Return the stored favorite of a recipe.

        The same recipe can have two keys (search id and pasted link), so the
        recipe address is compared as well.
        """
        if (favorite := self.store.get(key)) is not None:
            return key, favorite
        if url is None:
            url = self.url_of(key)
        return self.store.find_by_url(url) if url else None

    @callback
    def kitchenowl_id_of(self, key: str, url: str | None = None) -> int | None:
        """Return the KitchenOwl id of a favorite or None.

        A favorite whose recipe is hidden in the collection does not count.
        """
        found = self.favorite_for(key, url)
        if found is None or self.store.is_hidden(found[1]["kitchenowl_id"]):
            return None
        return found[1]["kitchenowl_id"]

    @callback
    def is_favorite(self, key: str, url: str | None = None) -> bool:
        """Return True if the recipe has a heart (by key or by address)."""
        return self.kitchenowl_id_of(key, url) is not None

    @property
    def default_servings(self) -> int:
        """Return the option "default servings" of the config entry (1 to 12)."""
        options = getattr(self.config_entry, "options", None)
        return default_servings(options if isinstance(options, Mapping) else {})

    @property
    def language(self) -> str:
        """Return the language of Home Assistant."""
        return self.hass.config.language if self.hass is not None else "en"

    @property
    def config_entry(self) -> ConfigEntry | None:
        """Return the config entry (through the coordinator), or None."""
        return getattr(self.coordinator, "config_entry", None)

    @property
    def write_categories(self) -> bool:
        """Return the option "write categories to KitchenOwl" (default on)."""
        options = getattr(self.config_entry, "options", None)
        if not isinstance(options, Mapping):
            return DEFAULT_WRITE_CATEGORIES
        return bool(options.get(CONF_WRITE_CATEGORIES, DEFAULT_WRITE_CATEGORIES))

    async def async_save_recipe(self, recipe: Recipe) -> tuple[int, bool]:
        """Make sure a recipe is in KitchenOwl and marked as favorite.

        Look in the store first (by key and by address), then in KitchenOwl by
        source URL, and only then create the recipe. Return the KitchenOwl id
        and whether it was created. Saves of the same address run one after
        the other, so a second heart finds the recipe of the first.
        """
        lock_key = normalize_source(recipe.url) or recipe.key
        lock = self._save_locks.setdefault(lock_key, asyncio.Lock())
        self._save_users[lock_key] = self._save_users.get(lock_key, 0) + 1
        try:
            async with lock:
                return await self._async_save_recipe_locked(recipe)
        finally:
            self._save_users[lock_key] -= 1
            if not self._save_users[lock_key]:
                del self._save_users[lock_key]
                del self._save_locks[lock_key]

    async def _async_save_recipe_locked(self, recipe: Recipe) -> tuple[int, bool]:
        if (found := self.favorite_for(recipe.key, recipe.url)) is not None:
            # A new heart shows a hidden recipe again.
            self.store.async_unhide(found[1]["kitchenowl_id"])
            return found[1]["kitchenowl_id"], False
        created = False
        kitchenowl_id = await self.client.find_by_source(self.household_id, recipe.url)
        if kitchenowl_id is None:
            # The cached list may be up to two minutes old: look once more with
            # a fresh list, so a recipe added in KitchenOwl meanwhile is reused.
            kitchenowl_id = await self.client.find_by_source(
                self.household_id, recipe.url, fresh=True
            )
        if kitchenowl_id is None:
            to_create = await self._without_unsafe_photo(recipe)
            # Only the canonical categories become tags, not every keyword.
            to_create = replace(
                to_create, tags=suggest_categories(recipe, self.language)
            )
            kitchenowl_id = await self.client.create_recipe(
                self.household_id, to_create
            )
            created = True
            # Remember the sent ingredients at once (ids follow on the next
            # read). They replace any memory of a deleted recipe with this id.
            self.store.async_start_ingredients(
                kitchenowl_id,
                kitchenowl_module.created_item_rows(to_create.ingredients),
                created_at=self.client.created_at_of(kitchenowl_id),
            )
        self.store.async_unhide(kitchenowl_id)
        self.store.async_set(
            recipe.key,
            source=recipe.source,
            recipe_id=recipe.id,
            url=recipe.url,
            title=recipe.title,
            image=recipe.image,
            kitchenowl_id=kitchenowl_id,
        )
        return kitchenowl_id, created

    async def _without_unsafe_photo(self, recipe: Recipe) -> Recipe:
        """Drop the photo link unless KitchenOwl may download it.

        KitchenOwl fetches the photo itself, outside the protection of
        ``http.py``. A link into a private network (or to a switched-off
        source) must not reach it; the recipe is created without a photo.
        """
        if not recipe.image:
            return recipe
        try:
            if host_matches(split_url(recipe.image)[1], self.blocked_hosts):
                raise UnsafeAddress("The photo is on a switched-off source")
            await check_public_url(recipe.image)
        except EatFreshError as err:
            _LOGGER.info("Recipe photo left out: %s", err)
            return replace(recipe, image=None)
        return recipe

    async def async_favorite(self, key: str) -> tuple[int, bool]:
        """Set the heart of a recipe (and show it again if it was hidden)."""
        if (found := self.favorite_for(key)) is not None:
            self.store.async_unhide(found[1]["kitchenowl_id"])
            return found[1]["kitchenowl_id"], False
        recipe = await self.async_get_recipe(key)
        return await self.async_save_recipe(recipe)

    async def async_recipe_tags(self, kitchenowl_id: int) -> list[str]:
        """Return the tags of a KitchenOwl recipe (empty if it is not listed)."""
        for item in await self.client.list_recipes(self.household_id):
            if item.get("id") == kitchenowl_id:
                return self.localize_tags(item.get("tags") or [])
        return []

    def localize_tags(self, tags: Iterable[Any]) -> list[str]:
        """Return tags with canonical categories named in HA's language.

        "Soup" and "Suppe" are the same category, so both become one tag
        (and one filter chip in the panel).
        """
        named = []
        for tag in tags:
            if not isinstance(tag, str):
                continue
            category = canonical_category(tag)
            named.append(category.name(self.language) if category else tag)
        return clean_tags(named)

    async def async_require_own(self, kitchenowl_ids: Iterable[int]) -> None:
        """Raise ``RecipeNotFound`` unless all recipes are in the own household.

        Checked before anything is sent for a single recipe, so an id from
        another household changes nothing and never looks like a rejected
        token. The recipe list is reused for a short time; a missing id is
        looked up once more in a fresh list.
        """
        wanted = set(kitchenowl_ids)
        if not wanted:
            return
        missing = wanted - await self.client.recipe_ids(self.household_id)
        if missing:
            missing -= await self.client.recipe_ids(self.household_id, fresh=True)
        if missing:
            raise RecipeNotFound(NOT_IN_COLLECTION)

    @callback
    def async_unfavorite(self, key: str) -> None:
        """Remove the heart (under every key of the recipe). KitchenOwl stays."""
        url = self.url_of(key)
        self.store.async_remove(key)
        if url:
            for other in self.store.keys_for_url(url):
                self.store.async_remove(other)

    @callback
    def favorites(self) -> list[tuple[str, Favorite]]:
        """Return all favorites whose recipe is not hidden, newest first."""
        return [
            (key, favorite)
            for key, favorite in self.store.items()
            if not self.store.is_hidden(favorite["kitchenowl_id"])
        ]

    # ----- remembered ingredients ---------------------------------------

    @callback
    def _learn_recipe_list(self, household_id: int, recipes: list[dict]) -> None:
        """Learn the items of a fresh recipe list; forget long gone recipes.

        Only lists of the own household count. A recipe without
        ``item_rows`` is kept as it is. A recipe missing from the list is
        forgotten only after 30 days, never because of an empty list (see
        :meth:`FavoritesStore.async_prune_ingredients`).
        """
        if household_id != self.household_id:
            return
        keep: set[int] = set()
        for recipe in recipes:
            try:
                kitchenowl_id = int(recipe["id"])
            except KeyError, TypeError, ValueError:
                continue
            keep.add(kitchenowl_id)
            rows = recipe.get("item_rows")
            if isinstance(rows, list):
                self.store.async_learn_ingredients(
                    kitchenowl_id, rows, recipe.get("created_at")
                )
        self.store.async_prune_ingredients(keep)

    @callback
    def _learn_recipe(self, data: Mapping[str, Any]) -> list[RememberedItem]:
        """Learn the items of a full recipe; return the missing ones.

        A recipe of another household or without an item list is ignored.
        """
        household = data.get("household_id")
        if household is not None and household != self.household_id:
            return []
        items = data.get("items")
        if not isinstance(items, list):
            return []
        try:
            kitchenowl_id = int(data["id"])
        except KeyError, TypeError, ValueError:
            return []
        return self.store.async_learn_ingredients(
            kitchenowl_id, item_rows(items), data.get("created_at")
        )

    async def _async_read_recipe(
        self, kitchenowl_id: int
    ) -> tuple[dict[str, Any], bool]:
        """Read a full recipe; also say whether it may be learned.

        A read that began before EatFresh wrote the recipe may show it as it
        was before: it is not fresh, and its items must not be learned.
        """
        return await self.client.get_recipe_checked(kitchenowl_id)

    @callback
    def _missing_now(self, data: Mapping[str, Any]) -> list[RememberedItem]:
        """Return the remembered items missing in a recipe, learning nothing.

        For a read that is not fresh (see :meth:`_async_read_recipe`): the
        memory stays as it is.
        """
        household = data.get("household_id")
        if household is not None and household != self.household_id:
            return []
        items = data.get("items")
        if not isinstance(items, list):
            return []
        try:
            memory = self.store.recipe_ingredients(int(data["id"]))
        except KeyError, TypeError, ValueError:
            return []
        if not memory:
            return []
        missing = merge_items(memory, item_rows(items))[1]
        return [
            RememberedItem(
                id=None,
                name=row["name"],
                description=row.get("description") or "",
                optional=bool(row.get("optional")),
            )
            for row in missing
            if isinstance(row.get("name"), str)
        ]

    @callback
    def _missing_of(self, recipe: Mapping[str, Any]) -> list[dict[str, Any]]:
        """Return the remembered items missing in a recipe of the list."""
        rows = recipe.get("item_rows")
        try:
            memory = self.store.recipe_ingredients(int(recipe["id"]))
        except KeyError, TypeError, ValueError:
            return []
        if not memory or not isinstance(rows, list):
            return []
        return merge_items(memory, rows)[1]

    async def async_restore_ingredients(
        self, kitchenowl_id: int
    ) -> dict[str, list[str]]:
        """Add the remembered ingredients missing in KitchenOwl back to it.

        Return ``{restored, missing}``: the names added and the names still
        missing after the write (normally none). Nothing is removed.
        """
        await self.async_require_own([kitchenowl_id])
        async with self._restore_lock:
            memory = self.store.recipe_ingredients(kitchenowl_id)
            if not memory:
                return {"restored": [], "missing": []}
            result = await self.client.restore_recipe_items(kitchenowl_id, memory)
        return {
            "restored": list(result.get("restored") or []),
            "missing": list(result.get("missing") or []),
        }

    async def async_forget_ingredients(
        self, kitchenowl_id: int, names: Iterable[str] | None = None
    ) -> dict[str, list[str]]:
        """Forget remembered ingredients that are missing in KitchenOwl.

        Only missing ones are forgotten: those named in ``names`` (any case),
        or all without ``names``. The recipe is read once to know what is
        missing now. KitchenOwl is not changed. Return ``{removed, missing}``
        (the names forgotten and the ones still missing).
        """
        await self.async_require_own([kitchenowl_id])
        data, fresh = await self._async_read_recipe(kitchenowl_id)
        household = data.get("household_id")
        if household is not None and household != self.household_id:
            raise RecipeNotFound("The recipe belongs to another household")
        missing = self._learn_recipe(data) if fresh else self._missing_now(data)
        wanted = None if names is None else {ingredient_key(name) for name in names}
        gone = {
            ingredient_key(row["name"])
            for row in missing
            if wanted is None or ingredient_key(row["name"]) in wanted
        }
        removed = [
            row["name"] for row in missing if ingredient_key(row["name"]) in gone
        ]
        if removed:
            memory = self.store.recipe_ingredients(kitchenowl_id) or []
            self.store.async_set_ingredients(
                kitchenowl_id,
                [
                    row
                    for row in memory
                    if row["id"] is not None or ingredient_key(row["name"]) not in gone
                ],
            )
        return {
            "removed": removed,
            "missing": [
                row["name"]
                for row in missing
                if ingredient_key(row["name"]) not in gone
            ],
        }

    # ----- KitchenOwl ---------------------------------------------------

    async def async_collection(
        self, include_hidden: bool = False
    ) -> list[dict[str, Any]]:
        """Return the recipes stored in KitchenOwl.

        Each recipe gets ``hidden`` and ``missing`` (the number of remembered
        ingredients that are no longer in KitchenOwl); their names are added
        to ``items``, so the search finds them. Hidden recipes are left out
        unless ``include_hidden`` is set.
        """
        recipes = []
        listed = await self.client.list_recipes(self.household_id)
        # Also learned by the client's listener; repeated here so the result
        # never depends on it. Learning the same list twice changes nothing.
        self._learn_recipe_list(self.household_id, listed)
        for recipe in listed:
            hidden = self.store.is_hidden(recipe.get("id"))
            if hidden and not include_hidden:
                continue
            tags = self.localize_tags(recipe.get("tags") or [])
            missing = self._missing_of(recipe)
            items = list(recipe.get("items") or [])
            items.extend(row["name"] for row in missing)
            recipes.append(
                {
                    **recipe,
                    "items": items,
                    "tags": tags,
                    "hidden": hidden,
                    "missing": len(missing),
                }
            )
        return recipes

    async def async_search_collection(
        self,
        query: str | None,
        limit: int = DEFAULT_COLLECTION_LIMIT,
        name_only: bool = False,
    ) -> tuple[list[dict[str, Any]], int]:
        """Return the visible recipes of the collection whose name or an
        ingredient contains ``query`` (any case), each with its planned days,
        and the number of all matches.

        With ``name_only`` only the name is compared, not the ingredients.
        Without ``query`` the whole visible collection matches. At most
        ``limit`` recipes come back. The days come from the plan of the last
        ``PLANNER_MAX_AGE`` if there is one. If only the plan cannot be
        loaded, the recipes come back without days.
        """
        needle = (query or "").strip().casefold()
        recipes = await self.async_collection()
        if needle:
            recipes = [
                recipe
                for recipe in recipes
                if needle in str(recipe.get("name") or "").casefold()
                or (
                    not name_only
                    and any(
                        needle in str(item).casefold()
                        for item in recipe.get("items") or []
                    )
                )
            ]
        total = len(recipes)
        recipes = recipes[: max(limit, 0)]
        if not recipes:
            return [], total
        try:
            entries = await self.async_current_planner_entries()
        except KitchenOwlAuthError:
            raise
        except EatFreshError as err:
            _LOGGER.debug("Meal plan not available for the search: %s", err)
            entries = []
        planned: dict[int, set[str]] = {}
        for entry in entries:
            day = planner_date(entry)
            if day is not None and isinstance(entry.get("recipe_id"), int):
                planned.setdefault(entry["recipe_id"], set()).add(day.isoformat())
        return [
            {
                "recipe_id": recipe["id"],
                "name": recipe.get("name"),
                "time": recipe.get("time"),
                "yields": recipe.get("yields"),
                "tags": list(recipe.get("tags") or []),
                "planned_dates": sorted(planned.get(recipe["id"], ())),
            }
            for recipe in recipes
        ], total

    async def async_collection_recipe(self, kitchenowl_id: int) -> Recipe:
        """Return a recipe as stored in KitchenOwl. No recipe page is fetched.

        The ingredients include the remembered ones missing in KitchenOwl.
        """
        return (await self.async_collection_recipe_missing(kitchenowl_id))[0]

    async def async_collection_recipe_missing(
        self, kitchenowl_id: int
    ) -> tuple[Recipe, list[str]]:
        """Return a recipe of the collection and the names missing in KitchenOwl.

        The ingredients are complete, in the remembered order: an ingredient
        missing in KitchenOwl is built from its remembered name and amount
        text. Nothing is scaled (see :meth:`async_collection_recipe_portions`).
        """
        recipe, names, _rows = await self._async_collection_rows(kitchenowl_id)
        return recipe, names

    async def _async_collection_rows(
        self, kitchenowl_id: int
    ) -> tuple[Recipe, list[str], list[tuple[str, str]]]:
        """Return the recipe, the names missing in KitchenOwl and the rows.

        The rows are ``(name, amount text)`` in the order of the ingredients
        of the recipe, the remembered ones included.
        """
        await self.async_require_own([kitchenowl_id])
        data, fresh = await self._async_read_recipe(kitchenowl_id)
        household = data.get("household_id")
        if household is not None and household != self.household_id:
            raise RecipeNotFound("The recipe belongs to another household")
        missing = self._learn_recipe(data) if fresh else self._missing_now(data)
        recipe = kitchenowl_module.recipe_to_model(data)
        if not missing:
            rows: list[tuple[str, str]] = []
            for item in data.get("items") or []:
                if not isinstance(item, dict):
                    continue
                name = " ".join(str(item.get("name") or "").split())
                if name:
                    rows.append((name, str(item.get("description") or "")))
            return recipe, [], rows
        memory = self.store.recipe_ingredients(kitchenowl_id) or []
        ingredients = []
        for row in memory:
            note = " ".join(row["description"].split())
            raw = f"{note} {row['name']}" if note else row["name"]
            ingredients.append(Ingredient(name=row["name"], raw=raw))
        names = [row["name"] for row in missing]
        rows = [(row["name"], row["description"]) for row in memory]
        return replace(recipe, ingredients=ingredients), names, rows

    async def async_collection_recipe_portions(
        self, kitchenowl_id: int, servings: int | None = None
    ) -> tuple[Recipe, list[str], dict[str, Any], list[dict[str, Any]]]:
        """Return a recipe of the collection scaled to ``servings``.

        Without ``servings`` the start value of the recipe is used. Return
        the recipe (its ``servings`` is the shown number when the recipe is
        scalable), the names missing in KitchenOwl, ``portions`` (``servings``,
        ``base``, ``default``, ``start``, ``scalable``) and one
        ``{scaled, rounded_from}`` per ingredient, in the same order. The
        remembered ingredients missing in KitchenOwl are scaled as well.
        KitchenOwl is not changed.
        """
        recipe, names, rows = await self._async_collection_rows(kitchenowl_id)
        default = self.default_servings
        base = recipe.servings
        start = start_servings(base, default)
        scalable = scalable_start(base, default) is not None
        shown = servings if scalable and servings is not None else start
        ingredients: list[Ingredient] = []
        marks: list[dict[str, Any]] = []
        for name, description in rows:
            scaled = scale_description(description, base, shown if scalable else None)
            note = " ".join(scaled.description.split())
            ingredients.append(
                Ingredient(name=name, raw=f"{note} {name}" if note else name)
            )
            marks.append({"scaled": scaled.scaled, "rounded_from": scaled.rounded_from})
        if scalable:
            recipe = replace(recipe, ingredients=ingredients, servings=shown)
        portions = {
            "servings": shown,
            "base": base,
            "default": default,
            "start": start,
            "scalable": scalable,
        }
        return recipe, names, portions, marks

    async def async_hide(self, kitchenowl_id: int) -> None:
        """Hide a recipe of the collection. KitchenOwl stays unchanged.

        Only recipes of the own collection are accepted, so the store cannot
        fill up with ids that do not exist.
        """
        if not self.store.is_hidden(kitchenowl_id):
            await self.async_require_own([kitchenowl_id])
        self.store.async_hide(kitchenowl_id)

    @callback
    def async_unhide(self, kitchenowl_id: int) -> None:
        """Show a hidden recipe in the collection again."""
        self.store.async_unhide(kitchenowl_id)

    async def async_set_tags(self, kitchenowl_id: int, tags: list[str]) -> list[str]:
        """Replace the tags of a KitchenOwl recipe.

        A tag that names a canonical category in another language is written
        with the name in the language of Home Assistant.
        """
        await self.async_require_own([kitchenowl_id])
        stored = await self.client.set_recipe_tags(
            kitchenowl_id, self.localize_tags(tags)
        )
        return self.localize_tags(stored)

    # ----- own recipes: form, change, undo, create (1.0.0, stage 2) -----
    #
    # The only ways that change a recipe's name, text, servings, time,
    # ingredients or photo, or create a recipe without a web page. They are
    # called only by the WebSocket commands ``eatfresh/collection/update``,
    # ``undo_update`` and ``create`` (a tap in the panel), never by the
    # coordinator, an action or anything in the background; the checks sit
    # here, where the write happens. Nothing is ever deleted.

    async def _async_own_recipe(self, kitchenowl_id: int) -> dict[str, Any]:
        """Read a recipe of the own household (learns its ingredients)."""
        data, _fresh = await self._async_own_recipe_checked(kitchenowl_id)
        return data

    async def _async_own_recipe_checked(
        self, kitchenowl_id: int
    ) -> tuple[dict[str, Any], bool]:
        """Read a recipe of the own household; also say whether it is fresh."""
        data, fresh = await self._async_read_recipe(kitchenowl_id)
        household = data.get("household_id")
        if household is not None and household != self.household_id:
            raise RecipeNotFound("The recipe belongs to another household")
        return data, fresh

    async def async_recipe_form(self, kitchenowl_id: int) -> dict[str, Any]:
        """Return the form of a recipe as stored, with its revision (S7).

        Reads only. The ingredients come in the remembered order with the
        remembered ones KitchenOwl no longer has (``missing``).
        """
        await self.async_require_own([kitchenowl_id])
        data, fresh = await self._async_own_recipe_checked(kitchenowl_id)
        missing = self._learn_recipe(data) if fresh else self._missing_now(data)
        memory: list[dict[str, Any]] | None = None
        remembered = self.store.recipe_ingredients(kitchenowl_id)
        if remembered is not None:
            memory = [dict(row) for row in remembered]
            if not fresh and isinstance(data.get("items"), list):
                # The form shows the recipe as read (its revision belongs to
                # it), merged with the memory here only, never stored.
                memory = merge_items(memory, item_rows(data["items"]))[0]
        return recipe_edit.form_of(
            data,
            memory,
            missing,
            self.localize_tags(kitchenowl_module._tag_names(data.get("tags"))),
        )

    async def _async_write_recipe(
        self, kitchenowl_id: int, fields: dict[str, Any]
    ) -> dict[str, Any]:
        """Send a change; after a failed write read the recipe once more.

        KitchenOwl may have written a part (HTTP 500 in the middle of the
        ingredients, measured); the read lets the memory and the caches see
        what is there now. The error goes on to the panel. A refused photo
        (``PhotoRefused``) wrote nothing and is not read again.
        """
        try:
            return await self.client.update_recipe(kitchenowl_id, fields)
        except KitchenOwlAuthError, kitchenowl_module.PhotoRefused:
            raise
        except KitchenOwlError:
            try:
                await self.client.get_recipe(kitchenowl_id)
            except EatFreshError as err:
                _LOGGER.debug("Recipe not read again after a failed write: %s", err)
            raise

    async def _async_upload(self, photo: recipe_edit.PendingPhoto | None) -> str | None:
        """Upload a waiting photo once; a retry reuses the file name."""
        if photo is None:
            return None
        if photo.filename is None:
            photo.filename = await self.client.upload_photo(photo.content)
        return photo.filename

    async def async_update_recipe(
        self,
        kitchenowl_id: int,
        revision: str,
        changes: Mapping[str, Any],
        user_id: str | None,
    ) -> dict[str, Any]:
        """Change an own recipe after a tap on "Save" (S9).

        Checks every field first, then, under the lock shared with restoring
        remembered ingredients, reads the recipe: if its revision differs,
        nothing is written (``recipe_changed``). A new photo is uploaded
        before the recipe is written; if the upload fails, the recipe stays
        as it was. One ``POST /api/recipe/<id>`` carries every changed
        field; each ingredient is sent with its amount text and
        ``optional``. The memory of ingredients takes the new list in the
        order of the form. Return ``kitchenowl_id``, ``revision``,
        ``undo_token``, ``missing``, ``tags``, ``photo_missing`` and
        ``_photo``. ``photo_missing`` is true when KitchenOwl did not take
        the new photo (or the removal); the rest is saved and can be undone.
        """
        clean = recipe_edit.check_form(changes, create=False)
        if not isinstance(revision, str) or not revision:
            raise recipe_edit.recipe_changed()
        token = clean.get("photo", {}).get("token")
        photo = None if token is None else self.photos.get(token, user_id)
        await self.async_require_own([kitchenowl_id])
        async with self._restore_lock:
            data = await self._async_own_recipe(kitchenowl_id)
            if recipe_edit.revision_of(data) != revision:
                raise recipe_edit.recipe_changed()
            tags = self.localize_tags(clean["tags"]) if "tags" in clean else []
            fields = recipe_edit.recipe_fields(clean, data, tags)
            if clean.get("photo", {}).get("remove"):
                fields["photo"] = ""
            # Checked before the upload: nothing is sent when it cannot be
            # undone exactly.
            old = recipe_edit.old_fields(data, [*fields, *(["photo"] if photo else [])])
            memory = self.store.recipe_ingredients(kitchenowl_id)
            if photo is not None:
                fields["photo"] = await self._async_upload(photo)
            if not fields:
                return self._edit_result(data, None, [], photo_missing=False)
            answer = await self._async_write_recipe(kitchenowl_id, fields)
            missing: list[str] = []
            if "items" in fields:
                rows, missing = recipe_edit.memory_rows(fields["items"], answer)
                self.store.async_set_ingredients(kitchenowl_id, rows)
            if token is not None:
                self.photos.drop(token)
            # The rest is written: keep the undo state even when KitchenOwl
            # dropped the photo without an error (measured: an unknown file
            # name is ignored), and say so.
            photo_missing = not recipe_edit.photo_written(fields, answer)
            if photo_missing:
                _LOGGER.warning(
                    "KitchenOwl did not take the photo of recipe %s", kitchenowl_id
                )
            undo_token = self.undo_states.add(
                recipe_edit.UndoState(
                    user_id=user_id,
                    kitchenowl_id=kitchenowl_id,
                    fields=old,
                    memory=None if memory is None else [dict(r) for r in memory],
                    revision=recipe_edit.revision_of(answer),
                )
            )
        return self._edit_result(
            answer, undo_token, missing, photo_missing=photo_missing
        )

    def _edit_result(
        self,
        answer: Mapping[str, Any],
        undo_token: str | None,
        missing: list[str],
        *,
        photo_missing: bool,
    ) -> dict[str, Any]:
        photo = answer.get("photo")
        return {
            "kitchenowl_id": int(answer["id"]),
            "revision": recipe_edit.revision_of(answer),
            "undo_token": undo_token,
            "missing": missing,
            "tags": self.localize_tags(
                kitchenowl_module._tag_names(answer.get("tags"))
            ),
            "photo_missing": photo_missing,
            "_photo": photo if isinstance(photo, str) and photo else None,
        }

    async def async_undo_update(
        self, undo_token: str, user_id: str | None
    ) -> dict[str, Any]:
        """Write back what a change wrote over, within 10 minutes (S11).

        Only the user who changed the recipe can undo, once. If the recipe
        was changed since, nothing is written (``recipe_changed``). The old
        photo file name comes from the core, never from the panel. If
        KitchenOwl refuses that file (HTTP 403: another user uploaded it and
        no recipe uses it now; nothing was written), the rest is written
        once more without the photo; if it ignores the file (gone), the rest
        is written anyway. Either way the undo is used up and
        ``photo_missing`` is true.
        """
        if not isinstance(undo_token, str):
            raise recipe_edit.EditError(ERR_UNDO_EXPIRED, "Undo is no longer possible")
        state = self.undo_states.get(undo_token, user_id)
        kitchenowl_id = state.kitchenowl_id
        await self.async_require_own([kitchenowl_id])
        async with self._restore_lock:
            data = await self._async_own_recipe(kitchenowl_id)
            if recipe_edit.revision_of(data) != state.revision:
                raise recipe_edit.recipe_changed()
            fields = dict(state.fields)
            photo_refused = False
            try:
                answer = await self._async_write_recipe(kitchenowl_id, fields)
            except kitchenowl_module.PhotoRefused:
                photo_refused = True
                del fields["photo"]
            if photo_refused:
                _LOGGER.warning(
                    "KitchenOwl refused the old photo of recipe %s", kitchenowl_id
                )
                answer = (
                    await self._async_write_recipe(kitchenowl_id, fields)
                    if fields
                    else await self.client.get_recipe(kitchenowl_id)
                )
            self.undo_states.drop(undo_token)
            missing: list[str] = []
            if "items" in fields:
                rows, missing = recipe_edit.memory_rows(fields["items"], answer)
                self.store.async_set_ingredients(
                    kitchenowl_id, rows if state.memory is None else state.memory
                )
            photo_missing = photo_refused or not recipe_edit.photo_written(
                fields, answer
            )
        return self._edit_result(answer, None, missing, photo_missing=photo_missing)

    async def async_create_own_recipe(
        self, request_id: str, changes: Mapping[str, Any], user_id: str | None
    ) -> dict[str, Any]:
        """Create an own recipe (no web page) after a tap on "Create" (S10).

        The same ``request_id`` of the same user gives the first result
        again (``created`` false): a double tap creates one recipe. The
        photo is uploaded first; if that fails, nothing is created. If the
        create failed without an answer (KitchenOwl may have created it all
        the same), the same ``request_id`` first looks for it in a fresh
        recipe list: an own recipe with that title, created since the first
        try and not known to EatFresh, is taken (``created`` false). Return
        ``kitchenowl_id``, ``created``, ``revision``, ``tags``,
        ``photo_missing`` (KitchenOwl created it without the photo) and
        ``_photo``.
        """
        request_id = recipe_edit.check_request_id(request_id)
        clean = recipe_edit.check_form(changes, create=True)
        async with self._create_lock:
            if (done := self.created_requests.get(user_id, request_id)) is not None:
                return {**done, "created": False}
            token = clean.get("photo", {}).get("token")
            tags = self.localize_tags(clean.get("tags", []))
            fields = recipe_edit.recipe_fields(clean, None, tags)
            started = self.created_requests.unsure(user_id, request_id)
            if started is not None:
                found = await self._async_find_created(fields, started)
                if found is not None:
                    _found_id, answer = found
                    try:
                        photo = (
                            None if token is None else self.photos.get(token, user_id)
                        )
                    except recipe_edit.EditError:
                        photo = None
                    if photo is not None and photo.filename is not None:
                        fields["photo"] = photo.filename
                    result = await self._async_created(answer, fields, token, None)
                    self.created_requests.put(user_id, request_id, result)
                    return {**result, "created": False}
            photo = None if token is None else self.photos.get(token, user_id)
            filename = await self._async_upload(photo)
            if filename is not None:
                fields["photo"] = filename
            now = time.time()
            try:
                answer = await self.client.create_own_recipe(self.household_id, fields)
            except KitchenOwlAuthError:
                raise
            except KitchenOwlError:
                # A lost answer (timeout, broken connection) may hide a
                # recipe KitchenOwl created: the next try looks first.
                self.created_requests.mark_unsure(
                    user_id, request_id, now if started is None else started
                )
                raise
            result = await self._async_created(
                answer,
                fields,
                token,
                self.client.created_at_of(int(answer["id"])),
            )
            self.created_requests.put(user_id, request_id, result)
        return {**result, "created": True}

    async def _async_find_created(
        self, fields: Mapping[str, Any], started: float
    ) -> tuple[int, dict[str, Any]] | None:
        """Return id and full answer of the own recipe created since ``started``.

        Reads a fresh recipe list (an error goes on: nothing is created).
        Recipes with a source, without a creation time, created more than a
        minute before ``started`` (clocks may differ a little) or already
        known as created by EatFresh do not count. A recipe is only taken
        when its title, its text and the names of its ingredients are those
        of ``fields`` (what was sent); a recipe another user created with the
        same title is left alone, and a new one is created.
        """
        name = fields["name"]
        known = self.created_requests.known_ids()
        since = int((started - 60) * 1000)
        found: list[int] = []
        for recipe in await self.client.list_recipes(self.household_id):
            try:
                kitchenowl_id = int(recipe["id"])
            except KeyError, TypeError, ValueError:
                continue
            created = recipe.get("created_at")
            if (
                recipe.get("source")
                or " ".join(str(recipe.get("name") or "").split()) != name
                or not isinstance(created, int)
                or created < since
                or kitchenowl_id in known
            ):
                continue
            found.append(kitchenowl_id)
        sent_text = str(fields.get("description") or "").strip()
        sent_items = sorted(
            ingredient_key(item["name"]) for item in fields.get("items", [])
        )
        for kitchenowl_id in sorted(found, reverse=True):
            try:
                answer = await self.client.get_recipe(kitchenowl_id)
            except RecipeNotFound:
                continue
            items = item_rows(answer.get("items"))
            if (
                str(answer.get("description") or "").strip() == sent_text
                and sorted(ingredient_key(row["name"]) for row in items) == sent_items
            ):
                return kitchenowl_id, answer
        return None

    async def _async_created(
        self,
        answer: dict[str, Any],
        fields: Mapping[str, Any],
        token: str | None,
        created_at: int | None,
    ) -> dict[str, Any]:
        """Remember a new recipe and return the result of S10 (no ``created``)."""
        kitchenowl_id = int(answer["id"])
        rows, _missing = recipe_edit.memory_rows(fields["items"], answer)
        if created_at is None:
            created_at = kitchenowl_module.recipe_created_at(answer.get("created_at"))
        self.store.async_start_ingredients(kitchenowl_id, rows, created_at=created_at)
        # KitchenOwl may give the id of a deleted (hidden) recipe again.
        self.store.async_unhide(kitchenowl_id)
        if token is not None:
            self.photos.drop(token)
        if not isinstance(answer.get("items"), list):
            try:
                answer = await self.client.get_recipe(kitchenowl_id)
            except EatFreshError as err:
                _LOGGER.debug("New recipe not read again: %s", err)
        photo_missing = not recipe_edit.photo_written(fields, answer)
        if photo_missing:
            _LOGGER.warning(
                "KitchenOwl created recipe %s without the photo", kitchenowl_id
            )
        result = self._edit_result(answer, None, [], photo_missing=photo_missing)
        del result["undo_token"], result["missing"]
        return result

    async def async_tags(self) -> tuple[list[str], list[str]]:
        """Return the canonical categories and all tags of the household.

        Tags naming a canonical category in another language ("Soup" in a
        German Home Assistant) come back under the name in HA's language.
        """
        tags = await self.client.list_tags(self.household_id)
        return category_names(self.language), self.localize_tags(tags)

    # ----- dinner suggestions ------------------------------------------

    @callback
    def suggestion_source_ids(self) -> list[str]:
        """Return the enabled sources searched for suggestions.

        Never Chefkoch, never the generic link source.
        """
        return [
            sid for sid in self.searchable_ids(None) if sid not in (CHEFKOCH, JSONLD)
        ]

    async def async_suggestions(
        self, count: int = 5, rng: random.Random | None = None
    ) -> tuple[list[dict[str, Any]], bool]:
        """Return up to ``count`` dinner suggestions and whether the pages were ok.

        About 3 of 5 come from the visible collection, 2 are new hits of the
        recipe pages (from the pool in memory). Recipes planned in the last
        14 or the next 7 days, the recipes of the last two selections (while
        enough remain) and new hits already in the collection, a favorite or
        hidden are left out. Errors of KitchenOwl are raised; errors of the
        recipe pages only set the second value to False.

        Each entry has ``kind`` ("collection" or "new"), ``title``,
        ``image`` (photo name of KitchenOwl or image address of the page,
        not signed), ``total_time``, ``group`` and for the collection
        ``recipe_id`` and ``servings``, for new ones ``key``, ``source``,
        ``id`` and ``url``.
        """
        rng = rng or random.Random()
        recipes = await self.async_collection(include_hidden=True)
        try:
            entries = await self.async_current_planner_entries()
        except KitchenOwlAuthError:
            raise
        except EatFreshError as err:
            # Without the plan nothing planned can be left out; the
            # suggestions are still worth more than an error.
            _LOGGER.warning("Meal plan not available for suggestions: %s", err)
            entries = []
        day = today()
        first, last = day - timedelta(days=14), day + timedelta(days=7)
        planned = {
            entry["recipe_id"]
            for entry in entries
            if isinstance(entry.get("recipe_id"), int)
            and (when := planner_date(entry)) is not None
            and first <= when <= last
        }

        known_urls: set[str] = set()
        known_keys: set[str] = set()
        own: list[Candidate] = []
        for recipe in recipes:
            if isinstance(source := recipe.get("source"), str) and source:
                known_urls.add(normalize_source(source))
            if recipe.get("hidden") or recipe.get("id") in planned:
                continue
            name = str(recipe.get("name") or "")
            if not is_dinner(name, recipe.get("tags") or []):
                continue
            own.append(
                Candidate(
                    kind="collection",
                    ident=f"ko:{recipe['id']}",
                    group=main_group(name, recipe.get("items") or []),
                    data={
                        "recipe_id": recipe["id"],
                        "title": name,
                        "image": recipe.get("photo"),
                        "total_time": _minutes(recipe.get("time")),
                        # Start value like the collection tab (None when the
                        # servings cannot be changed), and the base number.
                        "servings": scalable_start(
                            _minutes(recipe.get("yields")), self.default_servings
                        ),
                        "base": _minutes(recipe.get("yields")),
                    },
                )
            )
        for key, favorite in self.store.items():
            known_keys.add(key)
            if favorite.get("url"):
                known_urls.add(normalize_source(favorite["url"]))

        def is_new(hit: SearchHit) -> bool:
            return (
                hit.key not in known_keys
                and normalize_source(hit.url) not in known_urls
                and is_dinner(hit.title)
            )

        async with self._suggest_lock:
            sources_ok = await self._async_fill_suggestions(day, is_new)
            wanted = set(self.suggestion_source_ids())
            fresh = [
                Candidate(
                    kind="new",
                    ident=hit.key,
                    group=main_group(hit.title),
                    data={
                        "key": hit.key,
                        "source": hit.source,
                        "id": hit.id,
                        "title": hit.title,
                        "url": hit.url,
                        "image": hit.image,
                        "total_time": hit.total_time,
                    },
                )
                for hit in self.suggestion_pool.hits()
                if hit.source in wanted and is_new(hit)
            ]
            pool = self.suggestion_pool
            chosen = choose(own, fresh, count, rng, pool.recent)
            pool.remember_selection([item.ident for item in chosen])
            pool.mark_used(item.ident for item in chosen if item.kind == "new")

        result = []
        for item in chosen:
            if item.kind == "new":
                # The heart ("Zur Sammlung") finds the address by the key.
                self.hit_urls.set(item.data["key"], item.data["url"])
                self.allow_image_of(item.data["source"], item.data["image"])
            result.append({"kind": item.kind, **item.data, "group": item.group})
        return result, sources_ok

    async def _async_fill_suggestions(
        self, day: date, is_new: Callable[[SearchHit], bool]
    ) -> bool:
        """Search the recipe pages if the pool is too small.

        At most one search per source and call, one after the other, all
        within one time budget (``SEARCH_TIMEOUT``); a search starts only
        with ``MIN_SEARCH_BUDGET`` left, and a source that timed out after at
        least that long rests for ``REST_AFTER_TIMEOUT``. Searched only while fewer
        than ``POOL_MIN_UNUSED`` unused new hits are left or they all belong
        to one main group.
        Each search takes the next search word, so two sources get
        different words. Return False if a page failed now or refused
        requests today.
        """
        pool = self.suggestion_pool
        source_ids = self.suggestion_source_ids()
        ok = True

        def enough() -> bool:
            wanted = set(source_ids)
            hits = [
                hit
                for hit in pool.hits()
                if hit.source in wanted and not pool.is_used(hit.key) and is_new(hit)
            ]
            groups = {main_group(hit.title) for hit in hits}
            return len(hits) >= POOL_MIN_UNUSED and len(groups) >= POOL_MIN_GROUPS

        # One time budget for all searches of this call.
        loop = asyncio.get_running_loop()
        deadline = loop.time() + SEARCH_TIMEOUT
        for source_id in pool.in_turn(source_ids):
            if enough():
                break
            if not pool.may_search(source_id, day):
                continue
            if deadline - loop.time() < MIN_SEARCH_BUDGET:
                break
            keyword = pool.next_keyword()
            pool.count_search(source_id, day)
            started = loop.time()
            try:
                async with asyncio.timeout_at(deadline):
                    found = await self.sources[source_id].search(keyword, SEARCH_LIMIT)
            except SourceBlocked as err:
                _LOGGER.info(
                    "Source %s refused requests, resting today: %s", source_id, err
                )
                pool.block(source_id, day)
                ok = False
            except TimeoutError:
                _LOGGER.debug(
                    "Source %s took too long for suggestions, resting a while",
                    source_id,
                )
                # Only a page that really had its time rests; one cut off
                # right away by the budget is asked again next time.
                if loop.time() - started >= MIN_SEARCH_BUDGET:
                    pool.rest(source_id)
                ok = False
            except EatFreshError as err:
                _LOGGER.debug("Source %s failed for suggestions: %s", source_id, err)
                ok = False
            except Exception:
                _LOGGER.exception("Unexpected error in source %s", source_id)
                ok = False
            else:
                pool.add(
                    hit
                    for hit in found
                    if hit.source == source_id and is_http_url(hit.url)
                )
        if any(
            pool.is_blocked(source_id, day) or pool.is_resting(source_id)
            for source_id in source_ids
        ):
            ok = False
        return ok

    # ----- meal plan ----------------------------------------------------

    async def async_planner_entries(self) -> list[dict[str, Any]]:
        """Fetch the meal plan and share it with the calendar and the sensor."""
        generation = self._plan_generation
        entries = await self.client.list_planner(self.household_id)
        # A plan read before a change began or ended may not show it: it is
        # returned to its caller, but never stands as the fresh plan.
        if self.coordinator is not None and generation == self._plan_generation:
            self.coordinator.data_generation = generation
            self.coordinator.async_set_updated_data(entries)
        self.prune_on_list(entries, generation)
        return entries

    @callback
    def plan_generation(self) -> int:
        """Return the counter of changes of the meal plan (see ``prune_on_list``)."""
        return self._plan_generation

    @callback
    def _plan_changed(self) -> None:
        """Count a change of the meal plan (at its start and at its end)."""
        self._plan_generation += 1

    @callback
    def prune_on_list(
        self, entries: Iterable[Mapping[str, Any]], generation: int | None
    ) -> None:
        """Tidy "on the list" with a meal plan just read (1.0.0).

        Marks of entries no longer in the plan are forgotten; weeks sent
        before 1.0.0 get their marks once (see the store). ``generation`` is
        :meth:`plan_generation` from before the plan was read. Skipped while
        a change of the plan or a transfer to the list runs, and for a plan
        read before the last change began or ended (it may not show the
        change yet and would drop a mark that is still needed).
        """
        if (
            self._servings_lock.locked()
            or generation is None
            or generation != self._plan_generation
        ):
            return
        rows = [
            (day, entry["recipe_id"], entry.get("created_at"))
            for entry in entries
            if isinstance(entry.get("recipe_id"), int)
            and (day := planner_date(entry)) is not None
        ]
        if self.store.has_on_list_pending:
            self.store.async_apply_on_list_pending(rows)
        self.store.async_prune_on_list(planner_key(day, rid) for day, rid, _c in rows)

    @callback
    def is_on_list(self, day: date, recipe_id: int) -> bool:
        """Return True if EatFresh put this entry's ingredients on the list."""
        return self.store.is_on_list(day, recipe_id)

    async def async_current_planner_entries(self) -> list[dict[str, Any]]:
        """Return the plan of the coordinator while it is younger than
        ``PLANNER_MAX_AGE``, else fetch it (and share it with the entities).
        """
        if self.coordinator is not None:
            cached = self.coordinator.fresh_data(PLANNER_MAX_AGE)
            if cached is not None:
                self.prune_on_list(cached, self.coordinator.data_generation)
                return cached
        # Many callers at once (cards, scripts) share one running fetch, but
        # not one that began before the last change of the plan.
        if (
            (task := self._planner_fetch) is None
            or task.done()
            or self._planner_fetch_generation != self._plan_generation
        ):
            self._planner_fetch_generation = self._plan_generation
            task = self._planner_fetch = asyncio.ensure_future(
                self.async_planner_entries()
            )
            task.add_done_callback(self._planner_fetch_done)
        return await asyncio.shield(task)

    def _planner_fetch_done(self, task: asyncio.Task[Any]) -> None:
        """Forget the finished shared fetch (its error is read by a caller)."""
        if self._planner_fetch is task:
            self._planner_fetch = None
        if not task.cancelled():
            task.exception()

    async def async_planner_week(
        self, week_start: date | None, *, use_cache: bool = True
    ) -> PlannerWeek:
        """Return the meal plan of a week (default: the current week).

        For the current week the plan of the coordinator is used while it is
        younger than ``PLANNER_MAX_AGE`` (many cards on many screens), unless
        ``use_cache`` is off. A change through EatFresh refreshes it at once.
        """
        day = week_start or today()
        current = week_start_of(day) == week_start_of(today())
        if use_cache and current:
            entries = await self.async_current_planner_entries()
        else:
            entries = await self.async_planner_entries()
        return build_week(entries, day)

    async def async_planner_add(
        self, kitchenowl_id: int, day: date, servings: int | None = None
    ) -> None:
        """Plan a recipe of the own collection on a day.

        Without ``servings`` the start value of the recipe is planned when
        its ``yields`` is known (from the recipe list the check of the
        collection just used, so normally no extra request). For a recipe
        that is not scalable ``servings`` is dropped and no number is
        planned. The plan is written before this returns.
        """
        await self.async_require_own([kitchenowl_id])
        summary = await self.client.recipe_summary(self.household_id, kitchenowl_id)
        base = kitchenowl_module.yields_of((summary or {}).get("yields"))
        start = scalable_start(base, self.default_servings)
        # Not scalable (base unknown or above 99): a number given is dropped,
        # the recipe is planned without one.
        servings = None if start is None else servings or start
        # Under the lock of changes of servings and moves, so they never
        # see the plan change halfway (they write through the client).
        async with self._servings_lock:
            self._plan_changed()
            try:
                await self._async_plan_entry(kitchenowl_id, day, servings)
            finally:
                await self._async_refresh_planner()

    async def async_planner_set_servings(
        self, kitchenowl_id: int, day: date, servings: int
    ) -> None:
        """Change the servings of the entry of a recipe on a day.

        KitchenOwl keeps the old number when the same recipe is planned on
        the same day again (measured 25.11.2026), so the entry is removed and
        planned again with the new number. If planning fails, the entry is
        planned again with the old number and the error is raised; if that
        fails as well, ``plan_entry_lost`` says the entry is gone. The
        calendar and the sensor are refreshed once, at the end. A shopping
        list the week went to stays as it is.

        Refused (``unscheduled_entry``, nothing written) while the same
        recipe is in the plan without a day as well: KitchenOwl would drop
        that entry when planning again. The check uses the meal plan read
        for the change anyway.

        The change runs in a task of its own: should the caller be
        cancelled (the panel closes), removing and planning again still
        finish, and the lock is released by that task.
        """
        await self.async_require_own([kitchenowl_id])
        task = asyncio.ensure_future(
            self._async_set_servings_locked(kitchenowl_id, day, servings)
        )
        self._servings_tasks.add(task)
        task.add_done_callback(self._servings_task_done)
        await asyncio.shield(task)

    def _servings_task_done(self, task: asyncio.Task[None]) -> None:
        """Forget a finished change of servings (its error went to the caller)."""
        self._servings_tasks.discard(task)
        if not task.cancelled() and (err := task.exception()) is not None:
            _LOGGER.debug("Changing servings ended with %r", err)

    async def _async_set_servings_locked(
        self, kitchenowl_id: int, day: date, servings: int
    ) -> None:
        async with self._servings_lock:
            self._plan_changed()
            try:
                entries = await self.client.list_planner(self.household_id)
                entry = next(
                    (
                        item
                        for item in entries
                        if item.get("recipe_id") == kitchenowl_id
                        and planner_date(item) == day
                    ),
                    None,
                )
                if entry is None:
                    raise RecipeNotFound("The recipe is not planned on this day")
                old = entry.get("yields")
                if old == servings:
                    return
                if any(
                    item["recipe_id"] == kitchenowl_id
                    for item in unscheduled_entries(entries)
                ):
                    raise PlannerEntryError(
                        ERR_UNSCHEDULED_ENTRY, self._text("unscheduled_entry")
                    )
                await self.client.remove_planner_entry(
                    self.household_id, kitchenowl_id, day
                )
                try:
                    await self.client.add_planner_entry(
                        self.household_id, kitchenowl_id, day, yields=servings
                    )
                except Exception:
                    await self._async_plan_again(kitchenowl_id, day, old)
                    raise
            finally:
                await self._async_refresh_planner()

    async def _async_plan_again(
        self,
        kitchenowl_id: int,
        day: date,
        old: Any,
        text: str = "plan_entry_lost",
    ) -> None:
        """Plan an entry removed by a change of servings again, with ``old``.

        Raises ``plan_entry_lost`` (message ``text``) if that fails too: the
        entry is gone.
        """
        try:
            await self._async_plan_entry(kitchenowl_id, day, old)
        except Exception as err:
            _LOGGER.warning(
                "Could not plan recipe %s on %s again: %s", kitchenowl_id, day, err
            )
            raise PlannerEntryError(ERR_PLAN_ENTRY_LOST, self._text(text)) from err

    async def _async_plan_entry(
        self, kitchenowl_id: int, day: date, servings: Any
    ) -> None:
        """Plan a recipe on a day, with ``servings`` when it is a number."""
        if isinstance(servings, int) and not isinstance(servings, bool):
            await self.client.add_planner_entry(
                self.household_id, kitchenowl_id, day, yields=servings
            )
        else:
            await self.client.add_planner_entry(self.household_id, kitchenowl_id, day)

    async def async_planner_move(
        self, kitchenowl_id: int, from_day: date, to_day: date
    ) -> None:
        """Move the entry of a recipe from one day of the meal plan to another.

        KitchenOwl has no way to change the day of an entry (PATCH and PUT
        give 405, measured 30.11.2026), but it keeps one entry per recipe
        and day. So the entry is planned on the new day first, with the
        same servings, and only then taken off the old day: if planning
        fails, nothing is lost. If taking it off fails, the plan is read
        again: the entry on the new day is taken out again while the old
        one is still there; if both are gone, the old one is planned again,
        and if that fails as well, ``plan_entry_lost`` says so. The
        shopping list stays as it is. Calendar and sensor are refreshed
        once, at the end.

        Refused, nothing written: ``not_found`` without an entry on
        ``from_day``; ``already_planned`` when the recipe is on ``to_day``
        already (KitchenOwl would keep that entry and the move would lose
        one); ``unscheduled_entry`` while the recipe is in the plan without
        a day as well (KitchenOwl drops that entry when it is planned on a
        day). The same day as before changes nothing.

        Runs in a task of its own under the lock of the servings: should
        the caller be cancelled, the move still finishes.
        """
        await self.async_require_own([kitchenowl_id])
        task = asyncio.ensure_future(
            self._async_move_locked(kitchenowl_id, from_day, to_day)
        )
        self._servings_tasks.add(task)
        task.add_done_callback(self._servings_task_done)
        await asyncio.shield(task)

    async def _async_move_locked(
        self, kitchenowl_id: int, from_day: date, to_day: date
    ) -> None:
        async with self._servings_lock:
            self._plan_changed()
            try:
                entries = await self.client.list_planner(self.household_id)
                entry = _plan_entry(entries, kitchenowl_id, from_day)
                if entry is None:
                    raise RecipeNotFound("The recipe is not planned on this day")
                if to_day == from_day:
                    return
                if _plan_entry(entries, kitchenowl_id, to_day) is not None:
                    raise PlannerEntryError(
                        ERR_ALREADY_PLANNED, self._text("already_planned")
                    )
                if any(
                    item["recipe_id"] == kitchenowl_id
                    for item in unscheduled_entries(entries)
                ):
                    raise PlannerEntryError(
                        ERR_UNSCHEDULED_ENTRY, self._text("move_unscheduled_entry")
                    )
                servings = entry.get("yields")
                try:
                    await self._async_plan_entry(kitchenowl_id, to_day, servings)
                except Exception:
                    # The old entry is untouched. An entry the failed request
                    # may still have written on the new day goes again.
                    await self._async_try_remove(kitchenowl_id, to_day)
                    raise
                try:
                    await self.client.remove_planner_entry(
                        self.household_id, kitchenowl_id, from_day
                    )
                except Exception:
                    if await self._async_undo_move(
                        kitchenowl_id, from_day, to_day, servings
                    ):
                        self.store.async_move_on_list(kitchenowl_id, from_day, to_day)
                        self.store.async_move_shop_origin(
                            kitchenowl_id, from_day, to_day
                        )
                        return
                    raise
                # "On the list" goes with the entry (1.0.0), and so does the
                # day of the origin of its list entries (stage 3).
                self.store.async_move_on_list(kitchenowl_id, from_day, to_day)
                self.store.async_move_shop_origin(kitchenowl_id, from_day, to_day)
            finally:
                await self._async_refresh_planner()

    async def _async_try_remove(self, kitchenowl_id: int, day: date) -> bool:
        """Take a recipe off a day; False (logged) when that fails."""
        try:
            await self.client.remove_planner_entry(
                self.household_id, kitchenowl_id, day
            )
        except Exception as err:
            _LOGGER.warning(
                "Could not take recipe %s off %s: %s", kitchenowl_id, day, err
            )
            return False
        return True

    async def _async_undo_move(
        self, kitchenowl_id: int, from_day: date, to_day: date, servings: Any
    ) -> bool:
        """Clean up after taking the entry off the old day failed.

        Return True when the plan shows the move done after all (the old
        entry is gone, the new one there). Else the old state is put back as
        far as that is safe; an entry planned twice is better than none.
        Raises ``plan_entry_lost`` when both entries are gone and planning
        the old one again fails.
        """
        try:
            entries = await self.client.list_planner(self.household_id)
        except Exception as err:
            # State unknown: touch nothing, nothing can get lost this way.
            _LOGGER.warning("Could not read the meal plan after a move: %s", err)
            return False
        old = _plan_entry(entries, kitchenowl_id, from_day)
        new = _plan_entry(entries, kitchenowl_id, to_day)
        if old is None and new is not None:
            return True
        if old is not None and new is not None:
            await self._async_try_remove(kitchenowl_id, to_day)
        elif old is None:
            await self._async_plan_again(
                kitchenowl_id, from_day, servings, "move_entry_lost"
            )
        return False

    async def async_planner_remove(self, kitchenowl_id: int, day: date | None) -> None:
        """Take a recipe off a day (or off the plan without a day).

        Under the lock of changes of servings and moves, like planning.
        """
        async with self._servings_lock:
            self._plan_changed()
            try:
                await self.client.remove_planner_entry(
                    self.household_id, kitchenowl_id, day
                )
                if day is not None:
                    # The entry left the plan: "on the list" ends (1.0.0).
                    self.store.async_drop_on_list(day, kitchenowl_id)
            finally:
                await self._async_refresh_planner()

    async def async_planner_shopping_list(
        self, week_start: date | None, *, confirm: bool = False
    ) -> dict[str, Any]:
        """Put the ingredients of the planned recipes of a week on the list.

        Return ``{added, recipes, at}``: the number of items and of recipes
        and the time of this transfer. A recipe planned on two days counts
        twice; recipes without a day are left out. If the week went to the
        list before and ``confirm`` is not set, nothing is sent and the
        answer is ``{added: 0, recipes: 0, already_added_at}`` (the time of
        the earlier transfer, from the store: the same for every device and
        person). A partial transfer raises ``ShoppingListPartial`` and still
        counts as a transfer; the planned entries that went through are
        remembered, and a confirmed second try sends only the rest.

        Two calls for the same week at the same time run one after the
        other (a lock per week around checking and sending), so the second
        one is asked instead of sending everything again. 1.0.0: also under
        the lock of single entries and of plan changes, so no entry goes
        twice and the marks fit the plan that was sent.
        """
        monday = week_start_of(week_start or today())
        lock = self._week_locks.setdefault(monday, asyncio.Lock())
        self._week_users[monday] = self._week_users.get(monday, 0) + 1
        try:
            async with lock, self._entry_list_lock, self._servings_lock:
                return await self._async_planner_shopping_list_locked(
                    week_start, confirm=confirm
                )
        finally:
            # Also after an error or a cancel: the lock never stays behind.
            self._week_users[monday] -= 1
            if not self._week_users[monday]:
                del self._week_users[monday]
                del self._week_locks[monday]

    async def _async_planner_shopping_list_locked(
        self, week_start: date | None, *, confirm: bool
    ) -> dict[str, Any]:
        week = await self.async_planner_week(week_start, use_cache=False)
        before = self.store.week_list_time(week.week_start)
        if before is not None and not confirm:
            return {"added": 0, "recipes": 0, "already_added_at": before}
        done = self.store.week_list_done(week.week_start)
        planned = [item for item in week.planned if item[0] not in done]
        if not planned:
            if done:
                # The rest of a partial transfer is empty: the week is complete.
                at = self.store.async_set_week_list_time(week.week_start)
                return {"added": 0, "recipes": 0, "at": at}
            return {"added": 0, "recipes": 0, "at": before}
        recipe_ids = [recipe_id for _key, recipe_id in planned]
        # Each planned entry goes with its own servings (first entry of the
        # recipe on that day, like ``planned``).
        default = self.default_servings
        entry_of: dict[str, dict[str, Any]] = {}
        for day, entries in week.days:
            for entry in entries:
                entry_of.setdefault(f"{day.isoformat()}:{entry['recipe_id']}", entry)
        servings = [
            entry_servings(entry_of[key], default) if key in entry_of else None
            for key, _id in planned
        ]
        # The day of each entry goes with it, for the origin of the list
        # entries (1.0.0, stage 3).
        days = [date.fromisoformat(key[:10]) for key, _id in planned]
        try:
            added = await self.async_add_to_shopping_list(
                recipe_ids, servings, days=days
            )
        except ShoppingListPartial as err:
            self.store.async_set_week_list_time(
                week.week_start,
                done=[*done, *(key for key, _id in planned[: err.done])],
            )
            self.store.async_mark_on_list(key for key, _id in planned[: err.done])
            raise
        at = self.store.async_set_week_list_time(week.week_start)
        self.store.async_mark_on_list(key for key, _id in planned)
        return {"added": added, "recipes": len(recipe_ids), "at": at}

    async def async_planner_range(
        self, start: date | None, weeks: int
    ) -> list[PlannerWeek]:
        """Return ``weeks`` weeks of the meal plan from the week of ``start``.

        One plan for all weeks: the plan of the coordinator while it is
        younger than ``PLANNER_MAX_AGE``, else one fetch shared with the
        calendar and the sensor. Default start: the current week.
        """
        first = week_start_of(start or today())
        entries = await self.async_current_planner_entries()
        return [
            build_week(entries, first + timedelta(weeks=offset))
            for offset in range(weeks)
        ]

    async def async_planner_entries_to_list(  # noqa: PLR0912, PLR0915
        self, wanted: Sequence[tuple[int, date]]
    ) -> tuple[int, list[dict[str, Any]]]:
        """Put the ingredients of single meal plan entries on the list (1.0.0).

        Each entry goes with its own servings from the plan (read fresh).
        Returns the number of items and one result per requested entry, in
        order: ``status`` ``added``, ``skipped`` (already on the list, or the
        same entry earlier in the request) or ``failed`` with ``error`` (the
        exception; ``RecipeNotFound`` when the entry is not in the plan or
        the recipe is not in the collection). One failed entry does not stop
        the others; after a rejected login the rest fail without a request.
        An entry that went through is remembered at once (``on_list``).
        """
        # Under the lock of the plan changes as well: a move or new servings
        # wait until the marks are set, so a mark never lands on a day the
        # entry just left (no extra read of the plan needed).
        async with self._entry_list_lock, self._servings_lock:
            entries = await self.async_planner_entries()
            plan: dict[str, dict[str, Any]] = {}
            for entry in entries:
                day = planner_date(entry)
                if day is not None and isinstance(entry.get("recipe_id"), int):
                    plan.setdefault(planner_key(day, entry["recipe_id"]), entry)
            # Like ``async_require_own``: a missing id is looked up once more
            # in a fresh list. Nothing is sent for a recipe of another household.
            candidates = {rid for rid, day in wanted if planner_key(day, rid) in plan}
            own: set[int] = set()
            if candidates:
                own = set(await self.client.recipe_ids(self.household_id))
                if candidates - own:
                    own |= await self.client.recipe_ids(self.household_id, fresh=True)
            default = self.default_servings
            results: list[dict[str, Any]] = []
            added = 0
            first: dict[str, dict[str, Any]] = {}
            prepared = False
            before: list[dict[str, Any]] | None = None
            stop: EatFreshError | None = None
            try:
                for recipe_id, day in wanted:
                    key = planner_key(day, recipe_id)
                    result: dict[str, Any] = {
                        "kitchenowl_id": recipe_id,
                        "date": day.isoformat(),
                        "status": "failed",
                        "error": None,
                    }
                    results.append(result)
                    if (earlier := first.get(key)) is not None:
                        # The same entry again: what happened to it before
                        # (failed stays failed, sent or skipped is skipped).
                        if earlier["status"] == "failed":
                            result["error"] = earlier["error"]
                        else:
                            result["status"] = "skipped"
                        continue
                    first[key] = result
                    if self.store.is_on_list(day, recipe_id):
                        result["status"] = "skipped"
                        continue
                    if stop is not None:
                        result["error"] = stop
                        continue
                    if key not in plan:
                        result["error"] = RecipeNotFound(
                            "The recipe is not planned on this day"
                        )
                        continue
                    if recipe_id not in own:
                        result["error"] = RecipeNotFound(NOT_IN_COLLECTION)
                        continue
                    if not prepared:
                        before = await self.async_before_list_transfer()
                        prepared = True
                    try:
                        added += await self._async_add_recipe_to_list(
                            recipe_id,
                            entry_servings(plan[key], default),
                            day=day,
                            before=before,
                        )
                    except KitchenOwlAuthError as err:
                        result["error"] = stop = err
                        continue
                    except EatFreshError as err:
                        result["error"] = err
                        continue
                    self.store.async_mark_on_list([key])
                    result["status"] = "added"
            finally:
                if prepared:
                    # In the background: the transfer never waits for it.
                    self._start_category_writes()
            return added, results

    async def async_shopping_summary(self) -> int:
        """Return the number of open entries of the shopping list (1.0.0).

        Reads the list only: nothing is taken off, no mark is dropped.
        Entries surely in the Picnic cart with the amount text that was sent
        are not open; an unclear mark or a changed amount counts as open.
        """
        rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
        open_count = 0
        for row in rows:
            mark = self.store.picnic_sent(row["id"])
            if (
                mark is not None
                and not mark.get("uncertain")
                and not cart_text_changed(mark, row.get("description") or "")
            ):
                continue
            open_count += 1
        return open_count

    @callback
    def week_list_time(self, week_start: date) -> str | None:
        """Return when the week of a day went to the shopping list, or None."""
        return self.store.week_list_time(week_start_of(week_start))

    @callback
    def planner_notes(self, days: Iterable[date]) -> dict[str, str]:
        """Return the own notes of some days of the meal plan (0.6.2)."""
        return self.store.planner_notes(days)

    @callback
    def async_set_planner_note(self, day: date, text: str) -> bool:
        """Write or (empty text) remove the note of a day; only in EatFresh.

        Nothing goes to KitchenOwl; the calendar and the sensor stay as
        they are. Raises ValueError for a text that is too long.
        """
        return self.store.async_set_planner_note(day, text)

    async def _async_refresh_planner(self) -> None:
        """Refresh the calendar and the sensor after a change.

        Counts the end of the change first, so a plan read during it never
        tidies the marks, but this refresh may.
        """
        self._plan_changed()
        if self.coordinator is not None:
            await self.coordinator.async_refresh()

    async def async_add_to_shopping_list(
        self,
        recipe_ids: list[int],
        servings: int | Sequence[int | None] | None = None,
        *,
        days: Sequence[date | None] | None = None,
    ) -> int:
        """Put the ingredients of KitchenOwl recipes on the shopping list.

        The recipes are sent one after the other, in the given order. Before
        a recipe goes, remembered ingredients missing in KitchenOwl are added
        back to it; if that fails, the recipe fails. If one fails after
        others went through, ``ShoppingListPartial`` says how many are
        already on the list, so a second try can leave them out.

        The amounts are scaled to ``servings``: one number for all recipes,
        or one per recipe (same order). Where it is None, the start value of
        the recipe counts.

        ``days`` (internal, 1.0.0 stage 3): the day of the meal plan of each
        recipe (same order) for the origin of the list entries; None (the
        recipe page, the action) means no day.
        """
        await self.async_require_own(recipe_ids)
        before: list[dict[str, Any]] | None = None
        if recipe_ids:
            before = await self.async_before_list_transfer()
        if servings is None or isinstance(servings, int):
            each: list[int | None] = [servings] * len(recipe_ids)
        else:
            each = list(servings) + [None] * (len(recipe_ids) - len(servings))
        day_of = list(days or [])[: len(recipe_ids)]
        day_of += [None] * (len(recipe_ids) - len(day_of))
        added = 0
        try:
            for done, recipe_id in enumerate(recipe_ids):
                try:
                    added += await self._async_add_recipe_to_list(
                        recipe_id, each[done], day=day_of[done], before=before
                    )
                except EatFreshError as err:
                    if done == 0:
                        raise
                    raise ShoppingListPartial(
                        err, done, len(recipe_ids), added
                    ) from err
        finally:
            # In the background: the transfer never waits for it.
            self._start_category_writes()
        return added

    async def _async_add_recipe_to_list(
        self,
        recipe_id: int,
        servings: int | None = None,
        *,
        day: date | None = None,
        before: list[dict[str, Any]] | None = None,
    ) -> int:
        """Restore missing ingredients of a recipe, then put it on the list.

        The recipe is read once (by the restore, else here); its ``yields``
        is the base for scaling the amounts to ``servings`` (None: the start
        value of the recipe). ``day`` and ``before`` are for the origin of
        the list entries (see :meth:`_remember_origin`).
        """
        recipe: Any = None
        if self.store.recipe_ingredients(recipe_id):
            async with self._restore_lock:
                memory = self.store.recipe_ingredients(recipe_id) or []
                result = await self.client.restore_recipe_items(recipe_id, memory)
            if result.get("missing"):
                raise KitchenOwlError(
                    "KitchenOwl did not take back the ingredients: "
                    + ", ".join(result["missing"])
                )
            recipe = result.get("recipe")
        if not isinstance(recipe, dict):
            recipe = await self.client.get_recipe(recipe_id)
        if servings is None:
            servings = start_servings(
                kitchenowl_module.yields_of(recipe.get("yields")),
                self.default_servings,
            )
        return await self._async_send_recipe_to_list(
            recipe_id, recipe, servings, day=day, before=before
        )

    async def _async_send_recipe_to_list(
        self,
        recipe_id: int,
        recipe: dict[str, Any],
        servings: int | None,
        *,
        day: date | None = None,
        before: list[dict[str, Any]] | None = None,
    ) -> int:
        """Put one recipe, as just read, on the list, scaled to ``servings``.

        The amount texts are scaled by :func:`.kitchenowl.shopping_items`
        (``shopping_items(recipe, servings)`` gives each item with its
        ``Scaled`` result, exactly as sent). Every way of a recipe to the
        list passes here, so the origin of the entries is remembered here.

        Under the lock of the list (1.0.0, stage 3): a change of an entry
        (``eatfresh/shopping/update`` and the others) never writes over an
        amount this transfer adds.
        """
        async with self._shop_writing():
            added = await self.client.add_recipe_to_shoppinglist(
                self.shoppinglist_id, recipe_id, recipe=recipe, servings=servings
            )
            self._remember_list_exact(recipe, servings)
            self._remember_origin(recipe_id, recipe, servings, day, before)
        self._queue_category_writes(recipe)
        return added

    @asynccontextmanager
    async def _shop_writing(self) -> AsyncIterator[None]:
        """Hold the lock of the list for a change and count it when it ends.

        A refresh of the list that read it while a change ran, or before a
        change ended, does not tidy EatFresh's marks with that read (see
        :meth:`async_shopping`).
        """
        async with self._shop_lock:
            try:
                yield
            finally:
                self._shop_changes += 1

    def _remember_origin(
        self,
        recipe_id: int,
        recipe: Mapping[str, Any],
        servings: int | None,
        day: date | None,
        before: list[dict[str, Any]] | None,
    ) -> None:
        """Remember that a recipe (on ``day``) put its items on the list.

        An item that was on the list before the transfer (``before``, the
        list as read then) without any origin gets a part without recipe
        first: it stays "free" as well. An item that was not on the list
        then but is still under "Done" is a new row: the parts of the bought
        entry go (not those of this transfer). Never raises: the transfer is
        done.
        """
        try:
            listed = {int(row["id"]) for row in before or ()}
            started = getattr(before, "started", None)
            bought = self.store.shop_done_ids() if started is not None else set()
            name = recipe.get("name")
            part = {
                "recipe_id": int(recipe_id),
                "name": " ".join(name.split()) if isinstance(name, str) else None,
                "date": day.isoformat() if day is not None else None,
            }
            for item, _scaled in kitchenowl_module.shopping_items(recipe, servings):
                item_id = int(item["id"])
                parts: list[dict[str, Any]] = []
                if item_id in listed and self.store.shop_origin(item_id) is None:
                    parts.append({"recipe_id": None, "name": None, "date": None})
                parts.append(part)
                fresh = item_id not in listed and item_id in bought
                self.store.async_add_shop_origin(
                    item_id, parts, drop_before=started if fresh else None
                )
        except Exception:
            _LOGGER.exception("Remembering the origin of the list entries failed")

    async def async_before_list_transfer(self) -> list[dict[str, Any]] | None:
        """Read the shopping list once before a transfer and tidy the store.

        Rows of the exact pack counts (``list_exact``) whose item left the
        list, that are older than 14 days or whose count no longer fits the
        list are dropped. If reading fails, all of them are forgotten.

        Entries surely in the Picnic cart for 3 days are taken off the list
        first (see :meth:`_async_take_off_cart`).

        Returns the rows as read (without the entries just taken off), or
        None when reading failed; ``started`` of the rows is when the read
        began. Never raises (only a cancel goes through): the transfer
        always goes on. More tidying before a transfer belongs here as well.

        Under the lock of the list (1.0.0, stage 3), so no change by
        EatFresh runs between the read and the tidying.
        """
        async with self._shop_writing():
            started = dt_util.utcnow()
            try:
                rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
                if not isinstance(rows, list):
                    raise TypeError(f"unexpected list: {type(rows).__name__}")
                rows = await self._async_take_off_cart(rows)
                self.store.async_prune_list_exact(rows)
                # The origin of entries that left the list goes (stage 3).
                self.store.async_prune_shop_origin(rows, started)
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Reading the list before a transfer failed: %r", err)
                self.store.async_clear_list_exact()
                return None
            return _ListBefore(rows, started)

    def _remember_list_exact(
        self, recipe: Mapping[str, Any], servings: int | None
    ) -> None:
        """Remember the exact pack counts of a recipe that just went on the list.

        Uses the same scaling as the transfer (``shopping_items``). Never
        raises: the transfer is done already.
        """
        try:
            for item, scaled in kitchenowl_module.shopping_items(recipe, servings):
                if scaled.packages:
                    self.store.async_add_list_exact(item["id"], scaled.packages)
        except Exception:
            _LOGGER.exception("Remembering the exact pack counts failed")

    # ----- Picnic -------------------------------------------------------

    async def async_shopping(
        self, hass: HomeAssistant, *, tidy: bool = True
    ) -> dict[str, Any]:
        """Return the shopping list with the remembered Picnic products.

        Reads only KitchenOwl and the store, never Picnic. Entries surely in
        the Picnic cart for 3 days are taken off the list first. Marks of
        entries that left the list are dropped, unclear ones after 3 days.

        An entry surely in the cart whose amount text changed since it was
        sent (a later transfer added to it) is open again: no ``sent_at``,
        and ``cart_hint`` is the amount text that went into the cart.

        0.5.0: each entry carries its group (``department``); the answer
        has all groups in order (``departments``), the entries ticked off in
        the last 3 days (``done``, newest first, none that is on the list)
        and ``done_days``. The categories of the household are read at most
        every few minutes, at the same time as the list; if that fails, the
        list still comes, with the names of :func:`department_name`.

        1.0.0, stage 3: with ``tidy`` False nothing is written to KitchenOwl
        (no entry of the cart leaves the list); only EatFresh's own marks
        are tidied. Each entry has ``from``, ``free``, ``group`` and
        ``buyer`` (see :meth:`_shop_item`); ``groups`` are the groups of
        "by recipe" in order (see :meth:`_shop_groups`).
        """
        started = dt_util.utcnow()
        changes = self._shop_changes
        categories_task = asyncio.ensure_future(self._async_categories())
        try:
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
        except BaseException:
            categories_task.cancel()
            raise
        categories = await categories_task
        if tidy:
            rows = await self._async_take_off_cart(rows)
        # A change of the list by EatFresh that ran during the read (an undo,
        # "back on the list", a transfer) may be missing in ``rows``: then
        # the marks are tidied by the next read, not by this one.
        prune = changes == self._shop_changes and not self._shop_lock.locked()
        if prune:
            self.store.async_prune_picnic_sent(
                (row["id"] for row in rows), _list_texts(rows)
            )
            self.store.async_prune_shop_origin(rows, started)
        status = picnic.async_status(hass)
        groups = ShopGroups(categories, rows, self.language)
        items = [self._shop_item(row, groups, status) for row in rows]
        on_list = {row["id"] for row in rows}
        done_entries = self.store.shop_done_entries()
        done = [
            {
                "item_id": item_id,
                "name": entry["name"],
                "description": entry["description"],
                "department": entry["department"],
                "at": entry["at"],
            }
            for item_id, entry in done_entries
            if item_id not in on_list
        ]
        # A choice "self or Picnic" lives while an entry of its group is on
        # the list or under "Done".
        keep = {item["group"] for item in items}
        keep.update(self._origin_view(item_id)[2] for item_id, _entry in done_entries)
        if prune:
            self.store.async_prune_shop_buyers(keep, started)
        return {
            "picnic": status,
            "items": items,
            "departments": groups.departments(),
            "done": done,
            "done_days": DONE_DAYS,
            "groups": self._shop_groups(items, status),
        }

    def _shop_item(
        self,
        row: Mapping[str, Any],
        groups: ShopGroups,
        status: Mapping[str, Any],
    ) -> dict[str, Any]:
        """Return one entry of the list as ``eatfresh/shopping`` gives it.

        The fields up to ``department`` are those of 0.5.0. 1.0.0, stage 3:
        ``from`` (the recipes whose ingredient EatFresh put on this entry,
        once per recipe and day, by day, without a day last), ``free`` (a
        part of it does not come from a recipe: a free entry, an entry that
        was on the list without origin, or no known origin at all),
        ``group`` (``recipe:<id>`` of the first of ``from``, else ``free``)
        and ``buyer`` (see :meth:`_buyer_of`).
        """
        name = row["name"]
        description = row.get("description") or ""
        product: dict[str, Any] | None = None
        small: dict[str, Any] | None = None
        amount = 1
        small_amount = 0
        rest: str | None = None
        exact = self.store.valid_list_exact(row["id"], description)
        if (stored := self.store.picnic_product(name)) is not None:
            product = _product_view(stored)
            stored_small = stored.get("small")
            small = _product_view(stored_small) if stored_small else None
            split = suggest_split(
                description,
                stored["unit_quantity"],
                exact_count=exact["exact"] if exact else None,
                small_unit_quantity=stored_small["unit_quantity"]
                if stored_small
                else None,
            )
            if stored["amount"]:
                # A remembered fixed count wins: no split, no proposal.
                amount = stored["amount"]
            else:
                amount, small_amount = split.amount, split.small_amount
                rest = split.rest
        sent = self.store.picnic_sent(row["id"])
        cart_hint: str | None = None
        if sent is not None and _changed_since_sent(sent, description):
            # The entry grew or changed after it went into the cart: it
            # is open again, with a hint of what is in the cart.
            cart_hint = sent["description"]
            sent = None
        if sent is not None:
            # Show what went into the cart (and what "undo" takes out).
            amount = sent["amount"]
            sent_small = sent.get("small")
            small = _sent_small_view(sent_small, small) if sent_small else None
            small_amount = sent_small["amount"] if sent_small else 0
        skip = self.store.is_picnic_skipped(name)
        origin, free, group = self._origin_view(row["id"])
        return {
            "item_id": row["id"],
            "name": name,
            "description": description,
            "product": product,
            "amount": amount,
            "skip": skip,
            "sent_at": sent["at"] if sent else None,
            "sent_uncertain": bool(sent and sent.get("uncertain")),
            "cart_hint": cart_hint,
            "rest": rest,
            "exact": _exact_text(exact, description),
            "small": small,
            "small_amount": small_amount,
            "department": groups.department_of(row, self.store.shop_department(name)),
            "from": origin,
            "free": free,
            "group": group,
            "buyer": self._buyer_of(group, skip, status),
        }

    def _origin_view(self, item_id: int) -> tuple[list[dict[str, Any]], bool, str]:
        """Return ``(from, free, group)`` of an entry (see :meth:`_shop_item`)."""
        entry = self.store.shop_origin(item_id)
        parts = entry["from"] if entry else []
        seen: dict[tuple[int, str | None], dict[str, Any]] = {}
        for part in parts:
            recipe_id = part["recipe_id"]
            if recipe_id is None:
                continue
            key = (recipe_id, part["date"])
            if key not in seen:
                seen[key] = {
                    "kitchenowl_id": recipe_id,
                    "name": part["name"],
                    "date": part["date"],
                    "_at": _parse_time(part["at"]),
                }
            elif part["name"]:
                seen[key]["name"] = part["name"]  # the name of the last transfer
        ordered = sorted(
            seen.values(),
            key=lambda item: (item["date"] is None, item["date"] or "", item["_at"]),
        )
        origin = [
            {"kitchenowl_id": p["kitchenowl_id"], "name": p["name"], "date": p["date"]}
            for p in ordered
        ]
        free = not origin or any(part["recipe_id"] is None for part in parts)
        group = f"recipe:{origin[0]['kitchenowl_id']}" if origin else "free"
        return origin, free, group

    def _buyer_of(self, group: str, skip: bool, status: Mapping[str, Any]) -> str:
        """Return ``self`` or ``picnic`` for an entry of a group.

        ``self`` for an ingredient never bought at Picnic, while Picnic is
        not set up, and without a choice for the group (the default).
        """
        if skip or status.get("reason_code") == picnic.CODE_NOT_SET_UP:
            return "self"
        return self.store.shop_buyer(group) or "self"

    def _shop_groups(
        self, items: list[dict[str, Any]], status: Mapping[str, Any]
    ) -> list[dict[str, Any]]:
        """Return the groups of "by recipe": ``{key, kitchenowl_id, name,
        dates, buyer, count}``.

        ``count`` is the open entries of the group (not surely in the Picnic
        cart); a group without one is left out. Recipes by their earliest
        day, recipes without a day after them, ``free`` last. ``dates`` are
        the days of the recipe over all entries of the list, ``name`` its
        name at the last transfer (the newest part of any entry).
        """
        counts: dict[str, int] = {}
        for item in items:
            if item["sent_at"] is not None and not item["sent_uncertain"]:
                continue
            counts[item["group"]] = counts.get(item["group"], 0) + 1
        dates: dict[int, set[str]] = {}
        names: dict[int, tuple[datetime, str]] = {}
        for item in items:
            for part in item["from"]:
                if part["date"]:
                    dates.setdefault(part["kitchenowl_id"], set()).add(part["date"])
            entry = self.store.shop_origin(item["item_id"])
            for part in entry["from"] if entry else ():
                if part["recipe_id"] is None or not part["name"]:
                    continue
                at = _parse_time(part["at"])
                known = names.get(part["recipe_id"])
                if known is None or at >= known[0]:
                    names[part["recipe_id"]] = (at, part["name"])
        result: list[dict[str, Any]] = []
        for key, count in counts.items():
            if key == "free":
                continue
            recipe_id = int(key.split(":", 1)[1])
            days = sorted(dates.get(recipe_id, ()))
            result.append(
                {
                    "key": key,
                    "kitchenowl_id": recipe_id,
                    "name": names[recipe_id][1] if recipe_id in names else None,
                    "dates": days,
                    "buyer": self._buyer_of(key, False, status),
                    "count": count,
                }
            )
        result.sort(
            key=lambda group: (
                not group["dates"],
                group["dates"][0] if group["dates"] else "",
                (group["name"] or "").casefold(),
                group["kitchenowl_id"],
            )
        )
        if "free" in counts:
            result.append(
                {
                    "key": "free",
                    "kitchenowl_id": None,
                    "name": None,
                    "dates": [],
                    "buyer": self._buyer_of("free", False, status),
                    "count": counts["free"],
                }
            )
        return result

    # ----- free entries, amount, remove, undo, "self or Picnic" (1.0.0) ----

    def _picnic_status(self) -> dict[str, Any]:
        """Return the Picnic status for an answer (Home Assistant's state)."""
        if self.hass is None:
            return {
                "available": False,
                "search": False,
                "reason": None,
                "reason_code": None,
            }
        return picnic.async_status(self.hass)

    async def _async_item_answer(
        self, rows: list[dict[str, Any]], item_id: int
    ) -> dict[str, Any] | None:
        """Return the entry of ``item_id`` as ``eatfresh/shopping`` gives it.

        None when it is not on the list ``rows`` (as just read).
        """
        row = next((row for row in rows if row["id"] == item_id), None)
        if row is None:
            return None
        groups = ShopGroups(await self._async_categories(), rows, self.language)
        return self._shop_item(row, groups, self._picnic_status())

    async def async_shopping_add(  # noqa: PLR0912, PLR0915
        self, text: Any, request_id: Any, user_id: str | None = None
    ) -> dict[str, Any]:
        """Put a typed entry on the list (S12), only after a tap.

        The text is read by :func:`.list_text.parse_list_text`; an empty
        name or a text over 120 characters is refused (``invalid_text``)
        before anything is asked. Under the lock of the list it is read
        first, and the name is looked up like KitchenOwl does (lower case,
        without spaces at the edges):

        - not on the list: ``add-item-by-name`` (finds an item of that name
          or creates one; it stays in KitchenOwl), ``added``;
        - on the list, both with an amount: ``recipeitems`` adds the amount
          up (never ``add-item-by-name``: it would do nothing), ``merged``;
        - on the list without an amount: the amount text is set, ``set``;
        - no amount typed: nothing is written, ``exists``.

        The list is read again for the answer (``kitchenowl_error`` if the
        entry is missing then). The same ``request_id`` (per user, one hour,
        at most 50) gives the first answer again and writes nothing; after a
        write that failed without a clear answer, the next try with the same
        id first checks whether it went through. A new item without a
        category gets one in the background, like after a transfer. Never
        calls Picnic.
        """
        if not isinstance(request_id, str) or not _REQUEST_ID.fullmatch(request_id):
            raise ShoppingEntryError(ERR_INVALID_FORMAT, self._text("request_id"))
        clean = clean_list_text(text) if isinstance(text, str) else ""
        if not clean or len(clean) > MAX_LIST_TEXT:
            raise ShoppingEntryError(ERR_INVALID_TEXT, self._text("invalid_text"))
        name, description = parse_list_text(clean)
        if not check_name(name):
            raise ShoppingEntryError(ERR_INVALID_TEXT, self._text("invalid_text"))
        async with self._shop_writing():
            if (answer := self.shop_requests.get(user_id, request_id)) is not None:
                return answer
            started = dt_util.utcnow()
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            row = _row_named(rows, name)
            before = None if row is None else row.get("description") or ""
            if row is None:
                status = "added"
            elif not description:
                status = "exists"
            elif before:
                status = "merged"
            else:
                status = "set"
            unsure = self.shop_requests.unsure(user_id, request_id)
            if unsure is not None and _went_through(unsure, row):
                # The first try went through: write nothing, answer as then.
                status, before = unsure["status"], unsure["before"]
                written = True
            else:
                written = status == "exists"
            item_id = row["id"] if row is not None else None
            if not written:
                # Until the answer is remembered, a new try with the same id
                # first looks whether this one went through (by the list).
                self.shop_requests.mark_unsure(
                    user_id,
                    request_id,
                    {"status": status, "before": before, "want": description},
                )
                try:
                    if status == "added":
                        created = await self.client.add_item_by_name(
                            self.shoppinglist_id, name, description
                        )
                        item_id = int(created["id"])
                    elif status == "merged":
                        assert row is not None
                        await self.client.add_item_to_shoppinglist(
                            self.shoppinglist_id, row["id"], row["name"], description
                        )
                    else:
                        assert row is not None
                        await self.client.set_list_item_description(
                            self.shoppinglist_id, row["id"], description
                        )
                except KitchenOwlError as err:
                    if unsure is None and kitchenowl_module.refused(err):
                        # A clear "no": nothing was written by this try.
                        self.shop_requests.forget_unsure(user_id, request_id)
                    raise
            if status != "exists":
                rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            after = (
                next((r for r in rows if r["id"] == item_id), None)
                if item_id is not None
                else None
            ) or _row_named(rows, name)
            if after is None:
                raise KitchenOwlError("The entry is not on the list after writing")
            item_id = after["id"]
            token: str | None = None
            if status != "exists":
                origin_before = self.store.shop_origin(item_id)
                # A new row ("added"): the origin of an entry bought before
                # (under "Done") does not count for it.
                self.store.async_add_shop_origin(
                    item_id,
                    [{"recipe_id": None, "name": None, "date": None}],
                    drop_before=started if status == "added" else None,
                )
                token = self.shop_undo.add(
                    shop_memory.ShopUndo(
                        kind="add",
                        item_id=item_id,
                        name=after["name"],
                        before=None if status == "added" else before,
                        after=after.get("description") or "",
                        origin=origin_before,
                    )
                )
                if (
                    status == "added"
                    and after.get("category") is None
                    and self.write_categories
                ):
                    # A new item: its category like after a transfer (4b).
                    self._category_queue.setdefault(item_id, after["name"])
                    self._start_category_writes()
            answer = {
                "status": status,
                "item": await self._async_item_answer(rows, item_id),
                "undo_token": token,
                "parsed": {"name": name, "description": description},
            }
            self.shop_requests.put(user_id, request_id, answer)
            return answer

    async def async_shopping_update(
        self, item_id: int, description: Any, expect: str | None = None
    ) -> dict[str, Any]:
        """Set the amount text of an entry on the list (S13), only after a tap.

        Only the amount text changes, never the name. The text is trimmed
        and written in KitchenOwl's form when it is only a number with a
        known unit (``3 l`` -> ``3l``); at most 60 characters, empty is
        allowed (``invalid_text``). Under the lock of the list it is read
        first: the entry must be on it (``not_on_list``; setting the text
        would put it back), and with ``expect`` its text must be that one
        (``entry_changed``, the text on the list in ``current``). The same
        text writes nothing (``undo_token`` None). Never calls Picnic.
        """
        if not isinstance(description, str):
            raise ShoppingEntryError(ERR_INVALID_TEXT, self._text("invalid_amount"))
        clean = clean_list_text(description)
        if len(clean) > MAX_LIST_AMOUNT:
            raise ShoppingEntryError(ERR_INVALID_TEXT, self._text("invalid_amount"))
        text = normalize_amount(clean)
        async with self._shop_writing():
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            row = next((row for row in rows if row["id"] == item_id), None)
            if row is None:
                raise ShoppingEntryError(ERR_NOT_ON_LIST, self._text("not_on_list"))
            current = row.get("description") or ""
            if expect is not None and expect != current:
                raise self._entry_changed(current)
            token: str | None = None
            if text != current:
                await self.client.set_list_item_description(
                    self.shoppinglist_id, item_id, text
                )
                rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
                after = next((row for row in rows if row["id"] == item_id), None)
                if after is None:
                    raise KitchenOwlError("The entry is not on the list after writing")
                token = self.shop_undo.add(
                    shop_memory.ShopUndo(
                        kind="update",
                        item_id=item_id,
                        name=after["name"],
                        before=current,
                        after=after.get("description") or "",
                    )
                )
            return {
                "item": await self._async_item_answer(rows, item_id),
                "undo_token": token,
            }

    async def async_shopping_remove(
        self, item_id: int, expect: str | None = None
    ) -> dict[str, Any]:
        """Take an entry off the list without "Done" (S14), only after a tap.

        Read first: the entry must be on the list (``not_on_list``) and,
        with ``expect``, have that amount text (``entry_changed``). Then the
        same ``DELETE`` as ticking off; the item and every recipe stay. Not
        remembered under "Done". The mark of the Picnic cart, the exact pack
        count and the origin of the entry go into the undo mark (the cart at
        Picnic stays as it is; Picnic is never called). The undo mark is
        made before the store is saved; if only saving fails, the answer is
        still the usual one with its ``undo_token`` (stage 4).
        """
        async with self._shop_writing():
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            row = next((row for row in rows if row["id"] == item_id), None)
            if row is None:
                raise ShoppingEntryError(ERR_NOT_ON_LIST, self._text("not_on_list"))
            current = row.get("description") or ""
            if expect is not None and expect != current:
                raise self._entry_changed(current)
            await self.client.remove_from_shoppinglist(self.shoppinglist_id, item_id)
            mark = self.store.picnic_sent(item_id)
            exact = self.store.list_exact(item_id)
            origin = self.store.async_pop_shop_origin(item_id)
            self.store.async_remove_picnic_sent(item_id)
            self.store.async_remove_list_exact(item_id)
            # The undo mark comes before saving: the entry is off the list
            # already, so a failed save must not leave it without a way back.
            token = self.shop_undo.add(
                shop_memory.ShopUndo(
                    kind="remove",
                    item_id=item_id,
                    name=row["name"],
                    before=current,
                    after=None,
                    origin=origin,
                    picnic=dict(mark) if mark is not None else None,
                    exact=dict(exact) if exact is not None else None,
                )
            )
            try:
                await self.store.async_save_now()
            except Exception:
                # Written already: the answer is the usual one with its undo
                # mark. The changes stay in memory and go to disk with the
                # next save.
                _LOGGER.exception("Saving after taking an entry off the list failed")
            return {"item_id": item_id, "undo_token": token}

    async def async_shopping_undo(  # noqa: PLR0912, PLR0915
        self, undo_token: Any
    ) -> dict[str, Any]:
        """Take back S12, S13 or S14 (S15), within 10 minutes, once.

        Under the lock of the list it is read first. A new entry goes off
        the list again (only while its text is the one after S12), an old
        text comes back (only while the text is the one after the change),
        a removed entry comes back with ``recipeitems`` (adds up if it is on
        the list again; ``item_gone`` when the item no longer exists). A
        changed entry gives ``entry_changed`` and nothing is written; the
        mark stays valid then. Origin, mark of the Picnic cart and exact
        pack count are as before. Never calls Picnic.
        """
        token = undo_token if isinstance(undo_token, str) else ""
        if self.shop_undo.get(token) is None:
            raise ShoppingEntryError(ERR_UNDO_EXPIRED, self._text("undo_expired"))
        async with self._shop_writing():
            mark = self.shop_undo.get(token)
            if mark is None:
                raise ShoppingEntryError(ERR_UNDO_EXPIRED, self._text("undo_expired"))
            item_id = mark.item_id
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            row = next((row for row in rows if row["id"] == item_id), None)
            current = None if row is None else row.get("description") or ""
            # ``unsure`` is set just before each write: should the write fail
            # without a clear answer, the next try sees by the list whether
            # it went through.
            if mark.after is not None and mark.before is None:
                # A new entry of S12: off the list again.
                if not (mark.unsure and row is None):
                    if current != mark.after:
                        raise self._entry_changed(current or "")
                    async with _unsure_write(mark):
                        await self.client.remove_from_shoppinglist(
                            self.shoppinglist_id, item_id
                        )
                self.store.async_set_shop_origin(item_id, mark.origin)
                self.store.async_remove_picnic_sent(item_id)
                self.store.async_remove_list_exact(item_id)
            elif mark.after is not None:
                # S13 or S12 on an entry that was there: the old text back.
                if not (mark.unsure and current == mark.before):
                    if current != mark.after:
                        raise self._entry_changed(current or "")
                    async with _unsure_write(mark):
                        await self.client.set_list_item_description(
                            self.shoppinglist_id, item_id, mark.before or ""
                        )
                if mark.kind == "add":
                    self.store.async_set_shop_origin(item_id, mark.origin)
            else:
                # S14: the entry back with its text (adds up if it is back).
                if not (mark.unsure and row is not None):
                    item = await self.client.get_item(item_id)
                    if item is None:
                        raise ShoppingEntryError(
                            ERR_ITEM_GONE, self._text("undo_item_gone")
                        )
                    async with _unsure_write(mark):
                        await self.client.add_item_to_shoppinglist(
                            self.shoppinglist_id,
                            item_id,
                            item.get("name") or mark.name,
                            mark.before or "",
                        )
                if mark.origin is not None:
                    self.store.async_set_shop_origin(item_id, mark.origin, merge=True)
                if mark.picnic is not None:
                    self._picnic_restore_mark(item_id, mark.picnic)
                if mark.exact is not None:
                    self.store.async_put_back_list_exact(item_id, mark.exact)
            self.shop_undo.drop(token)
            await self.store.async_save_now()
            item: dict[str, Any] | None = None
            if mark.after is None or mark.before is not None:
                try:
                    rows = await self.client.list_shoppinglist_items(
                        self.shoppinglist_id
                    )
                    item = await self._async_item_answer(rows, item_id)
                except KitchenOwlAuthError:
                    raise
                except KitchenOwlError as err:
                    # Written already: the panel reads the list again.
                    _LOGGER.debug("Reading the list after an undo failed: %s", err)
            return {"kind": mark.kind, "item": item}

    @callback
    def async_shopping_set_buyer(self, group: Any, buyer: Any) -> None:
        """Remember "self" or "picnic" for a group of the list (S16).

        Only in EatFresh: nothing goes to KitchenOwl or Picnic. A group that
        is not on the list right now is taken as well and dropped by the
        next read of the list.
        """
        try:
            self.store.async_set_shop_buyer(group, buyer)
        except ValueError:
            raise ShoppingEntryError(
                ERR_INVALID_FORMAT, self._text("invalid_group")
            ) from None

    def _entry_changed(self, current: str) -> ShoppingEntryError:
        """The amount text on the list is not the one the panel showed."""
        return ShoppingEntryError(
            ERR_ENTRY_CHANGED, self._text("entry_changed"), {"current": current}
        )

    # ----- ticking off, groups and categories (0.5.0) --------------------

    async def async_shopping_check(self, item_id: int) -> None:
        """Tick an entry off: take it off the KitchenOwl list now.

        The list is read first; only an entry on it is taken off, and its
        name and amount text are remembered as read (for "back on the
        list"). The item itself stays in KitchenOwl, and so does every
        recipe that uses it. A mark of the Picnic cart (sure or unclear) is
        dropped without any call to Picnic, and so is the exact pack count
        of the entry. Returns when KitchenOwl has written.
        """
        async with self._shop_writing():
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            row = next((row for row in rows if row["id"] == item_id), None)
            if row is None:
                raise ShoppingEntryError(ERR_NOT_ON_LIST, self._text("not_on_list"))
            groups = ShopGroups(self._cached_categories(), rows, self.language)
            department = groups.department_of(
                row, self.store.shop_department(row["name"])
            )
            await self.client.remove_from_shoppinglist(self.shoppinglist_id, item_id)
            self.store.async_set_shop_done(
                item_id, row["name"], row.get("description") or "", department
            )
            self.store.async_remove_picnic_sent(item_id)
            self.store.async_remove_list_exact(item_id)
            await self.store.async_save_now()

    async def async_shopping_uncheck(self, item_id: int) -> None:
        """Put an entry ticked off back on the list, with its remembered amount.

        Uses ``recipeitems``, which sums with an entry already on the list
        (the item may be back through a new recipe). The remembered entry is
        forgotten then. If the item is gone from KitchenOwl, the remembered
        entry stays and the error says so. Returns when KitchenOwl has
        written.

        One at a time (a lock), and the remembered entry leaves the store
        before anything is written: a second call at the same time finds
        nothing to put back (``not_done``), so the amount is written once.
        If writing fails (or is cancelled), the entry comes back.
        """
        async with self._shop_writing():
            done = self.store.async_pop_shop_done(item_id)
            if done is None:
                raise ShoppingEntryError(ERR_NOT_DONE, self._text("not_done"))
            try:
                item = await self.client.get_item(item_id)
                if item is None:
                    raise ShoppingEntryError(ERR_ITEM_GONE, self._text("item_gone"))
                await self.client.add_item_to_shoppinglist(
                    self.shoppinglist_id,
                    item_id,
                    item.get("name") or done["name"],
                    done["description"],
                )
            except BaseException:
                self.store.async_put_back_shop_done(item_id, done)
                raise
            # The entry is a new row of the list now (1.0.0, stage 3): its
            # origin stays, the next read takes the new row.
            self.store.async_forget_origin_row(item_id)
            await self.store.async_save_now()

    async def async_shopping_set_department(
        self, item_id: int, name: str, department: str
    ) -> None:
        """Put an ingredient into another group, now and for later.

        The choice is remembered per ingredient (by name) and wins over the
        category in KitchenOwl. With ``write_categories`` on, the category
        of the item in KitchenOwl is set as well (the user moved it, so an
        existing category is replaced): a missing category is created,
        "other" means no category. With the option off nothing is written
        to KitchenOwl.

        The list is read first: only an entry on it is moved, and its name
        is the one on the list (``name`` of the caller is not trusted).
        """
        rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
        row = next((row for row in rows if row["id"] == item_id), None)
        if row is None:
            raise ShoppingEntryError(ERR_NOT_ON_LIST, self._text("not_on_list"))
        name = str(row.get("name") or name)
        if department.startswith(FOREIGN_PREFIX):
            categories = await self._async_categories()
            if categories is None:
                raise KitchenOwlError("The categories of KitchenOwl could not be read")
            if int(department[len(FOREIGN_PREFIX) :]) not in {
                row["id"] for row in categories
            }:
                raise ShoppingEntryError(
                    ERR_UNKNOWN_DEPARTMENT, self._text("unknown_department")
                )
        elif department not in DEPARTMENTS:
            raise ShoppingEntryError(
                ERR_UNKNOWN_DEPARTMENT, self._text("unknown_department")
            )
        if self.write_categories:
            category_id = await self._async_category_id(department)
            await self.client.set_item_category(item_id, category_id)
        self.store.async_set_shop_department(name, department)

    def _text(self, key: str) -> str:
        """Return a message for the panel in the language of Home Assistant."""
        german, english = _SHOP_TEXTS[key]
        return german if self.language[:2] == "de" else english

    def _cached_categories(self) -> list[dict[str, Any]] | None:
        """Return the categories of the household as last read, if fresh."""
        if self._categories is None:
            return None
        when, rows = self._categories
        if time.monotonic() - when > CATEGORY_CACHE_TTL.total_seconds():
            return None
        return rows

    async def _async_categories(
        self, *, fresh: bool = False
    ) -> list[dict[str, Any]] | None:
        """Return the categories of the household, None if reading failed.

        Read again after a few minutes (or with ``fresh``). Never raises,
        only a cancel goes through.
        """
        if not fresh and (cached := self._cached_categories()) is not None:
            return cached
        try:
            rows = await self.client.list_categories(self.household_id)
            if not isinstance(rows, list):
                raise TypeError(f"unexpected categories: {type(rows).__name__}")
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Reading the categories of KitchenOwl failed: %r", err)
            return None
        self._categories = (time.monotonic(), rows)
        return rows

    async def _async_category_id(self, department: str) -> int | None:
        """Return the KitchenOwl category of a group, created when missing.

        "other" has none (None). A foreign group is its own category. For
        the others the categories of the household are searched (by
        ``default_key``, then by name), read again when the last read has
        none, and only then one is created, with the name of
        :func:`department_name` in the language of Home Assistant. One at a
        time, so the same category is never created twice.
        """
        if department == OTHER:
            return None
        if department.startswith(FOREIGN_PREFIX):
            return int(department[len(FOREIGN_PREFIX) :])
        async with self._category_lock:
            cached = self._cached_categories()
            if cached is not None and (found := find_category(cached, department)):
                return found["id"]
            rows = await self.client.list_categories(self.household_id)
            if not isinstance(rows, list):
                raise KitchenOwlError("Unexpected categories from KitchenOwl")
            self._categories = (time.monotonic(), rows)
            if found := find_category(rows, department):
                return found["id"]
            created = await self.client.create_category(
                self.household_id, department_name(department, self.language)
            )
            # The household has one more category: read it again next time.
            self._categories = None
            _LOGGER.info("Created the category %s in KitchenOwl", created.get("name"))
            return int(created["id"])

    def _queue_category_writes(self, recipe: Mapping[str, Any]) -> None:
        """Remember the items of a recipe that just went on the list.

        Their category is written in the background after the transfer (at
        most ``MAX_CATEGORY_WRITES`` items). Nothing with the option off.
        """
        if not self.write_categories:
            return
        try:
            for item, _scaled in kitchenowl_module.shopping_items(recipe, None):
                if len(self._category_queue) >= MAX_CATEGORY_WRITES:
                    break
                self._category_queue.setdefault(int(item["id"]), item["name"])
        except Exception:
            _LOGGER.exception("Remembering the items for their categories failed")

    @callback
    def _start_category_writes(self) -> None:
        """Start writing the categories of the queued items, in the background.

        A task of the config entry: it ends when the entry is unloaded. One
        at a time; a running one takes new items as well.
        """
        if not self._category_queue or not self.write_categories:
            self._category_queue.clear()
            return
        if self._category_task is not None and not self._category_task.done():
            return
        entry = self.config_entry
        if entry is None or self.hass is None:
            self._category_queue.clear()
            return
        self._category_task = entry.async_create_background_task(
            self.hass, self._async_write_categories(), "eatfresh_write_categories"
        )

    async def _async_write_categories(self) -> None:
        """Write the category of each queued item that has none in KitchenOwl.

        The list is read once per batch; an item that already has a
        category (or left the list) is never touched. The group is the own
        choice of the user, else :func:`classify`; "other" is not written.
        One item after the other; an error goes to the log only.
        """
        while self._category_queue:
            batch = dict(self._category_queue)
            self._category_queue.clear()
            try:
                rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Writing categories to KitchenOwl failed: %s", err)
                continue
            by_id = {row["id"]: row for row in rows}
            for item_id in batch:
                row = by_id.get(item_id)
                if row is None or row.get("category") is not None:
                    continue
                department = self.store.shop_department(row["name"]) or classify(
                    row["name"]
                )
                if department == OTHER or not self.write_categories:
                    continue
                try:
                    category_id = await self._async_category_id(department)
                    if category_id is not None:
                        await self.client.set_item_category(item_id, category_id)
                except Exception as err:  # noqa: BLE001
                    _LOGGER.warning(
                        "Writing the category of %s to KitchenOwl failed: %s",
                        row["name"],
                        err,
                    )

    async def _async_take_off_cart(
        self, rows: list[dict[str, Any]]
    ) -> list[dict[str, Any]]:
        """Take entries surely in the Picnic cart for 3 days off the list.

        Only those due (see :meth:`FavoritesStore.due_cart_marks`), one
        after the other, never an unclear one, and only while the amount
        text on the list is still the one sent. An error goes to the log
        only: the entry and its mark stay, and the next time tries again.
        Skipped while a transfer to Picnic or another run is going on.
        Returns the rows without the entries taken off. Never raises, only
        a cancel goes through.
        """
        if self._picnic_lock.locked() or self._takeoff_lock.locked():
            return rows
        try:
            due = self.store.due_cart_marks(_list_texts(rows))
        except Exception:
            _LOGGER.exception("Finding old entries of the Picnic cart failed")
            return rows
        if not due:
            return rows
        gone: set[int] = set()
        async with self._takeoff_lock:
            for item_id in due:
                try:
                    await self.client.remove_from_shoppinglist(
                        self.shoppinglist_id, item_id
                    )
                except Exception as err:  # noqa: BLE001
                    _LOGGER.warning(
                        "Taking an entry of the Picnic cart off the list failed: %s",
                        err,
                    )
                    continue
                gone.add(item_id)
                self.store.async_remove_picnic_sent(item_id)
                self.store.async_remove_list_exact(item_id)
        if gone:
            await self.store.async_save_now()
        return [row for row in rows if row["id"] not in gone]

    async def async_picnic_send(
        self, hass: HomeAssistant, wanted: list[dict[str, Any]]
    ) -> dict[str, list[dict[str, Any]]]:
        """Put products into the Picnic cart, one entry after the other.

        Only entries that are on the shopping list and not marked as sent
        yet are sent. An entry only counts as sent when the cart in Picnic's
        answer shows the product with the pieces expected.

        Before the first product goes in, the cart is read once
        (``get_cart``), so the pieces before are known for every product.
        If that read fails or its answer is unreadable, the run does not
        start (``PicnicError``, nothing marked, nothing sent). After it only
        the answers of the single calls count.

        The run stops at the first error of any kind: no further call to
        Picnic. The entries after it are reported as ``not_tried``.

        Before each call the entry is marked as "maybe sent" and saved at
        once; the answer turns the mark into "sent", removes it (surely not
        in the cart) or leaves it (maybe in the cart: never sent again by
        itself; the user checks the Picnic app and clears the mark).

        Each failed entry carries a ``code`` (translated by the panel) and an
        English ``message`` as a fallback.

        0.5.0: an entry may carry ``small_amount`` pieces of the smaller
        product remembered for its ingredient (never one from the request;
        without one ``small_amount`` is ignored). It goes in after the main
        product, with the same marks and checks, and is not tried after an
        error of the main product. Main product in, smaller one not: the
        entry is in ``sent`` (``small_amount`` 0) and in ``failed``. With
        ``amount`` 0 only the smaller product goes in.
        """
        if self._picnic_lock.locked():
            raise picnic.PicnicError(MSG_PICNIC_BUSY, CODE_PICNIC_BUSY)
        async with self._picnic_lock:
            picnic.require_available(hass)
            rows = await self.client.list_shoppinglist_items(self.shoppinglist_id)
            names = {row["id"]: row["name"] for row in rows}
            texts = _list_texts(rows)
            on_list = set(names)
            self.store.async_prune_picnic_sent(on_list)
            sent: list[dict[str, Any]] = []
            failed: list[dict[str, Any]] = []
            seen: set[int] = set()
            stopped = False
            # The cart as read at the start, then of Picnic's last answer.
            cart: dict[str, int | None] | None = None

            def fail(item_id: int, code: str, message: str) -> None:
                failed.append({"item_id": item_id, "code": code, "message": message})

            for item in wanted:
                item_id = item["item_id"]
                product_id = item["product_id"]
                amount = int(item["amount"])
                small_amount = int(item.get("small_amount") or 0)
                if stopped:
                    fail(item_id, CODE_PICNIC_NOT_TRIED, MSG_PICNIC_NOT_TRIED)
                    continue
                if item_id in seen:
                    fail(item_id, CODE_PICNIC_TWICE, MSG_PICNIC_TWICE)
                    continue
                seen.add(item_id)
                if item_id not in on_list:
                    fail(item_id, CODE_PICNIC_NOT_ON_LIST, MSG_PICNIC_NOT_ON_LIST)
                    continue
                # A mark whose amount text changed since it was sent counts
                # as open (the entry grew): it may go again, and the old
                # mark comes back if nothing goes in.
                before = self.store.picnic_sent(item_id)
                if before is not None and not _changed_since_sent(
                    before, texts[item_id]
                ):
                    fail(item_id, CODE_PICNIC_SENT, MSG_PICNIC_SENT)
                    continue
                text = texts[item_id]
                # The smaller product always comes from the store, never
                # from the request. Without one, ``small_amount`` is ignored.
                stored_small = self.store.picnic_small(names[item_id])
                small_mark: dict[str, Any] | None = (
                    {**stored_small, "amount": small_amount}
                    if stored_small is not None and small_amount >= 1
                    else None
                )
                if amount < 1 and small_mark is None:
                    # Only a smaller product was asked for, and none is
                    # remembered (any more): nothing to put in.
                    fail(item_id, picnic.CODE_ERROR, MSG_PICNIC_NO_SMALL)
                    continue
                if cart is None:
                    # Once per run, only when something goes in: without the
                    # cart before, the run does not start (the error goes
                    # to the caller, nothing is marked).
                    cart = await picnic.async_cart(hass)
                main_in = False
                if amount >= 1:
                    # Marked as "maybe" on disk before the call: should Home
                    # Assistant stop during the call, it is never sent twice.
                    self.store.async_set_picnic_sent(
                        item_id, product_id, amount, uncertain=True, description=text
                    )
                    await self.store.async_save_now()
                    outcome, code, message, cart = await self._picnic_put(
                        hass, product_id, amount, cart
                    )
                    if outcome == _PUT_IN:
                        self.store.async_set_picnic_sent(
                            item_id, product_id, amount, description=text
                        )
                        main_in = True
                    else:
                        stopped = True
                        if outcome == _PUT_NOT:
                            # Surely not in the cart: it can go again on purpose.
                            self._picnic_restore_mark(item_id, before)
                        fail(item_id, code, message)
                        await self.store.async_save_now()
                        # The smaller product is not tried after an error.
                        continue
                if small_mark is not None:
                    self.store.async_set_picnic_sent(
                        item_id,
                        product_id,
                        amount,
                        uncertain=True,
                        small=small_mark,
                        description=text,
                    )
                    await self.store.async_save_now()
                    outcome, code, message, cart = await self._picnic_put(
                        hass, small_mark["product_id"], small_amount, cart
                    )
                    if outcome == _PUT_IN:
                        self.store.async_set_picnic_sent(
                            item_id,
                            product_id,
                            amount,
                            small=small_mark,
                            description=text,
                        )
                    else:
                        stopped = True
                        if outcome == _PUT_NOT:
                            if main_in:
                                # Only the main product is in the cart.
                                self.store.async_set_picnic_sent(
                                    item_id, product_id, amount, description=text
                                )
                            else:
                                self._picnic_restore_mark(item_id, before)
                        # "Maybe": the mark stays uncertain with both products.
                        fail(item_id, code, message)
                        small_amount = 0
                        if not main_in:
                            await self.store.async_save_now()
                            continue
                sent.append(
                    {
                        "item_id": item_id,
                        "product_id": product_id,
                        "amount": amount,
                        "small_amount": small_amount if small_mark else 0,
                    }
                )
                await self.store.async_save_now()
            # Let the Picnic integration read its cart once, but never after a
            # stop: that would be one more call to a Picnic that just failed.
            if sent and not stopped:
                await picnic.async_refresh(hass)
        return {"sent": sent, "failed": failed}

    async def async_picnic_undo(
        self, hass: HomeAssistant, item_id: int, remove: bool = True
    ) -> None:
        """Take what EatFresh put into the cart for an entry out again.

        Only for an entry surely in the cart, and only the pieces EatFresh
        put in. With ``remove`` False only the mark goes (no call to
        Picnic): for an entry that is "maybe sent" and turned out not to be
        in the cart. A "maybe sent" entry is never taken out.

        Taking out reads the cart first and compares it with the answer.
        If the answer is unclear or the pieces did not drop as expected, the
        pieces may be out already: the entry becomes "maybe sent", so it is
        never taken out a second time. The same if the cart has fewer
        pieces than EatFresh put in (nothing is taken out then).
        """
        if self._picnic_lock.locked():
            raise picnic.PicnicError(MSG_PICNIC_BUSY, CODE_PICNIC_BUSY)
        async with self._picnic_lock:
            mark = self.store.picnic_sent(item_id)
            if mark is None:
                raise picnic.PicnicNothingToUndo(MSG_PICNIC_NOTHING_TO_UNDO)
            if not remove:
                self.store.async_remove_picnic_sent(item_id)
                await self.store.async_save_now()
                return
            if mark.get("uncertain"):
                raise picnic.PicnicError(
                    MSG_PICNIC_MAYBE_NO_UNDO, CODE_PICNIC_MAYBE_NO_UNDO
                )
            small = mark.get("small")
            if mark["amount"] >= 1:
                await self._picnic_take_out(
                    hass, item_id, mark, mark["product_id"], mark["amount"]
                )
                if small is not None:
                    # The main product is out: the mark keeps only the
                    # smaller one, so a second "undo" never takes the main
                    # product out again.
                    self.store.async_set_picnic_sent(
                        item_id,
                        mark["product_id"],
                        0,
                        small=small,
                        at=mark["at"],
                        description=mark.get("description"),
                    )
                    await self.store.async_save_now()
                    mark = self.store.picnic_sent(item_id) or mark
            if small is not None:
                await self._picnic_take_out(
                    hass, item_id, mark, small["product_id"], small["amount"]
                )
            self.store.async_remove_picnic_sent(item_id)
            await self.store.async_save_now()
            await picnic.async_refresh(hass)

    async def _picnic_take_out(
        self,
        hass: HomeAssistant,
        item_id: int,
        mark: Mapping[str, Any],
        product_id: str,
        amount: int,
    ) -> None:
        """Take one product of a mark out of the cart (see ``async_picnic_undo``).

        If the pieces may be out already, the mark becomes "maybe sent" (it
        is never taken out a second time), and the error goes on.
        """
        try:
            await picnic.async_remove(hass, product_id, amount)
        except picnic.PicnicError as err:
            if not err.nothing_done or isinstance(err, picnic.PicnicCartChanged):
                self._picnic_mark_unclear(item_id, mark)
                await self.store.async_save_now()
            raise
        except Exception:
            self._picnic_mark_unclear(item_id, mark)
            await self.store.async_save_now()
            raise

    async def _picnic_put(
        self,
        hass: HomeAssistant,
        product_id: str,
        amount: int,
        cart: dict[str, int | None],
    ) -> tuple[str, str, str, dict[str, int | None]]:
        """Put one product into the cart: ``(outcome, code, message, cart)``.

        ``outcome`` is ``_PUT_IN`` (in the cart, ``cart`` is Picnic's answer),
        ``_PUT_NOT`` (surely not in the cart) or ``_PUT_MAYBE`` (it may be in
        the cart). ``code`` and ``message`` describe the failure.
        """
        try:
            answer = await picnic.async_add(hass, product_id, amount, cart)
        except picnic.PicnicError as err:
            if err.nothing_done:
                return _PUT_NOT, err.code, str(err), cart
            if isinstance(err, picnic.PicnicTimeout):
                return _PUT_MAYBE, CODE_PICNIC_MAYBE_SENT, MSG_PICNIC_MAYBE_SENT, cart
            return _PUT_MAYBE, CODE_PICNIC_MAYBE_SENT, MSG_PICNIC_UNCLEAR, cart
        except Exception:
            # Unexpected: it may have gone through. Keep "maybe", stop.
            _LOGGER.exception("Putting a product into the Picnic cart failed")
            return _PUT_MAYBE, CODE_PICNIC_MAYBE_SENT, MSG_PICNIC_UNCLEAR, cart
        return _PUT_IN, "", "", answer

    def _picnic_mark_unclear(self, item_id: int, mark: Mapping[str, Any]) -> None:
        """Turn a mark into "maybe sent" (it may be out of the cart already)."""
        self.store.async_set_picnic_sent(
            item_id,
            mark["product_id"],
            mark["amount"],
            uncertain=True,
            small=mark.get("small"),
            description=mark.get("description"),
        )

    def _picnic_restore_mark(
        self, item_id: int, before: Mapping[str, Any] | None
    ) -> None:
        """Nothing went in: put the mark from before the run back, else none.

        ``before`` is a mark whose amount text had changed (the entry was
        open again); it keeps telling what is in the cart from earlier.
        """
        if before is None:
            self.store.async_remove_picnic_sent(item_id)
            return
        self.store.async_set_picnic_sent(
            item_id,
            before["product_id"],
            before["amount"],
            uncertain=bool(before.get("uncertain")),
            small=before.get("small"),
            at=before["at"],
            description=before.get("description"),
        )


FOREIGN_PREFIX = "ko:"


class PlannerEntryError(ShoppingEntryError):
    """A meal plan entry cannot be changed, or got lost while changing it.

    ``code`` is the WebSocket error code (the panel shows the message).
    """


# Request id of a free entry (S12): 8 to 64 letters, digits or dashes.
_REQUEST_ID = re.compile(r"[A-Za-z0-9-]{8,64}")


def _row_named(
    rows: Iterable[Mapping[str, Any]], name: str
) -> Mapping[str, Any] | None:
    """Return the row of the list with this name, as KitchenOwl compares.

    KitchenOwl looks an item up by its name in lower case without spaces
    at the edges (measured 2.12.2026).
    """
    wanted = name.strip().lower()
    return next(
        (row for row in rows if str(row.get("name") or "").strip().lower() == wanted),
        None,
    )


def _went_through(unsure: Mapping[str, Any], row: Mapping[str, Any] | None) -> bool:
    """True when the list shows that an unsure write of S12 happened.

    ``before`` is what the list showed before the first try: None when the
    name was not on the list, else its amount text. A text that was set
    (``set``) must be the one typed (``want``); an amount added up
    (``merged``) can only be seen as a text other than before.
    """
    if row is None:
        return False
    if unsure.get("before") is None:
        return True
    text = row.get("description") or ""
    if unsure.get("status") == "set" and "want" in unsure:
        return text == unsure["want"]
    return text != unsure["before"]


class _ListBefore(list):  # type: ignore[type-arg]
    """The list as read before a transfer, with the time the read began."""

    def __init__(self, rows: Iterable[dict[str, Any]], started: datetime) -> None:
        super().__init__(rows)
        self.started = started


@asynccontextmanager
async def _unsure_write(mark: shop_memory.ShopUndo) -> AsyncIterator[None]:
    """Mark an undo as unsure while it writes (S15).

    Should the write fail without a clear answer, the next try sees by the
    list whether it went through. A clear "no" of KitchenOwl (HTTP 4xx)
    wrote nothing: the mark is as before then.
    """
    was = mark.unsure
    mark.unsure = True
    try:
        yield
    except KitchenOwlError as err:
        if kitchenowl_module.refused(err):
            mark.unsure = was
        raise


def _parse_time(value: str) -> datetime:
    """Return an ISO time for sorting (unreadable ones first)."""
    when = dt_util.parse_datetime(value) if isinstance(value, str) else None
    if when is None:
        return datetime.min.replace(tzinfo=dt_util.UTC)
    if when.tzinfo is None:
        when = when.replace(tzinfo=dt_util.UTC)
    return when


def _list_texts(rows: Iterable[Mapping[str, Any]]) -> dict[int, str]:
    """Return the amount text of each row of the list, by item id."""
    return {int(row["id"]): str(row.get("description") or "") for row in rows}


def _changed_since_sent(mark: Mapping[str, Any], description: str) -> bool:
    """True for a mark surely in the cart whose amount text changed since.

    An unclear mark keeps its state (it is never sent again by itself).
    """
    return not mark.get("uncertain") and cart_text_changed(mark, description)


# Messages of ShoppingEntryError: (German, English).
_SHOP_TEXTS: dict[str, tuple[str, str]] = {
    "not_on_list": (
        "Der Eintrag steht nicht mehr auf der Einkaufsliste.",
        "The entry is no longer on the shopping list.",
    ),
    "not_done": (
        "Dieser Eintrag ist nicht unter „Erledigt“.",
        "This entry is not under “Done”.",
    ),
    "item_gone": (
        "Den Artikel gibt es in KitchenOwl nicht mehr. "
        "Er bleibt unter „Erledigt“, bis die Zeit um ist.",
        "The item no longer exists in KitchenOwl. "
        "It stays under “Done” until its time is up.",
    ),
    "unknown_department": (
        "Diese Kategorie gibt es nicht.",
        "This category does not exist.",
    ),
    "unscheduled_entry": (
        "Dieses Rezept steht zusätzlich ohne Tag im Wochenplan. KitchenOwl "
        "würde diesen Eintrag beim Ändern der Portionen entfernen. Plane das "
        "Rezept ohne Tag zuerst an einem Tag ein oder nimm es heraus.",
        "This recipe is in the meal plan without a day as well. KitchenOwl "
        "would remove that entry when the servings change. Plan the recipe "
        "without a day on a day first, or take it out.",
    ),
    "plan_entry_lost": (
        "Die Portionen ließen sich nicht ändern, und der Eintrag fehlt jetzt "
        "im Wochenplan. Plane das Rezept an diesem Tag bitte neu ein.",
        "The servings could not be changed, and the entry is now missing "
        "from the meal plan. Please plan the recipe on this day again.",
    ),
    "already_planned": (
        "Dieses Rezept steht an diesem Tag schon im Wochenplan.",
        "This recipe is already in the meal plan on this day.",
    ),
    "move_unscheduled_entry": (
        "Dieses Rezept steht zusätzlich ohne Tag im Wochenplan. KitchenOwl "
        "würde diesen Eintrag beim Verschieben entfernen. Plane das Rezept "
        "ohne Tag zuerst an einem Tag ein oder nimm es heraus.",
        "This recipe is in the meal plan without a day as well. KitchenOwl "
        "would remove that entry when moving. Plan the recipe without a day "
        "on a day first, or take it out.",
    ),
    "request_id": (
        "Die Kennung der Anfrage ist ungültig.",
        "The request id is not valid.",
    ),
    "invalid_text": (
        "Gib einen Namen mit höchstens 120 Zeichen ein.",
        "Enter a name of at most 120 characters.",
    ),
    "invalid_amount": (
        "Die Menge hat höchstens 60 Zeichen.",
        "The amount has at most 60 characters.",
    ),
    "entry_changed": (
        "Der Eintrag wurde inzwischen geändert.",
        "The entry was changed in the meantime.",
    ),
    "undo_expired": (
        "Rückgängig geht nicht mehr.",
        "Undo is no longer possible.",
    ),
    "undo_item_gone": (
        "Den Artikel gibt es nicht mehr.",
        "The item no longer exists.",
    ),
    "invalid_group": (
        "Diese Gruppe gibt es nicht.",
        "This group does not exist.",
    ),
    "move_entry_lost": (
        "Das Verschieben hat nicht geklappt, und der Eintrag fehlt jetzt im "
        "Wochenplan. Plane das Rezept bitte neu ein.",
        "The move did not work, and the entry is now missing from the meal "
        "plan. Please plan the recipe again.",
    ),
}


def _plan_entry(
    entries: Iterable[Mapping[str, Any]], kitchenowl_id: int, day: date
) -> Mapping[str, Any] | None:
    """Return the entry of a recipe on a day of the meal plan, if any."""
    return next(
        (
            item
            for item in entries
            if item.get("recipe_id") == kitchenowl_id and planner_date(item) == day
        ),
        None,
    )


def category_department(category: Mapping[str, Any] | None) -> str | None:
    """Return the group of a KitchenOwl category, None without one.

    By ``default_key``, else by name (:func:`match_category_name`), else
    the category is a group of its own (``ko:<id>``).
    """
    if not category:
        return None
    key = category.get("default_key")
    if isinstance(key, str) and key in KITCHENOWL_DEFAULT_KEYS:
        return KITCHENOWL_DEFAULT_KEYS[key]
    if by_name := match_category_name(category.get("name") or ""):
        return by_name
    return f"{FOREIGN_PREFIX}{int(category['id'])}"


def find_category(
    categories: Iterable[Mapping[str, Any]], department: str
) -> Mapping[str, Any] | None:
    """Return the category of the household for a group, or None.

    First one with the matching ``default_key``, then one whose name
    matches (in the order of KitchenOwl).
    """
    rows = list(categories)
    for row in rows:
        key = row.get("default_key")
        if isinstance(key, str) and KITCHENOWL_DEFAULT_KEYS.get(key) == department:
            return row
    for row in rows:
        if match_category_name(row.get("name") or "") == department:
            return row
    return None


class ShopGroups:
    """The groups of the shopping list for one answer.

    Built from the categories of the household (None when they could not
    be read) and the categories the rows of the list carry.
    """

    def __init__(
        self,
        categories: list[dict[str, Any]] | None,
        rows: Iterable[Mapping[str, Any]],
        language: str,
    ) -> None:
        self._language = language
        known: dict[int, Mapping[str, Any]] = {}
        for row in categories or ():
            known.setdefault(int(row["id"]), row)
        for row in rows:
            category = row.get("category")
            if isinstance(category, Mapping) and "id" in category:
                current = known.get(int(category["id"]))
                if current is None or (
                    not current.get("name") and category.get("name")
                ):
                    known[int(category["id"])] = category
        self._known = known

    def department_of(self, row: Mapping[str, Any], own: str | None) -> str:
        """Return the group of a list row.

        The own choice of the user (if it is still a group), else the
        category in KitchenOwl, else :func:`classify` of the name.
        """
        if own in DEPARTMENTS:
            return own
        if own and own.startswith(FOREIGN_PREFIX):
            try:
                if int(own[len(FOREIGN_PREFIX) :]) in self._known:
                    return own
            except ValueError:
                pass
        category = row.get("category")
        if isinstance(category, Mapping) and "id" in category:
            department = category_department(
                self._known.get(int(category["id"]), category)
            )
            if department:
                return department
        return classify(str(row.get("name") or ""))

    def departments(self) -> list[dict[str, str]]:
        """Return all groups in shop order, foreign ones before "other".

        The name is that of the matching KitchenOwl category when there is
        one, else :func:`department_name` in the language of Home Assistant.
        """
        categories = list(self._known.values())
        result: list[dict[str, str]] = []
        for key in DEPARTMENTS:
            if key == OTHER:
                continue
            found = find_category(categories, key)
            name = (found.get("name") if found else None) or department_name(
                key, self._language
            )
            result.append({"key": key, "name": name})
        for category in categories:
            department = category_department(category)
            if department and department.startswith(FOREIGN_PREFIX):
                result.append(
                    {
                        "key": department,
                        "name": category.get("name")
                        or department_name(OTHER, self._language),
                    }
                )
        result.append({"key": OTHER, "name": department_name(OTHER, self._language)})
        return result


def _product_view(stored: Mapping[str, Any]) -> dict[str, Any]:
    """Return a remembered Picnic product as the panel gets it."""
    return {
        "id": stored["product_id"],
        "name": stored["name"],
        "unit_quantity": stored.get("unit_quantity"),
        "price": stored.get("price"),
    }


def _sent_small_view(
    sent_small: Mapping[str, Any], remembered: Mapping[str, Any] | None
) -> dict[str, Any]:
    """Return the smaller product in the cart as the panel gets it.

    Name, pack and price are those sent; an old mark without them takes them
    from the remembered smaller product of the same id, else the id.
    """
    same = (
        remembered
        if remembered and remembered["id"] == sent_small["product_id"]
        else {}
    )
    return {
        "id": sent_small["product_id"],
        "name": sent_small.get("name") or same.get("name") or sent_small["product_id"],
        "unit_quantity": sent_small.get("unit_quantity", same.get("unit_quantity")),
        "price": sent_small.get("price", same.get("price")),
    }


def _exact_text(row: Mapping[str, Any] | None, description: str) -> str | None:
    """Return the exact pack count of a list entry ("1.5"), None if whole.

    None as well without a valid row, or when the number on the list (parts
    of the unit of the row, as read by :func:`scale_description`) is the
    exact number: "1.5 Dose" on the list needs no "calculated 1.5". Numbers
    are compared, not texts.
    """
    if row is None or abs(row["exact"] - row["count"]) <= 0.01:
        return None
    try:
        written = sum(
            exact
            for unit, _count, exact in scale_description(
                description or "", None, None
            ).packages
            if unit == row["unit"]
        )
    except Exception:  # noqa: BLE001
        _LOGGER.debug("Reading the amount %r failed", description)
        return None
    if abs(written - row["exact"]) <= 0.01:
        return None
    return f"{row['exact']:.2f}".rstrip("0").rstrip(".")


_PUT_IN = "in"
_PUT_NOT = "not"
_PUT_MAYBE = "maybe"


MSG_PICNIC_BUSY = "A transfer to Picnic is running already"
MSG_PICNIC_TWICE = "The entry is in the request twice"
MSG_PICNIC_NOT_ON_LIST = "The entry is no longer on the shopping list"
MSG_PICNIC_SENT = "The entry is in the Picnic cart already"
MSG_PICNIC_MAYBE_SENT = (
    "Picnic did not answer in time; the product may be in the cart anyway. "
    "Please check the Picnic app"
)
MSG_PICNIC_UNCLEAR = (
    "Picnic's answer does not show whether the product is in the cart; "
    "it may be in the cart. Please check the Picnic app"
)
MSG_PICNIC_NOT_TRIED = "Not sent: the transfer stopped at an error before"
MSG_PICNIC_NOTHING_TO_UNDO = "Nothing to undo for this entry"
MSG_PICNIC_NO_SMALL = "No smaller product is remembered for this ingredient"
MSG_PICNIC_MAYBE_NO_UNDO = (
    "EatFresh takes nothing out for an entry that is maybe in the cart; "
    "please check the Picnic app"
)
# Codes of these messages (the panel translates them).
CODE_PICNIC_BUSY = "busy"
CODE_PICNIC_TWICE = "twice"
CODE_PICNIC_NOT_ON_LIST = "not_on_list"
CODE_PICNIC_SENT = "already_sent"
CODE_PICNIC_MAYBE_SENT = "maybe_sent"
CODE_PICNIC_NOT_TRIED = "not_tried"
CODE_PICNIC_MAYBE_NO_UNDO = "maybe_no_undo"


def search_error_code(err: BaseException) -> str:
    """Return the code of a failed source of a search (1.0.0, stage 2).

    The same as the WebSocket error code of the error: ``source_blocked``,
    ``not_found`` or ``source_error`` (also for unexpected errors).
    """
    if isinstance(err, SourceBlocked):
        return ERR_SOURCE_BLOCKED
    if isinstance(err, RecipeNotFound):
        return ERR_NOT_FOUND
    return ERR_SOURCE_ERROR


def error_message(err: Exception) -> str:
    """Return a short message for an error."""
    if isinstance(err, EatFreshError):
        return str(err) or type(err).__name__
    return "Unexpected error"


type EatFreshConfigEntry = ConfigEntry[EatFreshData]


@callback
def async_reauth_on_auth_error(hass: HomeAssistant, err: Exception) -> None:
    """Start the reauthentication flow when KitchenOwl rejected the token."""
    cause = err.cause if isinstance(err, ShoppingListPartial) else err
    if not isinstance(cause, KitchenOwlAuthError):
        return
    entry: EatFreshConfigEntry
    for entry in hass.config_entries.async_loaded_entries(DOMAIN):
        entry.async_start_reauth(hass)


@callback
def get_runtime_data(hass: HomeAssistant) -> EatFreshData | None:
    """Return the runtime data of the loaded entry or None."""
    entries: list[EatFreshConfigEntry] = hass.config_entries.async_loaded_entries(
        DOMAIN
    )
    return entries[0].runtime_data if entries else None


def enabled_source_ids(
    options: Mapping[str, Any], classes: Iterable[type[RecipeSource]]
) -> list[str]:
    """Return the ids of the enabled searchable sources.

    Without options the sources with default_enabled are used. Chefkoch is only
    returned when its terms were accepted in the options.
    """
    searchable = [cls for cls in classes if cls.searchable]
    known = {cls.id for cls in searchable}
    if CONF_SOURCES in options:
        ids = [sid for sid in options[CONF_SOURCES] if sid in known]
    else:
        ids = [cls.id for cls in searchable if cls.default_enabled]
    if not options.get(CONF_ACCEPT_CHEFKOCH):
        ids = [sid for sid in ids if sid != CHEFKOCH]
    return ids
