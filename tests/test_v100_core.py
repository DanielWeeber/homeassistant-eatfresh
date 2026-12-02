"""Tests for EatFresh 1.0.0, stage 1: collection fields, list summary, panels.

S3 ``items`` and ``group`` in ``eatfresh/collection``, S5
``eatfresh/shopping/summary`` and the panel (since stage 4 the new surface
is the only one) with an address that carries the SHA-256 sum of the file.
"""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.components.frontend import DATA_PANELS
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
)

from custom_components.eatfresh import panel as panel_module
from custom_components.eatfresh.const import VERSION

from .test_websocket_api import WS

PANEL_JS = b"export const panel = 1;\n"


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


async def test_one_panel_for_the_new_surface(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_sources: MagicMock,
    panel_dir: Path,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    """Stage 4: the new surface is the only panel, under /eatfresh.

    A file of the second panel of the working branch (eatfresh-app.js) that is
    still in the folder adds nothing.
    """
    (panel_dir / "eatfresh-panel.js").write_bytes(PANEL_JS)
    (panel_dir / "eatfresh-app.js").write_bytes(b"export const app = 1;\n")
    jobs: list[Any] = []
    real = hass.async_add_executor_job

    def add_job(target: Any, *args: Any) -> Any:
        jobs.append((target, args))
        return real(target, *args)

    with patch.object(hass, "async_add_executor_job", side_effect=add_job):
        await _setup(hass, config_entry, aioclient_mock)
    # The sums were read in worker threads, not in the event loop: the panel
    # file and the card file, nothing else.
    read = [args for target, args in jobs if target is panel_module._versions]  # noqa: SLF001
    assert [tuple(p.name for p in args) for args in read] == [
        ("eatfresh-panel.js",),
        ("eatfresh-cards.js",),
    ]

    panels = {
        key: value
        for key, value in hass.data[DATA_PANELS].items()
        if key.startswith("eatfresh")
    }
    assert set(panels) == {"eatfresh"}
    panel = panels["eatfresh"]
    assert panel.sidebar_title == "EatFresh"
    assert panel.sidebar_icon == "mdi:silverware-fork-knife"
    assert panel.require_admin is False
    custom = panel.config["_panel_custom"]
    assert custom["name"] == "eatfresh-panel"
    assert custom["embed_iframe"] is False
    # The new surface keeps notch and home bar free itself.
    assert custom["handle_safe_area"] is True
    digest = hashlib.sha256(PANEL_JS).hexdigest()[:8]
    assert custom["module_url"] == (
        f"/eatfresh_static/eatfresh-panel.js?v={VERSION}-{digest}"
    )

    # A new build gets a new address after a reload.
    (panel_dir / "eatfresh-panel.js").write_bytes(PANEL_JS + b"//2\n")
    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    newer = hass.data[DATA_PANELS]["eatfresh"].config["_panel_custom"]
    assert newer["module_url"] != custom["module_url"]
    assert newer["handle_safe_area"] is True
    assert "eatfresh-neu" not in hass.data[DATA_PANELS]

    assert await hass.config_entries.async_unload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert "eatfresh" not in hass.data.get(DATA_PANELS, {})
    assert "eatfresh-neu" not in hass.data.get(DATA_PANELS, {})


async def test_no_panel_from_the_old_second_file_alone(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_sources: MagicMock,
    tmp_path: Path,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    """Without eatfresh-panel.js there is no panel, whatever else lies there."""
    (tmp_path / "eatfresh-app.js").write_bytes(b"export const app = 1;\n")
    with patch("custom_components.eatfresh.panel.FRONTEND_DIR", tmp_path):
        await _setup(hass, config_entry, aioclient_mock)
    assert config_entry.state is ConfigEntryState.LOADED
    assert "eatfresh" not in hass.data.get(DATA_PANELS, {})
    assert "eatfresh-neu" not in hass.data.get(DATA_PANELS, {})
    assert await hass.config_entries.async_unload(config_entry.entry_id)
    await hass.async_block_till_done()


def test_file_version_is_version_and_sum(tmp_path: Path) -> None:
    path = tmp_path / "x.js"
    path.write_bytes(b"a" * 200_000)
    expected = hashlib.sha256(b"a" * 200_000).hexdigest()[:8]
    assert panel_module._file_version(path) == f"{VERSION}-{expected}"  # noqa: SLF001
    assert panel_module._versions(path, tmp_path / "missing.js") == [  # noqa: SLF001
        f"{VERSION}-{expected}",
        None,
    ]
