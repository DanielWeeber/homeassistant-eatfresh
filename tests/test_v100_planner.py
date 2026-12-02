"""Tests for EatFresh 1.0.0, stage 1: several weeks, single entries to the list.

S1 ``eatfresh/planner/range``, S2 ``eatfresh/planner/shopping_list`` with
``entries`` and ``on_list`` per entry (also in ``eatfresh/planner``), store
version 1.7 with its migration and the way back to 0.6.3.
"""

from __future__ import annotations

import asyncio
from datetime import date, timedelta
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.const import EVENT_HOMEASSISTANT_FINAL_WRITE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.const import STORAGE_KEY
from custom_components.eatfresh.errors import KitchenOwlAuthError, KitchenOwlError
from custom_components.eatfresh.store import FavoritesStore

from .test_v061_move import Plan, entry
from .test_websocket_api import WS

TODAY = date(2026, 11, 18)  # a Wednesday
MONDAY = date(2026, 11, 16)
RANGE = "eatfresh/planner/range"
LIST = "eatfresh/planner/shopping_list"


@pytest.fixture(autouse=True)
def fixed_today() -> Any:
    """Make today 2026-11-18, 12:00 in the time zone of Home Assistant."""

    def now(*_args: Any) -> Any:
        return dt_util.as_local(dt_util.start_of_local_day(TODAY) + timedelta(hours=12))

    with patch("custom_components.eatfresh.runtime.dt_util.now", side_effect=now):
        yield


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


def photo_entry(rid: int, day: date | None, yields: int | None = None) -> dict:
    row = entry(rid, day, yields)
    row["photo"] = f"p{rid}.jpg"
    return row


def entries_of(result: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    """Return ``{date: entries}`` of all weeks of a range answer."""
    return {
        day["date"]: day["entries"] for week in result["weeks"] for day in week["days"]
    }


async def _save(hass: HomeAssistant) -> None:
    hass.bus.async_fire(EVENT_HOMEASSISTANT_FINAL_WRITE)
    await hass.async_block_till_done()


# ----- S1: eatfresh/planner/range ---------------------------------------------


async def test_range_default_four_weeks_one_fetch(
    ws: WS, mock_client: MagicMock
) -> None:
    plan = Plan(
        mock_client,
        [
            photo_entry(11, TODAY, 3),
            photo_entry(12, MONDAY + timedelta(days=15), None),
            photo_entry(12, MONDAY + timedelta(days=40)),  # beyond 4 weeks
            photo_entry(11, None),
        ],
    )
    del plan
    await ws.entry.runtime_data.coordinator.async_refresh()
    ws.entry.runtime_data.store.async_set_planner_note(TODAY, "Oma kommt")
    calls = mock_client.list_planner.await_count
    msg = await ws.call(RANGE)
    assert msg["success"], msg
    result = msg["result"]
    # The plan of the last minute (coordinator) is reused: no new fetch.
    assert mock_client.list_planner.await_count == calls
    assert set(result) == {"today", "default_servings", "weeks", "unscheduled", "notes"}
    assert result["today"] == "2026-11-18"
    assert result["default_servings"] == 3
    assert [week["week_start"] for week in result["weeks"]] == [
        "2026-11-16",
        "2026-11-23",
        "2026-11-30",
        "2026-12-07",
    ]
    for week in result["weeks"]:
        assert set(week) == {"week_start", "shopping_list_at", "days"}
        assert len(week["days"]) == 7
        assert week["shopping_list_at"] is None
    days = entries_of(result)
    assert len(days) == 28
    item = days["2026-11-18"][0]
    assert set(item) == {
        "kitchenowl_id",
        "name",
        "image",
        "servings",
        "base",
        "image_small",
        "image_large",
        "color",
        "on_list",
    }
    assert item["kitchenowl_id"] == 11
    assert item["servings"] == 3
    assert item["on_list"] is False
    assert item["image"].startswith("/api/eatfresh/image?photo=p11.jpg")
    assert "w=480" in item["image_small"]
    assert "w=1200" in item["image_large"]
    assert item["color"] is None
    assert days["2026-12-01"][0]["kitchenowl_id"] == 12
    assert "2026-12-26" not in days
    assert [e["kitchenowl_id"] for e in result["unscheduled"]] == [11]
    assert result["unscheduled"][0]["on_list"] is False
    assert result["notes"] == {"2026-11-18": "Oma kommt"}


async def test_range_start_and_weeks(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, date(2026, 12, 25), 2)])
    await ws.entry.runtime_data.coordinator.async_refresh()
    msg = await ws.call(RANGE, start="2026-12-24", weeks=1)
    assert msg["success"], msg
    weeks = msg["result"]["weeks"]
    assert [w["week_start"] for w in weeks] == ["2026-12-21"]
    assert entries_of(msg["result"])["2026-12-25"][0]["servings"] == 2
    msg = await ws.call(RANGE, weeks=6)
    assert len(msg["result"]["weeks"]) == 6


@pytest.mark.parametrize(
    "bad",
    [
        {"weeks": 0},
        {"weeks": 7},
        {"weeks": "2"},
        {"weeks": 2.0},
        {"start": "18.11.2026"},
    ],
)
async def test_range_refuses_bad_input(ws: WS, bad: dict[str, Any]) -> None:
    msg = await ws.call(RANGE, **bad)
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"


async def test_range_fetches_when_plan_is_old(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY)])
    coordinator = ws.entry.runtime_data.coordinator
    with patch.object(coordinator, "fresh_data", return_value=None):
        calls = mock_client.list_planner.await_count
        msg = await ws.call(RANGE, weeks=3)
    assert msg["success"]
    assert mock_client.list_planner.await_count == calls + 1


# A refresh of the coordinator itself needs no such test: Home Assistant runs
# its refreshes one after another, so the refresh after a change always ends
# after one that began before it.
@pytest.mark.parametrize("reader", ["entries", "shared"])
async def test_read_from_before_a_change_is_not_kept_as_fresh(
    ws: WS, mock_client: MagicMock, reader: str
) -> None:
    """A read of the plan that began before a change and ends after it never
    stands as the fresh plan: the range right after the change shows it."""
    plan = Plan(mock_client, [entry(11, TODAY)])
    data = ws.entry.runtime_data
    coordinator = data.coordinator
    started = asyncio.Event()
    gate = asyncio.Event()
    real = plan.list

    async def slow(household: int) -> list[dict[str, Any]]:
        rows = await real(household)  # read before the change is written
        started.set()
        await gate.wait()
        return rows

    mock_client.list_planner.side_effect = slow
    if reader == "entries":
        old = asyncio.ensure_future(data.async_planner_entries())
    else:
        with patch.object(coordinator, "fresh_data", return_value=None):
            old = asyncio.ensure_future(data.async_current_planner_entries())
            await started.wait()
    await started.wait()
    mock_client.list_planner.side_effect = real
    msg = await ws.call("eatfresh/planner/add", kitchenowl_id=12, date="2026-11-18")
    assert msg["success"], msg
    if reader == "shared":
        # A caller after the change does not join the read from before it.
        joined = await data.async_current_planner_entries()
        assert sorted(e["recipe_id"] for e in joined) == [11, 12]
    gate.set()
    await old
    msg = await ws.call(RANGE, weeks=1)
    assert msg["success"], msg
    days = entries_of(msg["result"])
    assert sorted(e["kitchenowl_id"] for e in days["2026-11-18"]) == [11, 12]
    assert sorted(e["recipe_id"] for e in coordinator.data) == [11, 12]


# ----- S2: single entries to the list ---------------------------------------


async def test_entries_go_with_own_servings_and_mark_on_list(
    ws: WS, mock_client: MagicMock
) -> None:
    Plan(
        mock_client,
        [entry(11, TODAY, 2), entry(12, TODAY + timedelta(days=1), 5)],
    )
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    msg = await ws.call(
        LIST,
        entries=[
            {"kitchenowl_id": 11, "date": "2026-11-18"},
            {"kitchenowl_id": 12, "date": "2026-11-19"},
        ],
        week_start="2026-01-05",
        confirm=False,
    )
    assert msg["success"], msg
    assert msg["result"] == {
        "added": 6,
        "results": [
            {
                "kitchenowl_id": 11,
                "date": "2026-11-18",
                "status": "added",
                "error": None,
            },
            {
                "kitchenowl_id": 12,
                "date": "2026-11-19",
                "status": "added",
                "error": None,
            },
        ],
    }
    sent = [
        (call.args[1], call.kwargs["servings"])
        for call in mock_client.add_recipe_to_shoppinglist.await_args_list
    ]
    assert sent == [(11, 2), (12, 5)]
    # The shopping list was read once before, not once per entry.
    assert mock_client.list_shoppinglist_items.await_count == 1
    # The week itself is not marked as sent (only the entries).
    assert ws.entry.runtime_data.store.week_list_time(MONDAY) is None

    planner = await ws.call("eatfresh/planner")
    flags = {
        (day["date"], e["kitchenowl_id"]): e["on_list"]
        for day in planner["result"]["days"]
        for e in day["entries"]
    }
    assert flags == {("2026-11-18", 11): True, ("2026-11-19", 12): True}

    # Second try: everything skipped, nothing sent.
    mock_client.add_recipe_to_shoppinglist.reset_mock()
    msg = await ws.call(
        LIST,
        entries=[
            {"kitchenowl_id": 11, "date": "2026-11-18"},
            {"kitchenowl_id": 11, "date": "2026-11-18"},
        ],
    )
    assert msg["result"]["added"] == 0
    assert [r["status"] for r in msg["result"]["results"]] == ["skipped", "skipped"]
    mock_client.add_recipe_to_shoppinglist.assert_not_awaited()


async def test_same_entry_twice_in_one_request_goes_once(
    ws: WS, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 2)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    one = {"kitchenowl_id": 11, "date": "2026-11-18"}
    msg = await ws.call(LIST, entries=[one, one])
    assert [r["status"] for r in msg["result"]["results"]] == ["added", "skipped"]
    assert mock_client.add_recipe_to_shoppinglist.await_count == 1


async def test_partial_success_per_entry(ws: WS, mock_client: MagicMock) -> None:
    Plan(
        mock_client,
        [
            entry(11, TODAY, 2),
            entry(12, TODAY, 3),
            entry(11, TODAY + timedelta(days=2)),
        ],
    )
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    mock_client.add_recipe_to_shoppinglist.side_effect = [
        KitchenOwlError("down"),
        4,
    ]
    msg = await ws.call(
        LIST,
        entries=[
            {"kitchenowl_id": 11, "date": "2026-11-18"},
            {"kitchenowl_id": 12, "date": "2026-11-18"},
            {"kitchenowl_id": 12, "date": "2026-11-25"},  # not planned there
            {"kitchenowl_id": 99, "date": "2026-11-18"},  # not planned at all
        ],
    )
    assert msg["success"], msg
    result = msg["result"]
    assert result["added"] == 4
    assert [(r["status"], r["error"]) for r in result["results"]] == [
        ("failed", "kitchenowl_error"),
        ("added", None),
        ("failed", "not_found"),
        ("failed", "not_found"),
    ]
    data = ws.entry.runtime_data
    assert data.is_on_list(TODAY, 12)
    assert not data.is_on_list(TODAY, 11)


async def test_foreign_recipe_is_not_sent(ws: WS, mock_client: MagicMock) -> None:
    # Planned, but not in the own collection (another household).
    Plan(mock_client, [entry(77, TODAY, 2)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    msg = await ws.call(LIST, entries=[{"kitchenowl_id": 77, "date": "2026-11-18"}])
    assert msg["result"]["results"][0]["error"] == "not_found"
    mock_client.add_recipe_to_shoppinglist.assert_not_awaited()


async def test_auth_error_stops_the_rest(
    hass: HomeAssistant, ws: WS, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 2), entry(12, TODAY, 3)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    mock_client.add_recipe_to_shoppinglist.side_effect = KitchenOwlAuthError("token")
    msg = await ws.call(
        LIST,
        entries=[
            {"kitchenowl_id": 11, "date": "2026-11-18"},
            {"kitchenowl_id": 12, "date": "2026-11-18"},
        ],
    )
    assert [(r["status"], r["error"]) for r in msg["result"]["results"]] == [
        ("failed", "kitchenowl_auth"),
        ("failed", "kitchenowl_auth"),
    ]
    assert mock_client.add_recipe_to_shoppinglist.await_count == 1
    await hass.async_block_till_done()
    assert any(
        flow["context"]["source"] == "reauth"
        for flow in hass.config_entries.flow.async_progress()
    )


@pytest.mark.parametrize(
    "entries",
    [
        [],
        [{"kitchenowl_id": 11, "date": "2026-11-18"}] * 43,
        [{"kitchenowl_id": 11}],
        [{"kitchenowl_id": 0, "date": "2026-11-18"}],
        [{"kitchenowl_id": 11, "date": "0001-01-01"}],
    ],
)
async def test_entries_refuse_bad_input(ws: WS, entries: list) -> None:
    msg = await ws.call(LIST, entries=entries)
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"


async def test_without_entries_answer_unchanged(ws: WS, mock_client: MagicMock) -> None:
    """The whole week answers exactly as in 0.6.3 and marks every entry."""
    Plan(mock_client, [entry(11, TODAY, 2), entry(12, TODAY + timedelta(days=1), 3)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    msg = await ws.call(LIST)
    assert msg["success"], msg
    assert set(msg["result"]) == {"added", "recipes", "at"}
    assert msg["result"]["added"] == 6
    assert msg["result"]["recipes"] == 2
    again = await ws.call(LIST)
    assert set(again["result"]) == {"added", "recipes", "already_added_at"}
    data = ws.entry.runtime_data
    assert data.is_on_list(TODAY, 11)
    assert data.is_on_list(TODAY + timedelta(days=1), 12)
    # Single entries of the week are now skipped.
    mock_client.add_recipe_to_shoppinglist.reset_mock()
    msg = await ws.call(LIST, entries=[{"kitchenowl_id": 11, "date": "2026-11-18"}])
    assert msg["result"]["results"][0]["status"] == "skipped"
    mock_client.add_recipe_to_shoppinglist.assert_not_awaited()


async def test_partial_week_marks_only_what_went(
    ws: WS, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 2), entry(12, TODAY + timedelta(days=1), 3)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    mock_client.add_recipe_to_shoppinglist.side_effect = [3, KitchenOwlError("down")]
    msg = await ws.call(LIST)
    assert not msg["success"]
    data = ws.entry.runtime_data
    assert data.is_on_list(TODAY, 11)
    assert not data.is_on_list(TODAY + timedelta(days=1), 12)


# ----- on_list follows the entry ----------------------------------------------


async def _mark(ws: WS, mock_client: MagicMock, rid: int, day: date) -> None:
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    msg = await ws.call(LIST, entries=[{"kitchenowl_id": rid, "date": day.isoformat()}])
    assert msg["result"]["results"][0]["status"] == "added", msg


async def test_on_list_moves_with_entry(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    msg = await ws.call(
        "eatfresh/planner/move",
        kitchenowl_id=11,
        from_date="2026-11-18",
        to_date="2026-11-20",
    )
    assert msg["success"], msg
    data = ws.entry.runtime_data
    assert data.is_on_list(date(2026, 11, 20), 11)
    assert not data.is_on_list(TODAY, 11)
    days = entries_of((await ws.call(RANGE, weeks=1))["result"])
    assert days["2026-11-20"][0]["on_list"] is True


async def test_on_list_stays_with_new_servings(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    msg = await ws.call(
        "eatfresh/planner/set_servings", kitchenowl_id=11, date="2026-11-18", servings=6
    )
    assert msg["success"], msg
    days = entries_of((await ws.call(RANGE, weeks=1))["result"])
    assert days["2026-11-18"][0]["servings"] == 6
    assert days["2026-11-18"][0]["on_list"] is True


async def test_on_list_ends_when_removed(ws: WS, mock_client: MagicMock) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    msg = await ws.call("eatfresh/planner/remove", kitchenowl_id=11, date="2026-11-18")
    assert msg["success"]
    assert not ws.entry.runtime_data.is_on_list(TODAY, 11)
    # Planned again on the same day: not on the list.
    plan.rows.append(entry(11, TODAY, 3))
    await ws.entry.runtime_data.coordinator.async_refresh()
    msg = await ws.call("eatfresh/planner", week_start="2026-11-16")
    assert msg["result"]["days"][2]["entries"][0]["on_list"] is False


async def test_on_list_ends_when_gone_elsewhere(ws: WS, mock_client: MagicMock) -> None:
    """Taken off in another app: the next read of the plan drops the mark."""
    plan = Plan(mock_client, [entry(11, TODAY, 3), entry(12, TODAY, 2)])
    await _mark(ws, mock_client, 11, TODAY)
    plan.rows = [entry(12, TODAY, 2)]
    await ws.call("eatfresh/planner", week_start="2026-11-23")  # fetches the plan
    assert not ws.entry.runtime_data.is_on_list(TODAY, 11)
    plan.rows.append(entry(11, TODAY, 3))
    await ws.entry.runtime_data.coordinator.async_refresh()
    msg = await ws.call("eatfresh/planner", week_start="2026-11-16")
    flags = {
        e["kitchenowl_id"]: e["on_list"] for e in msg["result"]["days"][2]["entries"]
    }
    assert flags == {12: False, 11: False}


async def test_prune_waits_while_a_change_runs(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    data = ws.entry.runtime_data
    async with data._servings_lock:  # noqa: SLF001
        data.prune_on_list([], data.plan_generation())
        assert data.is_on_list(TODAY, 11)
    data.prune_on_list([], data.plan_generation())
    assert not data.is_on_list(TODAY, 11)


# ----- store 1.7 ---------------------------------------------------------------


def _stored(rows: dict[str, Any], minor: int) -> dict[str, Any]:
    return {"version": 1, "minor_version": minor, "key": STORAGE_KEY, "data": rows}


async def test_migration_16_to_17_takes_partial_week_marks(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    old = {
        "favorites": {},
        "hidden": {},
        "week_lists": {"2026-11-16": "2026-11-15T10:00:00+00:00"},
        "week_list_done": {"2026-11-16": ["2026-11-18:11", "bad", "2026-02-30:4"]},
        "planner_notes": {},
    }
    hass_storage[STORAGE_KEY] = _stored(old, 6)
    store = FavoritesStore(hass)
    await store.async_load()
    assert store.is_on_list(TODAY, 11)
    assert not store.is_on_list(TODAY, 12)
    store.async_hide(3)
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]
    assert saved["minor_version"] == 7
    assert saved["data"]["planner_on_list"] == {
        "2026-11-18:11": "2026-11-15T10:00:00+00:00"
    }
    assert saved["data"]["week_list_done"] == old["week_list_done"]


async def test_store_keeps_marks_and_drops_old_ones(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hass_storage[STORAGE_KEY] = _stored(
        {
            "planner_on_list": {
                "2026-11-18:11": "2026-11-17T10:00:00+00:00",
                "2026-08-01:12": "2026-07-30T10:00:00+00:00",  # > 60 days back
                "nonsense": "x",
                "2026-11-19:13": 5,
            }
        },
        7,
    )
    store = FavoritesStore(hass)
    await store.async_load()
    assert store.is_on_list(TODAY, 11)
    assert not store.is_on_list(date(2026, 11, 19), 13)
    store.async_hide(3)
    await _save(hass)
    assert hass_storage[STORAGE_KEY]["data"]["planner_on_list"] == {
        "2026-11-18:11": "2026-11-17T10:00:00+00:00"
    }


async def test_way_back_to_063_loads(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """A file of 1.7 loads in a store of 1.6 (0.6.3): no migration, no error."""
    store = FavoritesStore(hass)
    await store.async_load()
    store.async_mark_on_list(["2026-11-18:11"])
    store.async_set_planner_note(TODAY, "Notiz")
    await _save(hass)
    assert hass_storage[STORAGE_KEY]["minor_version"] == 7
    old_store: Store[dict[str, Any]] = Store(hass, 1, STORAGE_KEY, minor_version=6)
    loaded = await old_store.async_load()
    assert loaded is not None
    assert loaded["planner_notes"]["2026-11-18"]["text"] == "Notiz"
    assert loaded["planner_on_list"] == {
        "2026-11-18:11": loaded["planner_on_list"]["2026-11-18:11"]
    }
    # And 0.6.3 code reading it: the FavoritesStore of a 1.6 build.
    with patch("custom_components.eatfresh.store.STORAGE_MINOR_VERSION", 6):
        store63 = FavoritesStore(hass)
        await store63.async_load()
    assert store63.planner_notes([TODAY]) == {"2026-11-18": "Notiz"}


async def test_regular_fetch_drops_marks(ws: WS, mock_client: MagicMock) -> None:
    """The fetch of the coordinator (every minute) forgets entries gone elsewhere."""
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    plan.rows = []
    await ws.entry.runtime_data.coordinator.async_refresh()
    assert not ws.entry.runtime_data.is_on_list(TODAY, 11)


async def test_start_drops_marks_of_entries_gone_meanwhile(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_client: MagicMock,
    mock_sources: MagicMock,
    panel_dir: Any,
) -> None:
    hass_storage[STORAGE_KEY] = _stored(
        {"planner_on_list": {"2026-11-18:11": "x", "2026-11-18:12": "y"}}, 7
    )
    Plan(mock_client, [entry(12, TODAY, 2)])
    config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(config_entry.entry_id)
    await hass.async_block_till_done()
    data = config_entry.runtime_data
    assert not data.is_on_list(TODAY, 11)
    assert data.is_on_list(TODAY, 12)
