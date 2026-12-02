"""1.0.0, stage 3: free entries of the shopping list, origin and "self or Picnic".

S12 ``eatfresh/shopping/add``, S13 ``update``, S14 ``remove``, S15 ``undo``,
S16 ``set_buyer`` and S17 ``eatfresh/shopping`` with ``tidy``, ``from``,
``free``, ``group``, ``buyer`` and ``groups``. KitchenOwl is faked the way
it was measured on the test KitchenOwl (2.12.2026): ``add-item-by-name`` does
nothing for an entry already on the list, setting the amount text puts an
entry back on the list, a row put on the list again gets a new
``created_at``. No network, no Picnic.
"""

from __future__ import annotations

import ast
import asyncio
import re
from datetime import date, timedelta
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import EVENT_HOMEASSISTANT_FINAL_WRITE
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh import picnic, shop_memory
from custom_components.eatfresh.const import (
    CONF_WRITE_CATEGORIES,
    DOMAIN,
    MAX_ORIGIN_PARTS,
    MAX_SHOP_ORIGIN,
    STORAGE_KEY,
)
from custom_components.eatfresh.errors import KitchenOwlAuthError, KitchenOwlError
from custom_components.eatfresh.kitchenowl import KitchenOwlClient, shopping_items
from custom_components.eatfresh.store import FavoritesStore

from .test_kitchenowl import BASE, client, last_request, session  # noqa: F401
from .test_picnic import FakeClient, FakePicnic
from .test_v061_move import Plan, entry
from .test_websocket_api import WS

PACKAGE = Path(__file__).resolve().parents[1] / "custom_components" / "eatfresh"
ADD = "eatfresh/shopping/add"
UPDATE = "eatfresh/shopping/update"
REMOVE = "eatfresh/shopping/remove"
UNDO = "eatfresh/shopping/undo"
BUYER = "eatfresh/shopping/set_buyer"
SHOP = "eatfresh/shopping"
TODAY = date(2026, 11, 18)  # a Wednesday
OLD_FIELDS = {
    "item_id",
    "name",
    "description",
    "product",
    "amount",
    "skip",
    "sent_at",
    "sent_uncertain",
    "cart_hint",
    "rest",
    "exact",
    "small",
    "small_amount",
    "department",
}
NEW_WRITES = ("add_item_by_name", "set_list_item_description")


@pytest.fixture(autouse=True)
def fixed_today() -> Any:
    """Make today 2026-11-18, 12:00 in the time zone of Home Assistant."""

    def now(*_args: Any) -> Any:
        return dt_util.as_local(dt_util.start_of_local_day(TODAY) + timedelta(hours=12))

    with patch("custom_components.eatfresh.runtime.dt_util.now", side_effect=now):
        yield


def _merge(old: str, new: str) -> str:
    """KitchenOwl's adding up, as far as these tests need it."""
    if not old:
        old = "1x"
    one = re.fullmatch(r"(\d+(?:\.\d+)?)\s*([^\d\s,]*)", old)
    two = re.fullmatch(r"(\d+(?:\.\d+)?)\s*([^\d\s,]*)", new)
    if one and two and one.group(2).lower() == two.group(2).lower():
        total = float(one.group(1)) + float(two.group(1))
        number = f"{total:g}"
        return f"{number}{one.group(2)}"
    return f"{old}, {new}"


class FakeKO:
    """The shopping list and the item catalog of KitchenOwl, as measured."""

    def __init__(self, mock_client: MagicMock) -> None:
        self.client = mock_client
        self.catalog: dict[int, dict[str, Any]] = {
            701: {"name": "Milch", "category": None},
            702: {"name": "Zwiebel", "category": None},
            703: {"name": "Butter", "category": None},
            704: {"name": "Salz", "category": None},
            705: {"name": "Tomaten", "category": None},
        }
        self.rows: list[dict[str, Any]] = []
        self.clock = 1_796_200_000_000
        self.next_id = 900
        self.fail_next: dict[str, Exception] = {}
        # Errors after which the write still happened (a lost answer).
        self.written_anyway: set[str] = set()
        self.recipes: dict[int, dict[str, Any]] = {
            11: {
                "id": 11,
                "name": "Shakshuka",
                "yields": None,
                "items": [
                    {"id": 702, "name": "Zwiebel", "description": "1"},
                    {"id": 705, "name": "Tomaten", "description": "400g"},
                ],
            },
            12: {
                "id": 12,
                "name": "Linsen-Dal",
                "yields": None,
                "items": [
                    {"id": 702, "name": "Zwiebel", "description": "2"},
                    {"id": 703, "name": "Butter", "description": "20g"},
                ],
            },
        }
        mock_client.list_shoppinglist_items = AsyncMock(side_effect=self.list)
        mock_client.add_item_by_name = AsyncMock(side_effect=self.by_name)
        mock_client.add_item_to_shoppinglist = AsyncMock(side_effect=self.recipeitem)
        mock_client.set_list_item_description = AsyncMock(side_effect=self.set_text)
        mock_client.remove_from_shoppinglist = AsyncMock(side_effect=self.remove)
        mock_client.get_item = AsyncMock(side_effect=self.get_item)
        mock_client.list_categories = AsyncMock(return_value=[])
        mock_client.set_item_category = AsyncMock(return_value=None)
        mock_client.get_recipe = AsyncMock(
            side_effect=lambda rid: dict(self.recipes[rid])
        )
        mock_client.add_recipe_to_shoppinglist = AsyncMock(side_effect=self.recipe)
        mock_client.list_recipes.return_value = [
            {"id": rid, "name": r["name"], "source": None, "photo": None, "tags": []}
            for rid, r in self.recipes.items()
        ]

    def _fail(self, name: str) -> bool:
        """Raise a prepared error; True when the write happens anyway."""
        err = self.fail_next.pop(name, None)
        if err is None:
            return False
        if name in self.written_anyway:
            self.written_anyway.discard(name)
            self._pending = err
            return True
        raise err

    def _tick(self) -> int:
        self.clock += 1000
        return self.clock

    def row(self, item_id: int) -> dict[str, Any] | None:
        return next((r for r in self.rows if r["id"] == item_id), None)

    def text(self, item_id: int) -> str | None:
        row = self.row(item_id)
        return None if row is None else row["description"]

    def put(self, item_id: int, description: str) -> None:
        """Put an entry on the list by hand (another app)."""
        self.rows.append(
            {
                "id": item_id,
                "name": self.catalog[item_id]["name"],
                "description": description,
                "category": self.catalog[item_id]["category"],
                "created_at": self._tick(),
            }
        )

    async def list(self, list_id: int) -> list[dict[str, Any]]:
        assert list_id == 2
        if (err := self.fail_next.pop("list", None)) is not None:
            raise err
        return [dict(r) for r in sorted(self.rows, key=lambda r: r["name"].lower())]

    def _after(self, name: str) -> None:
        pending = getattr(self, "_pending", None)
        if pending is not None:
            self._pending = None
            raise pending

    async def by_name(self, list_id: int, name: str, description: str) -> dict:
        written = self._fail("by_name")
        key = name.strip().lower()
        item_id = next(
            (i for i, it in self.catalog.items() if it["name"].strip().lower() == key),
            None,
        )
        if item_id is None:
            self.next_id += 1
            item_id = self.next_id
            self.catalog[item_id] = {"name": name.strip(), "category": None}
        if self.row(item_id) is None:  # on the list: nothing happens (measured)
            self.put(item_id, description)
        if written:
            self._after("by_name")
        return {"id": item_id, "name": self.catalog[item_id]["name"]}

    async def recipeitem(
        self, list_id: int, item_id: int, name: str, description: str
    ) -> None:
        written = self._fail("recipeitem")
        row = self.row(item_id)
        if row is None:
            self.put(item_id, description)
        else:
            row["description"] = _merge(row["description"], description)
        if written:
            self._after("recipeitem")

    async def set_text(self, list_id: int, item_id: int, description: str) -> dict:
        written = self._fail("set_text")
        row = self.row(item_id)
        if row is None:  # measured: setting the text puts it back on the list
            self.put(item_id, description)
        else:
            row["description"] = description
        if written:
            self._after("set_text")
        return dict(self.row(item_id) or {})

    async def remove(self, list_id: int, item_id: int) -> None:
        written = self._fail("remove")
        self.rows = [r for r in self.rows if r["id"] != item_id]
        if written:
            self._after("remove")

    async def get_item(self, item_id: int) -> dict | None:
        item = self.catalog.get(item_id)
        if item is None:
            return None
        return {"id": item_id, "name": item["name"], "category": item["category"]}

    async def recipe(
        self,
        list_id: int,
        recipe_id: int,
        recipe: dict | None = None,
        servings: int | None = None,
    ) -> int:
        recipe = recipe or self.recipes[recipe_id]
        items = [item for item, _s in shopping_items(recipe, servings)]
        for item in items:
            row = self.row(item["id"])
            if row is None:
                self.put(item["id"], item["description"])
            else:
                row["description"] = _merge(row["description"], item["description"])
        return len(items)


@pytest.fixture
def ko(mock_client: MagicMock) -> FakeKO:
    return FakeKO(mock_client)


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client, ko: FakeKO) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


def store_of(ws: WS) -> FavoritesStore:
    return ws.entry.runtime_data.store  # type: ignore[attr-defined]


def item_of(result: dict[str, Any], item_id: int) -> dict[str, Any]:
    return next(item for item in result["items"] if item["item_id"] == item_id)


def new_writes(fake: MagicMock) -> list[str]:
    return [c[0] for c in fake.mock_calls if c[0] in NEW_WRITES]


async def add(ws: WS, text: str, request_id: str | None = None) -> dict[str, Any]:
    add.count = getattr(add, "count", 0) + 1  # type: ignore[attr-defined]
    rid = request_id or f"request-{add.count:04d}"  # type: ignore[attr-defined]
    return await ws.call(ADD, text=text, request_id=rid)


async def shop(ws: WS, **kwargs: Any) -> dict[str, Any]:
    msg = await ws.call(SHOP, **kwargs)
    assert msg["success"], msg
    return msg["result"]


# ----- S12: free entries ----------------------------------------------------------


async def test_add_new_name_uses_add_item_by_name_once(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    msg = await add(ws, "Hafermilch 2 l", "4f1c9a2e-77b0-4d0e-9a51-2c3d4e5f6a7b")
    assert msg["success"], msg
    result = msg["result"]
    mock_client.add_item_by_name.assert_awaited_once_with(2, "Hafermilch", "2l")
    mock_client.add_item_to_shoppinglist.assert_not_awaited()
    mock_client.set_list_item_description.assert_not_awaited()
    assert result["status"] == "added"
    assert result["parsed"] == {"name": "Hafermilch", "description": "2l"}
    assert re.fullmatch(r"[0-9a-f]{32}", result["undo_token"])
    item = result["item"]
    assert set(item) == OLD_FIELDS | {"from", "free", "group", "buyer"}
    assert item["item_id"] == 901
    assert item["name"] == "Hafermilch"
    assert item["description"] == "2l"
    assert item["department"] == "dairy"  # classify, no category yet
    assert item["from"] == []
    assert item["free"] is True
    assert item["group"] == "free"
    assert item["buyer"] == "self"
    # A new item stays in the catalog (EatFresh never deletes items).
    assert ko.catalog[901]["name"] == "Hafermilch"


async def test_add_existing_name_with_amount_adds_up(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "2l")
    msg = await add(ws, "  MILCH 1 l ")
    assert msg["success"], msg
    # Never add-item-by-name for a name on the list: it would do nothing.
    mock_client.add_item_by_name.assert_not_awaited()
    mock_client.add_item_to_shoppinglist.assert_awaited_once_with(2, 701, "Milch", "1l")
    assert msg["result"]["status"] == "merged"
    assert msg["result"]["item"]["description"] == "3l"
    assert ko.text(701) == "3l"


async def test_add_existing_name_without_amount_sets_it(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(704, "")
    msg = await add(ws, "Salz 1 Pck")
    assert msg["success"], msg
    mock_client.set_list_item_description.assert_awaited_once_with(2, 704, "1 Pck.")
    mock_client.add_item_to_shoppinglist.assert_not_awaited()
    mock_client.add_item_by_name.assert_not_awaited()
    assert msg["result"]["status"] == "set"
    assert ko.text(704) == "1 Pck."  # not "2x" as adding up would give


async def test_add_existing_name_without_new_amount_writes_nothing(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "2l")
    msg = await add(ws, "milch")
    assert msg["success"], msg
    assert msg["result"]["status"] == "exists"
    assert msg["result"]["undo_token"] is None
    assert msg["result"]["item"]["description"] == "2l"
    assert new_writes(mock_client) == []
    mock_client.add_item_to_shoppinglist.assert_not_awaited()
    assert store_of(ws).shop_origin(701) is None


@pytest.mark.parametrize("text", ["", "   ", "2", "\x00\x01", "a" * 121, "2 l"])
async def test_add_invalid_text_asks_nothing(
    ws: WS, mock_client: MagicMock, text: str
) -> None:
    calls = mock_client.list_shoppinglist_items.await_count
    msg = await add(ws, text)
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_text"
    assert msg["error"]["translation_key"] == "invalid_text"
    assert mock_client.list_shoppinglist_items.await_count == calls
    assert new_writes(mock_client) == []


async def test_add_120_signs_is_fine(ws: WS) -> None:
    msg = await add(ws, "  " + "a" * 120 + "  ")
    assert msg["success"], msg
    assert msg["result"]["parsed"]["name"] == "a" * 120


@pytest.mark.parametrize("request_id", ["short", "x" * 65, "with space1", "ä" * 10])
async def test_add_invalid_request_id(
    ws: WS, mock_client: MagicMock, request_id: str
) -> None:
    msg = await ws.call(ADD, text="Milch", request_id=request_id)
    assert msg["error"]["code"] == "invalid_format"
    assert new_writes(mock_client) == []


async def test_add_same_request_id_writes_once(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    first = await add(ws, "Milch 2 l", "same-request-1")
    second = await add(ws, "Milch 2 l", "same-request-1")
    assert first["success"] and second["success"]
    assert second["result"] == first["result"]
    assert mock_client.add_item_by_name.await_count == 1
    assert ko.text(701) == "2l"
    third = await add(ws, "Milch 2 l", "other-request-1")
    assert third["result"]["status"] == "merged"
    assert ko.text(701) == "4l"


async def test_add_lost_answer_is_not_written_twice(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "2l")
    ko.fail_next["recipeitem"] = KitchenOwlError("timed out")
    ko.written_anyway.add("recipeitem")
    msg = await add(ws, "Milch 1 l", "lost-answer-1")
    assert msg["error"]["code"] == "kitchenowl_error"
    assert ko.text(701) == "3l"  # it went through
    again = await add(ws, "Milch 1 l", "lost-answer-1")
    assert again["success"], again
    assert again["result"]["status"] == "merged"
    assert mock_client.add_item_to_shoppinglist.await_count == 1
    assert ko.text(701) == "3l"
    # Undo knows the text from before the first try.
    undo = await ws.call(UNDO, undo_token=again["result"]["undo_token"])
    assert undo["success"], undo
    assert ko.text(701) == "2l"


async def test_add_failed_without_write_is_written_on_the_next_try(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.fail_next["by_name"] = KitchenOwlError("HTTP 500")
    msg = await add(ws, "Milch 1 l", "failed-first-1")
    assert msg["error"]["code"] == "kitchenowl_error"
    assert ko.row(701) is None
    again = await add(ws, "Milch 1 l", "failed-first-1")
    assert again["result"]["status"] == "added"
    assert ko.text(701) == "1l"


async def test_add_auth_error(ws: WS, ko: FakeKO) -> None:
    ko.fail_next["by_name"] = KitchenOwlAuthError("401")
    msg = await add(ws, "Milch")
    assert msg["error"]["code"] == "kitchenowl_auth"


async def test_add_missing_after_write_is_an_error(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    mock_client.add_item_by_name = AsyncMock(return_value={"id": 950, "name": "X"})
    msg = await add(ws, "Geisterwort")
    assert msg["error"]["code"] == "kitchenowl_error"


async def test_add_category_only_for_a_new_item_and_with_the_option(
    hass: HomeAssistant, ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    entry = ws.entry  # type: ignore[attr-defined]
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, CONF_WRITE_CATEGORIES: False}
    )
    await add(ws, "Hafermilch")
    await hass.async_block_till_done()
    mock_client.set_item_category.assert_not_awaited()
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, CONF_WRITE_CATEGORIES: True}
    )
    mock_client.list_categories.return_value = [
        {"id": 9, "name": "Milchprodukte", "default_key": "dairy"}
    ]
    msg = await add(ws, "Sojamilch")
    assert msg["result"]["status"] == "added"
    await hass.async_block_till_done()
    mock_client.set_item_category.assert_awaited_once_with(902, 9)
    # Adding up on an entry that is there writes no category.
    mock_client.set_item_category.reset_mock()
    await add(ws, "Sojamilch 1 l")
    await hass.async_block_till_done()
    mock_client.set_item_category.assert_not_awaited()


# ----- S13: amount ------------------------------------------------------------------


async def test_update_not_on_list_writes_nothing(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    msg = await ws.call(UPDATE, item_id=701, description="3 l", expect="2l")
    assert msg["error"]["code"] == "not_on_list"
    # Setting the text would put the entry back on the list.
    mock_client.set_list_item_description.assert_not_awaited()
    assert ko.row(701) is None


async def test_update_other_text_is_entry_changed(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "5l")
    msg = await ws.call(UPDATE, item_id=701, description="3 l", expect="2l")
    assert msg["error"]["code"] == "entry_changed"
    assert msg["error"]["translation_key"] == "entry_changed"
    assert msg["error"]["translation_placeholders"] == {"current": "5l"}
    mock_client.set_list_item_description.assert_not_awaited()


async def test_update_writes_the_form_that_adds_up(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "2l")
    msg = await ws.call(UPDATE, item_id=701, description="3 l", expect="2l")
    assert msg["success"], msg
    mock_client.set_list_item_description.assert_awaited_once_with(2, 701, "3l")
    assert msg["result"]["item"]["description"] == "3l"
    assert re.fullmatch(r"[0-9a-f]{32}", msg["result"]["undo_token"])
    msg = await ws.call(UPDATE, item_id=701, description="etwas")
    assert msg["result"]["item"]["description"] == "etwas"
    msg = await ws.call(UPDATE, item_id=701, description="")
    assert msg["success"], msg
    assert ko.text(701) == ""


async def test_update_same_text_writes_nothing(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "3l")
    msg = await ws.call(UPDATE, item_id=701, description=" 3 l ", expect="3l")
    assert msg["success"], msg
    assert msg["result"]["undo_token"] is None
    mock_client.set_list_item_description.assert_not_awaited()


async def test_update_too_long(ws: WS, ko: FakeKO, mock_client: MagicMock) -> None:
    ko.put(701, "3l")
    msg = await ws.call(UPDATE, item_id=701, description="x" * 61)
    assert msg["error"]["code"] == "invalid_text"
    assert mock_client.list_shoppinglist_items.await_count == 0
    msg = await ws.call(UPDATE, item_id=701, description="x" * 60)
    assert msg["success"], msg


async def test_update_keeps_the_origin(ws: WS, ko: FakeKO) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    msg = await ws.call(UPDATE, item_id=705, description="1 kg")
    assert msg["success"], msg
    assert msg["result"]["item"]["group"] == "recipe:11"


# ----- S14: remove ------------------------------------------------------------------


async def test_remove_is_not_done_and_takes_the_marks_along(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store = store_of(ws)
    store.async_set_picnic_sent(705, "s1", 1, uncertain=True, description="400g")
    store.async_add_list_exact(705, [("Dose", 1, 0.5)])
    msg = await ws.call(REMOVE, item_id=705, expect="400g")
    assert msg["success"], msg
    assert msg["result"]["item_id"] == 705
    token = msg["result"]["undo_token"]
    assert re.fullmatch(r"[0-9a-f]{32}", token)
    mock_client.remove_from_shoppinglist.assert_awaited_once_with(2, 705)
    assert ko.row(705) is None
    assert store.shop_done(705) is None  # not under "Done"
    assert store.picnic_sent(705) is None
    assert store.list_exact(705) is None
    assert store.shop_origin(705) is None
    mark = ws.entry.runtime_data.shop_undo.get(token)  # type: ignore[attr-defined]
    assert mark.picnic["product_id"] == "s1"
    assert mark.exact["unit"] == "Dose"
    assert mark.origin["from"][0]["recipe_id"] == 11
    result = await shop(ws)
    assert result["done"] == []


async def test_remove_checks(ws: WS, ko: FakeKO, mock_client: MagicMock) -> None:
    msg = await ws.call(REMOVE, item_id=701)
    assert msg["error"]["code"] == "not_on_list"
    ko.put(701, "2l")
    msg = await ws.call(REMOVE, item_id=701, expect="1l")
    assert msg["error"]["code"] == "entry_changed"
    assert msg["error"]["translation_placeholders"] == {"current": "2l"}
    mock_client.remove_from_shoppinglist.assert_not_awaited()


# ----- S15: undo ---------------------------------------------------------------------


async def test_undo_of_a_new_entry_takes_it_off(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    msg = await add(ws, "Hafermilch 2 l")
    token = msg["result"]["undo_token"]
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["success"], undo
    assert undo["result"] == {"kind": "add", "item": None}
    assert ko.row(901) is None
    assert 901 in ko.catalog  # the item stays
    assert store_of(ws).shop_origin(901) is None
    again = await ws.call(UNDO, undo_token=token)
    assert again["error"]["code"] == "undo_expired"  # once only


async def test_undo_of_merged_and_set_puts_the_text_back(ws: WS, ko: FakeKO) -> None:
    ko.put(701, "2l")
    ko.put(704, "")
    merged = await add(ws, "Milch 1 l")
    setting = await add(ws, "Salz 1 Prise")
    assert ko.text(701) == "3l" and ko.text(704) == "1 Prise"
    undo = await ws.call(UNDO, undo_token=merged["result"]["undo_token"])
    assert undo["result"]["kind"] == "add"
    assert undo["result"]["item"]["description"] == "2l"
    undo = await ws.call(UNDO, undo_token=setting["result"]["undo_token"])
    assert undo["result"]["item"]["description"] == ""
    assert store_of(ws).shop_origin(701) is None  # as before the add


async def test_undo_of_an_update(ws: WS, ko: FakeKO) -> None:
    ko.put(701, "2l")
    msg = await ws.call(UPDATE, item_id=701, description="3 l", expect="2l")
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["result"]["kind"] == "update"
    assert undo["result"]["item"]["description"] == "2l"
    assert ko.text(701) == "2l"


async def test_undo_of_a_remove_puts_everything_back(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store = store_of(ws)
    store.async_set_picnic_sent(705, "s1", 1, description="400g")
    origin = store.shop_origin(705)
    msg = await ws.call(REMOVE, item_id=705, expect="400g")
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert undo["result"]["kind"] == "remove"
    assert undo["result"]["item"]["description"] == "400g"
    assert undo["result"]["item"]["group"] == "recipe:11"
    mock_client.add_item_to_shoppinglist.assert_awaited_once_with(
        2, 705, "Tomaten", "400g"
    )
    assert store.picnic_sent(705)["product_id"] == "s1"
    assert store.shop_origin(705)["from"] == origin["from"]
    # The new row (new created_at) keeps the origin on the next read.
    result = await shop(ws)
    assert item_of(result, 705)["from"][0]["kitchenowl_id"] == 11


async def test_undo_of_a_remove_adds_up_when_it_is_back(ws: WS, ko: FakeKO) -> None:
    ko.put(701, "2l")
    msg = await ws.call(REMOVE, item_id=701)
    ko.put(701, "1l")
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert ko.text(701) == "3l"


async def test_undo_of_a_remove_item_gone(ws: WS, ko: FakeKO) -> None:
    ko.put(701, "2l")
    msg = await ws.call(REMOVE, item_id=701)
    del ko.catalog[701]
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["error"]["code"] == "item_gone"


async def test_undo_after_a_change_elsewhere_keeps_the_mark(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "2l")
    msg = await ws.call(UPDATE, item_id=701, description="3 l")
    ko.row(701)["description"] = "7l"  # another device
    token = msg["result"]["undo_token"]
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["error"]["code"] == "entry_changed"
    assert undo["error"]["translation_placeholders"] == {"current": "7l"}
    assert mock_client.set_list_item_description.await_count == 1
    ko.row(701)["description"] = "3l"
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["success"], undo
    assert ko.text(701) == "2l"


async def test_undo_of_a_new_entry_ticked_off_elsewhere(ws: WS, ko: FakeKO) -> None:
    msg = await add(ws, "Milch 2 l")
    ko.rows.clear()
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["error"]["code"] == "entry_changed"
    assert undo["error"]["translation_placeholders"] == {"current": ""}


async def test_undo_expires_after_ten_minutes(ws: WS, ko: FakeKO) -> None:
    ko.put(701, "2l")
    msg = await ws.call(UPDATE, item_id=701, description="3 l")
    now = shop_memory.monotonic()
    with patch.object(shop_memory, "monotonic", return_value=now + 601):
        undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["error"]["code"] == "undo_expired"
    assert ko.text(701) == "3l"


async def test_undo_after_a_restart(
    hass: HomeAssistant, ws: WS, ko: FakeKO, hass_ws_client
) -> None:
    ko.put(701, "2l")
    msg = await ws.call(UPDATE, item_id=701, description="3 l")
    entry = ws.entry  # type: ignore[attr-defined]
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    fresh = WS(await hass_ws_client())
    undo = await fresh.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["error"]["code"] == "undo_expired"


async def test_undo_lost_answer_is_not_written_twice(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    ko.put(701, "2l")
    msg = await ws.call(REMOVE, item_id=701)
    ko.fail_next["recipeitem"] = KitchenOwlError("timed out")
    ko.written_anyway.add("recipeitem")
    token = msg["result"]["undo_token"]
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["error"]["code"] == "kitchenowl_error"
    assert ko.text(701) == "2l"
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["success"], undo
    assert ko.text(701) == "2l"  # not 4l
    assert mock_client.add_item_to_shoppinglist.await_count == 1


def test_undo_store_limits() -> None:
    marks = shop_memory.ShopUndoStore()
    tokens = [
        marks.add(shop_memory.ShopUndo("update", i, "x", "1", "2")) for i in range(21)
    ]
    assert len(marks) == 20
    assert marks.get(tokens[0]) is None
    assert marks.get(tokens[-1]).item_id == 20
    requests = shop_memory.ShopRequestStore()
    for i in range(51):
        requests.put(None, f"request-{i:03d}", {"n": i})
    assert requests.get(None, "request-000") is None
    assert requests.get(None, "request-050") == {"n": 50}
    now = shop_memory.monotonic()
    with patch.object(shop_memory, "monotonic", return_value=now + 3601):
        assert requests.get(None, "request-050") is None


# ----- origin (K7) -----------------------------------------------------------------


async def test_origin_by_the_recipe_page_and_the_action(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await hass.services.async_call(
        DOMAIN,
        "add_recipe_to_shopping_list",
        {"recipe_id": 12},
        blocking=True,
        return_response=True,
    )
    result = await shop(ws)
    onion = item_of(result, 702)
    # Without a day both, in the order of the transfers.
    assert onion["from"] == [
        {"kitchenowl_id": 11, "name": "Shakshuka", "date": None},
        {"kitchenowl_id": 12, "name": "Linsen-Dal", "date": None},
    ]
    assert onion["free"] is False
    assert onion["group"] == "recipe:11"
    assert onion["description"] == "3"  # the whole amount only
    assert item_of(result, 703)["group"] == "recipe:12"


async def test_origin_by_the_week_and_by_entries(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    Plan(
        mock_client,
        [entry(12, TODAY, 2), entry(11, TODAY + timedelta(days=2), 2)],
    )
    msg = await ws.call(
        "eatfresh/planner/shopping_list",
        entries=[{"kitchenowl_id": 11, "date": "2026-11-20"}],
    )
    assert msg["success"], msg
    msg = await ws.call("eatfresh/planner/shopping_list", week_start="2026-11-16")
    assert msg["success"], msg
    result = await shop(ws)
    onion = item_of(result, 702)
    assert onion["from"] == [
        {"kitchenowl_id": 12, "name": "Linsen-Dal", "date": "2026-11-18"},
        {"kitchenowl_id": 11, "name": "Shakshuka", "date": "2026-11-20"},
    ]
    # The earliest day decides the group.
    assert onion["group"] == "recipe:12"
    groups = result["groups"]
    assert [g["key"] for g in groups] == ["recipe:12", "recipe:11"]
    assert groups[0] == {
        "key": "recipe:12",
        "kitchenowl_id": 12,
        "name": "Linsen-Dal",
        "dates": ["2026-11-18"],
        "buyer": "self",
        "count": 2,
    }
    assert groups[1]["count"] == 1  # only the tomatoes; the onion is in 12


async def test_origin_of_an_entry_that_was_there_is_free_as_well(
    ws: WS, ko: FakeKO
) -> None:
    ko.put(702, "1")
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    result = await shop(ws)
    onion = item_of(result, 702)
    assert onion["free"] is True
    assert onion["group"] == "recipe:11"
    assert item_of(result, 705)["free"] is False


async def test_origin_of_a_free_entry_and_a_recipe(ws: WS, ko: FakeKO) -> None:
    await add(ws, "Zwiebel 2")
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    result = await shop(ws)
    onion = item_of(result, 702)
    assert onion["free"] is True
    assert onion["group"] == "recipe:11"
    assert [g["key"] for g in result["groups"]] == ["recipe:11"]


async def test_origin_goes_when_the_entry_leaves_the_list(ws: WS, ko: FakeKO) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    ko.rows = [r for r in ko.rows if r["id"] != 705]  # another app took it off
    await shop(ws)
    assert store_of(ws).shop_origin(705) is None
    assert store_of(ws).shop_origin(702) is not None


async def test_origin_stays_while_done_and_after_back_on_the_list(
    ws: WS, ko: FakeKO
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=705))["success"]
    await shop(ws)
    assert store_of(ws).shop_origin(705) is not None
    assert (await ws.call("eatfresh/shopping/uncheck", item_id=705))["success"]
    result = await shop(ws)  # a new row (new created_at)
    assert item_of(result, 705)["group"] == "recipe:11"
    result = await shop(ws)
    assert item_of(result, 705)["group"] == "recipe:11"


async def test_origin_resets_when_the_row_was_set_anew(ws: WS, ko: FakeKO) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)  # learns the row
    ko.rows = [r for r in ko.rows if r["id"] != 705]
    ko.put(705, "1 Dose")  # by hand in another app: a new row
    result = await shop(ws)
    assert item_of(result, 705)["from"] == []
    assert item_of(result, 705)["group"] == "free"


async def test_origin_follows_a_move_in_the_plan(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    Plan(mock_client, [entry(11, TODAY, 2)])
    await ws.call(
        "eatfresh/planner/shopping_list",
        entries=[{"kitchenowl_id": 11, "date": "2026-11-18"}],
    )
    msg = await ws.call(
        "eatfresh/planner/move",
        kitchenowl_id=11,
        from_date="2026-11-18",
        to_date="2026-11-21",
    )
    assert msg["success"], msg
    result = await shop(ws)
    assert item_of(result, 705)["from"][0]["date"] == "2026-11-21"
    # Taking it off the plan leaves the origin as it is.
    await ws.call("eatfresh/planner/remove", kitchenowl_id=11, date="2026-11-21")
    result = await shop(ws)
    assert item_of(result, 705)["from"][0]["date"] == "2026-11-21"


async def test_origin_limits(hass: HomeAssistant) -> None:
    store = FavoritesStore(hass)
    await store.async_load()
    for recipe_id in range(1, 15):
        store.async_add_shop_origin(5, [{"recipe_id": recipe_id, "name": "R"}])
    parts = store.shop_origin(5)["from"]
    assert len(parts) == MAX_ORIGIN_PARTS == 12
    assert parts[0]["recipe_id"] == 3  # the oldest went
    for item_id in range(10, 10 + MAX_SHOP_ORIGIN + 1):
        store.async_add_shop_origin(item_id, [{"recipe_id": 1}])
    assert store.shop_origin(5) is None
    assert store.shop_origin(10) is None
    assert store.shop_origin(10 + MAX_SHOP_ORIGIN) is not None


async def test_origin_parts_older_than_60_days_go(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    store = FavoritesStore(hass)
    await store.async_load()
    store.async_add_shop_origin(5, [{"recipe_id": 1, "name": "A"}])
    freezer.tick(timedelta(days=61))
    store.async_add_shop_origin(5, [{"recipe_id": 2, "name": "B"}])
    store.async_prune_shop_origin([{"id": 5, "created_at": 1}], dt_util.utcnow())
    assert [p["recipe_id"] for p in store.shop_origin(5)["from"]] == [2]


async def test_origin_added_during_a_read_stays(hass: HomeAssistant) -> None:
    store = FavoritesStore(hass)
    await store.async_load()
    started = dt_util.utcnow() - timedelta(seconds=1)
    store.async_add_shop_origin(5, [{"recipe_id": 1}])
    store.async_prune_shop_origin([], started)  # the read began before
    assert store.shop_origin(5) is not None
    store.async_prune_shop_origin([], dt_util.utcnow() + timedelta(seconds=1))
    assert store.shop_origin(5) is None


# ----- S16 and buyer ---------------------------------------------------------------


@pytest.fixture
def fake_picnic(hass: HomeAssistant) -> FakePicnic:
    return FakePicnic(hass, FakeClient())


async def test_buyer_default_choice_and_skip(
    ws: WS, ko: FakeKO, fake_picnic: FakePicnic
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await add(ws, "Klopapier")
    result = await shop(ws)
    assert {i["item_id"]: i["buyer"] for i in result["items"]} == {
        702: "self",
        705: "self",
        901: "self",
    }
    assert (await ws.call(BUYER, group="recipe:11", buyer="picnic"))["result"] == {}
    assert (await ws.call(BUYER, group="free", buyer="picnic"))["success"]
    await ws.call("eatfresh/picnic/skip", name="Zwiebel", skip=True)
    result = await shop(ws)
    assert item_of(result, 705)["buyer"] == "picnic"
    assert item_of(result, 702)["buyer"] == "self"  # never at Picnic wins
    assert item_of(result, 901)["buyer"] == "picnic"
    assert [(g["key"], g["buyer"]) for g in result["groups"]] == [
        ("recipe:11", "picnic"),
        ("free", "picnic"),
    ]
    # Nothing went to Picnic.
    assert fake_picnic.client.searches == []
    assert fake_picnic.added == []


async def test_buyer_without_picnic_is_always_self(ws: WS, ko: FakeKO) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await ws.call(BUYER, group="recipe:11", buyer="picnic")
    result = await shop(ws)
    assert result["picnic"]["reason_code"] == "not_set_up"
    assert {i["buyer"] for i in result["items"]} == {"self"}
    assert result["groups"][0]["buyer"] == "self"


async def test_buyer_is_dropped_when_its_group_is_gone(
    ws: WS, ko: FakeKO, fake_picnic: FakePicnic
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await ws.call(BUYER, group="recipe:11", buyer="picnic")
    await ws.call(BUYER, group="recipe:99", buyer="picnic")  # not on the list
    store = store_of(ws)
    assert store.shop_buyer("recipe:99") == "picnic"
    await shop(ws)
    assert store.shop_buyer("recipe:99") is None
    assert store.shop_buyer("recipe:11") == "picnic"
    ko.rows.clear()
    await shop(ws)
    assert store.shop_buyer("recipe:11") is None
    # The same recipe later starts with "self" again.
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    result = await shop(ws)
    assert item_of(result, 705)["buyer"] == "self"


@pytest.mark.parametrize(
    "kwargs",
    [
        {"group": "recipe:0", "buyer": "picnic"},
        {"group": "recipe:x", "buyer": "picnic"},
        {"group": "rezept:1", "buyer": "self"},
        {"group": "free", "buyer": "nobody"},
        {"group": "free"},
    ],
)
async def test_set_buyer_limits(ws: WS, kwargs: dict[str, Any]) -> None:
    msg = await ws.call(BUYER, **kwargs)
    assert msg["error"]["code"] == "invalid_format"


async def test_groups_order(ws: WS, ko: FakeKO, mock_client: MagicMock) -> None:
    ko.recipes[13] = {
        "id": 13,
        "name": "Brot",
        "yields": None,
        "items": [{"id": 704, "name": "Salz", "description": "1 Prise"}],
    }
    mock_client.list_recipes.return_value.append(
        {"id": 13, "name": "Brot", "source": None, "photo": None, "tags": []}
    )
    Plan(mock_client, [entry(11, TODAY + timedelta(days=3), 2), entry(12, TODAY, 2)])
    await add(ws, "Klopapier")
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[13])
    await ws.call(
        "eatfresh/planner/shopping_list",
        entries=[
            {"kitchenowl_id": 11, "date": "2026-11-21"},
            {"kitchenowl_id": 12, "date": "2026-11-18"},
        ],
    )
    result = await shop(ws)
    # Recipes by their earliest day, without a day after them, free last.
    assert [g["key"] for g in result["groups"]] == [
        "recipe:12",
        "recipe:11",
        "recipe:13",
        "free",
    ]
    assert result["groups"][2]["dates"] == []
    assert result["groups"][3] == {
        "key": "free",
        "kitchenowl_id": None,
        "name": None,
        "dates": [],
        "buyer": "self",
        "count": 1,
    }


async def test_groups_leave_out_entries_surely_in_the_cart(ws: WS, ko: FakeKO) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store = store_of(ws)
    store.async_set_picnic_sent(702, "s1", 1, description="1")
    store.async_set_picnic_sent(705, "s2", 1, description="400g")
    result = await shop(ws)
    assert result["groups"] == []
    store.async_set_picnic_sent(705, "s2", 1, uncertain=True, description="400g")
    result = await shop(ws)
    assert [(g["key"], g["count"]) for g in result["groups"]] == [("recipe:11", 1)]


# ----- S17: tidy and the old fields --------------------------------------------------


async def test_tidy_false_takes_nothing_off(
    ws: WS, ko: FakeKO, mock_client: MagicMock, freezer: FrozenDateTimeFactory
) -> None:
    ko.put(701, "2l")
    store_of(ws).async_set_picnic_sent(701, "s1", 1, description="2l")
    freezer.tick(timedelta(days=4))
    data = ws.entry.runtime_data  # type: ignore[attr-defined]
    with patch.object(
        data, "_async_take_off_cart", wraps=data._async_take_off_cart
    ) as take_off:
        result = await shop(ws, tidy=False)
        take_off.assert_not_called()
    mock_client.remove_from_shoppinglist.assert_not_awaited()
    assert item_of(result, 701)["sent_at"] is not None
    assert ko.row(701) is not None
    # Without tidy as before: the entry of the cart leaves the list.
    result = await shop(ws)
    mock_client.remove_from_shoppinglist.assert_awaited_once_with(2, 701)
    assert result["items"] == []


async def test_tidy_false_writes_nothing_at_all(
    ws: WS, ko: FakeKO, mock_client: MagicMock, freezer: FrozenDateTimeFactory
) -> None:
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store_of(ws).async_set_picnic_sent(705, "s1", 1, description="400g")
    freezer.tick(timedelta(days=5))
    mock_client.reset_mock()
    await shop(ws, tidy=False)
    writes = {
        *NEW_WRITES,
        "add_item_to_shoppinglist",
        "remove_from_shoppinglist",
        "add_recipe_to_shoppinglist",
        "set_item_category",
        "create_category",
    }
    assert not {c[0] for c in mock_client.mock_calls} & writes


async def test_tidy_must_be_a_bool(ws: WS) -> None:
    msg = await ws.call(SHOP, tidy="no")
    assert msg["error"]["code"] == "invalid_format"


async def test_old_fields_keep_their_values(ws: WS, ko: FakeKO) -> None:
    ko.put(701, "2l")
    ko.put(705, "2 Dose")
    store = store_of(ws)
    store.async_set_picnic_product(
        "Milch",
        product_id="s9",
        product_name="Milch 1 l",
        unit_quantity="1 l",
        price=99,
        amount=None,
    )
    store.async_set_shop_department("Tomaten", "canned")
    result = await shop(ws)
    assert set(result) == {
        "picnic",
        "items",
        "departments",
        "done",
        "done_days",
        "groups",
    }
    milk = item_of(result, 701)
    assert {key: milk[key] for key in OLD_FIELDS} == {
        "item_id": 701,
        "name": "Milch",
        "description": "2l",
        "product": {
            "id": "s9",
            "name": "Milch 1 l",
            "unit_quantity": "1 l",
            "price": 99,
        },
        "amount": 2,
        "skip": False,
        "sent_at": None,
        "sent_uncertain": False,
        "cart_hint": None,
        "rest": None,
        "exact": None,
        "small": None,
        "small_amount": 0,
        "department": "dairy",
    }
    assert item_of(result, 705)["department"] == "canned"
    assert result["done_days"] == 3


# ----- allowed writes: never Picnic, only after a tap, no new DELETE ----------------


def _calls_by_function(tree: ast.AST) -> list[tuple[str, str]]:
    """Return (enclosing function, called attribute or name) of every call."""
    found: list[tuple[str, str]] = []

    def visit(node: ast.AST, function: str) -> None:
        for child in ast.iter_child_nodes(node):
            inner = function
            if isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef)):
                inner = child.name
            if isinstance(child, ast.Call):
                target = child.func
                name = (
                    target.attr
                    if isinstance(target, ast.Attribute)
                    else target.id
                    if isinstance(target, ast.Name)
                    else ""
                )
                found.append((function, name))
            visit(child, inner)

    visit(tree, "<module>")
    return found


ALLOWED_CALLERS = {
    # New KitchenOwl writes of stage 3 -> the only functions that may call them.
    "add_item_by_name": {"async_shopping_add"},
    "set_list_item_description": {
        "async_shopping_add",
        "async_shopping_update",
        "async_shopping_undo",
    },
    # The four writing commands and the choice: only from their WebSocket
    # command, never from the coordinator, actions, sensors or the calendar.
    "async_shopping_add": {"ws_shopping_add"},
    "async_shopping_update": {"ws_shopping_update"},
    "async_shopping_remove": {"ws_shopping_remove"},
    "async_shopping_undo": {"ws_shopping_undo"},
    "async_shopping_set_buyer": {"ws_shopping_set_buyer"},
}


def test_new_writes_only_from_the_new_commands() -> None:
    seen: dict[str, set[str]] = {name: set() for name in ALLOWED_CALLERS}
    for path in sorted(PACKAGE.glob("*.py")):
        if path.name == "kitchenowl.py":
            continue  # the client defines them
        for function, name in _calls_by_function(ast.parse(path.read_text("utf-8"))):
            if name in ALLOWED_CALLERS:
                assert function in ALLOWED_CALLERS[name], (path.name, function, name)
                assert path.name in ("runtime.py", "websocket_api.py"), path.name
                seen[name].add(function)
    assert seen == ALLOWED_CALLERS
    for name in ("services.py", "coordinator.py", "calendar.py", "sensor.py"):
        text = (PACKAGE / name).read_text("utf-8")
        for call in (*NEW_WRITES, *(n for n in ALLOWED_CALLERS if "shopping" in n)):
            assert call not in text, (name, call)
    services = (PACKAGE / "services.yaml").read_text("utf-8")
    assert re.findall(r"^(\w+):$", services, re.M) == [
        "import_recipe",
        "add_recipe_to_shopping_list",
        "search_collection",
        "get_planner",
        "plan_recipe",
        "unplan_recipe",
    ]


def test_exactly_two_delete_paths() -> None:
    source = (PACKAGE / "kitchenowl.py").read_text("utf-8")
    tree = ast.parse(source)
    deletes: list[tuple[str, str]] = []
    for func in ast.walk(tree):
        if not isinstance(func, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        for node in ast.walk(func):
            if (
                isinstance(node, ast.Call)
                and isinstance(node.func, ast.Attribute)
                and node.func.attr == "_request"
                and node.args
                and isinstance(node.args[0], ast.Constant)
                and node.args[0].value == "DELETE"
            ):
                path = ast.get_source_segment(source, func) or ""
                deletes.append((func.name, path))
    assert [name for name, _text in deletes] == [
        "remove_from_shoppinglist",
        "remove_planner_entry",
    ]
    list_path, plan_path = (text for _name, text in deletes)
    assert re.search(r'f"/api/shoppinglist/\{[^}]+\}/item"', list_path)
    assert re.search(r"/planner/recipe", plan_path)
    for _name, text in deletes:
        assert "/api/item/" not in text
        assert "/category" not in text


async def test_coordinator_actions_and_reads_never_write_new(
    hass: HomeAssistant, ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    data = ws.entry.runtime_data  # type: ignore[attr-defined]
    ko.put(701, "2l")
    mock_client.reset_mock()
    await data.coordinator.async_refresh()
    for msg_type, kwargs in (
        (SHOP, {}),
        (SHOP, {"tidy": False}),
        ("eatfresh/shopping/summary", {}),
        ("eatfresh/planner", {}),
        ("eatfresh/collection", {}),
    ):
        await ws.call(msg_type, **kwargs)
    for service, service_data in (
        ("import_recipe", {"url": "https://rezepte.example.com/fakea/r9"}),
        ("add_recipe_to_shopping_list", {"recipe_id": 11}),
        ("search_collection", {"query": "Zopf"}),
        ("get_planner", {}),
        ("plan_recipe", {"recipe_id": 11, "date": "2026-11-20"}),
        ("unplan_recipe", {"recipe_id": 11, "date": "2026-11-20"}),
    ):
        try:
            await hass.services.async_call(
                DOMAIN,
                service,
                service_data,
                blocking=True,
                return_response=service
                in ("import_recipe", "search_collection", "get_planner"),
            )
        except Exception:  # noqa: BLE001 - only the calls to KitchenOwl count
            pass
    await hass.async_block_till_done()
    assert new_writes(mock_client) == []


async def test_new_commands_never_call_picnic(
    ws: WS, ko: FakeKO, fake_picnic: FakePicnic
) -> None:
    mocks = {
        name: AsyncMock(side_effect=AssertionError(name))
        for name in (
            "async_add",
            "async_remove",
            "async_search",
            "async_cart",
            "async_refresh",
        )
    }
    with patch.multiple(picnic, **mocks):
        ko.put(701, "2l")
        store_of(ws).async_set_picnic_sent(701, "s1", 1, description="2l")
        msg = await add(ws, "Milch 1 l")
        assert msg["success"], msg
        update = await ws.call(UPDATE, item_id=701, description="5 l")
        assert update["success"], update
        await ws.call(UNDO, undo_token=update["result"]["undo_token"])
        removed = await ws.call(REMOVE, item_id=701)
        assert removed["success"], removed
        assert (await ws.call(UNDO, undo_token=removed["result"]["undo_token"]))[
            "success"
        ]
        await ws.call(BUYER, group="free", buyer="picnic")
        await shop(ws)
        await shop(ws, tidy=False)
    for mock in mocks.values():
        mock.assert_not_awaited()
    assert fake_picnic.client.searches == []
    assert fake_picnic.added == []
    fake_picnic.refresh.assert_not_awaited()
    assert fake_picnic.action_calls == []


# ----- KitchenOwl client --------------------------------------------------------------


async def test_client_add_item_by_name(client, mock) -> None:  # noqa: F811
    mock.post(
        f"{BASE}/api/shoppinglist/5/add-item-by-name",
        payload={"id": 707, "name": "Freiwort", "category_id": None},
    )
    item = await client.add_item_by_name(5, "  Freiwort ", "2 Stück")
    assert item["id"] == 707
    url, kwargs = last_request(mock, "POST")
    assert str(url) == f"{BASE}/api/shoppinglist/5/add-item-by-name"
    assert kwargs["json"] == {"name": "Freiwort", "description": "2 Stück"}
    with pytest.raises(KitchenOwlError):
        await client.add_item_by_name(5, "   ", "1")  # no nameless item
    assert len(mock.requests) == 1


async def test_client_add_item_by_name_odd_answer(client, mock) -> None:  # noqa: F811
    mock.post(f"{BASE}/api/shoppinglist/5/add-item-by-name", payload={"msg": "x"})
    with pytest.raises(KitchenOwlError):
        await client.add_item_by_name(5, "Wort", "")


async def test_client_set_list_item_description(client, mock) -> None:  # noqa: F811
    mock.post(
        f"{BASE}/api/shoppinglist/5/item/713",
        payload={"id": 713, "name": "Aenderwort", "description": "500 g"},
    )
    row = await client.set_list_item_description(5, 713, "500 g")
    assert row["description"] == "500 g"
    url, kwargs = last_request(mock, "POST")
    assert str(url) == f"{BASE}/api/shoppinglist/5/item/713"
    assert kwargs["json"] == {"description": "500 g"}


# ----- store: shape, upgrade, way back to 0.6.3 -------------------------------------


async def _save(hass: HomeAssistant) -> None:
    hass.bus.async_fire(EVENT_HOMEASSISTANT_FINAL_WRITE)
    await hass.async_block_till_done()


async def test_store_1_7_without_the_new_parts_loads(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 7,
        "key": STORAGE_KEY,
        "data": {"favorites": {}, "planner_on_list": {}},
    }
    store = FavoritesStore(hass)
    await store.async_load()
    assert store.shop_origin(1) is None
    assert store.shop_buyer("free") is None


async def test_store_upgrade_from_1_6_and_broken_parts(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 6,
        "key": STORAGE_KEY,
        "data": {"favorites": {}},
    }
    store = FavoritesStore(hass)
    await store.async_load()
    await _save(hass)
    data = hass_storage[STORAGE_KEY]["data"]
    assert data["shop_origin"] == {}
    assert data["shop_buyers"] == {}
    at = "2026-11-18T10:00:00+00:00"
    hass_storage[STORAGE_KEY]["data"] = {
        "shop_origin": {
            "5": {
                "row": 7,
                "from": [
                    {"recipe_id": 11, "name": "A", "date": "2026-11-18", "at": at}
                ],
            },
            "6": {"row": None, "from": [{"recipe_id": "x", "at": at}]},
            "7": {"row": "x", "from": [{"recipe_id": None, "at": "kaputt"}]},
            "x": {"row": 1, "from": []},
            "8": [],
        },
        "shop_buyers": {
            "recipe:11": {"buyer": "picnic", "at": at},
            "recipe:0": {"buyer": "picnic", "at": at},
            "free": {"buyer": "someone", "at": at},
        },
    }
    again = FavoritesStore(hass)
    await again.async_load()
    assert again.shop_origin(5) == {
        "row": 7,
        "from": [{"recipe_id": 11, "name": "A", "date": "2026-11-18", "at": at}],
    }
    assert again.shop_origin(6)["from"][0]["recipe_id"] is None
    assert again.shop_origin(7) is None
    assert again.shop_buyer("recipe:11") == "picnic"
    assert again.shop_buyer("recipe:0") is None
    assert again.shop_buyer("free") is None


async def test_store_with_origin_and_buyers_loads_in_063(
    hass: HomeAssistant, ws: WS, ko: FakeKO, hass_storage: dict[str, Any]
) -> None:
    from .test_v100_fixes import _store_063  # noqa: PLC0415

    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await add(ws, "Klopapier")
    await ws.call(BUYER, group="recipe:11", buyer="picnic")
    store_of(ws).async_set_shop_department("Klopapier", "household")
    await _save(hass)
    saved = hass_storage[STORAGE_KEY]
    assert saved["minor_version"] == 7
    assert saved["data"]["shop_origin"]
    assert saved["data"]["shop_buyers"]
    old = _store_063().FavoritesStore(hass)
    await old.async_load()  # no error
    assert old.shop_department("Klopapier") == "household"
    again = FavoritesStore(hass)
    await again.async_load()
    assert again.shop_buyer("recipe:11") == "picnic"


# ----- review of the core (stage 3) ------------------------------------------------


def _refused(path: str = "/api/shoppinglist/2/item/1") -> Exception:
    """A clear refusal of KitchenOwl (HTTP 400): nothing was written."""
    return KitchenOwlClient._error_for(400, path, "Request invalid")


async def test_origin_of_a_bought_entry_goes_with_a_new_transfer(
    ws: WS, ko: FakeKO
) -> None:
    """W1: bought during the week, then another recipe goes on the list."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=702))["success"]
    await shop(ws)
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[12])
    result = await shop(ws)
    onion = item_of(result, 702)
    assert onion["from"] == [{"kitchenowl_id": 12, "name": "Linsen-Dal", "date": None}]
    assert onion["group"] == "recipe:12"
    assert onion["free"] is False
    # The tomatoes of Shakshuka are still open: their origin stays.
    assert item_of(result, 705)["group"] == "recipe:11"


async def test_origin_of_a_bought_entry_and_two_recipes_at_once(
    ws: WS, ko: FakeKO
) -> None:
    """W1: one transfer of two recipes keeps both new parts."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=702))["success"]
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11, 12])
    parts = store_of(ws).shop_origin(702)["from"]
    assert [p["recipe_id"] for p in parts] == [11, 12]
    result = await shop(ws)
    assert [p["kitchenowl_id"] for p in item_of(result, 702)["from"]] == [11, 12]


async def test_free_entry_on_a_bought_name_is_free_and_undo_gives_it_back(
    ws: WS, ko: FakeKO
) -> None:
    """W1: S12 "added" on a name under "Done"; undo and "back on the list"."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=705))["success"]
    msg = await add(ws, "Tomaten 1 Dose")
    assert msg["result"]["status"] == "added"
    tomatoes = msg["result"]["item"]
    assert tomatoes["from"] == [] and tomatoes["group"] == "free"
    assert tomatoes["free"] is True
    # Undo: off the list again; the origin of the bought entry is back.
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert store_of(ws).shop_origin(705)["from"][0]["recipe_id"] == 11
    assert (await ws.call("eatfresh/shopping/uncheck", item_id=705))["success"]
    result = await shop(ws)
    assert item_of(result, 705)["group"] == "recipe:11"


async def _refresh_during(
    hass: HomeAssistant, ws: WS, ko: FakeKO, mock_client: MagicMock, action: Any
) -> dict[str, Any]:
    """Run ``action`` while a refresh (tidy false) reads the list."""
    data = ws.entry.runtime_data  # type: ignore[attr-defined]
    plain = ko.list
    hooked = False

    async def list_then_act(list_id: int) -> list[dict[str, Any]]:
        nonlocal hooked
        rows = await plain(list_id)
        if not hooked:
            hooked = True
            await action(data)
        return rows

    mock_client.list_shoppinglist_items.side_effect = list_then_act
    try:
        return await data.async_shopping(hass, tidy=False)
    finally:
        mock_client.list_shoppinglist_items.side_effect = plain


async def test_refresh_during_an_undo_of_a_remove_keeps_origin_and_mark(
    hass: HomeAssistant, ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    """W2: the refresh read the list before the undo put the entry back."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store = store_of(ws)
    store.async_set_picnic_sent(705, "s1", 1, True, description="400g")
    msg = await ws.call(REMOVE, item_id=705, expect="400g")
    token = msg["result"]["undo_token"]

    async def undo(data: Any) -> None:
        await data.async_shopping_undo(token)

    await _refresh_during(hass, ws, ko, mock_client, undo)
    assert store.shop_origin(705) is not None
    assert store.picnic_sent(705) is not None
    result = await shop(ws, tidy=False)
    tomatoes = item_of(result, 705)
    assert tomatoes["group"] == "recipe:11"
    assert tomatoes["sent_uncertain"] is True


async def test_refresh_during_an_uncheck_keeps_the_origin(
    hass: HomeAssistant, ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    """W2: the same for "back on the list"."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=705))["success"]

    async def uncheck(data: Any) -> None:
        await data.async_shopping_uncheck(705)

    await _refresh_during(hass, ws, ko, mock_client, uncheck)
    assert store_of(ws).shop_origin(705) is not None
    result = await shop(ws, tidy=False)
    assert item_of(result, 705)["group"] == "recipe:11"


async def test_update_and_an_own_transfer_at_the_same_time(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    """K2: a transfer of EatFresh waits for S13; its amount is not lost."""
    data = ws.entry.runtime_data  # type: ignore[attr-defined]
    ko.put(702, "1")
    plain = ko.set_text
    tasks: list[asyncio.Task[Any]] = []

    async def set_text_while_transfer(*args: Any) -> dict:
        tasks.append(asyncio.ensure_future(data.async_add_to_shopping_list([12])))
        for _ in range(50):  # the transfer runs as far as it can
            await asyncio.sleep(0)
        return await plain(*args)

    mock_client.set_list_item_description.side_effect = set_text_while_transfer
    msg = await ws.call(UPDATE, item_id=702, description="5", expect="1")
    assert msg["success"], msg
    await tasks[0]
    assert ko.text(702) == "7"  # 5 set by the user, then 2 of Linsen-Dal


async def test_add_refused_then_changed_elsewhere_is_written(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    """K3: a clear refusal is no unsure write; the next try writes."""
    ko.put(704, "")
    ko.fail_next["set_text"] = _refused()
    msg = await add(ws, "Salz 1 Prise", "refused-first")
    assert msg["error"]["code"] == "kitchenowl_error"
    ko.row(704)["description"] = "etwas"  # another device
    again = await add(ws, "Salz 1 Prise", "refused-first")
    assert again["success"], again
    assert again["result"]["status"] == "merged"
    assert ko.text(704) == "etwas, 1 Prise"


async def test_add_set_lost_without_write_then_changed_elsewhere(
    ws: WS, ko: FakeKO
) -> None:
    """K3: "set" counts as through only with the text that was typed."""
    ko.put(704, "")
    ko.fail_next["set_text"] = KitchenOwlError("timed out")  # not written
    msg = await add(ws, "Salz 1 Prise", "unclear-first")
    assert msg["error"]["code"] == "kitchenowl_error"
    ko.row(704)["description"] = "etwas"  # another device
    again = await add(ws, "Salz 1 Prise", "unclear-first")
    assert again["success"], again
    assert ko.text(704) == "etwas, 1 Prise"


async def test_undo_of_a_remove_refused_then_back_elsewhere(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    """K3: a refused undo does not count as done when the entry is back."""
    ko.put(701, "2l")
    msg = await ws.call(REMOVE, item_id=701)
    token = msg["result"]["undo_token"]
    ko.fail_next["recipeitem"] = _refused("/api/shoppinglist/2/recipeitems")
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["error"]["code"] == "kitchenowl_error"
    ko.put(701, "1l")  # another device
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["success"], undo
    assert ko.text(701) == "3l"


async def test_request_id_is_per_user(ws: WS, ko: FakeKO) -> None:
    data = ws.entry.runtime_data  # type: ignore[attr-defined]
    first = await data.async_shopping_add("Milch 1 l", "same-request", "u1")
    again = await data.async_shopping_add("Milch 1 l", "same-request", "u1")
    other = await data.async_shopping_add("Milch 1 l", "same-request", "u2")
    assert first == again
    assert other["status"] == "merged"
    assert ko.text(701) == "2l"


async def test_add_text_without_a_name_is_refused(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    for text in ("2 2", "2x", "x2"):
        msg = await add(ws, text)
        assert msg["error"]["code"] == "invalid_text", text
    assert new_writes(mock_client) == []
    msg = await add(ws, "Wasser 6x1,5l")
    assert msg["result"]["parsed"] == {"name": "Wasser 6x1,5l", "description": ""}


async def test_group_name_is_the_one_of_the_last_transfer(
    ws: WS, ko: FakeKO, freezer: FrozenDateTimeFactory
) -> None:
    """K4: not the order of the entries on the list."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    freezer.tick(timedelta(minutes=1))
    ko.recipes[11] = {
        **ko.recipes[11],
        "name": "Shakshuka mit Feta",
        "items": [{"id": 705, "name": "Tomaten", "description": "400g"}],
    }
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    result = await shop(ws)
    # Tomaten comes before Zwiebel on the list; Zwiebel has the old name only.
    assert [i["item_id"] for i in result["items"]] == [705, 702]
    assert result["groups"][0]["name"] == "Shakshuka mit Feta"


# ----- stage 4: rests of the core review of stage 3 ----------------------------------


async def test_transfer_with_before_none_after_a_bought_entry(
    ws: WS, ko: FakeKO
) -> None:
    """N4: reading the list before a transfer fails after an entry was bought.

    The transfer goes on and the new recipe is remembered. Without ``before``
    EatFresh cannot see that the row is new, so the parts of the bought entry
    stay as well (known rest N2, see the docstring of ``_remember_origin``).
    """
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=702))["success"]
    await shop(ws)
    ko.fail_next["list"] = KitchenOwlError("read failed")
    msg = await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[12])
    assert msg["success"], msg
    assert "list" not in ko.fail_next  # the read before the transfer failed
    assert ko.text(702) == "2"
    parts = store_of(ws).shop_origin(702)["from"]
    assert [p["recipe_id"] for p in parts] == [11, 12]
    result = await shop(ws)
    onion = item_of(result, 702)
    assert [p["kitchenowl_id"] for p in onion["from"]] == [11, 12]
    assert onion["free"] is False
    assert item_of(result, 703)["group"] == "recipe:12"
    # "Done" keeps the bought entry while the item is not on the list only.
    assert result["done"] == []
    assert store_of(ws).shop_done(702) is not None


async def test_uncheck_of_a_bought_entry_after_its_new_row_was_removed(
    ws: WS, ko: FakeKO, mock_client: MagicMock
) -> None:
    """N4: bought, back on the list by a transfer, removed (S14), then uncheck."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    await shop(ws)
    assert (await ws.call("eatfresh/shopping/check", item_id=702))["success"]
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[12])
    assert ko.text(702) == "2"
    msg = await ws.call(REMOVE, item_id=702, expect="2")
    assert msg["success"], msg
    assert ko.row(702) is None
    result = await shop(ws)
    assert [d["item_id"] for d in result["done"]] == [702]
    mock_client.add_item_to_shoppinglist.reset_mock()
    msg = await ws.call("eatfresh/shopping/uncheck", item_id=702)
    assert msg["success"], msg
    # The amount ticked off comes back, not the one of the removed row.
    mock_client.add_item_to_shoppinglist.assert_awaited_once_with(
        2, 702, "Zwiebel", "1"
    )
    assert ko.text(702) == "1"
    assert store_of(ws).shop_done(702) is None
    result = await shop(ws)
    assert result["done"] == []
    onion = item_of(result, 702)
    assert onion["description"] == "1"
    # The origin went with the removed row (into its undo mark); the
    # entry back on the list has none (known rest N1).
    assert onion["group"] == "free"
    assert onion["free"] is True
    # The undo of the remove still adds up its own text.
    undo = await ws.call(UNDO, undo_token=msg_token(ws, 702))
    assert undo["success"], undo
    assert ko.text(702) == _merge("1", "2")


def msg_token(ws: WS, item_id: int) -> str:
    """The token of the one undo mark of an item (S14)."""
    memory = ws.entry.runtime_data.shop_undo  # type: ignore[attr-defined]
    tokens = [t for t, m in memory._marks.items() if m.item_id == item_id]
    assert len(tokens) == 1
    return tokens[0]


async def test_tidy_true_while_the_lock_is_held_tidies_no_marks(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    """N4: a read with tidy true during a change of the list keeps the marks."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store = store_of(ws)
    store.async_set_picnic_sent(705, "s1", 1, description="400g")
    store.async_set_shop_buyer("recipe:11", "picnic")
    ko.rows = []  # another app emptied the list
    data = ws.entry.runtime_data  # type: ignore[attr-defined]
    async with data._shop_lock:
        result = await data.async_shopping(hass, tidy=True)
    assert result["items"] == []
    assert store.picnic_sent(705) is not None
    assert store.shop_origin(705) is not None
    assert store.shop_origin(702) is not None
    assert store.shop_buyer("recipe:11") == "picnic"
    # The next read without the lock tidies them.
    await shop(ws)
    assert store.picnic_sent(705) is None
    assert store.shop_origin(705) is None
    assert store.shop_origin(702) is None


async def test_remove_keeps_its_undo_mark_when_saving_fails(ws: WS, ko: FakeKO) -> None:
    """Idea 3: the DELETE went through, saving the store after it failed."""
    await ws.call("eatfresh/shopping_list/add", kitchenowl_ids=[11])
    store = store_of(ws)
    with patch.object(
        store, "async_save_now", AsyncMock(side_effect=OSError("disk full"))
    ):
        msg = await ws.call(REMOVE, item_id=705, expect="400g")
    # Written already: the answer is the usual one, with its undo mark.
    assert msg["success"], msg
    assert msg["result"]["item_id"] == 705
    token = msg["result"]["undo_token"]
    assert re.fullmatch(r"[0-9a-f]{32}", token)
    assert ko.row(705) is None
    undo = await ws.call(UNDO, undo_token=token)
    assert undo["success"], undo
    assert ko.text(705) == "400g"
    assert store.shop_origin(705)["from"][0]["recipe_id"] == 11
