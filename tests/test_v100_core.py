"""Tests for EatFresh 1.0.0, stage 1: collection fields, list summary, panels.

S3 ``items`` and ``group`` in ``eatfresh/collection``, S5
``eatfresh/shopping/summary`` and the second panel "EatFresh neu" with
addresses that carry the SHA-256 sum of the file.
"""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.components.frontend import DATA_PANELS
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
)

from custom_components.eatfresh import panel as panel_module
from custom_components.eatfresh.const import VERSION

from .test_websocket_api import WS

APP_JS = b"export const app = 1;\n"


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


# ----- S3 ---------------------------------------------------------------------


async def test_collection_has_items_and_group(ws: WS, mock_client: MagicMock) -> None:
    mock_client.list_recipes.return_value = [
        {
            "id": 11,
            "name": "Hähnchen-Curry",
            "photo": None,
            "tags": [],
            "items": ["Hähnchenbrust", "Reis"],
        },
        {"id": 12, "name": "Brot", "photo": None, "tags": [], "items": ["Mehl"]},
        {"id": 13, "name": "Eintopf", "photo": None, "tags": []},
    ]
    msg = await ws.call("eatfresh/collection")
    assert msg["success"], msg
    recipes = {r["kitchenowl_id"]: r for r in msg["result"]["recipes"]}
    assert recipes[11]["items"] == ["Hähnchenbrust", "Reis"]
    assert recipes[11]["group"] == "poultry"
    assert recipes[12]["group"] is None  # "other" becomes null
    assert recipes[13]["items"] == []
    assert set(recipes[11]) == {
        "kitchenowl_id",
        "name",
        "image",
        "source",
        "time",
        "yields",
        "tags",
        "hidden",
        "missing",
        "items",
        "group",
        "image_small",
        "image_large",
        "color",
    }


async def test_collection_items_include_remembered_missing(
    ws: WS, mock_client: MagicMock
) -> None:
    data = ws.entry.runtime_data
    mock_client.list_recipes.return_value = [
        {"id": 11, "name": "Suppe", "photo": None, "tags": [], "items": ["Wasser"]}
    ]
    with patch.object(
        data, "_missing_of", return_value=[{"name": "Lauch", "description": ""}]
    ):
        msg = await ws.call("eatfresh/collection")
    recipe = msg["result"]["recipes"][0]
    assert recipe["items"] == ["Wasser", "Lauch"]
    assert recipe["missing"] == 1


# ----- S5 ---------------------------------------------------------------------


async def test_summary_counts_open_and_tidies_nothing(
    ws: WS, mock_client: MagicMock
) -> None:
    mock_client.list_shoppinglist_items = AsyncMock(
        return_value=[
            {"id": 201, "name": "Tomaten", "description": "2 Dose"},
            {"id": 202, "name": "Butter", "description": "50g"},
            {"id": 203, "name": "Salz", "description": ""},
            {"id": 204, "name": "Milch", "description": "1 l"},
            {"id": 205, "name": "Mehl", "description": "500 g"},
        ]
    )
    store = ws.entry.runtime_data.store
    old = "2026-01-01T10:00:00+00:00"
    # Surely in the cart, unchanged: not open (even when old).
    store.async_set_picnic_sent(201, "p1", 1, at=old, description="2 Dose")
    # Unclear: open. Amount grew since: open.
    store.async_set_picnic_sent(202, "p2", 1, uncertain=True, description="50g")
    store.async_set_picnic_sent(204, "p4", 1, description="0,5 l")
    store.async_set_shop_done(999, name="Eier", description="6", department="other")
    before = {i: store.picnic_sent(i) for i in (201, 202, 204)}
    msg = await ws.call("eatfresh/shopping/summary")
    assert msg["success"], msg
    assert msg["result"] == {"open": 4}
    mock_client.remove_from_shoppinglist.assert_not_awaited()
    assert {i: store.picnic_sent(i) for i in (201, 202, 204)} == before
    assert store.shop_done(999) is not None


async def test_summary_error(ws: WS, mock_client: MagicMock) -> None:
    from custom_components.eatfresh.errors import KitchenOwlError  # noqa: PLC0415

    mock_client.list_shoppinglist_items = AsyncMock(side_effect=KitchenOwlError("x"))
    msg = await ws.call("eatfresh/shopping/summary")
    assert not msg["success"]
    assert msg["error"]["code"] == "kitchenowl_error"


# ----- second panel and addresses with the sum --------------------------------


async def _setup(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    config_entry.add_to_hass(hass)
    with patch(
        "custom_components.eatfresh.async_create_public_session",
        side_effect=lambda hass: aioclient_mock.create_session(hass.loop),
    ):
        assert await hass.config_entries.async_setup(config_entry.entry_id)
    await hass.async_block_till_done()


async def test_second_panel_with_file(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_sources: MagicMock,
    panel_dir: Path,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    (panel_dir / "eatfresh-app.js").write_bytes(APP_JS)
    jobs: list[Any] = []
    real = hass.async_add_executor_job

    def add_job(target: Any, *args: Any) -> Any:
        jobs.append(target)
        return real(target, *args)

    with patch.object(hass, "async_add_executor_job", side_effect=add_job):
        await _setup(hass, config_entry, aioclient_mock)
    # The sums were read in worker threads, not in the event loop.
    assert jobs.count(panel_module._versions) == 2  # noqa: SLF001

    panels = hass.data[DATA_PANELS]
    old = panels["eatfresh"].config["_panel_custom"]
    digest = hashlib.sha256(b"export {};\n").hexdigest()[:8]
    assert (
        old["module_url"] == f"/eatfresh_static/eatfresh-panel.js?v={VERSION}-{digest}"
    )
    new = panels["eatfresh-neu"]
    assert new.sidebar_title == "EatFresh neu"
    assert new.sidebar_icon == panels["eatfresh"].sidebar_icon
    assert new.require_admin is False
    custom = new.config["_panel_custom"]
    assert custom["name"] == "eatfresh-app"
    assert custom["embed_iframe"] is False
    # The new surface pads for notch and home bar itself; the old one does not.
    assert custom["handle_safe_area"] is True
    assert old["handle_safe_area"] is False
    app_digest = hashlib.sha256(APP_JS).hexdigest()[:8]
    assert custom["module_url"] == (
        f"/eatfresh_static/eatfresh-app.js?v={VERSION}-{app_digest}"
    )

    # A new build gets a new address after a reload.
    (panel_dir / "eatfresh-app.js").write_bytes(APP_JS + b"//2\n")
    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    newer = hass.data[DATA_PANELS]["eatfresh-neu"].config["_panel_custom"]
    assert newer["module_url"] != custom["module_url"]

    assert await hass.config_entries.async_unload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert "eatfresh-neu" not in hass.data.get(DATA_PANELS, {})
    assert "eatfresh" not in hass.data.get(DATA_PANELS, {})


async def test_no_second_panel_without_file(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_sources: MagicMock,
    panel_dir: Path,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    await _setup(hass, config_entry, aioclient_mock)
    assert "eatfresh" in hass.data[DATA_PANELS]
    assert "eatfresh-neu" not in hass.data[DATA_PANELS]


async def test_second_panel_alone(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_sources: MagicMock,
    tmp_path: Path,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    """The new panel stands on its own file; the old one is just missing."""
    (tmp_path / "eatfresh-app.js").write_bytes(APP_JS)
    with patch("custom_components.eatfresh.panel.FRONTEND_DIR", tmp_path):
        await _setup(hass, config_entry, aioclient_mock)
    assert "eatfresh-neu" in hass.data[DATA_PANELS]
    assert "eatfresh" not in hass.data[DATA_PANELS]
    assert await hass.config_entries.async_unload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert "eatfresh-neu" not in hass.data.get(DATA_PANELS, {})


def test_file_version_is_version_and_sum(tmp_path: Path) -> None:
    path = tmp_path / "x.js"
    path.write_bytes(b"a" * 200_000)
    expected = hashlib.sha256(b"a" * 200_000).hexdigest()[:8]
    assert panel_module._file_version(path) == f"{VERSION}-{expected}"  # noqa: SLF001
    assert panel_module._versions(path, tmp_path / "missing.js") == [  # noqa: SLF001
        f"{VERSION}-{expected}",
        None,
    ]
