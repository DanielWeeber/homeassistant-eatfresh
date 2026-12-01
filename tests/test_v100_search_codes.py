"""Tests for EatFresh 1.0.0, stage 2, S6: a code per failed source of a search."""

from __future__ import annotations

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.errors import (
    KitchenOwlError,
    RecipeNotFound,
    SourceBlocked,
    SourceError,
)
from custom_components.eatfresh.runtime import search_error_code
from custom_components.eatfresh.websocket_api import error_code

from .test_websocket_api import WS


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


@pytest.mark.parametrize(
    ("error", "code"),
    [
        (SourceBlocked("429"), "source_blocked"),
        (RecipeNotFound("gone"), "not_found"),
        (SourceError("timeout"), "source_error"),
        (ValueError("bug"), "source_error"),
    ],
)
async def test_each_failed_source_has_a_code(
    ws: WS, error: Exception, code: str
) -> None:
    ws.entry.runtime_data.sources["fakea"].search.side_effect = error
    msg = await ws.call("eatfresh/search", query=f"suppe {code}")
    assert msg["success"], msg
    errors = msg["result"]["errors"]
    assert len(errors) == 1
    assert errors[0]["source"] == "fakea"
    assert errors[0]["code"] == code
    assert set(errors[0]) == {"source", "message", "code"}
    assert isinstance(errors[0]["message"], str) and errors[0]["message"]
    # The other source still delivers, the hits keep their fields.
    assert {hit["source"] for hit in msg["result"]["hits"]} == {"fakeb"}


async def test_no_errors_no_codes(ws: WS) -> None:
    msg = await ws.call("eatfresh/search", query="eintopf")
    assert msg["result"]["errors"] == []
    assert set(msg["result"]) == {"hits", "errors"}


@pytest.mark.parametrize(
    "error",
    [SourceBlocked("x"), RecipeNotFound("x"), SourceError("x"), KitchenOwlError("x")],
)
def test_code_matches_the_websocket_code(error: Exception) -> None:
    expected = error_code(error)
    if isinstance(error, KitchenOwlError):
        # A source never raises it; a search names it a source error.
        expected = "source_error"
    assert search_error_code(error) == expected
