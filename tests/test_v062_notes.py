"""Tests for EatFresh 0.6.2: an own note per day of the meal plan."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any
from unittest.mock import MagicMock, patch

import pytest
from homeassistant.const import EVENT_HOMEASSISTANT_FINAL_WRITE
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.const import DOMAIN, STORAGE_KEY
from custom_components.eatfresh.store import (
    MAX_PLANNER_NOTE,
    FavoritesStore,
    clean_note,
)

from .test_websocket_api import WS

TODAY = date(2026, 11, 18)  # a Wednesday
MONDAY = date(2026, 11, 16)
NOTE = "eatfresh/planner/note"
SENSOR = "sensor.eatfresh_today"
CALENDAR = "calendar.eatfresh_week_plan"


def entry(rid: int, day: date | None, yields: int | None = None) -> dict[str, Any]:
    """Return a meal plan entry like ``list_planner``."""
    return {
        "recipe_id": rid,
        "name": f"R{rid}",
        "photo": None,
        "date": day,
        "yields": yields,
        "base": 4,
    }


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


async def _save(hass: HomeAssistant) -> None:
    hass.bus.async_fire(EVENT_HOMEASSISTANT_FINAL_WRITE)
    await hass.async_block_till_done()


def _stored(rows: dict[str, Any], minor: int = 6) -> dict[str, Any]:
    return {
        "version": 1,
        "minor_version": minor,
        "key": STORAGE_KEY,
        "data": rows,
    }


# ----- store ------------------------------------------------------------


async def test_migration_15_to_16_adds_empty_notes(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    old = {
        "favorites": {},
        "hidden": {"7": "2026-11-01T10:00:00+00:00"},
        "list_exact": {},
        "shop_done": {},
        "shop_departments": {"salz": "Gewürze"},
    }
    hass_storage[STORAGE_KEY] = _stored(dict(old), minor=5)
    store = FavoritesStore(hass)
    await store.async_load()
    assert store.planner_notes([TODAY]) == {}
    store.async_hide(8)
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]
    assert saved["version"] == 1
    assert saved["minor_version"] == 7  # 1.0.0
    assert saved["data"]["planner_notes"] == {}
    assert saved["data"]["shop_departments"] == old["shop_departments"]
    assert "7" in saved["data"]["hidden"]


async def test_load_16_data_and_drop_broken_notes(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hass_storage[STORAGE_KEY] = _stored(
        {
            "planner_notes": {
                "2026-11-20": {"text": "Bei Oma", "updated": "2026-11-17T08:00:00Z"},
                "2026-11-21": {"text": "  zwei\nZeilen  "},
                "2026-11-22": {"text": "   "},
                "2026-13-01": {"text": "falscher Tag"},
                "morgen": {"text": "kein Datum"},
                "2026-11-23": "nur Text",
                "2026-11-24": {"text": 5},
                "2026-11-25": {"text": "x" * 300},
            }
        }
    )
    store = FavoritesStore(hass)
    await store.async_load()
    days = [MONDAY + timedelta(days=i) for i in range(14)]
    assert store.planner_notes(days) == {
        "2026-11-20": "Bei Oma",
        "2026-11-21": "zwei Zeilen",
        "2026-11-25": "x" * MAX_PLANNER_NOTE,
    }


async def test_broken_notes_section_is_ignored(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hass_storage[STORAGE_KEY] = _stored({"planner_notes": ["kaputt"]})
    store = FavoritesStore(hass)
    await store.async_load()
    assert store.planner_notes([TODAY]) == {}


async def test_old_notes_drop_when_saving(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    keep_edge = (TODAY - timedelta(days=60)).isoformat()
    too_old = (TODAY - timedelta(days=61)).isoformat()
    future = (TODAY + timedelta(days=400)).isoformat()
    hass_storage[STORAGE_KEY] = _stored(
        {
            "planner_notes": {
                too_old: {"text": "alt", "updated": "x"},
                keep_edge: {"text": "gerade noch", "updated": "x"},
                future: {"text": "weit weg", "updated": "x"},
            }
        }
    )
    store = FavoritesStore(hass)
    await store.async_load()
    store.async_set_planner_note(TODAY, "heute")
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]["data"]["planner_notes"]
    assert set(saved) == {keep_edge, future, TODAY.isoformat()}
    assert saved[TODAY.isoformat()]["text"] == "heute"
    assert saved[TODAY.isoformat()]["updated"]
    assert store.planner_note(date.fromisoformat(too_old)) is None


async def test_store_set_rules(hass: HomeAssistant) -> None:
    store = FavoritesStore(hass)
    await store.async_load()
    assert not store.async_set_planner_note(TODAY, "")  # nothing to delete
    assert store.async_set_planner_note(TODAY, " Auswärts\r\n  essen ")
    assert store.planner_note(TODAY) == "Auswärts essen"
    assert not store.async_set_planner_note(TODAY, "Auswärts  essen")
    assert store.async_set_planner_note(TODAY, "y" * MAX_PLANNER_NOTE)
    with pytest.raises(ValueError):
        store.async_set_planner_note(TODAY, "y" * (MAX_PLANNER_NOTE + 1))
    assert store.planner_note(TODAY) == "y" * MAX_PLANNER_NOTE
    assert store.async_set_planner_note(TODAY, " \n ")
    assert store.planner_note(TODAY) is None


def test_clean_note() -> None:
    assert clean_note("  a\nb\r\nc\td  ") == "a b c d"
    assert clean_note("a \r\n\r\n  b") == "a b"
    assert clean_note("a\x00\x07b") == "a b"
    assert clean_note("Zeile\u2028zwei") == "Zeile zwei"
    assert clean_note("\n\n") == ""


# ----- WebSocket -----------------------------------------------------------


async def test_note_set_change_delete_and_week(
    ws: WS, mock_client: MagicMock, hass: HomeAssistant
) -> None:
    mock_client.list_planner.side_effect = None
    mock_client.list_planner.return_value = [entry(11, TODAY, 3)]
    await ws.entry.runtime_data.coordinator.async_refresh()  # type: ignore[attr-defined]
    msg = await ws.call("eatfresh/planner")
    assert msg["success"]
    assert msg["result"]["notes"] == {}

    msg = await ws.call(NOTE, date="2026-11-20", text="  Rest vom\nVortag ")
    assert msg["success"], msg
    assert msg["result"] == {}
    msg = await ws.call(NOTE, date="2026-11-24", text="Nächste Woche")
    assert msg["success"]
    msg = await ws.call(NOTE, date="2026-11-18", text="Neben Rezept")
    assert msg["success"]

    msg = await ws.call("eatfresh/planner")
    result = msg["result"]
    assert result["notes"] == {
        "2026-11-18": "Neben Rezept",
        "2026-11-20": "Rest vom Vortag",
    }
    # The rest of the answer is as before.
    assert set(result) == {
        "week_start",
        "today",
        "shopping_list_at",
        "default_servings",
        "days",
        "unscheduled",
        "notes",
    }
    assert [e["kitchenowl_id"] for e in result["days"][2]["entries"]] == [11]

    msg = await ws.call("eatfresh/planner", week_start="2026-11-23")
    assert msg["result"]["notes"] == {"2026-11-24": "Nächste Woche"}

    msg = await ws.call(NOTE, date="2026-11-20", text="geändert")
    assert msg["success"]
    msg = await ws.call(NOTE, date="2026-11-20", text="   ")
    assert msg["success"]
    assert msg["result"] == {}
    msg = await ws.call("eatfresh/planner")
    assert msg["result"]["notes"] == {"2026-11-18": "Neben Rezept"}

    # Deleting a note that is not there is fine.
    msg = await ws.call(NOTE, date="2026-11-21", text="")
    assert msg["success"]

    # Nothing went to KitchenOwl.
    mock_client.add_planner_entry.assert_not_called()
    mock_client.remove_planner_entry.assert_not_called()
    mock_client.add_recipe_to_shoppinglist.assert_not_called()


async def test_note_limits(ws: WS) -> None:
    msg = await ws.call(NOTE, date="2026-11-20", text="a" * MAX_PLANNER_NOTE)
    assert msg["success"]
    padded = "  " + "b" * MAX_PLANNER_NOTE + "\n "
    msg = await ws.call(NOTE, date="2026-11-20", text=padded)
    assert msg["success"]
    msg = await ws.call("eatfresh/planner")
    assert msg["result"]["notes"]["2026-11-20"] == "b" * MAX_PLANNER_NOTE

    for bad in ("c" * (MAX_PLANNER_NOTE + 1), "x" * 5000, 7, None):
        msg = await ws.call(NOTE, date="2026-11-20", text=bad)
        assert not msg["success"]
        assert msg["error"]["code"] == "invalid_format"
    for day in ("1999-12-31", "2101-01-01", "2026-02-30", "20.11.2026", "x"):
        msg = await ws.call(NOTE, date=day, text="ok")
        assert not msg["success"], day
        assert msg["error"]["code"] == "invalid_format"
    msg = await ws.call(NOTE, date="2026-11-20")
    assert msg["error"]["code"] == "invalid_format"
    msg = await ws.call(NOTE, date="2000-01-01", text="")
    assert msg["success"]  # first year: deleting is fine, a new note is too old
    msg = await ws.call(NOTE, date="2000-01-01", text="Rand")
    assert msg["error"]["code"] == "invalid_format"
    msg = await ws.call(NOTE, date="2100-12-31", text="Rand")
    assert msg["success"]

    msg = await ws.call("eatfresh/planner")
    assert msg["result"]["notes"]["2026-11-20"] == "b" * MAX_PLANNER_NOTE


async def test_note_survives_restart(
    ws: WS, hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    msg = await ws.call(NOTE, date="2026-11-20", text="bleibt")
    assert msg["success"]
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]
    assert saved["minor_version"] == 7  # 1.0.0
    assert saved["data"]["planner_notes"]["2026-11-20"]["text"] == "bleibt"
    again = FavoritesStore(hass)
    await again.async_load()
    assert again.planner_note(date(2026, 11, 20)) == "bleibt"


async def test_move_keeps_notes(ws: WS, mock_client: MagicMock) -> None:
    rows = [entry(11, TODAY, 3)]

    async def list_planner(household: int) -> list[dict[str, Any]]:
        return [dict(row) for row in rows]

    async def add(household: int, rid: int, day: date, yields: Any = None) -> None:
        rows.append(entry(rid, day, yields))

    async def remove(household: int, rid: int, day: date | None) -> None:
        rows[:] = [r for r in rows if not (r["recipe_id"] == rid and r["date"] == day)]

    mock_client.list_planner.side_effect = list_planner
    mock_client.add_planner_entry.side_effect = add
    mock_client.remove_planner_entry.side_effect = remove

    await ws.call(NOTE, date="2026-11-18", text="hier")
    await ws.call(NOTE, date="2026-11-20", text="dort")
    msg = await ws.call(
        "eatfresh/planner/move",
        kitchenowl_id=11,
        from_date="2026-11-18",
        to_date="2026-11-20",
    )
    assert msg["success"], msg
    msg = await ws.call("eatfresh/planner")
    assert msg["result"]["notes"] == {"2026-11-18": "hier", "2026-11-20": "dort"}
    assert [e["kitchenowl_id"] for e in msg["result"]["days"][4]["entries"]] == [11]


async def test_calendar_sensor_and_get_planner_unchanged(
    ws: WS, mock_client: MagicMock, hass: HomeAssistant
) -> None:
    mock_client.list_planner.side_effect = None
    mock_client.list_planner.return_value = [entry(11, TODAY, 3)]
    entry_ = ws.entry  # type: ignore[attr-defined]
    await entry_.runtime_data.coordinator.async_refresh()
    await hass.async_block_till_done()
    sensor_before = hass.states.get(SENSOR)
    calendar_before = hass.states.get(CALENDAR)
    planner_before = await hass.services.async_call(
        DOMAIN, "get_planner", {}, blocking=True, return_response=True
    )
    calls_before = mock_client.list_planner.await_count

    msg = await ws.call(NOTE, date="2026-11-18", text="Notiz heute")
    assert msg["success"]
    await hass.async_block_till_done()
    # Writing a note does not ask KitchenOwl and does not refresh anything.
    assert mock_client.list_planner.await_count == calls_before

    await entry_.runtime_data.coordinator.async_refresh()
    await hass.async_block_till_done()
    sensor_after = hass.states.get(SENSOR)
    calendar_after = hass.states.get(CALENDAR)
    assert sensor_after.state == sensor_before.state
    assert sensor_after.attributes == sensor_before.attributes
    assert calendar_after.state == calendar_before.state
    assert calendar_after.attributes == calendar_before.attributes
    assert "Notiz heute" not in str(sensor_after.attributes)
    assert "Notiz heute" not in str(calendar_after.attributes)
    planner_after = await hass.services.async_call(
        DOMAIN, "get_planner", {}, blocking=True, return_response=True
    )
    assert planner_after == planner_before
    assert "Notiz heute" not in str(planner_after)


async def test_store_refuses_new_note_too_far_back(hass: HomeAssistant) -> None:
    store = FavoritesStore(hass)
    await store.async_load()
    edge = TODAY - timedelta(days=60)
    old = TODAY - timedelta(days=61)
    assert store.async_set_planner_note(edge, "gerade noch")
    with pytest.raises(ValueError):
        store.async_set_planner_note(old, "zu alt")
    assert store.planner_note(old) is None
    assert not store.async_set_planner_note(old, "")


async def test_ws_refuses_note_too_far_back(ws: WS) -> None:
    old = (TODAY - timedelta(days=61)).isoformat()
    edge = (TODAY - timedelta(days=60)).isoformat()
    msg = await ws.call(NOTE, date=old, text="zu alt")
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"
    msg = await ws.call(NOTE, date=old, text="")
    assert msg["success"]  # deleting is always allowed
    msg = await ws.call(NOTE, date=edge, text="gerade noch")
    assert msg["success"]
    msg = await ws.call("eatfresh/planner", week_start=old)
    assert old not in msg["result"]["notes"]
