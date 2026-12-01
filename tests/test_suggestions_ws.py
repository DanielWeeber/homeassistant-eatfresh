"""Tests for the dinner suggestions in the runtime and over WebSocket (0.6.0)."""

from __future__ import annotations

import asyncio
import random
from datetime import timedelta
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.errors import (
    KitchenOwlAuthError,
    KitchenOwlError,
    SourceBlocked,
    SourceError,
)
from custom_components.eatfresh.models import SearchHit
from custom_components.eatfresh.runtime import EatFreshData, today
from custom_components.eatfresh.suggestions import (
    KEYWORDS,
    MAX_SEARCHES_PER_DAY,
    POOL_TTL,
    REST_AFTER_TIMEOUT,
    SEARCH_LIMIT,
)

from .conftest import IMAGE_HOST, RECIPE_HOST, FakeChefkoch
from .test_websocket_api import WS

DINNERS = [
    "Hähnchen-Curry",
    "Rindergulasch",
    "Schweinebraten",
    "Lachs aus dem Ofen",
    "Spaghetti Carbonara",
    "Gemüse-Risotto",
    "Bratkartoffeln mit Spiegelei",
    "Linsen-Dal",
    "Kartoffelsuppe",
    "Griechischer Salat",
    "Ratatouille",
    "Garnelen-Pfanne",
    "Hackbraten",
    "Shakshuka",
    "Pizza Margherita",
    "Putenbrust mit Brokkoli",
    "Tomatensuppe",
    "Kichererbsen-Curry",
    "Nudelauflauf",
    "Fischstäbchen",
]


def recipe_row(rid: int, name: str, **extra: Any) -> dict[str, Any]:
    return {
        "id": rid,
        "name": name,
        "source": extra.pop("source", None),
        "photo": f"photo{rid}.jpg",
        "time": 30,
        "yields": 4,
        "tags": [],
        "items": [],
        **extra,
    }


def dinner_hits(
    source: str, query: str, limit: int, count: int, prefix: str | None = None
) -> list[SearchHit]:
    """Return dinner hits; ids depend on the search word unless ``prefix``."""
    return [
        SearchHit(
            source=source,
            id=f"{prefix if prefix is not None else query}-{index}",
            title=f"{DINNERS[index % len(DINNERS)]} {query} {index}",
            url=f"https://{RECIPE_HOST}/{source}/{prefix or query}-{index}",
            image=f"https://{IMAGE_HOST}/{source}-{index}.jpg",
            total_time=25,
        )
        for index in range(min(count, limit))
    ]


def set_search(source: Any, count: int, prefix: str | None = None) -> None:
    source.search = AsyncMock(
        side_effect=lambda query, limit=20: dinner_hits(
            source.id, query, limit, count, prefix
        )
    )


def data_of(entry: MockConfigEntry) -> EatFreshData:
    return entry.runtime_data


def expire_planner(entry: MockConfigEntry) -> None:
    data_of(entry).coordinator.fetched_at = None  # type: ignore[union-attr]


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


@pytest.fixture
def collection(mock_client: MagicMock) -> list[dict[str, Any]]:
    rows = [
        recipe_row(index + 1, name, items=["Salz"])
        for index, name in enumerate(DINNERS[:10])
    ]
    rows.append(recipe_row(50, "Schokoladenkuchen"))
    rows.append(recipe_row(51, "Vanillepudding", tags=["Nachspeise"]))
    mock_client.list_recipes.return_value = rows
    return rows


# ----- answer -----------------------------------------------------------


async def test_answer_form(
    ws: WS, collection: list[dict[str, Any]], mock_client: MagicMock
) -> None:
    sources = data_of(ws.entry).sources  # type: ignore[attr-defined]
    set_search(sources["fakea"], 20)
    set_search(sources["fakeb"], 20)

    msg = await ws.call("eatfresh/suggestions")
    assert msg["success"], msg
    result = msg["result"]
    assert result["sources_ok"] is True
    items = result["suggestions"]
    assert len(items) == 5
    own = [item for item in items if item["kind"] == "collection"]
    new = [item for item in items if item["kind"] == "new"]
    assert len(own) == 3
    assert len(new) == 2
    for item in own:
        assert set(item) == {
            "kind",
            "recipe_id",
            "title",
            "image",
            "total_time",
            "servings",
            "base",
            "group",
            # 1.0.0: photos in two widths and the average colour.
            "image_small",
            "image_large",
            "color",
        }
        assert item["image"].startswith("/api/eatfresh/image?")
        assert item["total_time"] == 30
        # Start value (default 3) like the collection tab, base of KitchenOwl.
        assert item["servings"] == 3
        assert item["base"] == 4
        assert item["recipe_id"] not in (50, 51)
    for item in new:
        assert set(item) == {
            "kind",
            "key",
            "source",
            "id",
            "title",
            "url",
            "image",
            "total_time",
            "group",
            # 1.0.0: photos in two widths and the average colour.
            "image_small",
            "image_large",
            "color",
        }
        assert item["key"] == f"{item['source']}:{item['id']}"
        assert item["image"].startswith("/api/eatfresh/image?")
        assert item["url"].startswith(f"https://{RECIPE_HOST}/")
        # The heart ("Zur Sammlung") finds the address of the hit.
        assert data_of(ws.entry).url_of(item["key"]) == item["url"]  # type: ignore[attr-defined]
    groups = [item["group"] for item in items if item["group"] != "other"]
    assert len(groups) == len(set(groups))


async def test_count_and_validation(ws: WS, collection: list[dict[str, Any]]) -> None:
    msg = await ws.call("eatfresh/suggestions", count=2)
    assert len(msg["result"]["suggestions"]) == 2
    for bad in (0, 11, "3", 2.0, True):
        msg = await ws.call("eatfresh/suggestions", count=bad)
        assert msg["error"]["code"] == "invalid_format", bad


async def test_nothing_found_is_no_error(ws: WS, mock_client: MagicMock) -> None:
    mock_client.list_recipes.return_value = []
    sources = data_of(ws.entry).sources  # type: ignore[attr-defined]
    set_search(sources["fakea"], 0)
    set_search(sources["fakeb"], 0)
    msg = await ws.call("eatfresh/suggestions")
    assert msg["result"] == {"suggestions": [], "sources_ok": True}


async def test_no_search_at_setup(init_integration: MockConfigEntry) -> None:
    for source in data_of(init_integration).sources.values():
        source.search.assert_not_awaited()


# ----- sparing the recipe pages -----------------------------------------


async def test_full_pool_sends_no_request(
    ws: WS, collection: list[dict[str, Any]]
) -> None:
    sources = data_of(ws.entry).sources  # type: ignore[attr-defined]
    set_search(sources["fakea"], 20)
    set_search(sources["fakeb"], 20)
    assert (await ws.call("eatfresh/suggestions"))["success"]
    calls = sources["fakea"].search.await_count + sources["fakeb"].search.await_count
    # One page filled the pool: the other one is not asked.
    assert calls == 1
    args = sources["fakea"].search.await_args or sources["fakeb"].search.await_args
    assert args.args[1] == SEARCH_LIMIT
    for _ in range(3):
        assert (await ws.call("eatfresh/suggestions"))["success"]
    after = sources["fakea"].search.await_count + sources["fakeb"].search.await_count
    assert after == 1


async def test_small_pool_one_search_per_source_and_day_limit(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    data = data_of(init_integration)
    # Always the same hit: the pool stays small.
    set_search(data.sources["fakea"], 1, "n")
    set_search(data.sources["fakeb"], 1, "n")
    await data.async_suggestions(5, random.Random(0))
    assert data.sources["fakea"].search.await_count == 1
    assert data.sources["fakeb"].search.await_count == 1
    for _ in range(MAX_SEARCHES_PER_DAY + 3):
        await data.async_suggestions(5, random.Random(0))
    assert data.sources["fakea"].search.await_count == MAX_SEARCHES_PER_DAY
    assert data.sources["fakeb"].search.await_count == MAX_SEARCHES_PER_DAY
    # Search words in turn: each call gives the two sources different words,
    # and all words are used.
    words_a = [c.args[0] for c in data.sources["fakea"].search.await_args_list]
    words_b = [c.args[0] for c in data.sources["fakeb"].search.await_args_list]
    assert all(a != b for a, b in zip(words_a, words_b, strict=True))
    assert set(words_a) | set(words_b) == set(KEYWORDS)


async def test_pool_expires_after_a_day(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    data = data_of(init_integration)
    clock = [1000.0]
    data.suggestion_pool._clock = lambda: clock[0]  # noqa: SLF001
    set_search(data.sources["fakea"], 20)
    set_search(data.sources["fakeb"], 20)
    await data.async_suggestions(5, random.Random(0))
    await data.async_suggestions(5, random.Random(1))
    count = lambda: sum(s.search.await_count for s in data.sources.values())  # noqa: E731
    assert count() == 1
    clock[0] += POOL_TTL
    await data.async_suggestions(5, random.Random(2))
    assert count() == 2


async def test_requests_never_parallel(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    data = data_of(init_integration)
    running = 0
    most = 0

    async def slow(query: str, limit: int = 20) -> list[SearchHit]:
        nonlocal running, most
        running += 1
        most = max(most, running)
        await asyncio.sleep(0.01)
        running -= 1
        return dinner_hits("fakea", query, limit, 1)

    data.sources["fakea"].search = AsyncMock(side_effect=slow)
    data.sources["fakeb"].search = AsyncMock(side_effect=slow)
    await asyncio.gather(
        *(data.async_suggestions(5, random.Random(i)) for i in range(3))
    )
    assert most == 1


async def test_never_chefkoch_or_link_source(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    data = data_of(init_integration)
    data.sources["chefkoch"] = FakeChefkoch()  # type: ignore[assignment]
    await data.async_suggestions(5, random.Random(0))
    data.sources["chefkoch"].search.assert_not_awaited()
    data.sources["jsonld"].search.assert_not_awaited()
    assert data.suggestion_source_ids() == ["fakea", "fakeb"]


# ----- errors of the pages ----------------------------------------------


async def test_blocked_source_rests_for_the_day(
    ws: WS, collection: list[dict[str, Any]]
) -> None:
    sources = data_of(ws.entry).sources  # type: ignore[attr-defined]
    sources["fakea"].search = AsyncMock(side_effect=SourceBlocked("429"))
    set_search(sources["fakeb"], 1)
    msg = await ws.call("eatfresh/suggestions")
    assert msg["success"]
    assert msg["result"]["sources_ok"] is False
    own = [i for i in msg["result"]["suggestions"] if i["kind"] == "collection"]
    assert len(own) >= 3
    for _ in range(3):
        msg = await ws.call("eatfresh/suggestions")
        assert msg["result"]["sources_ok"] is False
    assert sources["fakea"].search.await_count == 1
    # The other page is asked on (small pool).
    assert sources["fakeb"].search.await_count == 4
    # Next day: asked again.
    with patch(
        "custom_components.eatfresh.runtime.today",
        return_value=today() + timedelta(days=1),
    ):
        await ws.call("eatfresh/suggestions")
    assert sources["fakea"].search.await_count == 2


@pytest.mark.parametrize(
    "error", [SourceError("down"), RuntimeError("bug"), KeyError("x")]
)
async def test_failing_sources_give_the_collection(
    ws: WS, collection: list[dict[str, Any]], error: Exception
) -> None:
    sources = data_of(ws.entry).sources  # type: ignore[attr-defined]
    sources["fakea"].search = AsyncMock(side_effect=error)
    sources["fakeb"].search = AsyncMock(side_effect=error)
    msg = await ws.call("eatfresh/suggestions")
    assert msg["success"]
    assert msg["result"]["sources_ok"] is False
    items = msg["result"]["suggestions"]
    assert len(items) == 5
    assert all(item["kind"] == "collection" for item in items)


async def test_timeout_then_pool(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    data = data_of(init_integration)

    async def hang(query: str, limit: int = 20) -> list[SearchHit]:
        await asyncio.sleep(60)
        return []

    clock = [1000.0]
    data.suggestion_pool._clock = lambda: clock[0]  # noqa: SLF001
    data.sources["fakea"].search = AsyncMock(side_effect=hang)
    data.sources["fakeb"].search = AsyncMock(side_effect=hang)
    loop = asyncio.get_running_loop()
    with (
        patch("custom_components.eatfresh.runtime.SEARCH_TIMEOUT", 0.05),
        patch("custom_components.eatfresh.runtime.MIN_SEARCH_BUDGET", 0.02),
    ):
        started = loop.time()
        items, ok = await data.async_suggestions(5, random.Random(0))
        took = loop.time() - started
    assert ok is False
    assert len(items) == 5
    # One budget for the whole call: the first page used it up, the second
    # one is not asked any more.
    assert took < 0.5
    asked = [s for s in ("fakea", "fakeb") if data.sources[s].search.await_count]
    assert len(asked) == 1
    first = asked[0]
    other = "fakeb" if first == "fakea" else "fakea"

    # The slow page rests 15 minutes; the other one answers now.
    set_search(data.sources[other], 20)
    items, ok = await data.async_suggestions(5, random.Random(1))
    assert data.sources[first].search.await_count == 1
    assert data.sources[other].search.await_count == 1
    assert ok is False  # one page is resting
    clock[0] += REST_AFTER_TIMEOUT - 1
    assert data.suggestion_pool.is_resting(first)
    clock[0] += 1
    assert not data.suggestion_pool.is_resting(first)
    set_search(data.sources[first], 20)
    # Force a search: empty the pool.
    clock[0] += POOL_TTL
    items, ok = await data.async_suggestions(5, random.Random(2))
    assert ok is True
    # The fresh mock of the rested page counts from 0; the other one had 1.
    total = sum(data.sources[s].search.await_count for s in (first, other))
    assert total >= 2


async def test_no_search_at_the_end_of_the_budget(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    """A slow answer uses most of the budget: the next page is not started
    (and does not rest), the slow but answering page does not rest."""
    data = data_of(init_integration)

    async def slow(query: str, limit: int = 20) -> list[SearchHit]:
        await asyncio.sleep(0.25)
        return dinner_hits("fakea", query, limit, 1)

    data.sources["fakea"].search = AsyncMock(side_effect=slow)
    data.sources["fakeb"].search = AsyncMock(side_effect=slow)
    with (
        patch("custom_components.eatfresh.runtime.SEARCH_TIMEOUT", 0.3),
        patch("custom_components.eatfresh.runtime.MIN_SEARCH_BUDGET", 0.1),
    ):
        _items, ok = await data.async_suggestions(5, random.Random(0))
    assert ok is True
    counts = sorted(data.sources[s].search.await_count for s in ("fakea", "fakeb"))
    assert counts == [0, 1]
    pool = data.suggestion_pool
    assert not pool.is_resting("fakea")
    assert not pool.is_resting("fakeb")


async def test_page_cut_off_early_does_not_rest(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    """A page cut off right away (far below the minimum time) does not rest:
    it had no real try. A page that ran its full time rests (see
    ``test_timeout_then_pool``)."""
    data = data_of(init_integration)
    order: list[str] = []

    def make(source: str, wait: float) -> AsyncMock:
        async def search(query: str, limit: int = 20) -> list[SearchHit]:
            order.append(source)
            await asyncio.sleep(wait)
            return dinner_hits(source, query, limit, 1)

        return AsyncMock(side_effect=search)

    with (
        patch("custom_components.eatfresh.runtime.SEARCH_TIMEOUT", 0.3),
        patch("custom_components.eatfresh.runtime.MIN_SEARCH_BUDGET", 0.1),
        patch("custom_components.eatfresh.runtime.asyncio.timeout_at") as cut,
    ):
        cut.side_effect = lambda when: asyncio.timeout(0.001)
        data.sources["fakea"].search = make("fakea", 60)
        data.sources["fakeb"].search = make("fakeb", 60)
        _items, ok = await data.async_suggestions(5, random.Random(1))
    assert sorted(order) == ["fakea", "fakeb"]
    assert ok is False
    assert not data.suggestion_pool.is_resting("fakea")
    assert not data.suggestion_pool.is_resting("fakeb")


@pytest.mark.parametrize(
    ("yields", "servings", "base"),
    [(4, 3, 4), (1, 1, 1), (12, 12, 12), (None, None, None), (0, None, None)],
)
async def test_collection_servings_start_value(
    init_integration: MockConfigEntry,
    mock_client: MagicMock,
    yields: int | None,
    servings: int | None,
    base: int | None,
) -> None:
    data = data_of(init_integration)
    mock_client.list_recipes.return_value = [
        recipe_row(1, "Rindergulasch", yields=yields)
    ]
    set_search(data.sources["fakea"], 0)
    set_search(data.sources["fakeb"], 0)
    items, _ok = await data.async_suggestions(5, random.Random(0))
    assert [(i["servings"], i["base"]) for i in items] == [(servings, base)]


# ----- what is left out -------------------------------------------------


async def test_planned_hidden_and_known_are_left_out(
    init_integration: MockConfigEntry,
    mock_client: MagicMock,
    collection: list[dict[str, Any]],
) -> None:
    data = data_of(init_integration)
    day = today()
    mock_client.list_planner.return_value = [
        {"recipe_id": 1, "date": (day - timedelta(days=14)).isoformat()},
        {"recipe_id": 2, "date": (day + timedelta(days=7)).isoformat()},
        {"recipe_id": 3, "date": day.isoformat()},
        {"recipe_id": 4, "date": (day - timedelta(days=15)).isoformat()},
        {"recipe_id": 5, "date": (day + timedelta(days=8)).isoformat()},
    ]
    expire_planner(init_integration)
    data.store.async_hide(6)
    # Known hits: one in the collection (by address), one a favorite.
    collection[6]["source"] = f"https://{RECIPE_HOST}/fakea/n-0/"
    # The hidden recipe 6 came from a page as well.
    collection[5]["source"] = f"http://www.{RECIPE_HOST}/fakeb/n-1"
    data.store.async_set(
        "fakea:n-1",
        source="fakea",
        recipe_id="n-1",
        url=f"https://{RECIPE_HOST}/fakea/n-1",
        title="Fav",
        image=None,
        kitchenowl_id=99,
    )
    data.store.async_set(
        "fakeb:other",
        source="fakeb",
        recipe_id="other",
        url=f"https://{RECIPE_HOST}/fakeb/n-2",
        title="Fav",
        image=None,
        kitchenowl_id=98,
    )
    set_search(data.sources["fakea"], 3, "n")
    set_search(data.sources["fakeb"], 3, "n")
    seen: set[Any] = set()
    for seed in range(30):
        items, _ok = await data.async_suggestions(10, random.Random(seed))
        seen.update(item.get("recipe_id") or item["key"] for item in items)
    assert not seen & {1, 2, 3, 6, 50, 51}
    assert {4, 5} <= seen
    assert not seen & {"fakea:n-0", "fakea:n-1", "fakeb:n-1", "fakeb:n-2"}
    assert "fakeb:n-0" in seen


async def test_last_two_selections_not_repeated(
    init_integration: MockConfigEntry, mock_client: MagicMock
) -> None:
    data = data_of(init_integration)
    mock_client.list_recipes.return_value = [
        recipe_row(index + 1, name) for index, name in enumerate(DINNERS[:15])
    ]
    set_search(data.sources["fakea"], 0)
    set_search(data.sources["fakeb"], 0)
    rng = random.Random(4)
    first, _ = await data.async_suggestions(5, rng)
    second, _ = await data.async_suggestions(5, rng)
    third, _ = await data.async_suggestions(5, rng)
    ids = [{item["recipe_id"] for item in chosen} for chosen in (first, second, third)]
    assert not ids[0] & ids[1]
    assert not ids[2] & (ids[0] | ids[1])


# ----- errors of KitchenOwl ---------------------------------------------


@pytest.mark.parametrize(
    ("error", "code"),
    [
        (KitchenOwlError("down"), "kitchenowl_error"),
        (KitchenOwlAuthError("401"), "kitchenowl_auth"),
    ],
)
async def test_kitchenowl_errors(
    ws: WS, mock_client: MagicMock, error: Exception, code: str
) -> None:
    mock_client.list_recipes.side_effect = error
    msg = await ws.call("eatfresh/suggestions")
    assert msg["error"]["code"] == code
    sources = data_of(ws.entry).sources  # type: ignore[attr-defined]
    sources["fakea"].search.assert_not_awaited()


async def test_planner_error_gives_suggestions_without_plan(
    ws: WS,
    mock_client: MagicMock,
    collection: list[dict[str, Any]],
    caplog: pytest.LogCaptureFixture,
) -> None:
    mock_client.list_planner.side_effect = KitchenOwlError("down")
    expire_planner(ws.entry)  # type: ignore[attr-defined]
    msg = await ws.call("eatfresh/suggestions")
    assert msg["success"], msg
    assert len(msg["result"]["suggestions"]) == 5
    assert "Meal plan not available for suggestions" in caplog.text


async def test_planner_auth_error_is_an_error(
    ws: WS, mock_client: MagicMock, collection: list[dict[str, Any]]
) -> None:
    mock_client.list_planner.side_effect = KitchenOwlAuthError("401")
    expire_planner(ws.entry)  # type: ignore[attr-defined]
    msg = await ws.call("eatfresh/suggestions")
    assert msg["error"]["code"] == "kitchenowl_auth"


async def test_sources_get_different_words_and_groups(
    init_integration: MockConfigEntry, collection: list[dict[str, Any]]
) -> None:
    """Hits of one search share a group: then the next source is asked too,
    with another word, so the new hits come from two groups."""
    data = data_of(init_integration)

    def same_group(source: str) -> Any:
        def search(query: str, limit: int = 20) -> list[SearchHit]:
            title = "Hähnchen-Pfanne" if source == "fakea" else "Lachs-Pfanne"
            return [
                SearchHit(
                    source=source,
                    id=f"{query}-{index}",
                    title=f"{title} {index}",
                    url=f"https://{RECIPE_HOST}/{source}/{query}-{index}",
                )
                for index in range(20)
            ]

        return AsyncMock(side_effect=search)

    data.sources["fakea"].search = same_group("fakea")
    data.sources["fakeb"].search = same_group("fakeb")
    items, ok = await data.async_suggestions(5, random.Random(0))
    assert ok
    word_a = data.sources["fakea"].search.await_args.args[0]
    word_b = data.sources["fakeb"].search.await_args.args[0]
    assert word_a != word_b
    new_groups = {item["group"] for item in items if item["kind"] == "new"}
    assert new_groups == {"poultry", "fish"}
