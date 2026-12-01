"""Tests for EatFresh 1.0.0, stage 1: photos in two widths (S4, K4).

Pillow shrinks the original once to 480 and 1200 px; both widths stay in a
cache on disk with a hard size limit; without Pillow (import refused) or
for a broken image the original is served. The width is part of the
signature.
"""

from __future__ import annotations

import io
import shutil
import sys
from collections.abc import Iterator
from http import HTTPStatus
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.core import HomeAssistant
from PIL import Image
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
)

from custom_components.eatfresh.image_cache import (
    ImageCache,
    get_image_cache,
    shrink,
    source_id,
)
from custom_components.eatfresh.image_proxy import (
    image_fields,
    sign_image_url,
    sign_photo,
)

from .conftest import IMAGE_HOST, make_hit
from .test_websocket_api import WS

URL = f"https://{IMAGE_HOST}/a.jpg"


def picture(
    width: int, height: int, color: tuple[int, ...], fmt: str = "JPEG"
) -> bytes:
    mode = "RGBA" if len(color) == 4 else "RGB"
    out = io.BytesIO()
    Image.new(mode, (width, height), color).save(out, fmt)
    return out.getvalue()


def size_of(body: bytes) -> tuple[int, int]:
    with Image.open(io.BytesIO(body)) as image:
        return image.size


@pytest.fixture(autouse=True)
def cache_dir(hass: HomeAssistant, tmp_path: Path) -> Iterator[Path]:
    """Keep the image cache in a temporary folder."""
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


# ----- answers ----------------------------------------------------------------


async def test_answers_carry_both_widths(ws: WS, hass: HomeAssistant) -> None:
    sources = ws.entry.runtime_data.sources
    sources["fakea"].search = AsyncMock(return_value=[make_hit("fakea", "1")])
    msg = await ws.call("eatfresh/search", query="Suppe")
    hit = msg["result"]["hits"][0]
    assert hit["image"].startswith("/api/eatfresh/image?url=https")
    assert "w=" not in hit["image"]
    assert "w=480" in hit["image_small"] and "authSig=" in hit["image_small"]
    assert "w=1200" in hit["image_large"]
    assert hit["color"] is None

    msg = await ws.call("eatfresh/collection")
    soup = msg["result"]["recipes"][0]
    assert soup["image"].startswith("/api/eatfresh/image?photo=abc123.jpg&authSig=")
    assert soup["image_small"].startswith("/api/eatfresh/image?photo=abc123.jpg&w=480")
    bread = msg["result"]["recipes"][1]
    assert bread["image"] is bread["image_small"] is bread["image_large"] is None
    assert bread["color"] is None


async def test_small_and_large_from_one_fetch(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    aioclient_mock: AiohttpClientMocker,
    cache_dir: Path,
) -> None:
    aioclient_mock.get(
        URL,
        content=picture(2000, 1000, (200, 30, 40)),
        headers={"Content-Type": "image/jpeg"},
    )
    ws.entry.runtime_data.allow_image_of("fakea", URL)
    client = await hass_client_no_auth()
    fields = image_fields(hass, url=URL)
    resp = await client.get(fields["image_small"])
    assert resp.status == HTTPStatus.OK
    assert resp.headers["Content-Type"] == "image/jpeg"
    assert resp.headers["Cache-Control"] == "private, max-age=86400"
    assert size_of(await resp.read()) == (480, 240)
    resp = await client.get(fields["image_large"])
    assert size_of(await resp.read()) == (1200, 600)
    # Both widths came from one download.
    assert aioclient_mock.call_count == 1
    files = sorted(path.name for path in cache_dir.iterdir())
    assert len(files) == 2
    color = image_fields(hass, url=URL)["color"]
    assert color is not None and color.startswith("#")
    red, green, blue = (int(color[i : i + 2], 16) for i in (1, 3, 5))
    assert red > 180 and green < 60 and blue < 70
    # The original stays the original.
    resp = await client.get(fields["image"])
    assert size_of(await resp.read()) == (2000, 1000)
    assert aioclient_mock.call_count == 2


async def test_small_image_is_not_enlarged_and_png_gets_white(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    mock_client: MagicMock,
) -> None:
    mock_client.fetch_photo = AsyncMock(
        return_value=(picture(300, 200, (0, 0, 0, 0), "PNG"), "image/png")
    )
    client = await hass_client_no_auth()
    fields = image_fields(hass, photo="abc123.jpg")
    resp = await client.get(fields["image_large"])
    body = await resp.read()
    assert resp.headers["Content-Type"] == "image/jpeg"
    assert size_of(body) == (300, 200)
    assert image_fields(hass, photo="abc123.jpg")["color"] == "#ffffff"
    assert mock_client.fetch_photo.await_count == 1


async def test_width_is_part_of_the_signature(
    hass: HomeAssistant, ws: WS, hass_client_no_auth, hass_client
) -> None:
    client = await hass_client_no_auth()
    small = sign_photo(hass, "abc123.jpg", width=480)
    assert small is not None
    resp = await client.get(small.replace("w=480", "w=1200"))
    assert resp.status == HTTPStatus.UNAUTHORIZED
    resp = await client.get(small.replace("&w=480", ""))
    assert resp.status == HTTPStatus.UNAUTHORIZED
    with pytest.raises(ValueError):
        sign_photo(hass, "abc123.jpg", width=300)
    auth = await hass_client()
    resp = await auth.get("/api/eatfresh/image", params={"photo": "a.jpg", "w": "300"})
    assert resp.status == HTTPStatus.BAD_REQUEST


async def test_broken_image_serves_original(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    mock_client: MagicMock,
    cache_dir: Path,
) -> None:
    mock_client.fetch_photo = AsyncMock(return_value=(b"\xff\xd8broken", "image/jpeg"))
    client = await hass_client_no_auth()
    resp = await client.get(image_fields(hass, photo="abc123.jpg")["image_small"])
    assert resp.status == HTTPStatus.OK
    assert await resp.read() == b"\xff\xd8broken"
    assert not cache_dir.exists() or not any(cache_dir.iterdir())
    assert image_fields(hass, photo="abc123.jpg")["color"] is None


async def test_limits_of_the_proxy_stay(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    """Hosts, types and sizes are checked before anything is shrunk."""
    client = await hass_client_no_auth()
    evil = sign_image_url(hass, "https://evil.example.net/a.jpg", width=480)
    resp = await client.get(evil)
    assert resp.status == HTTPStatus.FORBIDDEN
    big = f"https://{IMAGE_HOST}/big.jpg"
    aioclient_mock.get(
        big,
        content=b"x",
        headers={"Content-Type": "image/jpeg", "Content-Length": str(11 * 1024 * 1024)},
    )
    resp = await client.get(sign_image_url(hass, big, width=480))
    assert resp.status == HTTPStatus.BAD_GATEWAY


async def test_deleted_cache_builds_again(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    mock_client: MagicMock,
    cache_dir: Path,
) -> None:
    mock_client.fetch_photo = AsyncMock(
        return_value=(picture(1600, 900, (10, 120, 60)), "image/jpeg")
    )
    client = await hass_client_no_auth()
    small = image_fields(hass, photo="abc123.jpg")["image_small"]
    assert (await client.get(small)).status == HTTPStatus.OK
    assert mock_client.fetch_photo.await_count == 1
    assert (await client.get(small)).status == HTTPStatus.OK
    assert mock_client.fetch_photo.await_count == 1  # from the cache
    shutil.rmtree(cache_dir.parent.parent)
    resp = await client.get(small)
    assert resp.status == HTTPStatus.OK
    assert size_of(await resp.read()) == (480, 270)
    assert mock_client.fetch_photo.await_count == 2
    assert len(list(cache_dir.iterdir())) == 2


async def test_cache_index_survives_restart(
    hass: HomeAssistant,
    ws: WS,
    hass_client_no_auth,
    mock_client: MagicMock,
    cache_dir: Path,
) -> None:
    mock_client.fetch_photo = AsyncMock(
        return_value=(picture(800, 800, (0, 0, 255)), "image/jpeg")
    )
    client = await hass_client_no_auth()
    await client.get(image_fields(hass, photo="abc123.jpg")["image_small"])
    color = image_fields(hass, photo="abc123.jpg")["color"]
    fresh = ImageCache(hass, cache_dir)
    await fresh.async_load()
    assert fresh.color_of(source_id("photo", "abc123.jpg")) == color
    assert fresh.size == sum(path.stat().st_size for path in cache_dir.iterdir())


# ----- size limit ---------------------------------------------------------------


async def test_hard_limit_oldest_first(hass: HomeAssistant, tmp_path: Path) -> None:
    cache = ImageCache(hass, tmp_path / "img", max_bytes=1000)
    await cache.async_load()
    assert cache.available
    for number in range(30):
        source = source_id("url", f"https://example.com/{number}.jpg")
        await cache.async_put(source, {480: b"a" * 150, 1200: b"b" * 150}, "#123456")
        on_disk = sum(path.stat().st_size for path in (tmp_path / "img").iterdir())
        assert on_disk <= 1000
        assert cache.size == on_disk
    # The newest three photos stay, the oldest went first.
    assert cache.color_of(source_id("url", "https://example.com/29.jpg")) == "#123456"
    assert cache.color_of(source_id("url", "https://example.com/0.jpg")) is None
    assert (
        await cache.async_get(source_id("url", "https://example.com/29.jpg"), 480)
        == b"a" * 150
    )
    # A file larger than the limit is never kept.
    await cache.async_put("f" * 32, {480: b"x" * 2000, 1200: b"y"}, "#000000")
    assert cache.size <= 1000
    assert cache.color_of("f" * 32) is None


async def test_recently_used_stays(hass: HomeAssistant, tmp_path: Path) -> None:
    cache = ImageCache(hass, tmp_path / "img", max_bytes=500)
    await cache.async_load()
    first, second, third = (source_id("url", f"u{n}") for n in range(3))
    await cache.async_put(first, {480: b"a" * 100, 1200: b"a" * 100}, "#010101")
    await cache.async_put(second, {480: b"b" * 100, 1200: b"b" * 100}, "#020202")
    assert await cache.async_get(first, 480) is not None  # used again
    await cache.async_put(third, {480: b"c" * 100, 1200: b"c" * 100}, "#030303")
    assert cache.color_of(first) == "#010101"
    assert cache.color_of(second) is None


def test_shrink_keeps_aspect_and_color() -> None:
    files, color = shrink(Image, picture(3000, 1500, (255, 255, 0)))
    assert size_of(files[480]) == (480, 240)
    assert size_of(files[1200]) == (1200, 600)
    assert color.startswith("#ff") or color.startswith("#fe")


def test_shrink_refuses_huge_images() -> None:
    out = io.BytesIO()
    Image.new("1", (8000, 6000)).save(out, "PNG")
    with pytest.raises(ValueError):
        shrink(Image, out.getvalue())


# ----- without Pillow ---------------------------------------------------------


@pytest.fixture
def no_pillow() -> Iterator[None]:
    """Make ``from PIL import Image`` fail, as on a system without Pillow."""
    with patch.dict(sys.modules, {"PIL": None, "PIL.Image": None}):
        yield


async def test_without_pillow_everything_is_the_original(
    hass: HomeAssistant,
    no_pillow: None,
    init_integration: MockConfigEntry,
    hass_ws_client,
    hass_client,
    mock_client: MagicMock,
    cache_dir: Path,
) -> None:
    cache = get_image_cache(hass)
    assert cache is not None and not cache.available
    ws = WS(await hass_ws_client())
    msg = await ws.call("eatfresh/collection")
    soup = msg["result"]["recipes"][0]
    assert soup["image"] is not None
    assert soup["image_small"] == soup["image_large"] == soup["image"]
    assert soup["color"] is None
    # A width asked for anyway: the original comes, nothing is cached.
    client = await hass_client()
    resp = await client.get(
        "/api/eatfresh/image", params={"photo": "abc123.jpg", "w": "480"}
    )
    assert resp.status == HTTPStatus.OK
    assert await resp.read() == b"\xff\xd8photo"
    assert not cache_dir.exists()


async def test_sensor_has_small_image(
    hass: HomeAssistant,
    config_entry: MockConfigEntry,
    patch_client: MagicMock,
    mock_client: MagicMock,
    mock_sources: MagicMock,
    panel_dir: Path,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    from homeassistant.util import dt as dt_util  # noqa: PLC0415

    today = dt_util.now().date()
    mock_client.list_planner = AsyncMock(
        return_value=[
            {
                "recipe_id": 11,
                "name": "Soup",
                "photo": "abc123.jpg",
                "date": today,
                "yields": 3,
                "base": 4,
            }
        ]
    )
    config_entry.add_to_hass(hass)
    with patch(
        "custom_components.eatfresh.async_create_public_session",
        side_effect=lambda hass: aioclient_mock.create_session(hass.loop),
    ):
        assert await hass.config_entries.async_setup(config_entry.entry_id)
    await hass.async_block_till_done()
    state = hass.states.get("sensor.eatfresh_today")
    recipe = state.attributes["recipes"][0]
    assert recipe["image"].startswith("/api/eatfresh/image?photo=abc123.jpg&authSig=")
    assert recipe["image_small"].startswith(
        "/api/eatfresh/image?photo=abc123.jpg&w=480"
    )
    assert set(recipe) == {"kitchenowl_id", "name", "image", "servings", "image_small"}
