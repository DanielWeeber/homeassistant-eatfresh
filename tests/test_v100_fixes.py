"""Tests for the corrections of EatFresh 1.0.0, stage 1 (core).

Memory of large images, marks of weeks sent before 1.0.0, races between
the regular fetch, moves and single transfers, the cache folder at load,
allowed calls of S2, the summary against the shopping tab and the way back
with the store of 0.6.3.
"""

from __future__ import annotations

import asyncio
from datetime import UTC, date, datetime, timedelta
from http import HTTPStatus
import importlib.util
import io
import os
from pathlib import Path
import time
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

from PIL import Image
import pytest
from homeassistant.const import EVENT_HOMEASSISTANT_FINAL_WRITE
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh import image_cache as image_cache_module
from custom_components.eatfresh.const import STORAGE_KEY
from custom_components.eatfresh.errors import KitchenOwlError
from custom_components.eatfresh.image_cache import (
    MAX_PARALLEL_RESIZES,
    MAX_PIXELS,
    ImageCache,
    get_image_cache,
    shrink,
)
from custom_components.eatfresh.image_proxy import image_fields
from custom_components.eatfresh.store import FavoritesStore

from .test_v061_move import Plan, entry
from .test_websocket_api import WS

TODAY = date(2026, 11, 18)  # a Wednesday
MONDAY = date(2026, 11, 16)
LIST = "eatfresh/planner/shopping_list"
SENT = "2026-11-15T10:00:00+00:00"
SENT_MS = int(datetime(2026, 11, 15, 10, tzinfo=UTC).timestamp() * 1000)


@pytest.fixture(autouse=True)
def fixed_today() -> Any:
    def now(*_args: Any) -> Any:
        return dt_util.as_local(dt_util.start_of_local_day(TODAY) + timedelta(hours=12))

    with patch("custom_components.eatfresh.runtime.dt_util.now", side_effect=now):
        yield


@pytest.fixture(autouse=True)
def cache_dir(hass: HomeAssistant, tmp_path: Path) -> Any:
    base = tmp_path / "config"

    def cache_path(*parts: str) -> str:
        return str(base.joinpath(".cache", *parts))

    with patch.object(hass.config, "cache_path", side_effect=cache_path):
        yield base / ".cache" / "eatfresh" / "images"


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


def png(side: int) -> bytes:
    out = io.BytesIO()
    Image.new("RGBA", (side, side), (10, 200, 30, 128)).save(out, "PNG")
    return out.getvalue()


def jpeg(width: int, height: int, color: tuple[int, int, int]) -> bytes:
    out = io.BytesIO()
    Image.new("RGB", (width, height), color).save(out, "JPEG")
    return out.getvalue()


def dated(rid: int, day: date | None, created: int | None, yields: int = 2) -> dict:
    row = entry(rid, day, yields)
    row["created_at"] = created
    return row


async def _save(hass: HomeAssistant) -> None:
    hass.bus.async_fire(EVENT_HOMEASSISTANT_FINAL_WRITE)
    await hass.async_block_till_done()


def _stored(rows: dict[str, Any], minor: int) -> dict[str, Any]:
    return {"version": 1, "minor_version": minor, "key": STORAGE_KEY, "data": rows}


# ----- 1: memory of large images ---------------------------------------------


def test_png_just_under_and_over_the_limit() -> None:
    assert MAX_PARALLEL_RESIZES == 1
    under = 3460  # 11.97 million pixels
    over = 3470  # 12.04 million pixels
    assert under * under <= MAX_PIXELS < over * over
    files, color = shrink(Image, png(under))
    with Image.open(io.BytesIO(files[1200])) as image:
        assert image.size == (1200, 1200)
    assert color.startswith("#")
    with pytest.raises(ValueError):
        shrink(Image, png(over))
    with pytest.raises(ValueError):
        shrink(Image, png(6300))


def test_jpeg_may_be_larger_and_turned_photo_keeps_width() -> None:
    files, _color = shrink(Image, jpeg(5000, 3000, (1, 2, 3)))
    with Image.open(io.BytesIO(files[480])) as image:
        assert image.size == (480, 288)
    # EXIF orientation 6 (turned): the upright width is 1200.
    out = io.BytesIO()
    exif = Image.Exif()
    exif[0x0112] = 6
    Image.new("RGB", (3000, 2000), (9, 9, 9)).save(out, "JPEG", exif=exif)
    files, _color = shrink(Image, out.getvalue())
    with Image.open(io.BytesIO(files[1200])) as image:
        assert image.size == (1200, 1800)


async def test_png_over_the_limit_serves_the_original(
    hass: HomeAssistant, ws: WS, hass_client_no_auth, mock_client: MagicMock
) -> None:
    big = png(3470)
    mock_client.fetch_photo = AsyncMock(return_value=(big, "image/png"))
    client = await hass_client_no_auth()
    resp = await client.get(image_fields(hass, photo="abc123.jpg")["image_small"])
    assert resp.status == HTTPStatus.OK
    assert resp.headers["Content-Type"] == "image/png"
    assert await resp.read() == big


# ----- 6 and 7: the folder at load ---------------------------------------------


async def test_load_removes_old_tmp_and_counts_young(
    hass: HomeAssistant, tmp_path: Path
) -> None:
    folder = tmp_path / "img"
    folder.mkdir()
    name = "a" * 32 + "-480-123456.jpg"
    old = folder / f".{name}.tmp"
    old.write_bytes(b"x" * 100)
    past = time.time() - 3600
    os.utime(old, (past, past))
    young = folder / f".{'b' * 32}-480-123456.jpg.tmp"
    young.write_bytes(b"y" * 70)
    (folder / name).write_bytes(b"z" * 30)
    cache = ImageCache(hass, folder)
    await cache.async_load()
    assert not old.exists()
    assert young.exists()
    assert cache.size == 100  # 30 of the photo + 70 unfinished


async def test_load_above_the_limit_shrinks_at_once(
    hass: HomeAssistant, tmp_path: Path
) -> None:
    folder = tmp_path / "img"
    folder.mkdir()
    for number in range(5):
        stem = f"{number:032x}"
        for width in (480, 1200):
            path = folder / f"{stem}-{width}-0a0b0c.jpg"
            path.write_bytes(b"p" * 100)
            os.utime(path, (1000 + number, 1000 + number))
    cache = ImageCache(hass, folder, max_bytes=450)
    await cache.async_load()
    assert cache.size <= 450
    left = sorted(p.name[:32] for p in folder.iterdir())
    # Whole photos went, the oldest first.
    assert left == [f"{3:032x}"] * 2 + [f"{4:032x}"] * 2
    assert sum(p.stat().st_size for p in folder.iterdir()) == cache.size


# ----- proxy: limit with parallel requests, one fetch per photo -----------------


async def test_limit_holds_with_parallel_requests(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    mock_client: MagicMock,
    cache_dir: Path,
) -> None:
    async def fetch(name: str) -> tuple[bytes, str]:
        await asyncio.sleep(0.01)
        number = int(name.split(".")[0][1:])
        return jpeg(900, 600, (number * 20, 50, 90)), "image/jpeg"

    mock_client.fetch_photo = AsyncMock(side_effect=fetch)
    cache = get_image_cache(hass)
    assert cache is not None
    one_photo = sum(
        len(body) for body in shrink(Image, jpeg(900, 600, (0, 50, 90)))[0].values()
    )
    cache.max_bytes = int(one_photo * 2.5)
    client = await hass_client_no_auth()
    paths = [image_fields(hass, photo=f"p{n}.jpg")["image_small"] for n in range(8)]
    responses = await asyncio.gather(*(client.get(path) for path in paths))
    assert all(resp.status == HTTPStatus.OK for resp in responses)
    on_disk = sum(p.stat().st_size for p in cache_dir.iterdir())
    assert on_disk <= cache.max_bytes
    assert cache.size == on_disk


async def test_two_requests_same_width_fetch_once(
    hass: HomeAssistant, ws: WS, hass_client_no_auth, mock_client: MagicMock
) -> None:
    async def fetch(_name: str) -> tuple[bytes, str]:
        await asyncio.sleep(0.05)
        return jpeg(1600, 900, (200, 10, 10)), "image/jpeg"

    mock_client.fetch_photo = AsyncMock(side_effect=fetch)
    client = await hass_client_no_auth()
    small = image_fields(hass, photo="abc123.jpg")["image_small"]
    first, second = await asyncio.gather(client.get(small), client.get(small))
    assert first.status == second.status == HTTPStatus.OK
    assert await first.read() == await second.read()
    assert mock_client.fetch_photo.await_count == 1


# ----- 2: weeks sent completely before 1.0.0 ----------------------------------


async def test_migration_marks_entries_of_weeks_sent_before(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_client: MagicMock,
    mock_sources: MagicMock,
    panel_dir: Path,
) -> None:
    hass_storage[STORAGE_KEY] = _stored(
        {
            "week_lists": {"2026-11-16": SENT, "2026-11-09": SENT},
            "week_list_done": {"2026-11-09": ["2026-11-10:14"]},
        },
        6,
    )
    Plan(
        mock_client,
        [
            dated(11, TODAY, SENT_MS - 1000),  # planned before the transfer
            dated(12, TODAY + timedelta(days=1), SENT_MS + 1000),  # later
            dated(13, TODAY + timedelta(days=2), None),  # unknown: not marked
            dated(15, date(2026, 11, 24), SENT_MS - 1000),  # week not sent
            dated(16, date(2026, 11, 11), SENT_MS - 1000),  # partial week
            dated(14, date(2026, 11, 10), SENT_MS - 1000),
        ],
    )
    config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(config_entry.entry_id)
    await hass.async_block_till_done()
    data = config_entry.runtime_data
    assert data.is_on_list(TODAY, 11)
    assert not data.is_on_list(TODAY + timedelta(days=1), 12)
    assert not data.is_on_list(TODAY + timedelta(days=2), 13)
    assert not data.is_on_list(date(2026, 11, 24), 15)
    assert not data.is_on_list(date(2026, 11, 11), 16)
    assert data.is_on_list(date(2026, 11, 10), 14)  # exact from the partial try
    assert not data.store.has_on_list_pending
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]["data"]
    assert saved["planner_on_list_pending"] == {}
    assert set(saved["planner_on_list"]) == {"2026-11-18:11", "2026-11-10:14"}


async def test_pending_waits_for_a_readable_plan(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hass_storage[STORAGE_KEY] = _stored({"week_lists": {"2026-11-16": SENT}}, 6)
    store = FavoritesStore(hass)
    await store.async_load()
    assert store.has_on_list_pending
    store.async_hide(1)
    await _save(hass)
    assert hass_storage[STORAGE_KEY]["data"]["planner_on_list_pending"] == {
        "2026-11-16": SENT
    }
    store.async_apply_on_list_pending([(TODAY, 11, SENT_MS)])
    assert store.is_on_list(TODAY, 11)
    assert not store.has_on_list_pending


# ----- 3: a fetch that began before a change does not tidy --------------------


async def _mark(ws: WS, mock_client: MagicMock, rid: int, day: date) -> None:
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    msg = await ws.call(LIST, entries=[{"kitchenowl_id": rid, "date": day.isoformat()}])
    assert msg["result"]["results"][0]["status"] == "added", msg


@pytest.mark.parametrize("reader", ["coordinator", "eatfresh"])
async def test_slow_fetch_keeps_moved_mark(
    ws: WS, mock_client: MagicMock, reader: str
) -> None:
    """A plan read that began before a move and ends after it never tidies.

    ``coordinator``: the minute fetch (the coordinator refreshes one at a
    time, so the move's own refresh waits for it). ``eatfresh``: a read of
    EatFresh itself (another week, a range without a fresh plan), which ends
    only after the move released its lock.
    """
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    started, release = asyncio.Event(), asyncio.Event()
    normal = mock_client.list_planner.side_effect
    slow = {"left": 1}

    async def list_planner(household: int) -> list[dict[str, Any]]:
        if slow["left"]:
            slow["left"] -= 1
            old = [dict(row) for row in plan.rows]  # the plan before the move
            started.set()
            await release.wait()
            return old
        return await normal(household)

    mock_client.list_planner.side_effect = list_planner
    removed = asyncio.Event()
    remove = mock_client.remove_planner_entry.side_effect

    async def remove_and_tell(*args: Any) -> None:
        await remove(*args)
        removed.set()

    mock_client.remove_planner_entry.side_effect = remove_and_tell
    data = ws.entry.runtime_data
    coordinator = data.coordinator
    poll = asyncio.ensure_future(
        coordinator.async_refresh()
        if reader == "coordinator"
        else data.async_planner_entries()
    )
    await started.wait()
    # The move runs while the old fetch hangs; its own refresh at the end may
    # wait for that fetch (the coordinator refreshes one at a time).
    move = asyncio.ensure_future(data.async_planner_move(11, TODAY, date(2026, 11, 20)))
    await removed.wait()
    if reader == "eatfresh":
        await move  # done and unlocked while the old read still runs
    for _ in range(5):
        await asyncio.sleep(0)
    release.set()
    await poll
    await move
    assert data.is_on_list(date(2026, 11, 20), 11)
    # The next fetch, begun after the move, tidies again (and keeps the mark).
    await coordinator.async_refresh()
    assert data.is_on_list(date(2026, 11, 20), 11)
    assert not data.is_on_list(TODAY, 11)


async def test_fetch_during_change_does_not_tidy(
    ws: WS, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    await _mark(ws, mock_client, 11, TODAY)
    data = ws.entry.runtime_data
    before = data.plan_generation()
    data._plan_changed()  # noqa: SLF001 - a change began
    data.prune_on_list([], before)
    assert data.is_on_list(TODAY, 11)
    data.prune_on_list([], None)
    assert data.is_on_list(TODAY, 11)


# ----- 4: single transfer against a move ---------------------------------------


async def test_move_waits_for_single_transfer(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    sending, release = asyncio.Event(), asyncio.Event()

    async def add(*_args: Any, **_kwargs: Any) -> int:
        sending.set()
        await release.wait()
        return 2

    mock_client.add_recipe_to_shoppinglist.side_effect = add
    data = ws.entry.runtime_data
    transfer = asyncio.ensure_future(data.async_planner_entries_to_list([(11, TODAY)]))
    await sending.wait()
    move = asyncio.ensure_future(data.async_planner_move(11, TODAY, date(2026, 11, 20)))
    await asyncio.sleep(0)
    assert not move.done()
    mock_client.add_planner_entry.assert_not_awaited()  # the move waits
    release.set()
    added, results = await transfer
    await move
    assert results[0]["status"] == "added"
    assert data.is_on_list(date(2026, 11, 20), 11)
    assert not data.is_on_list(TODAY, 11)


# ----- 8: a failed entry again in the same request ------------------------------


async def test_repeated_failed_entry_stays_failed(
    ws: WS, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 2)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    mock_client.add_recipe_to_shoppinglist.side_effect = KitchenOwlError("down")
    one = {"kitchenowl_id": 11, "date": "2026-11-18"}
    msg = await ws.call(
        LIST,
        entries=[
            one,
            one,
            {"kitchenowl_id": 99, "date": "2026-11-18"},
            {"kitchenowl_id": 99, "date": "2026-11-18"},
        ],
    )
    assert [(r["status"], r["error"]) for r in msg["result"]["results"]] == [
        ("failed", "kitchenowl_error"),
        ("failed", "kitchenowl_error"),
        ("failed", "not_found"),
        ("failed", "not_found"),
    ]
    assert mock_client.add_recipe_to_shoppinglist.await_count == 1


# ----- all at once -------------------------------------------------------------


async def test_single_week_and_fetch_at_once(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 2), entry(12, TODAY + timedelta(days=1), 3)])
    mock_client.list_shoppinglist_items = AsyncMock(return_value=[])
    sent: list[int] = []

    async def add(_list: int, recipe_id: int, **_kwargs: Any) -> int:
        await asyncio.sleep(0.01)
        sent.append(recipe_id)
        return 1

    mock_client.add_recipe_to_shoppinglist.side_effect = add
    data = ws.entry.runtime_data
    one = [(11, TODAY)]
    results = await asyncio.gather(
        data.async_planner_entries_to_list(one),
        data.async_planner_entries_to_list(one),
        data.async_planner_shopping_list(None),
        data.async_planner_shopping_list(None),
        data.coordinator.async_refresh(),
    )
    singles = sorted(r["status"] for result in results[:2] for r in result[1])
    assert singles == ["added", "skipped"]
    weeks = results[2:4]
    assert sum(1 for week in weeks if "already_added_at" in week) == 1
    # One single transfer and one week (the week does not skip marks, as before).
    assert sorted(sent) == [11, 11, 12]
    assert data.is_on_list(TODAY, 11)
    assert data.is_on_list(TODAY + timedelta(days=1), 12)


# ----- S2 uses only the allowed ways -------------------------------------------

ALLOWED = {
    "list_planner",
    "recipe_ids",
    "recipe_summary",
    "list_shoppinglist_items",
    "remove_from_shoppinglist",  # entries in the Picnic cart for 3 days
    "get_recipe",
    "restore_recipe_items",  # remembered ingredients back into the recipe
    "add_recipe_to_shoppinglist",
    "list_categories",
    "create_category",
    "set_item_category",
    "get_item",
}


async def test_single_transfer_calls_only_allowed_ways(
    hass: HomeAssistant, ws: WS, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 2)])
    data = ws.entry.runtime_data
    # A cart entry due to leave the list, a remembered ingredient, a category.
    mock_client.list_shoppinglist_items = AsyncMock(
        return_value=[{"id": 201, "name": "Tomaten", "description": "2 Dose"}]
    )
    data.store.async_set_picnic_sent(
        201, "p1", 1, at="2026-11-01T10:00:00+00:00", description="2 Dose"
    )
    data.store.async_set_ingredients(11, [{"name": "Lauch", "description": "1"}])
    mock_client.get_recipe = AsyncMock(
        return_value={"id": 11, "name": "Soup", "items": [{"id": 5, "name": "Lauch"}]}
    )
    mock_client.reset_mock()
    msg = await ws.call(LIST, entries=[{"kitchenowl_id": 11, "date": "2026-11-18"}])
    assert msg["success"], msg
    await hass.async_block_till_done()
    names = {call[0].split(".")[0] for call in mock_client.mock_calls if call[0]}
    assert names <= ALLOWED, names - ALLOWED
    assert "add_recipe_to_shoppinglist" in names
    assert not any("delete" in name for name in names)


# ----- S5 counts like the shopping tab -------------------------------------------


async def test_summary_matches_shopping(ws: WS, mock_client: MagicMock) -> None:
    mock_client.list_shoppinglist_items = AsyncMock(
        return_value=[
            {"id": 201, "name": "Tomaten", "description": "2 Dose", "category": None},
            {"id": 202, "name": "Butter", "description": "50g", "category": None},
            {"id": 203, "name": "Salz", "description": "", "category": None},
            {"id": 204, "name": "Milch", "description": "1 l", "category": None},
        ]
    )
    store = ws.entry.runtime_data.store
    now = dt_util.utcnow().isoformat()
    store.async_set_picnic_sent(201, "p1", 1, at=now, description="2 Dose")
    store.async_set_picnic_sent(202, "p2", 1, uncertain=True, at=now, description="50g")
    store.async_set_picnic_sent(204, "p4", 1, at=now, description="0,5 l")
    summary = await ws.call("eatfresh/shopping/summary")
    shopping = await ws.call("eatfresh/shopping")
    assert shopping["success"], shopping
    open_items = [
        item
        for item in shopping["result"]["items"]
        if item["sent_at"] is None or item["sent_uncertain"]
    ]
    assert summary["result"]["open"] == len(open_items) == 3


# ----- way back with the store of 0.6.3 ----------------------------------------


def _store_063() -> Any:
    path = Path(__file__).parent / "legacy_store_063.py"
    spec = importlib.util.spec_from_file_location(
        "custom_components.eatfresh._legacy_store_063", path
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.STORAGE_MINOR_VERSION = 6  # as built for 0.6.3
    return module


async def test_way_back_with_real_063_store(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    store = FavoritesStore(hass)
    await store.async_load()
    store.async_mark_on_list(["2026-11-18:11"])
    store.async_set_planner_note(TODAY, "Notiz")
    store.async_hide(7)
    store.async_set_week_list_time(MONDAY)
    await _save(hass)
    assert hass_storage[STORAGE_KEY]["minor_version"] == 7

    legacy = _store_063()
    old = legacy.FavoritesStore(hass)
    await old.async_load()  # no error, no migration
    assert old.planner_notes([TODAY]) == {"2026-11-18": "Notiz"}
    assert old.is_hidden(7)
    assert old.week_list_time(MONDAY) is not None
    old.async_hide(8)
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]
    assert saved["minor_version"] == 6
    assert "planner_on_list" not in saved["data"]  # lost on the way back

    # Up again: the week counts as sent before 1.0.0 and waits for the plan.
    again = FavoritesStore(hass)
    await again.async_load()
    assert again.has_on_list_pending
    assert again.is_hidden(8)


def test_store_063_helper_is_the_released_file() -> None:
    text = (Path(__file__).parent / "legacy_store_063.py").read_text(encoding="utf-8")
    assert "STORAGE_MINOR_VERSION" in text
    assert "planner_on_list" not in text
    assert image_cache_module.MAX_PARALLEL_RESIZES == 1
