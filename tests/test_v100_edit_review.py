"""Tests for the findings of the independent review of stage 2 (1.0.0.dev2).

W1: undo when KitchenOwl refuses the old photo (file of another user).
W2: a recipe list asked for before a change must not bring back what the
change took out. K1, K5: a photo KitchenOwl did not take is reported with
``photo_missing``, the rest stays saved. K2: a create whose answer got lost
is found again. K3: a slow upload does not block the others. K4: the form
gives no time S9 would refuse.
"""

from __future__ import annotations

import asyncio
import time
from typing import Any
from unittest.mock import MagicMock, patch

import aiohttp
import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh import photo_view, recipe_edit
from custom_components.eatfresh.const import PHOTO_UPLOAD_PATH
from custom_components.eatfresh.errors import KitchenOwlError
from custom_components.eatfresh.kitchenowl import KitchenOwlClient, PhotoRefused

from .conftest import mock_network
from .test_v100_edit import (
    BASE,
    CREATE,
    UNDO,
    UPDATE,
    FakeKO,
    form,
    ingredients,
    jpeg,
    upload,
)
from .test_websocket_api import WS


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


@pytest.fixture
def ko(init_integration: MockConfigEntry, mock_client: MagicMock) -> FakeKO:
    return FakeKO(mock_client)


@pytest.fixture
async def ko_client():
    async with aiohttp.ClientSession() as session:
        yield KitchenOwlClient(session, BASE, "secret-token")


class OwnedFiles(FakeKO):
    """FakeKO where each file has an owner (measured from the source code).

    A file no recipe uses is taken only from the user who uploaded it;
    otherwise KitchenOwl answers 403 and writes nothing.
    """

    def __init__(self, client: MagicMock) -> None:
        super().__init__(client)
        self.foreign: set[str] = set()

    def apply(self, rid: int, fields: dict[str, Any]) -> None:
        photo = fields.get("photo")
        if (
            photo
            and photo in self.foreign
            and not any(r.get("photo") == photo for r in self.recipes.values())
        ):
            raise PhotoRefused("KitchenOwl refused the photo (HTTP 403)")
        super().apply(rid, fields)


@pytest.fixture
def owned(init_integration: MockConfigEntry, mock_client: MagicMock) -> OwnedFiles:
    return OwnedFiles(mock_client)


# ----- W1 ---------------------------------------------------------------------


async def test_undo_photo_of_another_user_writes_the_rest(
    ws: WS, owned: OwnedFiles, hass_client
) -> None:
    owned.foreign.add("old-photo.jpg")
    data = ws.entry.runtime_data
    _, photo = await upload(hass_client, jpeg())
    before = await form(ws)
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=before["revision"],
        title="Anders",
        ingredients=[{"name": "Dinkelmehl", "amount_text": "400g"}],
        photo={"token": photo["photo_token"]},
    )
    assert msg["success"], msg
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert undo["result"]["photo_missing"] is True
    # Everything but the photo is back.
    assert owned.recipes[11]["name"] == "Hefezopf"
    assert owned.recipes[11]["photo"] == "new-1.jpg"
    assert {i["name"] for i in owned.recipes[11]["items"]} == {"Mehl", "Zucker", "Salz"}
    last = owned.client.update_recipe.await_args.args[1]
    assert "photo" not in last
    assert [row["name"] for row in data.store.recipe_ingredients(11)] == [
        "Mehl",
        "Salz",
        "Zucker",
    ]
    assert undo["result"]["revision"] == (await form(ws))["revision"]
    # Used once: no second try with the same token.
    again = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert again["error"]["code"] == "undo_expired"


async def test_undo_photo_removed_of_another_user(ws: WS, owned: OwnedFiles) -> None:
    owned.foreign.add("old-photo.jpg")
    before = await form(ws)
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=before["revision"], photo={"remove": True}
    )
    assert msg["success"], msg
    calls = owned.client.update_recipe.await_count
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert undo["result"]["photo_missing"] is True
    assert undo["result"]["image"] is None
    # Only the refused write: nothing else was to be written back.
    assert owned.client.update_recipe.await_count == calls + 1


async def test_undo_photo_back_reports_no_missing_photo(
    ws: WS, owned: OwnedFiles
) -> None:
    before = await form(ws)
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=before["revision"], photo={"remove": True}
    )
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert undo["result"]["photo_missing"] is False
    assert owned.recipes[11]["photo"] == "old-photo.jpg"


async def test_client_photo_refused_is_its_own_error(
    ko_client: KitchenOwlClient,
) -> None:
    with mock_network() as mocked:
        mocked.post(f"{BASE}/api/recipe/11", status=403, body="Request forbidden")
        with pytest.raises(PhotoRefused):
            await ko_client.update_recipe(11, {"name": "A", "photo": "foreign.jpg"})


# ----- W2 ---------------------------------------------------------------------


def _ko_recipe(names: list[str]) -> dict[str, Any]:
    return {
        "id": 11,
        "name": "Hefezopf",
        "source": None,
        "household_id": 1,
        "created_at": 5,
        "items": [
            {"id": 700 + n, "name": name, "description": "1", "optional": False}
            for n, name in enumerate(names)
        ],
        "tags": [],
    }


async def test_list_asked_before_a_write_is_not_learned(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    data.store.async_set_ingredients(
        11,
        [
            {"id": 700, "name": "Mehl", "description": "1", "optional": False},
            {"id": 701, "name": "Zucker", "description": "1", "optional": False},
            {"id": 702, "name": "Salz", "description": "1", "optional": False},
        ],
    )
    gate = asyncio.Event()
    started = asyncio.Event()

    async with aiohttp.ClientSession() as session:
        client = KitchenOwlClient(session, BASE, "secret-token")
        client.on_recipe_list = data._learn_recipe_list  # noqa: SLF001

        async def request(method: str, path: str, **kwargs: Any) -> Any:
            if method == "GET":
                started.set()
                await gate.wait()
                # KitchenOwl read the list before the change below.
                return [_ko_recipe(["Mehl", "Zucker", "Salz"])]
            return _ko_recipe(["Mehl", "Salz"])

        client._request = request  # type: ignore[method-assign]  # noqa: SLF001
        task = hass.async_create_task(client.list_recipes(1))
        await started.wait()
        await client.update_recipe(
            11,
            {
                "items": [
                    {"name": "Mehl", "description": "1", "optional": False},
                    {"name": "Salz", "description": "1", "optional": False},
                ]
            },
        )
        data.store.async_set_ingredients(
            11,
            [
                {"id": 700, "name": "Mehl", "description": "1", "optional": False},
                {"id": 702, "name": "Salz", "description": "1", "optional": False},
            ],
        )
        gate.set()
        stale = await task
        # The caller still gets the list; it is neither learned nor cached.
        assert [r["id"] for r in stale] == [11]
        assert [r["name"] for r in data.store.recipe_ingredients(11)] == [
            "Mehl",
            "Salz",
        ]
        assert client._recipe_lists == {}  # noqa: SLF001

        # A list asked for after the write is learned and cached again; the
        # collection misses nothing.
        async def fresh(method: str, path: str, **kwargs: Any) -> Any:
            return [_ko_recipe(["Mehl", "Salz"])]

        client._request = fresh  # type: ignore[method-assign]  # noqa: SLF001
        (now,) = await client.list_recipes(1)
        assert 1 in client._recipe_lists  # noqa: SLF001
        assert data._missing_of(now) == []  # noqa: SLF001


async def test_list_while_another_recipe_is_written_learns_the_others(
    ko_client: KitchenOwlClient,
) -> None:
    seen: list[list[dict]] = []
    ko_client.on_recipe_list = lambda _h, recipes: seen.append(recipes)
    gate = asyncio.Event()
    started = asyncio.Event()
    other = {**_ko_recipe(["Ei"]), "id": 12}

    async def request(method: str, path: str, **kwargs: Any) -> Any:
        if method == "GET":
            started.set()
            await gate.wait()
            return [_ko_recipe(["Mehl"]), other]
        return _ko_recipe(["Mehl"])

    ko_client._request = request  # type: ignore[method-assign]  # noqa: SLF001
    task = asyncio.ensure_future(ko_client.list_recipes(1))
    await started.wait()
    await ko_client.update_recipe(
        11, {"items": [{"name": "Mehl", "description": "1", "optional": False}]}
    )
    gate.set()
    await task
    (learned,) = seen
    by_id = {r["id"]: r for r in learned}
    assert "item_rows" not in by_id[11]
    assert [r["name"] for r in by_id[12]["item_rows"]] == ["Ei"]


# ----- K1, K5 -----------------------------------------------------------------


async def test_photo_not_taken_keeps_the_rest_with_undo(
    ws: WS, ko: FakeKO, hass_client
) -> None:
    _, photo = await upload(hass_client, jpeg())
    result = await form(ws)
    ko.client.upload_photo.side_effect = None
    ko.client.upload_photo.return_value = "unknown.jpg"
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="Neu",
        photo={"token": photo["photo_token"]},
    )
    assert msg["success"], msg
    assert msg["result"]["photo_missing"] is True
    assert ko.recipes[11]["name"] == "Neu"
    assert ko.recipes[11]["photo"] == "old-photo.jpg"
    assert msg["result"]["revision"] == (await form(ws))["revision"]
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert ko.recipes[11]["name"] == "Hefezopf"
    assert undo["result"]["photo_missing"] is False


async def test_update_reports_photo_missing_false(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], title="A"
    )
    assert msg["result"]["photo_missing"] is False


async def test_create_photo_not_taken_is_reported(
    ws: WS, ko: FakeKO, hass_client
) -> None:
    _, photo = await upload(hass_client, jpeg())
    ko.client.upload_photo.side_effect = None
    ko.client.upload_photo.return_value = "unknown.jpg"

    async def create(hid: int, fields: dict[str, Any]) -> dict[str, Any]:
        answer = await FakeKO.create_own_recipe(ko, hid, fields)
        # KitchenOwl ignores a file name it does not know.
        ko.recipes[answer["id"]]["photo"] = None
        return ko.answer(answer["id"])

    ko.client.create_own_recipe.side_effect = create
    msg = await ws.call(
        CREATE,
        request_id="request-k5-01",
        title="Ohne Foto",
        photo={"token": photo["photo_token"]},
    )
    assert msg["success"], msg
    assert msg["result"]["photo_missing"] is True
    assert msg["result"]["created"] is True
    plain = await ws.call(CREATE, request_id="request-k5-02", title="Ohne")
    assert plain["result"]["photo_missing"] is False


# ----- K2 ---------------------------------------------------------------------


def _lost_answer(ko: FakeKO) -> Any:
    async def create(hid: int, fields: dict[str, Any]) -> dict[str, Any]:
        answer = await FakeKO.create_own_recipe(ko, hid, fields)
        ko.recipes[answer["id"]]["created_at"] = int(time.time() * 1000)
        ko.client.list_recipes.return_value = [ko.summary(i) for i in ko.recipes]
        raise KitchenOwlError("Timeout")

    return create


async def test_create_after_a_lost_answer_is_found_again(ws: WS, ko: FakeKO) -> None:
    # An own recipe with the same name from long ago is not taken.
    ko.add_recipe(40, name="Neu", source=None, items=[], tags=[])
    ko.client.create_own_recipe.side_effect = _lost_answer(ko)
    fields = {"title": "Neu", "ingredients": [{"name": "Ei", "amount_text": "2"}]}
    first = await ws.call(CREATE, request_id="request-k2-01", **fields)
    assert first["error"]["code"] == "kitchenowl_error"
    ko.client.create_own_recipe.side_effect = ko.create_own_recipe
    again = await ws.call(CREATE, request_id="request-k2-01", **fields)
    assert again["success"], again
    assert again["result"]["created"] is False
    assert ko.client.create_own_recipe.await_count == 1
    rid = again["result"]["kitchenowl_id"]
    assert rid == ko.next_recipe != 40
    memory = ws.entry.runtime_data.store.recipe_ingredients(rid)
    assert [row["name"] for row in memory] == ["Ei"]
    third = await ws.call(CREATE, request_id="request-k2-01", **fields)
    assert third["result"]["kitchenowl_id"] == rid
    assert ko.client.create_own_recipe.await_count == 1


async def test_create_after_a_failure_that_created_nothing(ws: WS, ko: FakeKO) -> None:
    ko.client.create_own_recipe.side_effect = KitchenOwlError("HTTP 500")
    first = await ws.call(CREATE, request_id="request-k2-02", title="Neu")
    assert first["error"]["code"] == "kitchenowl_error"
    ko.client.create_own_recipe.side_effect = ko.create_own_recipe
    again = await ws.call(CREATE, request_id="request-k2-02", title="Neu")
    assert again["success"], again
    assert again["result"]["created"] is True
    assert ko.client.create_own_recipe.await_count == 2


async def test_create_unsure_and_list_fails_creates_nothing(ws: WS, ko: FakeKO) -> None:
    ko.client.create_own_recipe.side_effect = _lost_answer(ko)
    await ws.call(CREATE, request_id="request-k2-03", title="Neu")
    ko.client.create_own_recipe.side_effect = ko.create_own_recipe
    ko.client.list_recipes.side_effect = KitchenOwlError("HTTP 500")
    again = await ws.call(CREATE, request_id="request-k2-03", title="Neu")
    assert again["error"]["code"] == "kitchenowl_error"
    assert ko.client.create_own_recipe.await_count == 1


# ----- K3 ---------------------------------------------------------------------


async def test_slow_upload_does_not_block_others(
    init_integration: MockConfigEntry, hass_client
) -> None:
    hang = asyncio.Event()

    async def slow_body():
        yield jpeg()[:100]
        await hang.wait()
        yield b""

    with patch.object(photo_view, "PHOTO_READ_TIMEOUT", 0.5):
        client = await hass_client()
        slow = asyncio.ensure_future(
            client.post(
                PHOTO_UPLOAD_PATH,
                data=slow_body(),
                headers={"Content-Type": "image/jpeg"},
            )
        )
        await asyncio.sleep(0.05)
        other = await hass_client()
        resp = await asyncio.wait_for(
            other.post(
                PHOTO_UPLOAD_PATH, data=jpeg(), headers={"Content-Type": "image/jpeg"}
            ),
            timeout=0.3,
        )
        assert resp.status == 200
        answer = await asyncio.wait_for(slow, timeout=3)
        assert answer.status == 408
        assert (await answer.json()) == {"code": "photo_unreadable"}
        hang.set()


# ----- K4 ---------------------------------------------------------------------


async def test_form_time_over_the_limit_is_empty(ws: WS, ko: FakeKO) -> None:
    ko.recipes[11]["time"] = 2000
    result = await form(ws)
    assert result["time"] is None
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], title="A"
    )
    assert msg["success"], msg
    assert ko.recipes[11]["time"] == 2000


# ----- test gaps --------------------------------------------------------------


async def test_undo_brings_back_missing_ingredients_of_the_memory(
    ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    await form(ws)
    # Salz goes away elsewhere: the memory still has it (missing).
    ko.recipes[11]["items"] = [
        i for i in ko.recipes[11]["items"] if i["name"] != "Salz"
    ]
    before = await form(ws)
    assert [i["name"] for i in before["ingredients"] if i["missing"]] == ["Salz"]
    memory = [dict(r) for r in data.store.recipe_ingredients(11)]
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=before["revision"],
        ingredients=[{"name": "Mehl", "amount_text": "1kg"}],
    )
    assert msg["success"], msg
    assert [r["name"] for r in data.store.recipe_ingredients(11)] == ["Mehl"]
    undo = await ws.call(UNDO, undo_token=msg["result"]["undo_token"])
    assert undo["success"], undo
    assert [dict(r) for r in data.store.recipe_ingredients(11)] == memory
    after = await form(ws)
    assert [i["name"] for i in after["ingredients"] if i["missing"]] == ["Salz"]


async def test_missing_ingredient_kept_in_form_is_written_back(
    ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    await form(ws)
    ko.recipes[11]["items"] = [
        i for i in ko.recipes[11]["items"] if i["name"] != "Salz"
    ]
    result = await form(ws)
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        ingredients=ingredients(result),
    )
    assert msg["success"], msg
    assert "Salz" in {i["name"] for i in ko.recipes[11]["items"]}
    assert msg["result"]["missing"] == []
    # Taken out of the form: the memory forgets it.
    result = await form(ws)
    rows = [i for i in ingredients(result) if i["name"] != "Salz"]
    msg = await ws.call(
        UPDATE, kitchenowl_id=11, revision=result["revision"], ingredients=rows
    )
    assert msg["success"], msg
    assert "Salz" not in {r["name"] for r in data.store.recipe_ingredients(11)}
    assert not any(i["missing"] for i in (await form(ws))["ingredients"])


async def test_partial_write_is_read_back(ws: WS, ko: FakeKO) -> None:
    result = await form(ws)

    async def half(rid: int, fields: dict[str, Any]) -> dict[str, Any]:
        # HTTP 500 in the middle of the items: the name is written already.
        ko.apply(rid, {"name": fields["name"]})
        raise KitchenOwlError("HTTP 500")

    ko.client.update_recipe.side_effect = half
    msg = await ws.call(
        UPDATE,
        kitchenowl_id=11,
        revision=result["revision"],
        title="Halb",
        ingredients=[{"name": "Milch", "amount_text": "1l"}],
    )
    assert msg["error"]["code"] == "kitchenowl_error"
    again = await form(ws)
    assert again["title"] == "Halb"
    assert again["revision"] != result["revision"]
    assert recipe_edit.revision_of(ko.answer(11)) == again["revision"]


# ----- Follow-up after the review: single recipe read, K2 match -------------


async def test_recipe_asked_before_a_write_is_not_learned(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    data = ws.entry.runtime_data
    gate = asyncio.Event()
    started = asyncio.Event()

    async with aiohttp.ClientSession() as session:
        client = KitchenOwlClient(session, BASE, "secret-token")
        client.on_recipe = data._learn_recipe  # noqa: SLF001

        async def request(method: str, path: str, **kwargs: Any) -> Any:
            if method == "GET":
                started.set()
                await gate.wait()
                # KitchenOwl read the recipe before the change below.
                return _ko_recipe(["Mehl", "Zucker", "Salz"])
            return _ko_recipe(["Mehl", "Salz"])

        client._request = request  # type: ignore[method-assign]  # noqa: SLF001
        task = hass.async_create_task(client.get_recipe(11))
        await started.wait()
        await client.update_recipe(
            11,
            {
                "items": [
                    {"name": "Mehl", "description": "1", "optional": False},
                    {"name": "Salz", "description": "1", "optional": False},
                ]
            },
        )
        gate.set()
        stale = await task
        # The caller still gets the recipe; its old items are not learned.
        assert [i["name"] for i in stale["items"]] == ["Mehl", "Zucker", "Salz"]
        assert [r["name"] for r in data.store.recipe_ingredients(11)] == [
            "Mehl",
            "Salz",
        ]

        # A read after the write is learned again.
        async def fresh(method: str, path: str, **kwargs: Any) -> Any:
            return _ko_recipe(["Mehl", "Salz", "Ei"])

        client._request = fresh  # type: ignore[method-assign]  # noqa: SLF001
        await client.get_recipe(11)
        assert [r["name"] for r in data.store.recipe_ingredients(11)] == [
            "Mehl",
            "Salz",
            "Ei",
        ]


def _failed_while_another_creates(ko: FakeKO, **other: Any) -> Any:
    """A create that fails while another user creates a recipe of that name."""

    async def create(hid: int, fields: dict[str, Any]) -> dict[str, Any]:
        ko.next_recipe += 1
        rid = ko.next_recipe
        ko.add_recipe(rid, source=None, tags=[], **other)
        ko.recipes[rid]["created_at"] = int(time.time() * 1000)
        ko.client.list_recipes.return_value = [ko.summary(i) for i in ko.recipes]
        raise KitchenOwlError("Timeout")

    return create


@pytest.mark.parametrize(
    "other",
    [
        # Other ingredients.
        {"name": "Neu", "description": "", "items": [("Milch", "1 l", False)]},
        # Same ingredients, another text.
        {"name": "Neu", "description": "Fremd", "items": [("Ei", "2", False)]},
        # Fewer ingredients.
        {"name": "Neu", "description": "", "items": []},
    ],
)
async def test_create_again_does_not_take_a_foreign_recipe(
    ws: WS, ko: FakeKO, other: dict[str, Any]
) -> None:
    ko.client.create_own_recipe.side_effect = _failed_while_another_creates(ko, **other)
    fields = {"title": "Neu", "ingredients": [{"name": "Ei", "amount_text": "2"}]}
    first = await ws.call(CREATE, request_id="request-k2-04", **fields)
    assert first["error"]["code"] == "kitchenowl_error"
    foreign = ko.next_recipe
    ko.client.create_own_recipe.side_effect = ko.create_own_recipe
    again = await ws.call(CREATE, request_id="request-k2-04", **fields)
    assert again["success"], again
    assert again["result"]["created"] is True
    assert again["result"]["kitchenowl_id"] != foreign
    assert ko.client.create_own_recipe.await_count == 2
    # The foreign recipe is left as it is.
    assert [i["name"] for i in ko.recipes[foreign]["items"]] == [
        name for name, _amount, _optional in other["items"]
    ]


async def test_create_again_takes_its_own_recipe_with_text_and_items(
    ws: WS, ko: FakeKO
) -> None:
    ko.client.create_own_recipe.side_effect = _lost_answer(ko)
    fields = {
        "title": "Neu",
        "intro": "Kurz",
        "steps": ["Rühren"],
        "ingredients": [
            {"name": "Ei", "amount_text": "2"},
            {"name": "Mehl", "amount_text": "200 g"},
        ],
    }
    first = await ws.call(CREATE, request_id="request-k2-05", **fields)
    assert first["error"]["code"] == "kitchenowl_error"
    ko.client.create_own_recipe.side_effect = ko.create_own_recipe
    again = await ws.call(CREATE, request_id="request-k2-05", **fields)
    assert again["success"], again
    assert again["result"]["created"] is False
    assert ko.client.create_own_recipe.await_count == 1
