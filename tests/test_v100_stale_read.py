"""A recipe read that began before a write must not be learned by the runtime.

Correction round 1 of stage 2 (1.0.0.dev2), finding W1: the client only kept
``on_recipe`` from learning a stale read. The form (S7), the recipe page
(``collection/recipe``) and ``forget_ingredients`` learned the same answer
again themselves. Each test reads the recipe, lets a write of the ingredients
finish while the read is under way, and then lets the old answer arrive.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
from typing import Any
from unittest.mock import MagicMock

import aiohttp
import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.kitchenowl import KitchenOwlClient

from .test_v100_edit import BASE, FakeKO
from .test_v100_edit_review import _ko_recipe
from .test_websocket_api import WS

TWO = [
    {"name": "Mehl", "description": "1", "optional": False},
    {"name": "Salz", "description": "1", "optional": False},
]


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


@pytest.fixture
def ko(init_integration: MockConfigEntry, mock_client: MagicMock) -> FakeKO:
    return FakeKO(mock_client)


def _names(rows: Any) -> list[str]:
    return [row["name"] for row in rows or []]


async def _stale_read(
    hass: HomeAssistant,
    ws: WS,
    run: Callable[[Any], Awaitable[Any]],
) -> tuple[Any, Any]:
    """Run ``run(runtime)`` while a write takes out "Zucker".

    Return the result and the runtime data.
    """
    data = ws.entry.runtime_data
    gate = asyncio.Event()
    started = asyncio.Event()
    async with aiohttp.ClientSession() as session:
        client = KitchenOwlClient(session, BASE, "secret-token")
        client.on_recipe = data._learn_recipe  # noqa: SLF001
        client.on_recipe_list = data._learn_recipe_list  # noqa: SLF001
        held = True

        async def request(method: str, path: str, **kwargs: Any) -> Any:
            nonlocal held
            if method == "GET" and path.endswith("/recipe") and "household" in path:
                return [{"id": 11, "name": "Hefezopf", "items": [], "tags": []}]
            if method == "GET" and held:
                held = False
                started.set()
                await gate.wait()
                # KitchenOwl read the recipe before the write below.
                return _ko_recipe(["Mehl", "Zucker", "Salz"])
            return _ko_recipe(["Mehl", "Salz"])

        client._request = request  # type: ignore[method-assign]  # noqa: SLF001
        data.client = client
        task = hass.async_create_task(run(data))
        await started.wait()
        await client.update_recipe(11, {"items": TWO})
        assert _names(data.store.recipe_ingredients(11)) == ["Mehl", "Salz"]
        gate.set()
        result = await task
    return result, data


async def test_form_read_before_a_write_is_not_learned(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    result, data = await _stale_read(
        hass, ws, lambda runtime: runtime.async_recipe_form(11)
    )
    # The caller still gets the recipe as it was read.
    assert _names(result["ingredients"]) == ["Mehl", "Zucker", "Salz"]
    # The memory keeps the state of the write.
    assert _names(data.store.recipe_ingredients(11)) == ["Mehl", "Salz"]


async def test_recipe_page_read_before_a_write_is_not_learned(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    _result, data = await _stale_read(
        hass, ws, lambda runtime: runtime.async_collection_recipe_missing(11)
    )
    assert _names(data.store.recipe_ingredients(11)) == ["Mehl", "Salz"]


async def test_forget_read_before_a_write_is_not_learned(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    result, data = await _stale_read(
        hass, ws, lambda runtime: runtime.async_forget_ingredients(11)
    )
    assert result["removed"] == []
    assert _names(data.store.recipe_ingredients(11)) == ["Mehl", "Salz"]


async def test_fresh_form_read_is_learned(
    hass: HomeAssistant, ws: WS, ko: FakeKO
) -> None:
    """Without a write in between the read is learned as before."""
    data = ws.entry.runtime_data
    async with aiohttp.ClientSession() as session:
        client = KitchenOwlClient(session, BASE, "secret-token")
        client.on_recipe = data._learn_recipe  # noqa: SLF001

        async def request(method: str, path: str, **kwargs: Any) -> Any:
            if "household" in path:
                return [{"id": 11, "name": "Hefezopf", "items": [], "tags": []}]
            return _ko_recipe(["Mehl", "Ei"])

        client._request = request  # type: ignore[method-assign]  # noqa: SLF001
        data.client = client
        result = await data.async_recipe_form(11)
    assert _names(result["ingredients"]) == ["Mehl", "Ei"]
    assert _names(data.store.recipe_ingredients(11)) == ["Mehl", "Ei"]
