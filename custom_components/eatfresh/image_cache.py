"""Photos in two fixed widths, kept in a cache on disk (1.0.0).

The image proxy hands out three signed paths per photo: the original
(``image``) and the widths 480 and 1200 (``image_small``, ``image_large``).
The first request for a width fetches the original once (only the images the
proxy fetches anyway, no new address), shrinks it to both widths with Pillow
in a worker thread, writes both as JPEG into
``<config>/.cache/eatfresh/images`` and remembers the average colour.

The cache is a cache only: it may be deleted at any time; what is missing is
built again on the next request. Its size has a hard limit (300 MB); the
oldest files (by last use) go first. Without Pillow, or when an image cannot
be read, the original is served.

The name of a file holds everything the cache needs, so the index is a scan
of the folder at start: ``<source hash>-<width>-<rrggbb>.jpg``.
"""

from __future__ import annotations

import asyncio
import hashlib
import io
import logging
import os
import re
import time
from dataclasses import dataclass
from pathlib import Path
from types import ModuleType
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.util.hass_dict import HassKey

from .const import (
    IMAGE_CACHE_DIR,
    IMAGE_CACHE_MAX_BYTES,
    IMAGE_WIDTHS,
)

_LOGGER = logging.getLogger(__name__)

DATA_IMAGE_CACHE: HassKey[ImageCache] = HassKey("eatfresh_image_cache")

# Images with more pixels are not decoded (a 10 MB file may unpack to far
# more); the original is served instead. A JPEG is decoded at a reduced
# scale (draft), so it may be larger; any other format (PNG, WebP, GIF, ...)
# is decoded in full: 12 million pixels are at most about 48 MB as RGBA.
MAX_PIXELS_JPEG = 40_000_000
MAX_PIXELS = 12_000_000
JPEG_QUALITY = 82
# Shrinking runs in a worker thread, one photo at a time (memory).
MAX_PARALLEL_RESIZES = 1
# Unfinished files of a write broken off (``.<name>.tmp``) older than this
# are removed when the cache is loaded.
TMP_MAX_AGE = 300

_FILE = re.compile(r"([0-9a-f]{32})-(\d{3,4})-([0-9a-f]{6})\.jpg")
_TMP = re.compile(r"\.[0-9a-f]{32}-\d{3,4}-[0-9a-f]{6}\.jpg\.tmp")
# EXIF orientations that swap width and height.
_TURNED = frozenset({5, 6, 7, 8})


def source_id(kind: str, value: str) -> str:
    """Return the hash naming the files of a photo (``url`` or ``photo``)."""
    return hashlib.sha256(f"{kind}:{value}".encode()).hexdigest()[:32]


@dataclass(slots=True)
class _Entry:
    """One file of the cache."""

    size: int
    used: float
    color: str


def import_pillow() -> ModuleType | None:
    """Return ``PIL.Image`` or None when Pillow cannot be loaded.

    Blocking (the first import reads files): call it in a worker thread.
    """
    try:
        from PIL import Image  # noqa: PLC0415
    except ImportError:
        return None
    except Exception:  # noqa: BLE001 - a broken install must not stop EatFresh
        _LOGGER.warning("Pillow is installed but cannot be loaded", exc_info=True)
        return None
    return Image


def shrink(
    pil: ModuleType, raw: bytes, widths: tuple[int, ...] = IMAGE_WIDTHS
) -> tuple[dict[int, bytes], str]:
    """Return JPEG files of ``raw`` in the widths and the average colour.

    An image narrower than a width is not enlarged (it is only stored as
    JPEG). Transparent parts become white. Raises on anything Pillow cannot
    read and on images with too many pixels (``MAX_PIXELS``, for JPEG
    ``MAX_PIXELS_JPEG``). Blocking: run it in a worker thread.

    Memory: the image is decoded once (a JPEG at a reduced scale) and shrunk
    in place to the largest width before anything else is done with it, so
    turning, converting and the colour only touch the small image.
    """
    largest = max(widths)
    with pil.open(io.BytesIO(raw)) as image:
        width, height = image.size
        limit = MAX_PIXELS_JPEG if image.format == "JPEG" else MAX_PIXELS
        if width < 1 or height < 1 or width * height > limit:
            raise ValueError("Image too large or empty")
        try:
            orientation = image.getexif().get(0x0112)
        except Exception:  # noqa: BLE001 - a broken EXIF block is no reason to fail
            orientation = None
        # The box is the width after turning the image upright.
        box = (10**6, largest) if orientation in _TURNED else (largest, 10**6)
        if image.format == "JPEG":
            # Let the decoder skip detail that is shrunk away anyway.
            if orientation in _TURNED:
                wanted = (max(1, -(-width * largest // height)), largest)
            else:
                wanted = (largest, max(1, -(-height * largest // width)))
            image.draft("RGB", wanted)
        if image.mode in ("P", "PA", "1"):
            # Palette images shrink badly; convert them first (still small:
            # one byte per pixel before, at most 12 million pixels).
            image = image.convert("RGBA")
        image.thumbnail(box, pil.Resampling.LANCZOS, reducing_gap=3.0)
        if orientation not in (None, 1):
            from PIL import ImageOps  # noqa: PLC0415

            try:
                ImageOps.exif_transpose(image, in_place=True)
            except Exception:  # noqa: BLE001 - broken EXIF: keep it as it is
                pass
        if image.mode in ("RGBA", "LA", "PA"):
            rgba = image.convert("RGBA")
            image = pil.new("RGB", rgba.size, (255, 255, 255))
            image.paste(rgba, mask=rgba.getchannel("A"))
            del rgba
        elif image.mode != "RGB":
            image = image.convert("RGB")
        pixel = image.resize((1, 1), pil.Resampling.BOX).getpixel((0, 0))
        color = "#{:02x}{:02x}{:02x}".format(*pixel[:3])
        files: dict[int, bytes] = {}
        for target in sorted(widths, reverse=True):
            scaled = image
            if image.width > target:
                scaled = image.resize(
                    (target, max(1, round(image.height * target / image.width))),
                    pil.Resampling.LANCZOS,
                )
            out = io.BytesIO()
            scaled.save(
                out, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True
            )
            files[target] = out.getvalue()
    return files, color


class ImageCache:
    """Shrunk photos on disk with a hard size limit, plus their colours."""

    def __init__(
        self,
        hass: HomeAssistant,
        directory: Path,
        max_bytes: int = IMAGE_CACHE_MAX_BYTES,
    ) -> None:
        """Set up the cache; nothing is read before :meth:`async_load`."""
        self.hass = hass
        self.directory = directory
        self.max_bytes = max_bytes
        self.pil: ModuleType | None = None
        # File name -> entry, and source hash -> colour.
        self._files: dict[str, _Entry] = {}
        self._colors: dict[str, str] = {}
        self._size = 0
        # Bytes of young unfinished files found at load (counted, not owned).
        self._orphan_bytes = 0
        # One fetch and shrink per photo at a time (both widths come from one
        # fetch); counted so the lock goes once nobody waits for it.
        self._locks: dict[str, asyncio.Lock] = {}
        self._lock_users: dict[str, int] = {}
        self._resize_limit = asyncio.Semaphore(MAX_PARALLEL_RESIZES)
        # Writing and making room run one after the other.
        self._write_lock = asyncio.Lock()

    @property
    def available(self) -> bool:
        """Return True when Pillow is there, so photos can be shrunk."""
        return self.pil is not None

    async def async_load(self) -> None:
        """Load Pillow and read the folder (both in a worker thread).

        Unfinished files older than ``TMP_MAX_AGE`` are removed, younger
        ones count towards the size. A folder above the limit (for example
        after the limit was lowered) is brought under it at once.
        """
        self.pil, files, orphans = await self.hass.async_add_executor_job(self._load)
        self._files = files
        self._orphan_bytes = orphans
        self._size = sum(entry.size for entry in files.values())
        self._colors = {}
        for name, entry in files.items():
            self._colors[name[:32]] = entry.color
        if self.pil is None:
            _LOGGER.info("Pillow is not available, photos are served unchanged")
        if self.size > self.max_bytes:
            async with self._write_lock:
                drop = self._choose_drop(self.size - self.max_bytes, None)
                await self.hass.async_add_executor_job(self._write, {}, drop)
                for name in drop:
                    self._forget(name)

    def _load(self) -> tuple[ModuleType | None, dict[str, _Entry], int]:
        pil = import_pillow()
        files: dict[str, _Entry] = {}
        orphans = 0
        now = time.time()
        try:
            with os.scandir(self.directory) as found:
                for item in found:
                    if not item.is_file():
                        continue
                    stat = item.stat()
                    if _TMP.fullmatch(item.name):
                        if now - stat.st_mtime > TMP_MAX_AGE:
                            try:
                                os.unlink(item.path)
                            except OSError as err:
                                _LOGGER.debug("Old %s not removed: %s", item.name, err)
                                orphans += stat.st_size
                        else:
                            orphans += stat.st_size
                        continue
                    match = _FILE.fullmatch(item.name)
                    if match is None:
                        continue
                    files[item.name] = _Entry(
                        stat.st_size, stat.st_mtime, f"#{match.group(3)}"
                    )
        except FileNotFoundError:
            pass
        except OSError as err:
            _LOGGER.warning("Image cache %s not readable: %s", self.directory, err)
        return pil, files, orphans

    @callback
    def color_of(self, source: str) -> str | None:
        """Return the average colour of a photo once it was shrunk, else None."""
        return self._colors.get(source)

    def _name(self, source: str, width: int) -> str | None:
        color = self._colors.get(source)
        if color is None:
            return None
        return f"{source}-{width}-{color[1:]}.jpg"

    async def async_get(self, source: str, width: int) -> bytes | None:
        """Return the cached file of a photo in a width, or None."""
        name = self._name(source, width)
        if name is None or name not in self._files:
            return None
        body = await self.hass.async_add_executor_job(self._read, name)
        if body is None:
            # Deleted behind our back (the cache may be cleared at any time).
            self._forget(name)
            return None
        # A photo is used as a whole: both widths count as used now.
        now = time.time()
        for other, entry in self._files.items():
            if other.startswith(source):
                entry.used = now
        return body

    def _read(self, name: str) -> bytes | None:
        path = self.directory / name
        try:
            body = path.read_bytes()
        except OSError:
            return None
        try:
            os.utime(path)
        except OSError:
            pass
        return body

    @callback
    def _forget(self, name: str) -> None:
        if (entry := self._files.pop(name, None)) is not None:
            self._size -= entry.size
        source = name[:32]
        if not any(other.startswith(source) for other in self._files):
            self._colors.pop(source, None)

    def lock(self, source: str) -> _SourceLock:
        """Return a context manager: one fetch per photo at a time."""
        return _SourceLock(self, source)

    async def async_shrink(self, raw: bytes) -> tuple[dict[int, bytes], str] | None:
        """Shrink an original to both widths; None without Pillow or on error."""
        if self.pil is None:
            return None
        async with self._resize_limit:
            try:
                return await self.hass.async_add_executor_job(shrink, self.pil, raw)
            except Exception as err:  # noqa: BLE001 - any broken image: original
                _LOGGER.debug("Photo not shrunk: %s", err)
                return None

    async def async_put(self, source: str, files: dict[int, bytes], color: str) -> None:
        """Write the shrunk files and make room down to the limit."""
        async with self._write_lock:
            names = {width: f"{source}-{width}-{color[1:]}.jpg" for width in files}
            # Files of another colour (an image changed at its address) go.
            stale = [
                name
                for name in self._files
                if name.startswith(source) and name not in names.values()
            ]
            new_size = sum(len(body) for body in files.values())
            if new_size > self.max_bytes:
                return
            drop = list(stale)
            size = self.size - sum(self._files[name].size for name in stale)
            size -= sum(
                self._files[name].size for name in names.values() if name in self._files
            )
            if size + new_size > self.max_bytes:
                drop.extend(
                    self._choose_drop(size + new_size - self.max_bytes, source, drop)
                )
            written = await self.hass.async_add_executor_job(
                self._write, {names[w]: body for w, body in files.items()}, drop
            )
            for name in drop:
                self._forget(name)
            now = time.time()
            for name, size_written in written.items():
                if (old := self._files.get(name)) is not None:
                    self._size -= old.size
                self._files[name] = _Entry(size_written, now, color)
                self._size += size_written
            if written:
                self._colors[source] = color

    def _choose_drop(
        self, need: int, keep: str | None, already: list[str] | None = None
    ) -> list[str]:
        """Return files of whole photos to remove to free ``need`` bytes.

        Both widths of a photo go together, the least recently used photo
        first; ``keep`` (a source hash) and the files in ``already`` stay
        out of the choice.
        """
        skip = set(already or ())
        photos: dict[str, list[str]] = {}
        for name in self._files:
            if name not in skip and (keep is None or not name.startswith(keep)):
                photos.setdefault(name[:32], []).append(name)
        drop: list[str] = []
        freed = 0
        for group in sorted(
            photos.values(), key=lambda group: max(self._files[n].used for n in group)
        ):
            if freed >= need:
                break
            drop.extend(group)
            freed += sum(self._files[name].size for name in group)
        return drop

    def _write(self, files: dict[str, bytes], drop: list[str]) -> dict[str, int]:
        for name in drop:
            try:
                (self.directory / name).unlink()
            except FileNotFoundError:
                pass
            except OSError as err:
                _LOGGER.debug("Cached photo %s not removed: %s", name, err)
        written: dict[str, int] = {}
        try:
            self.directory.mkdir(parents=True, exist_ok=True)
        except OSError as err:
            _LOGGER.warning("Image cache %s not writable: %s", self.directory, err)
            return written
        for name, body in files.items():
            path = self.directory / name
            temp = path.with_name(f".{name}.tmp")
            try:
                temp.write_bytes(body)
                os.replace(temp, path)
            except OSError as err:
                _LOGGER.debug("Photo %s not cached: %s", name, err)
                try:
                    temp.unlink()
                except OSError:
                    pass
                continue
            written[name] = len(body)
        return written

    @property
    def size(self) -> int:
        """Return the bytes of the cache folder as the cache counts them.

        Young unfinished files found at load count as well.
        """
        return self._size + self._orphan_bytes


class _SourceLock:
    """Async context manager around the lock of one photo."""

    def __init__(self, cache: ImageCache, source: str) -> None:
        self._cache = cache
        self._source = source

    async def __aenter__(self) -> None:
        cache, source = self._cache, self._source
        lock = cache._locks.setdefault(source, asyncio.Lock())  # noqa: SLF001
        cache._lock_users[source] = cache._lock_users.get(source, 0) + 1  # noqa: SLF001
        try:
            await lock.acquire()
        except BaseException:
            self._release_user()
            raise

    async def __aexit__(self, *exc: Any) -> None:
        self._cache._locks[self._source].release()  # noqa: SLF001
        self._release_user()

    def _release_user(self) -> None:
        cache, source = self._cache, self._source
        cache._lock_users[source] -= 1  # noqa: SLF001
        if not cache._lock_users[source]:  # noqa: SLF001
            del cache._lock_users[source]  # noqa: SLF001
            del cache._locks[source]  # noqa: SLF001


async def async_setup_image_cache(hass: HomeAssistant) -> ImageCache:
    """Create the cache once per run and load it."""
    if (cache := hass.data.get(DATA_IMAGE_CACHE)) is not None:
        return cache
    cache = ImageCache(hass, Path(hass.config.cache_path(IMAGE_CACHE_DIR, "images")))
    hass.data[DATA_IMAGE_CACHE] = cache
    await cache.async_load()
    return cache


@callback
def get_image_cache(hass: HomeAssistant) -> ImageCache | None:
    """Return the cache once it is set up."""
    return hass.data.get(DATA_IMAGE_CACHE)
