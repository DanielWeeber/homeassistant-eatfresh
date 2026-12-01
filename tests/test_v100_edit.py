"""Tests for EatFresh 1.0.0, stage 2: change and create own recipes.

S7 ``eatfresh/collection/recipe_form``, S8 ``POST /api/eatfresh/photo``,
S9 ``eatfresh/collection/update``, S10 ``eatfresh/collection/create`` and
S11 ``eatfresh/collection/undo_update``. KitchenOwl is a fake that behaves
like the test KitchenOwl measured on 1.12.2026: ``items`` replaces the
ingredient links, an item without ``optional`` becomes optional, the answer
lists ingredients by name, a photo name it does not know is ignored.
"""

from __future__ import annotations

import ast
import asyncio
import copy
import io
import re
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import aiohttp
import pytest
from homeassistant.core import HomeAssistant
from PIL import Image
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh import recipe_edit
from custom_components.eatfresh.const import DOMAIN, PHOTO_UPLOAD_PATH
from custom_components.eatfresh.errors import (
    KitchenOwlError,
    RecipeNotFound,
)
from custom_components.eatfresh.kitchenowl import KitchenOwlClient, ingredient_key
from custom_components.eatfresh.store import STORAGE_KEY, FavoritesStore

from .conftest import mock_network
from .test_websocket_api import WS

COMPONENT = Path(__file__).resolve().parent.parent / "custom_components" / "eatfresh"
FORM = "eatfresh/collection/recipe_form"
UPDATE = "eatfresh/collection/update"
CREATE = "eatfresh/collection/create"
UNDO = "eatfresh/collection/undo_update"
WRITES = ("update_recipe", "upload_photo", "create_own_recipe")


# ----- fake KitchenOwl ----------------------------------------------------------


class FakeKO:
    """KitchenOwl recipes, items and files as measured on the test KitchenOwl."""

    def __init__(self, client: MagicMock) -> None:
        self.client = client
        self.catalog: dict[str, dict[str, Any]] = {}
        self.files: set[str] = {"old-photo.jpg"}
        self.next_item = 700
        self.next_recipe = 50
        self.next_file = 0
        self.recipes: dict[int, dict[str, Any]] = {}
        self.add_recipe(
            11,
            name="Hefezopf",
            description="Kurztext.\n\n1. Kneten\n2. Backen",
            yields=4,
            time=30,
            photo="old-photo.jpg",
            source="https://rezepte.example.com/zopf",
            items=[
                ("Mehl", "500g", False),
                ("Zucker", "2 EL", False),
                ("Salz", "etwas", True),
            ],
            tags=["Lieblinge"],
        )
        client.get_recipe = AsyncMock(side_effect=self.get_recipe)
        client.update_recipe = AsyncMock(side_effect=self.update_recipe)
        client.create_own_recipe = AsyncMock(side_effect=self.create_own_recipe)
        client.upload_photo = AsyncMock(side_effect=self.upload_photo)
        client.created_at_of = MagicMock(return_value=None)
        client.list_recipes.return_value = [self.summary(11)]

    def item(self, name: str) -> dict[str, Any]:
        key = ingredient_key(name)
        if key not in self.catalog:
            self.next_item += 1
            self.catalog[key] = {"id": self.next_item, "name": name}
        return self.catalog[key]

    def add_recipe(self, rid: int, *, items: list, tags: list, **fields: Any) -> None:
        self.recipes[rid] = {
            "id": rid,
            "household_id": 1,
            "created_at": 1000 + rid,
            "updated_at": 1,
            "prep_time": None,
            "cook_time": None,
            **fields,
            "items": [
                {**self.item(n), "description": d, "optional": o} for n, d, o in items
            ],
            "tags": [{"id": i, "name": t} for i, t in enumerate(tags)],
        }

    def summary(self, rid: int) -> dict[str, Any]:
        r = self.recipes[rid]
        return {
            "id": rid,
            "name": r["name"],
            "source": r.get("source"),
            "photo": r.get("photo"),
            "time": r.get("time"),
            "yields": r.get("yields"),
            "tags": [t["name"] for t in r["tags"]],
            "items": [i["name"] for i in r["items"]],
            "item_rows": [
                {k: i[k] for k in ("id", "name", "description", "optional")}
                for i in r["items"]
            ],
            "created_at": r["created_at"],
        }

    def answer(self, rid: int) -> dict[str, Any]:
        data = copy.deepcopy(self.recipes[rid])
        data["items"].sort(key=lambda i: i["name"].lower())
        return data

    def notify(self, data: dict[str, Any]) -> None:
        listener = getattr(self.client, "on_recipe", None)
        if callable(listener) and not isinstance(listener, MagicMock):
            listener(copy.deepcopy(data))

    async def get_recipe(self, rid: int) -> dict[str, Any]:
        if rid not in self.recipes:
            raise RecipeNotFound("gone")
        data = self.answer(rid)
        self.notify(data)
        return data

    def apply(self, rid: int, fields: dict[str, Any]) -> None:
        r = self.recipes[rid]
        for key in ("name", "description", "yields", "time"):
            if key in fields:
                assert fields[key] is not None  # KitchenOwl: HTTP 400
                if r.get(key) != fields[key]:
                    r["updated_at"] += 1
                r[key] = fields[key]
        if "photo" in fields:
            assert fields["photo"] is not None
            if fields["photo"] == "":
                r["photo"] = None
            elif fields["photo"] in self.files:
                r["photo"] = fields["photo"]
            # An unknown file name is ignored without an error.
        if "items" in fields:
            old = {ingredient_key(i["name"]): i for i in r["items"]}
            new: dict[str, dict[str, Any]] = {}
            for sent in fields["items"]:
                assert "id" not in sent
                key = ingredient_key(sent["name"])
                base = old.get(key) or {**self.item(sent["name"]), "description": ""}
                entry = dict(base)
                if "description" in sent:
                    entry["description"] = sent["description"]
                entry["optional"] = sent.get("optional", True)
                new[key] = entry
            r["items"] = list(new.values())
        if "tags" in fields:
            r["tags"] = [{"id": i, "name": t} for i, t in enumerate(fields["tags"])]
        self.client.list_recipes.return_value = [self.summary(i) for i in self.recipes]

    async def update_recipe(self, rid: int, fields: dict[str, Any]) -> dict[str, Any]:
        self.apply(rid, fields)
        data = self.answer(rid)
        self.notify(data)
        return data

    async def create_own_recipe(
        self, hid: int, fields: dict[str, Any]
    ) -> dict[str, Any]:
        assert "source" not in fields
        self.next_recipe += 1
        rid = self.next_recipe
        self.add_recipe(
            rid,
            name=fields["name"],
            description=fields.get("description", ""),
            yields=fields.get("yields"),
            time=fields.get("time"),
            photo=fields.get("photo"),
            source=None,
            items=[
                (i["name"], i["description"], i["optional"]) for i in fields["items"]
            ],
            tags=fields.get("tags", []),
        )
        self.client.list_recipes.return_value = [self.summary(i) for i in self.recipes]
        return self.answer(rid)

    async def upload_photo(self, content: bytes) -> str:
        assert content[:3] == b"\xff\xd8\xff"
        self.next_file += 1
        name = f"new-{self.next_file}.jpg"
        self.files.add(name)
        return name


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


@pytest.fixture
def ko(init_integration: MockConfigEntry, mock_client: MagicMock) -> FakeKO:
    return FakeKO(mock_client)


def jpeg(size: tuple[int, int] = (64, 48), exif: Any = None) -> bytes:
    out = io.BytesIO()
    image = Image.new("RGB", size, (200, 120, 40))
    if exif is None:
        image.save(out, "JPEG")
    else:
        image.save(out, "JPEG", exif=exif)
    return out.getvalue()


def png(size: tuple[int, int] = (64, 48), mode: str = "RGBA") -> bytes:
    out = io.BytesIO()
    Image.new(mode, size).save(out, "PNG")
    return out.getvalue()


async def upload(
    hass_client, body: bytes, ctype: str = "image/jpeg"
) -> tuple[int, dict]:
    client = await hass_client()
    resp = await client.post(
        PHOTO_UPLOAD_PATH, data=body, headers={"Content-Type": ctype}
    )
    return resp.status, await resp.json()


async def form(ws: WS, rid: int = 11) -> dict[str, Any]:
    msg = await ws.call(FORM, kitchenowl_id=rid)
    assert msg["success"], msg
    return msg["result"]


def writes(client: MagicMock) -> list[str]:
    return [c[0] for c in client.mock_calls if c[0] in WRITES]


# ----- S7 -----------------------------------------------------------------------


async def test_form_shape(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    assert set(result) == {
        "kitchenowl_id",
        "revision",
        "title",
        "intro",
        "steps",
        "servings",
        "time",
        "ingredients",
        "tags",
        "source",
        "own",
        "image",
        "image_small",
        "image_large",
        "color",
    }
    assert re.fullmatch(r"[0-9a-f]{16}", result["revision"])
    assert result["title"] == "Hefezopf"
    assert result["intro"] == "Kurztext."
    assert result["steps"] == ["Kneten", "Backen"]
    assert (result["servings"], result["time"]) == (4, 30)
    assert result["ingredients"] == [
        {"name": "Mehl", "amount_text": "500g", "optional": False, "missing": False},
        {"name": "Salz", "amount_text": "etwas", "optional": True, "missing": False},
        {"name": "Zucker", "amount_text": "2 EL", "optional": False, "missing": False},
    ]
    assert result["tags"] == ["Lieblinge"]
    assert result["own"] is False
    assert "old-photo.jpg" in result["image"]
    assert writes(ko.client) == []


async def test_form_not_own_and_missing(ws: WS, ko: FakeKO) -> None:
    msg = await ws.call(FORM, kitchenowl_id=99)
    assert msg["error"]["code"] == "not_found"
    data = ws.entry.runtime_data
    await form(ws)
    # Salz goes away elsewhere: the form still shows it, marked missing.
    ko.recipes[11]["items"] = [
        i for i in ko.recipes[11]["items"] if i["name"] != "Salz"
    ]
    result = await form(ws)
    salz = [i for i in result["ingredients"] if i["name"] == "Salz"]
    assert salz == [
        {"name": "Salz", "amount_text": "etwas", "optional": True, "missing": True}
    ]
    assert data.store.recipe_ingredients(11) is not None


# ----- revision -------------------------------------------------------------------


def test_revision_moves_with_items_tags_and_fields() -> None:
    base = {
        "name": "A",
        "description": "x",
        "yields": 2,
        "time": 10,
        "photo": "p.jpg",
        "updated_at": 1,
        "items": [{"name": "Mehl", "description": "200g", "optional": False}],
        "tags": [{"name": "T"}],
    }
    rev = recipe_edit.revision_of(base)
    for change in (
        {"items": [{"name": "Mehl", "description": "250g", "optional": False}]},
        {"items": [{"name": "Mehl", "description": "200g", "optional": True}]},
        {"tags": [{"name": "U"}]},
        {"name": "B"},
        {"photo": None},
        {"yields": 3},
        {"time": 0},
    ):
        assert recipe_edit.revision_of({**base, **change}) != rev, change
    # Order of ingredients and updated_at do not count.
    two = {
        **base,
        "items": [
            {"name": "Zucker", "description": "1", "optional": False},
            {"name": "Mehl", "description": "200g", "optional": False},
        ],
    }
    swapped = {**two, "items": list(reversed(two["items"])), "updated_at": 9}
    assert recipe_edit.revision_of(two) == recipe_edit.revision_of(swapped)


async def test_changed_elsewhere_writes_nothing(
    ws: WS, ko: FakeKO, hass_client
) -> None:
    status, photo = await upload(hass_client, jpeg())
    assert status == 200
    result = await form(ws)
    # Only an amount changes elsewhere (updated_at stays, measured).
    ko.recipes[11]["items"][0]["description"] = "550g"
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="Neu",
        photo={"token": photo["photo_token"]},
    )
    assert msg["error"]["code"] == "recipe_changed"
    assert writes(ko.client) == []
    assert ko.recipes[11]["name"] == "Hefezopf"


# ----- S9 -----------------------------------------------------------------------------


def ingredients(result: dict[str, Any]) -> list[dict[str, Any]]:
    return [
        {k: i[k] for k in ("name", "amount_text", "optional")}
        for i in result["ingredients"]
    ]


async def test_take_out_one_ingredient(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    rows = [i for i in ingredients(result) if i["name"] != "Zucker"]
    ko.client.reset_mock()
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], ingredients=rows
    )
    assert msg["success"], msg
    calls = ko.client.update_recipe.await_args_list
    assert len(calls) == 1
    assert calls[0].args == (
        11,
        {
            "items": [
                {"name": "Mehl", "description": "500g", "optional": False},
                {"name": "Salz", "description": "etwas", "optional": True},
            ]
        },
    )
    assert writes(ko.client) == ["update_recipe"]
    memory = ws.entry.runtime_data.store.recipe_ingredients(11)
    assert [row["name"] for row in memory] == ["Mehl", "Salz"]
    # The item Zucker stays in the catalog; the collection misses nothing.
    assert "zucker" in ko.catalog
    collection = await ws.call("eatfresh/collection")
    assert collection["result"]["recipes"][0]["missing"] == 0
    assert set(msg["result"]) == {
        "kitchenowl_id",
        "revision",
        "undo_token",
        "missing",
        "tags",
        "photo_missing",
        "image",
        "image_small",
        "image_large",
        "color",
    }
    assert msg["result"]["missing"] == []
    assert msg["result"]["revision"] == (await form(ws))["revision"]


async def test_optional_per_ingredient_and_new_ones_not_optional(
    ws: WS, ko: FakeKO
) -> None:
    result = await form(ws)
    rows = [*ingredients(result), {"name": "Hefe", "amount_text": "1 Pck."}]
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], ingredients=rows
    )
    assert msg["success"], msg
    sent = ko.client.update_recipe.await_args.args[1]["items"]
    assert {i["name"]: i["optional"] for i in sent} == {
        "Mehl": False,
        "Salz": True,
        "Zucker": False,
        "Hefe": False,
    }
    assert all(set(i) == {"name", "description", "optional"} for i in sent)
    stored = {i["name"]: i["optional"] for i in ko.recipes[11]["items"]}
    assert stored["Salz"] is True and stored["Hefe"] is False


async def test_memory_keeps_the_order_of_the_form(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    rows = [
        {"name": "Zucker", "amount_text": "2 EL", "optional": False},
        {"name": "Butter", "amount_text": "50 g", "optional": False},
        {"name": "Mehl", "amount_text": "500g", "optional": False},
    ]
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], ingredients=rows
    )
    assert msg["success"], msg
    again = await form(ws)
    # KitchenOwl answers by name; the form keeps the typed order and amount.
    assert ingredients(again) == rows
    assert [i["name"] for i in ko.answer(11)["items"]] == ["Butter", "Mehl", "Zucker"]


async def test_fields_text_servings_time_tags(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="  Zopf   neu ",
        steps=["Teig   kneten", "Backen"],
        servings=None,
        time=None,
        tags=["Suppe", "Neu"],
    )
    assert msg["success"], msg
    body = ko.client.update_recipe.await_args.args[1]
    assert body == {
        "name": "Zopf neu",
        "description": "Kurztext.\n\n1. Teig kneten\n2. Backen",
        "yields": 0,
        "time": 0,
        # A category in another language is written in HA's language.
        "tags": ["Soup", "Neu"],
    }
    again = await form(ws)
    assert (again["servings"], again["time"]) == (None, None)
    assert again["intro"] == "Kurztext."


async def test_amounts_are_stored_as_typed(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    rows = [
        {"name": "Mehl", "amount_text": " 200   g "},
        {"name": "Butter", "amount_text": "130g, 200g, (weich)"},
        {"name": "Salz", "amount_text": "etwas", "optional": True},
        {"name": "Öl", "amount_text": "2 Esslöffel"},
    ]
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], ingredients=rows
    )
    assert msg["success"], msg
    sent = ko.client.update_recipe.await_args.args[1]["items"]
    assert [i["description"] for i in sent] == [
        "200 g",
        "130g, 200g, (weich)",
        "etwas",
        "2 Esslöffel",
    ]


async def test_photo_new_and_remove(ws: WS, ko: FakeKO, hass_client) -> None:
    status, photo = await upload(hass_client, jpeg())
    assert status == 200, photo
    result = await form(ws)
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        photo={"token": photo["photo_token"]},
    )
    assert msg["success"], msg
    assert ko.client.update_recipe.await_args.args[1] == {"photo": "new-1.jpg"}
    assert "new-1.jpg" in msg["result"]["image"]
    # The token is used up.
    again = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=msg["result"]["revision"],
        photo={"token": photo["photo_token"]},
    )
    assert again["error"]["code"] == "upload_expired"
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=msg["result"]["revision"],
        photo={"remove": True},
    )
    assert msg["success"], msg
    assert ko.client.update_recipe.await_args.args[1] == {"photo": ""}
    assert msg["result"]["image"] is None
    assert ko.recipes[11]["photo"] is None


async def test_upload_fails_recipe_not_written(ws: WS, ko: FakeKO, hass_client) -> None:
    _, photo = await upload(hass_client, jpeg())
    result = await form(ws)
    ko.client.upload_photo.side_effect = KitchenOwlError("HTTP 500")
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="Neu",
        photo={"token": photo["photo_token"]},
    )
    assert msg["error"]["code"] == "kitchenowl_error"
    ko.client.update_recipe.assert_not_awaited()
    assert ko.recipes[11]["name"] == "Hefezopf"
    # The photo is still there for another try, which uploads once.
    ko.client.upload_photo.side_effect = ko.upload_photo
    ko.client.update_recipe.side_effect = KitchenOwlError("HTTP 500")
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="Neu",
        photo={"token": photo["photo_token"]},
    )
    assert msg["error"]["code"] == "kitchenowl_error"
    ko.client.update_recipe.side_effect = ko.update_recipe
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="Neu",
        photo={"token": photo["photo_token"]},
    )
    assert msg["success"], msg
    assert ko.client.upload_photo.await_count == 2  # one failed, one stored
    assert ko.recipes[11]["photo"] == "new-1.jpg"


async def test_failed_write_reads_again(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    ko.client.update_recipe.side_effect = KitchenOwlError("HTTP 500")
    ko.client.get_recipe.reset_mock()
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], title="X"
    )
    assert msg["error"]["code"] == "kitchenowl_error"
    assert ko.client.get_recipe.await_count == 2  # before the write and after


@pytest.mark.parametrize(
    ("changes", "field"),
    [
        ({"title": ""}, "title"),
        ({"title": "x" * 129}, "title"),
        ({"intro": "x" * 2001}, "intro"),
        ({"steps": ["x"] * 41}, "steps"),
        ({"steps": [""]}, "steps"),
        ({"steps": ["x" * 1001]}, "steps"),
        ({"servings": 0}, "servings"),
        ({"servings": 100}, "servings"),
        ({"servings": 2.0}, "servings"),
        ({"servings": True}, "servings"),
        ({"time": -1}, "time"),
        ({"time": 1441}, "time"),
        ({"ingredients": [{"name": f"i{n}"} for n in range(101)]}, "ingredients"),
        ({"ingredients": [{"name": ""}]}, "ingredients"),
        ({"ingredients": [{"name": "x" * 129}]}, "ingredients"),
        ({"ingredients": [{"name": "a", "amount_text": "x" * 65}]}, "ingredients"),
        ({"ingredients": [{"name": "a", "optional": None}]}, "ingredients"),
        ({"ingredients": [{"name": "a", "id": 3}]}, "ingredients"),
        ({"tags": ["t"] * 31}, "tags"),
        ({"tags": ["x" * 65]}, "tags"),
        ({"photo": {"token": "nope"}}, "photo"),
        ({"photo": "file.jpg"}, "photo"),
    ],
)
def test_limits_one_over(changes: dict[str, Any], field: str) -> None:
    with pytest.raises(recipe_edit.EditError) as err:
        recipe_edit.check_form(changes, create=False)
    assert err.value.code == "invalid_recipe"
    assert err.value.placeholders["field"] == field


def test_limits_at_the_edge() -> None:
    clean = recipe_edit.check_form(
        {
            "title": "x" * 128,
            "intro": "x" * 2000,
            "steps": ["x" * 1000] * 40,
            "servings": 99,
            "time": 1440,
            "ingredients": [
                {"name": f"{n:03d}" + "x" * 125, "amount_text": "y" * 64}
                for n in range(100)
            ],
            "tags": ["t" * 64] * 30,
        },
        create=False,
    )
    assert len(clean["ingredients"]) == 100
    assert recipe_edit.check_form({"servings": 1, "time": 0}, create=False) == {
        "servings": 1,
        "time": 0,
    }
    # A new recipe needs a title and cannot remove a photo.
    with pytest.raises(recipe_edit.EditError):
        recipe_edit.check_form({}, create=True)
    with pytest.raises(recipe_edit.EditError):
        recipe_edit.check_form({"title": "A", "photo": {"remove": True}}, create=True)


async def test_invalid_and_duplicate_over_websocket(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], time=2000
    )
    assert msg["error"]["code"] == "invalid_recipe"
    assert msg["error"]["translation_placeholders"] == {"field": "time"}
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        ingredients=[{"name": "Mehl"}, {"name": " mehl "}],
    )
    assert msg["error"]["code"] == "duplicate_ingredient"
    assert msg["error"]["translation_placeholders"] == {
        "field": "ingredients",
        "index": "1",
        "name": "mehl",
    }
    assert writes(ko.client) == []


async def test_update_waits_for_restore_lock(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    result = await form(ws)
    gate = asyncio.Event()
    order: list[str] = []

    async def slow_update(rid: int, fields: dict[str, Any]) -> dict[str, Any]:
        order.append("update start")
        await gate.wait()
        order.append("update end")
        return await ko.update_recipe(rid, fields)

    async def restore(rid: int, memory: Any) -> dict[str, Any]:
        order.append("restore")
        return {"restored": [], "missing": [], "recipe": None}

    ko.client.update_recipe.side_effect = slow_update
    ko.client.restore_recipe_items.side_effect = restore
    data.store.async_set_ingredients(11, [{"name": "Lauch", "description": "1"}])
    task = hass.async_create_task(
        data.async_update_recipe(11, result["revision"], {"title": "A"}, None)
    )
    await asyncio.sleep(0)
    while not order:
        await asyncio.sleep(0)
    other = hass.async_create_task(data.async_restore_ingredients(11))
    for _ in range(20):
        await asyncio.sleep(0)
    assert order == ["update start"]
    gate.set()
    await task
    await other
    assert order == ["update start", "update end", "restore"]


# ----- S11 ------------------------------------------------------------------------------


async def test_undo_restores_everything(ws: WS, ko: FakeKO, hass_client) -> None:
    _, photo = await upload(hass_client, jpeg())
    before = await form(ws)
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=before["revision"],
        title="Anders",
        ingredients=[{"name": "Dinkelmehl", "amount_text": "400g"}],
        photo={"token": photo["photo_token"]},
        tags=[],
    )
    assert msg["success"], msg
    assert ko.recipes[11]["photo"] == "new-1.jpg"
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    body = ko.client.update_recipe.await_args.args[1]
    assert body["photo"] == "old-photo.jpg"
    assert body["name"] == "Hefezopf"
    assert body["tags"] == ["Lieblinge"]
    assert {i["name"]: (i["description"], i["optional"]) for i in body["items"]} == {
        "Mehl": ("500g", False),
        "Zucker": ("2 EL", False),
        "Salz": ("etwas", True),
    }
    after = await form(ws)
    assert after["revision"] == before["revision"]
    assert after["ingredients"] == before["ingredients"]
    assert undo["result"]["undo_token"] is None
    assert "old-photo.jpg" in undo["result"]["image"]
    # Once only.
    again = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert again["error"]["code"] == "undo_expired"
    # Renamed: the item Zucker stayed in the catalog all the time.
    assert {"zucker", "dinkelmehl"} <= set(ko.catalog)


async def test_undo_after_change_elsewhere(ws: WS, ko: FakeKO) -> None:
    before = await form(ws)
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=before["revision"], title="Anders"
    )
    ko.recipes[11]["tags"] = []
    calls = ko.client.update_recipe.await_count
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["error"]["code"] == "recipe_changed"
    assert ko.client.update_recipe.await_count == calls


async def test_undo_expires_and_belongs_to_the_user(ws: WS, ko: FakeKO) -> None:
    data = ws.entry.runtime_data
    before = await form(ws)
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=before["revision"], title="Anders"
    )
    token = msg["result"]["undo_token"]
    with pytest.raises(recipe_edit.EditError) as err:
        await data.async_undo_update(token, "another-user")
    assert err.value.code == "undo_expired"
    now = recipe_edit.monotonic()
    with patch.object(recipe_edit, "monotonic", return_value=now + 601):
        undo = await ws.call(UNDO, undo_token=token)
    assert undo["error"]["code"] == "undo_expired"


# ----- S10 ------------------------------------------------------------------------------


async def test_create_once_per_request_id(ws: WS, ko: FakeKO, hass_client) -> None:
    _, photo = await upload(hass_client, jpeg())
    fields = {
        "title": "Eigenes Rezept",
        "intro": "Ohne Quelle.",
        "steps": ["Machen"],
        "servings": 3,
        "ingredients": [{"name": "Mehl", "amount_text": "100g"}],
        "tags": ["Schnell"],
        "photo": {"token": photo["photo_token"]},
    }
    first = await ws.call(CREATE, request_id="req-0001-abcd", **fields)
    assert first["success"], first
    assert first["result"]["created"] is True
    second = await ws.call(CREATE, request_id="req-0001-abcd", **fields)
    assert second["success"], second
    assert second["result"]["created"] is False
    assert second["result"]["kitchenowl_id"] == first["result"]["kitchenowl_id"]
    assert ko.client.create_own_recipe.await_count == 1
    assert ko.client.upload_photo.await_count == 1
    body = ko.client.create_own_recipe.await_args.args[1]
    assert body == {
        "name": "Eigenes Rezept",
        "description": "Ohne Quelle.\n\n1. Machen",
        "yields": 3,
        "items": [{"name": "Mehl", "description": "100g", "optional": False}],
        "tags": ["Schnell"],
        "photo": "new-1.jpg",
    }
    rid = first["result"]["kitchenowl_id"]
    assert set(first["result"]) == {
        "kitchenowl_id",
        "created",
        "revision",
        "tags",
        "photo_missing",
        "image",
        "image_small",
        "image_large",
        "color",
    }
    memory = ws.entry.runtime_data.store.recipe_ingredients(rid)
    assert [row["name"] for row in memory] == ["Mehl"]
    result = await form(ws, rid)
    assert result["own"] is True and result["source"] is None
    assert result["revision"] == first["result"]["revision"]


async def test_create_double_tap_at_the_same_time(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    results = await asyncio.gather(
        data.async_create_own_recipe("same-request", {"title": "A"}, "u1"),
        data.async_create_own_recipe("same-request", {"title": "A"}, "u1"),
    )
    assert sorted(r["created"] for r in results) == [False, True]
    assert ko.client.create_own_recipe.await_count == 1
    # Another user with the same id gets an own recipe.
    await data.async_create_own_recipe("same-request", {"title": "A"}, "u2")
    assert ko.client.create_own_recipe.await_count == 2


async def test_create_needs_title_and_request_id(ws: WS, ko: FakeKO) -> None:
    msg = await ws.call(CREATE, request_id="request-01")
    assert msg["error"]["code"] == "invalid_recipe"
    assert msg["error"]["translation_placeholders"] == {"field": "title"}
    msg = await ws.call(CREATE, request_id="x", title="A")
    assert msg["error"]["translation_placeholders"] == {"field": "request_id"}
    assert writes(ko.client) == []


async def test_create_upload_fails_nothing_created(
    ws: WS, ko: FakeKO, hass_client
) -> None:
    _, photo = await upload(hass_client, jpeg())
    ko.client.upload_photo.side_effect = KitchenOwlError("HTTP 500")
    msg = await ws.call(
        CREATE,
        request_id="request-02",
        title="A",
        photo={"token": photo["photo_token"]},
    )
    assert msg["error"]["code"] == "kitchenowl_error"
    ko.client.create_own_recipe.assert_not_awaited()


# ----- S8 -----------------------------------------------------------------------------


async def test_photo_needs_login(
    init_integration: MockConfigEntry, hass_client_no_auth
) -> None:
    client = await hass_client_no_auth()
    resp = await client.post(PHOTO_UPLOAD_PATH, data=jpeg())
    assert resp.status == 401
    assert len(init_integration.runtime_data.photos) == 0


async def test_photo_strips_location_turns_and_shrinks(
    init_integration: MockConfigEntry, hass_client
) -> None:
    exif = Image.Exif()
    exif[0x0112] = 6
    exif[0x8825] = {1: "N", 2: (48.0, 8.0, 0.0)}
    raw = jpeg((2000, 1000), exif)
    with Image.open(io.BytesIO(raw)) as source:
        assert source.getexif().get_ifd(0x8825)  # the test photo has a location
    status, result = await upload(hass_client, raw, "application/octet-stream")
    assert status == 200, result
    assert (result["width"], result["height"]) == (800, 1600)
    stored = init_integration.runtime_data.photos.get(result["photo_token"], ANY_USER)
    assert result["bytes"] == len(stored.content)
    with Image.open(io.BytesIO(stored.content)) as image:
        assert image.format == "JPEG"
        assert image.size == (800, 1600)
        assert not image.getexif()
    assert b"Exif" not in stored.content


class _AnyUser(str):
    def __ne__(self, other: object) -> bool:
        return False


ANY_USER: Any = _AnyUser("any")


@pytest.mark.parametrize(
    ("body", "status", "code"),
    [
        (b"Kein Bild, nur Text" * 10, 415, "invalid_format"),
        (b"GIF89a" + b"\x00" * 100, 415, "invalid_format"),
        (b"\xff\xd8\xff" + b"\x00" * 100, 422, "photo_unreadable"),
    ],
)
async def test_photo_wrong_bytes(
    init_integration: MockConfigEntry, hass_client, body: bytes, status: int, code: str
) -> None:
    got, result = await upload(hass_client, body, "image/jpeg")
    assert (got, result) == (status, {"code": code})


async def test_photo_type_from_bytes_not_header(
    init_integration: MockConfigEntry, hass_client
) -> None:
    status, result = await upload(hass_client, png(), "image/jpeg")
    assert status == 200, result
    status, result = await upload(hass_client, jpeg(), "image/png")
    assert status == 200, result


async def test_photo_too_large(init_integration: MockConfigEntry, hass_client) -> None:
    big = b"\xff\xd8\xff" + b"\x00" * recipe_edit.PHOTO_MAX_BYTES
    status, result = await upload(hass_client, big)
    assert (status, result) == (413, {"code": "photo_too_large"})

    async def stream():
        # No Content-Length: the limit holds while reading.
        for _ in range(4):
            yield b"\xff\xd8\xff" + b"\x00" * (1024 * 1024)

    client = await hass_client()
    resp = await client.post(PHOTO_UPLOAD_PATH, data=stream())
    assert resp.status == 413
    assert await resp.json() == {"code": "photo_too_large"}
    # Exactly 3 MB of a readable photo is fine (only the limit is tested).
    assert len(init_integration.runtime_data.photos) == 0


async def test_png_with_too_many_pixels(
    init_integration: MockConfigEntry, hass_client
) -> None:
    status, result = await upload(hass_client, png((3500, 3500), "1"))
    assert (status, result) == (413, {"code": "photo_too_large"})
    status, result = await upload(hass_client, png((3400, 3400), "1"))
    assert status == 200, result
    assert max(result["width"], result["height"]) == 1600


async def test_without_pillow_only_jpeg(
    init_integration: MockConfigEntry, hass_client
) -> None:
    exif = Image.Exif()
    exif[0x8825] = {1: "N", 2: (48.0, 8.0, 0.0)}
    raw = jpeg((64, 48), exif)
    with patch(
        "custom_components.eatfresh.photo_view.async_pillow",
        AsyncMock(return_value=None),
    ):
        status, result = await upload(hass_client, png())
        assert (status, result) == (422, {"code": "photo_unreadable"})
        status, result = await upload(hass_client, raw)
        assert status == 200, result
        assert (result["width"], result["height"]) == (64, 48)
        big = jpeg() + b"\x00" * recipe_edit.PHOTO_MAX_BYTES_WITHOUT_PILLOW
        status, too_big = await upload(hass_client, big)
        assert (status, too_big) == (422, {"code": "photo_unreadable"})
    stored = init_integration.runtime_data.photos.get(result["photo_token"], ANY_USER)
    assert b"Exif" not in stored.content and b"Exif" in raw
    with Image.open(io.BytesIO(stored.content)) as image:
        image.load()
        assert image.size == (64, 48)


async def test_photo_token_limits(
    ws: WS, ko: FakeKO, hass_client, hass_read_only_access_token, hass_ws_client
) -> None:
    tokens = [(await upload(hass_client, jpeg()))[1]["photo_token"] for _ in range(4)]
    result = await form(ws)
    # At most 3 open photos: the oldest is gone.
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        photo={"token": tokens[0]},
    )
    assert msg["error"]["code"] == "upload_expired"
    # A token of another user counts as unknown.
    other = WS(await hass_ws_client(access_token=hass_read_only_access_token))
    msg = await other.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        photo={"token": tokens[1]},
    )
    assert msg["error"]["code"] == "upload_expired"
    assert writes(ko.client) == []
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        photo={"token": tokens[3]},
    )
    assert msg["success"], msg
    # After 10 minutes the photo is gone.
    now = recipe_edit.monotonic()
    with patch.object(recipe_edit, "monotonic", return_value=now + 601):
        msg = await ws.call(
            UPDATE,
            kitchenowl_id=11,
            revision=msg["result"]["revision"],
            photo={"token": tokens[2]},
        )
    assert msg["error"]["code"] == "upload_expired"


# ----- only the three commands write; nothing is deleted -------------------------------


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
    # KitchenOwl writes of stage 2 -> the only functions that may call them.
    "update_recipe": {"_async_write_recipe"},
    "upload_photo": {"_async_upload"},
    "create_own_recipe": {"async_create_own_recipe"},
    "_async_write_recipe": {"async_update_recipe", "async_undo_update"},
    "_async_upload": {"async_update_recipe", "async_create_own_recipe"},
    "async_update_recipe": {"ws_collection_update"},
    "async_undo_update": {"ws_collection_undo_update"},
    "async_create_own_recipe": {"ws_collection_create"},
}


def test_writes_only_from_the_three_commands() -> None:
    seen: dict[str, set[str]] = {name: set() for name in ALLOWED_CALLERS}
    for path in sorted(COMPONENT.glob("*.py")):
        if path.name == "kitchenowl.py":
            continue  # the client defines them
        for function, name in _calls_by_function(ast.parse(path.read_text("utf-8"))):
            if name in ALLOWED_CALLERS:
                assert function in ALLOWED_CALLERS[name], (path.name, function, name)
                seen[name].add(function)
    assert seen == ALLOWED_CALLERS
    # Not an action: no new entry in services.yaml.
    services = (COMPONENT / "services.yaml").read_text("utf-8")
    assert re.findall(r"^(\w+):$", services, re.M) == [
        "import_recipe",
        "add_recipe_to_shopping_list",
        "search_collection",
        "get_planner",
        "plan_recipe",
        "unplan_recipe",
    ]


def test_no_new_delete() -> None:
    deletes: list[tuple[str, str]] = []
    for path in sorted(COMPONENT.glob("*.py")):
        tree = ast.parse(path.read_text("utf-8"))
        for function, node in _string_constants(tree):
            if node.upper() == "DELETE":
                deletes.append((path.name, function))
        for function, name in _calls_by_function(tree):
            assert name not in (
                "delete",
                "async_delete",
                "unlink",
                "rmtree",
            ) or path.name in (
                "image_cache.py",
                "store.py",
            ), (path.name, function, name)
    # Exactly the two of 0.5.0: a meal plan entry and an entry of the list.
    assert sorted(deletes) == [
        ("kitchenowl.py", "remove_from_shoppinglist"),
        ("kitchenowl.py", "remove_planner_entry"),
    ]


def _string_constants(tree: ast.AST) -> list[tuple[str, str]]:
    found: list[tuple[str, str]] = []

    def visit(node: ast.AST, function: str) -> None:
        for child in ast.iter_child_nodes(node):
            inner = function
            if isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef)):
                inner = child.name
            if isinstance(child, ast.Constant) and isinstance(child.value, str):
                if child.value.strip().upper() == "DELETE":
                    found.append((function, child.value))
            visit(child, inner)

    visit(tree, "<module>")
    return found


async def test_coordinator_actions_and_reads_never_write(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    ko.client.reset_mock()
    await data.coordinator.async_refresh()
    for msg_type, kwargs in (
        ("eatfresh/collection", {}),
        ("eatfresh/collection/recipe", {"kitchenowl_id": 11}),
        (FORM, {"kitchenowl_id": 11}),
        ("eatfresh/collection/restore", {"kitchenowl_id": 11}),
        ("eatfresh/planner", {}),
    ):
        await ws.call(msg_type, **kwargs)
    for service, service_data in (
        ("import_recipe", {"url": "https://rezepte.example.com/fakea/r9"}),
        ("add_recipe_to_shopping_list", {"kitchenowl_id": 11}),
        ("search_collection", {"query": "Zopf"}),
        ("get_planner", {}),
        ("plan_recipe", {"kitchenowl_id": 11, "date": "2026-12-02"}),
        ("unplan_recipe", {"kitchenowl_id": 11, "date": "2026-12-02"}),
    ):
        assert hass.services.has_service(DOMAIN, service)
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
    assert writes(ko.client) == []


# ----- way back to 0.6.3 ----------------------------------------------------------------


async def test_store_after_update_and_create_loads_in_063(
    hass: HomeAssistant, ws: WS, ko: FakeKO, hass_storage: dict[str, Any]
) -> None:
    from .test_v100_fixes import _save, _store_063  # noqa: PLC0415

    result = await form(ws)
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        ingredients=[{"name": "Mehl"}],
    )
    assert msg["success"], msg
    created = await ws.call(
        CREATE, request_id="request-03", title="Neu", ingredients=[{"name": "Ei"}]
    )
    assert created["success"], created
    await _save(hass)
    assert hass_storage[STORAGE_KEY]["minor_version"] == 7
    old = _store_063().FavoritesStore(hass)
    await old.async_load()
    assert [row["name"] for row in old.recipe_ingredients(11)] == ["Mehl"]
    assert [
        row["name"]
        for row in old.recipe_ingredients(created["result"]["kitchenowl_id"])
    ] == ["Ei"]
    again = FavoritesStore(hass)
    await again.async_load()


# ----- KitchenOwl client ----------------------------------------------------------------

BASE = "https://kitchenowl.example.com"


@pytest.fixture
async def ko_client():
    async with aiohttp.ClientSession() as session:
        yield KitchenOwlClient(session, BASE, "secret-token")


async def test_client_upload_photo(ko_client: KitchenOwlClient) -> None:
    with mock_network() as mocked:
        mocked.post(
            f"{BASE}/api/upload", payload={"filename": "abc.jpg", "blur_hash": None}
        )
        assert await ko_client.upload_photo(b"\xff\xd8\xffdata") == "abc.jpg"
        (_, _), calls = next(iter(mocked.requests.items()))
        form_data = calls[0].kwargs["data"]
        assert isinstance(form_data, aiohttp.FormData)
        fields = form_data._fields  # noqa: SLF001
        assert fields[0][0]["name"] == "file"
        assert fields[0][0]["filename"] == "foto.jpg"
        assert fields[0][1]["Content-Type"] == "image/jpeg"
        for answer in (
            {"msg": "missing file"},
            {"filename": "../x.jpg"},
            {"filename": "a/b.jpg"},
        ):
            mocked.post(f"{BASE}/api/upload", payload=answer)
            with pytest.raises(KitchenOwlError):
                await ko_client.upload_photo(b"\xff\xd8\xff")
        mocked.post(f"{BASE}/api/upload", status=500, body="Something went wrong")
        with pytest.raises(KitchenOwlError):
            await ko_client.upload_photo(b"\xff\xd8\xff")


@pytest.mark.parametrize(
    "fields",
    [
        {},
        {"source": "x"},
        {"yields": None},
        {"photo": None},
        {"time": -1},
        {"name": ""},
        {"name": "x" * 129},
        {"items": [{"name": "Mehl", "description": "1"}]},
        {"items": [{"name": "Mehl", "optional": False}]},
        {"items": [{"name": "Mehl", "description": "1", "optional": None}]},
        {"items": [{"id": 3, "name": "Mehl", "description": "1", "optional": False}]},
        {"photo": "../etc.jpg"},
    ],
)
async def test_client_refuses_before_sending(
    ko_client: KitchenOwlClient, fields: dict
) -> None:
    with mock_network() as mocked:
        with pytest.raises(KitchenOwlError):
            await ko_client.update_recipe(11, fields)
        assert not mocked.requests


async def test_client_update_and_create(ko_client: KitchenOwlClient) -> None:
    answer = {"id": 11, "name": "A", "photo": "f.jpg", "items": [], "tags": []}
    with mock_network() as mocked:
        mocked.post(f"{BASE}/api/recipe/11", payload=answer)
        assert (
            await ko_client.update_recipe(11, {"name": "A", "photo": "f.jpg"}) == answer
        )
        mocked.post(f"{BASE}/api/recipe/11", status=403, body="Request forbidden")
        with pytest.raises(KitchenOwlError) as err:
            await ko_client.update_recipe(11, {"photo": "foreign.jpg"})
        assert not isinstance(err.value, RecipeNotFound)
        mocked.post(f"{BASE}/api/recipe/11", status=403, body="Request forbidden")
        with pytest.raises(RecipeNotFound):
            await ko_client.update_recipe(11, {"name": "B"})
        mocked.post(
            f"{BASE}/api/household/1/recipe", payload={"id": 60, "created_at": 5}
        )
        data = await ko_client.create_own_recipe(
            1, {"name": "Neu", "items": [], "tags": []}
        )
        assert data["id"] == 60
        assert ko_client.created_at_of(60) == 5
        body = [
            c.kwargs["json"]
            for (method, url), calls in mocked.requests.items()
            if method == "POST" and str(url).endswith("/household/1/recipe")
            for c in calls
        ][0]
        assert body == {"name": "Neu", "items": [], "tags": [], "description": ""}
