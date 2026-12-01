"""Own photo of a recipe: ``POST /api/eatfresh/photo`` (1.0.0, stage 2).

Signed-in users only. The body is the image itself, at most 3 MB, checked
with ``Content-Length`` and again while reading. The type is taken from the
first bytes (JPEG, PNG or WebP), never from the ``Content-Type``. With
Pillow the image is written anew as JPEG of at most 1600 px without any
metadata (EXIF with the location, ICC, comments), in a worker thread, one
at a time. At most two photos are taken at a time, and each body must
arrive within 30 seconds (else HTTP 408 ``photo_unreadable``), so a slow
or stuck client does not hold up the others. Without Pillow only a JPEG of
at most 2 MB is taken, with its metadata segments cut out.

Nothing goes to KitchenOwl here: the photo waits in memory (at most 3, 10
minutes, for the user who sent it) until ``eatfresh/collection/update`` or
``create`` saves it. The answer is ``{photo_token, width, height, bytes}``;
an error is an HTTP status with ``{"code": …}``.
"""

from __future__ import annotations

import asyncio
import logging
from http import HTTPStatus
from types import ModuleType

from aiohttp import web
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.core import HomeAssistant

from .const import (
    ERR_INVALID_FORMAT,
    ERR_NOT_LOADED,
    ERR_PHOTO_TOO_LARGE,
    ERR_PHOTO_UNREADABLE,
    PHOTO_UPLOAD_PATH,
)
from .image_cache import get_image_cache, import_pillow
from .recipe_edit import (
    PHOTO_MAX_BYTES,
    PHOTO_MAX_BYTES_WITHOUT_PILLOW,
    PhotoTooLarge,
    reencode,
    sniff,
    strip_jpeg,
)
from .runtime import get_runtime_data

_LOGGER = logging.getLogger(__name__)

_CHUNK = 64 * 1024
# Seconds to read the body of one photo; bodies read at the same time.
PHOTO_READ_TIMEOUT = 30.0
_READERS = 2


async def async_pillow(hass: HomeAssistant) -> ModuleType | None:
    """Return ``PIL.Image`` or None (the image cache loaded it already)."""
    cache = get_image_cache(hass)
    if cache is not None:
        return cache.pil
    return await hass.async_add_executor_job(import_pillow)


def _error(status: HTTPStatus, code: str) -> web.Response:
    return web.json_response({"code": code}, status=status)


class EatFreshPhotoView(HomeAssistantView):
    """Take a photo for a recipe, check it and keep it in memory."""

    url = PHOTO_UPLOAD_PATH
    name = "api:eatfresh:photo"
    requires_auth = True

    def __init__(self) -> None:
        """Two photos are taken and one is written anew at a time (memory)."""
        self._reading = asyncio.Semaphore(_READERS)
        self._busy = asyncio.Semaphore(1)

    async def post(  # noqa: PLR0911 - one answer per check
        self, request: web.Request
    ) -> web.Response:
        """Handle POST requests."""
        hass: HomeAssistant = request.app[KEY_HASS]
        data = get_runtime_data(hass)
        if data is None:
            return _error(HTTPStatus.SERVICE_UNAVAILABLE, ERR_NOT_LOADED)
        user = request.get(KEY_HASS_USER)
        if user is None:
            return web.Response(status=HTTPStatus.UNAUTHORIZED)
        length = request.content_length
        if length is not None and length > PHOTO_MAX_BYTES:
            return _error(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, ERR_PHOTO_TOO_LARGE)
        async with self._reading:
            raw = bytearray()
            try:
                async with asyncio.timeout(PHOTO_READ_TIMEOUT):
                    async for chunk in request.content.iter_chunked(_CHUNK):
                        raw += chunk
                        if len(raw) > PHOTO_MAX_BYTES:
                            return _error(
                                HTTPStatus.REQUEST_ENTITY_TOO_LARGE,
                                ERR_PHOTO_TOO_LARGE,
                            )
            except TimeoutError:
                return _error(HTTPStatus.REQUEST_TIMEOUT, ERR_PHOTO_UNREADABLE)
            content = bytes(raw)
            del raw
            async with self._busy:
                kind = sniff(content)
                if kind is None:
                    return _error(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, ERR_INVALID_FORMAT)
                pil = await async_pillow(hass)
                try:
                    if pil is not None:
                        photo, width, height = await hass.async_add_executor_job(
                            reencode, pil, content
                        )
                    elif (
                        kind != "jpeg" or len(content) > PHOTO_MAX_BYTES_WITHOUT_PILLOW
                    ):
                        return _error(
                            HTTPStatus.UNPROCESSABLE_ENTITY, ERR_PHOTO_UNREADABLE
                        )
                    else:
                        photo, width, height = strip_jpeg(content)
                except PhotoTooLarge:
                    return _error(
                        HTTPStatus.REQUEST_ENTITY_TOO_LARGE, ERR_PHOTO_TOO_LARGE
                    )
                except Exception as err:  # noqa: BLE001 - any broken image is unreadable
                    _LOGGER.debug("Photo not readable: %s", err)
                    return _error(HTTPStatus.UNPROCESSABLE_ENTITY, ERR_PHOTO_UNREADABLE)
                del content
        token = data.photos.add(user.id, photo, width, height)
        return web.json_response(
            {
                "photo_token": token,
                "width": width,
                "height": height,
                "bytes": len(photo),
            }
        )
