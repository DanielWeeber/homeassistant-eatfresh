"""Changing and creating own recipes (1.0.0, stage 2).

Pure Python, no Home Assistant imports: the checks of a form, the revision
of a recipe, the rows of the memory of ingredients, the photos waiting to
be saved, the undo states and the request ids of new recipes. The writes
themselves live in ``EatFreshData`` (``async_update_recipe``,
``async_undo_update``, ``async_create_own_recipe``) and are reached only
through the WebSocket commands ``eatfresh/collection/update``, ``create``
and ``undo_update``.

Facts measured on the test KitchenOwl (1.12.2026):

* ``POST /api/recipe/<id>`` changes only the sent fields and answers with
  the full recipe. ``yields``, ``time`` or ``photo`` set to null is refused
  (HTTP 400): "empty" is ``0`` for servings and time and ``""`` for the
  photo (that removes it).
* ``items`` replaces the ingredient links. An item sent without
  ``optional`` becomes optional, a new one without ``description`` stops
  the write half way (HTTP 500, the part before stays written). So every
  item is sent with ``name``, ``description`` and ``optional``.
* KitchenOwl takes an empty name and cuts long names silently, and it keeps
  one entry per name (any case, the last one wins). All limits are checked
  here, before anything is sent.
* The answer lists the ingredients by name, not in the sent order; EatFresh
  keeps the order in its memory of ingredients.
* ``updated_at`` does not move when only ingredients or tags change, so the
  revision is a hash of the content.
* A file name of a photo KitchenOwl does not know is ignored without an
  error; the answer is checked for the sent name.
"""

from __future__ import annotations

import hashlib
import io
import json
import re
import secrets
from collections import OrderedDict
from collections.abc import Iterable, Mapping
from dataclasses import dataclass, field
from time import monotonic
from types import ModuleType
from typing import Any

from .const import (
    ERR_DUPLICATE_INGREDIENT,
    ERR_INVALID_RECIPE,
    ERR_RECIPE_CHANGED,
    ERR_UNDO_EXPIRED,
    ERR_UPLOAD_EXPIRED,
)
from .errors import EatFreshError, KitchenOwlError
from .kitchenowl import (
    MAX_ITEM_NAME,
    _positive_minutes,
    _split_description,
    _tag_names,
    ingredient_key,
    item_rows,
    yields_of,
)

# Limits of the form (contract of stage 2).
MAX_TITLE = MAX_ITEM_NAME  # 128, what KitchenOwl keeps of a name
MAX_INTRO = 2000
MAX_STEPS = 40
MAX_STEP = 1000
MIN_FORM_SERVINGS = 1
MAX_FORM_SERVINGS = 99
MAX_TIME = 1440
MAX_INGREDIENTS = 100
MAX_AMOUNT = 64
MAX_FORM_TAGS = 30
MAX_FORM_TAG = 64
REQUEST_ID = re.compile(r"[A-Za-z0-9_-]{8,64}")
PHOTO_TOKEN = re.compile(r"[0-9a-f]{32}")

# Photos: accepted size, size without Pillow, longest side, JPEG quality.
PHOTO_MAX_BYTES = 3 * 1024 * 1024
PHOTO_MAX_BYTES_WITHOUT_PILLOW = 2 * 1024 * 1024
PHOTO_MAX_SIDE = 1600
PHOTO_QUALITY = 85
# Same pixel limits as the image cache (``image_cache.py``).
PHOTO_MAX_PIXELS_JPEG = 40_000_000
PHOTO_MAX_PIXELS = 12_000_000
# Memory only: open photos, undo states and request ids of new recipes.
PHOTO_TTL = 600.0  # seconds
MAX_OPEN_PHOTOS = 3
UNDO_TTL = 600.0  # seconds
MAX_UNDO = 20
REQUEST_TTL = 3600.0  # seconds
MAX_REQUESTS = 50

# The fields EatFresh may write to a KitchenOwl recipe.
RECIPE_FIELDS = frozenset(
    {"name", "description", "yields", "time", "photo", "items", "tags"}
)

# EXIF orientation -> Image.Transpose member name.
_TURN = {
    2: "FLIP_LEFT_RIGHT",
    3: "ROTATE_180",
    4: "FLIP_TOP_BOTTOM",
    5: "TRANSPOSE",
    6: "ROTATE_270",
    7: "TRANSVERSE",
    8: "ROTATE_90",
}


class EditError(EatFreshError):
    """A change or a new recipe is refused; nothing was written.

    ``code`` is the WebSocket error code, ``placeholders`` the
    ``translation_placeholders`` (``field``, ``index``, ``name``).
    """

    def __init__(
        self, code: str, message: str, placeholders: dict[str, str] | None = None
    ) -> None:
        super().__init__(message)
        self.code = code
        self.placeholders = placeholders or {}


def _invalid(field_name: str, message: str, index: int | None = None) -> EditError:
    placeholders = {"field": field_name}
    if index is not None:
        placeholders["index"] = str(index)
    return EditError(ERR_INVALID_RECIPE, message, placeholders)


def _one_line(value: Any) -> str | None:
    """Return text with runs of white space as one space, or None if not text."""
    if not isinstance(value, str):
        return None
    return " ".join(value.split())


def _whole(value: Any) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


# ----- checks -----------------------------------------------------------------


def check_form(  # noqa: PLR0912, PLR0915 - one check per field, in order
    changes: Mapping[str, Any], *, create: bool
) -> dict[str, Any]:
    """Check the fields of a change (or of a new recipe) and clean them.

    Return only the fields given: ``title``, ``intro``, ``steps``,
    ``servings``, ``time``, ``ingredients`` (``[{name, amount_text,
    optional}]``), ``tags`` and ``photo`` (``{"token": …}`` or ``{"remove":
    True}``). Raise :class:`EditError` (``invalid_recipe`` with the field,
    ``duplicate_ingredient``) on the first broken limit. A new recipe needs
    a title and cannot remove a photo. Amount texts are kept as typed (only
    white space is folded): KitchenOwl adds "200 g" and "200g" up alike
    (measured 1.12.2026).
    """
    clean: dict[str, Any] = {}
    if "title" in changes or create:
        title = _one_line(changes.get("title"))
        if not title or len(title) > MAX_TITLE:
            raise _invalid("title", "The title needs 1 to 128 characters")
        clean["title"] = title
    if "intro" in changes:
        intro = changes["intro"]
        if intro is None:
            intro = ""
        if not isinstance(intro, str):
            raise _invalid("intro", "The short text must be text")
        intro = intro.replace("\r\n", "\n").replace("\r", "\n").strip()
        if len(intro) > MAX_INTRO:
            raise _invalid("intro", "The short text has more than 2000 characters")
        clean["intro"] = intro
    if "steps" in changes:
        steps = changes["steps"]
        if steps is None:
            steps = []
        if not isinstance(steps, list) or len(steps) > MAX_STEPS:
            raise _invalid("steps", "At most 40 steps")
        cleaned: list[str] = []
        for index, step in enumerate(steps):
            text = _one_line(step)
            if not text or len(text) > MAX_STEP:
                raise _invalid("steps", "A step needs 1 to 1000 characters", index)
            cleaned.append(text)
        clean["steps"] = cleaned
    for name, low, high in (
        ("servings", MIN_FORM_SERVINGS, MAX_FORM_SERVINGS),
        ("time", 0, MAX_TIME),
    ):
        if name not in changes:
            continue
        value = changes[name]
        if value is not None and (not _whole(value) or not low <= value <= high):
            raise _invalid(name, f"{name} must be empty or {low} to {high}")
        clean[name] = value
    if "ingredients" in changes:
        clean["ingredients"] = _check_ingredients(changes["ingredients"])
    if "tags" in changes:
        tags = changes["tags"]
        if tags is None:
            tags = []
        if (
            not isinstance(tags, list)
            or len(tags) > MAX_FORM_TAGS
            or any(not isinstance(t, str) or len(t) > MAX_FORM_TAG for t in tags)
        ):
            raise _invalid("tags", "At most 30 categories of up to 64 characters")
        clean["tags"] = list(tags)
    if "photo" in changes and changes["photo"] is not None:
        photo = changes["photo"]
        if (
            isinstance(photo, dict)
            and set(photo) == {"token"}
            and isinstance(photo["token"], str)
            and PHOTO_TOKEN.fullmatch(photo["token"])
        ):
            clean["photo"] = {"token": photo["token"]}
        elif not create and photo == {"remove": True}:
            clean["photo"] = {"remove": True}
        else:
            raise _invalid("photo", "The photo is a token or remove: true")
    return clean


def _check_ingredients(value: Any) -> list[dict[str, Any]]:
    if value is None:
        value = []
    if not isinstance(value, list) or len(value) > MAX_INGREDIENTS:
        raise _invalid("ingredients", "At most 100 ingredients")
    rows: list[dict[str, Any]] = []
    seen: dict[str, int] = {}
    for index, item in enumerate(value):
        if not isinstance(item, dict) or not set(item) <= {
            "name",
            "amount_text",
            "optional",
        }:
            raise _invalid("ingredients", "An ingredient has name and amount", index)
        name = _one_line(item.get("name"))
        if not name or len(name) > MAX_ITEM_NAME:
            raise _invalid(
                "ingredients", "An ingredient needs 1 to 128 characters", index
            )
        amount = item.get("amount_text")
        amount = "" if amount is None else _one_line(amount)
        if amount is None or len(amount) > MAX_AMOUNT:
            raise _invalid("ingredients", "An amount has at most 64 characters", index)
        optional = item.get("optional", False)
        if not isinstance(optional, bool):
            raise _invalid("ingredients", "optional is true or false", index)
        key = ingredient_key(name)
        if key in seen:
            raise EditError(
                ERR_DUPLICATE_INGREDIENT,
                "Two ingredients have the same name",
                {"field": "ingredients", "index": str(index), "name": name},
            )
        seen[key] = index
        rows.append({"name": name, "amount_text": amount, "optional": optional})
    return rows


def check_request_id(value: Any) -> str:
    """Return a request id of a new recipe (8 to 64 of A-Z, a-z, 0-9, - and _)."""
    if not isinstance(value, str) or not REQUEST_ID.fullmatch(value):
        raise _invalid("request_id", "The request id has 8 to 64 letters or digits")
    return value


# ----- revision and form ------------------------------------------------------


def _amount(value: Any) -> str:
    return value if isinstance(value, str) else ""


def revision_of(data: Mapping[str, Any]) -> str:
    """Return the revision of a KitchenOwl recipe: 16 hex signs of SHA-256.

    It covers name, description, servings, time, photo, the ingredients
    (name, amount text, optional; sorted, KitchenOwl sorts them itself) and
    the names of the tags. ``updated_at`` alone would miss changes of
    ingredients and tags (measured).
    """
    items = sorted(
        (
            ingredient_key(item.get("name") or ""),
            str(item.get("name") or ""),
            _amount(item.get("description")),
            item.get("optional") is True,
        )
        for item in data.get("items") or []
        if isinstance(item, dict)
    )
    tags = sorted(_tag_names(data.get("tags")), key=lambda tag: (tag.lower(), tag))
    photo = data.get("photo")
    content = [
        str(data.get("name") or ""),
        str(data.get("description") or ""),
        data.get("yields") if _whole(data.get("yields")) else None,
        data.get("time") if _whole(data.get("time")) else None,
        photo if isinstance(photo, str) and photo else None,
        [list(item) for item in items],
        tags,
    ]
    raw = json.dumps(content, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(raw.encode()).hexdigest()[:16]


def form_of(
    data: Mapping[str, Any],
    memory: list[Mapping[str, Any]] | None,
    missing: Iterable[Mapping[str, Any]],
    tags: list[str],
) -> dict[str, Any]:
    """Return the form of a recipe as stored (amounts never scaled).

    The ingredients follow the remembered order (KitchenOwl sorts them by
    name); ``missing`` marks the remembered ones KitchenOwl no longer has.
    The photo file name is returned as ``_photo`` for the image fields; it
    never reaches the panel as such. Servings over 99 and a time over 1440
    minutes come as ``None`` (the form could not save them); the stored
    value stays until the field is changed.
    """
    intro, steps = _split_description(str(data.get("description") or ""))
    gone = {ingredient_key(row.get("name") or "") for row in missing}
    rows = memory if memory is not None else item_rows(data.get("items"))
    ingredients = [
        {
            "name": row["name"],
            "amount_text": _amount(row.get("description")),
            "optional": row.get("optional") is True,
            "missing": ingredient_key(row["name"]) in gone,
        }
        for row in rows
        if row.get("name")
    ]
    servings = yields_of(data.get("yields"))
    minutes = _positive_minutes(data.get("time"))
    source = data.get("source")
    source = source.strip() if isinstance(source, str) and source.strip() else None
    photo = data.get("photo")
    return {
        "kitchenowl_id": int(data["id"]),
        "revision": revision_of(data),
        "title": " ".join(str(data.get("name") or "").split()),
        "intro": intro,
        "steps": steps,
        "servings": servings if servings and servings <= MAX_FORM_SERVINGS else None,
        "time": minutes if minutes is not None and minutes <= MAX_TIME else None,
        "ingredients": ingredients,
        "tags": tags,
        "source": source,
        "own": source is None,
        "_photo": photo if isinstance(photo, str) and photo else None,
    }


def build_description(intro: str, steps: list[str]) -> str:
    """Return a KitchenOwl description: short text, blank line, numbered steps."""
    blocks = [intro] if intro else []
    if steps:
        blocks.append("\n".join(f"{i}. {step}" for i, step in enumerate(steps, 1)))
    return "\n\n".join(blocks)


def recipe_fields(
    clean: Mapping[str, Any], current: Mapping[str, Any] | None, tags: list[str]
) -> dict[str, Any]:
    """Return the body for KitchenOwl from checked fields (photo left out).

    ``current`` is the recipe as just read (None for a new recipe): a change
    of only the short text or only the steps keeps the other part. Empty
    servings or time are written as 0 (KitchenOwl refuses null). ``tags``
    are the cleaned names in the language of Home Assistant.
    """
    body: dict[str, Any] = {}
    if "title" in clean:
        body["name"] = clean["title"]
    if current is None or "intro" in clean or "steps" in clean:
        old_intro, old_steps = (
            _split_description(str(current.get("description") or ""))
            if current is not None
            else (None, [])
        )
        body["description"] = build_description(
            clean.get("intro", old_intro or ""), clean.get("steps", old_steps)
        )
    if "servings" in clean and (current is not None or clean["servings"] is not None):
        body["yields"] = clean["servings"] or 0
    if "time" in clean and (current is not None or clean["time"] is not None):
        body["time"] = clean["time"] or 0
    if "ingredients" in clean or current is None:
        body["items"] = [
            {
                "name": row["name"],
                "description": row["amount_text"],
                "optional": row["optional"],
            }
            for row in clean.get("ingredients", [])
        ]
    if "tags" in clean or current is None:
        body["tags"] = list(tags)
    return body


def old_fields(current: Mapping[str, Any], keys: Iterable[str]) -> dict[str, Any]:
    """Return the fields of ``current`` that a write of ``keys`` changes.

    Used to undo a change. Raises ``KitchenOwlError`` when an ingredient
    cannot be written back exactly (a name that is not text, ``optional``
    that is not true or false); then nothing is written at all.
    """
    old: dict[str, Any] = {}
    for key in keys:
        if key == "name":
            old["name"] = str(current.get("name") or "")
        elif key == "description":
            old["description"] = str(current.get("description") or "")
        elif key in ("yields", "time"):
            value = current.get(key)
            old[key] = value if _whole(value) and value >= 0 else 0
        elif key == "photo":
            photo = current.get("photo")
            old["photo"] = photo if isinstance(photo, str) else ""
        elif key == "tags":
            old["tags"] = _tag_names(current.get("tags"))
        elif key == "items":
            items = []
            for item in current.get("items") or []:
                name = item.get("name") if isinstance(item, dict) else None
                if not isinstance(name, str) or not name.strip():
                    raise KitchenOwlError("An ingredient cannot be written back")
                if not isinstance(item.get("optional"), bool):
                    raise KitchenOwlError("An ingredient cannot be written back")
                items.append(
                    {
                        "name": name,
                        "description": _amount(item.get("description")),
                        "optional": item["optional"],
                    }
                )
            old["items"] = items
    return old


def memory_rows(
    sent: Iterable[Mapping[str, Any]], answer: Mapping[str, Any]
) -> tuple[list[dict[str, Any]], list[str]]:
    """Return the memory rows of sent items in the sent order and the missing names.

    Each sent item takes id, name (KitchenOwl keeps the first spelling),
    amount text and ``optional`` from the answer; an item not in the answer
    stays with what was sent (it shows as missing) and its name is listed.
    """
    by_key: dict[str, dict[str, Any]] = {
        ingredient_key(row["name"]): row for row in item_rows(answer.get("items"))
    }
    rows: list[dict[str, Any]] = []
    missing: list[str] = []
    for item in sent:
        name = item["name"]
        found = by_key.get(ingredient_key(name))
        if found is None:
            missing.append(name)
            rows.append(
                {
                    "id": None,
                    "name": name,
                    "description": item.get("description", ""),
                    "optional": item.get("optional") is True,
                }
            )
            continue
        rows.append(
            {
                "id": found["id"],
                "name": found["name"],
                "description": _amount(found["description"]),
                "optional": found["optional"] is True,
            }
        )
    return rows, missing


def photo_written(sent: Mapping[str, Any], answer: Mapping[str, Any]) -> bool:
    """Return whether the answer has the photo that was sent (if one was)."""
    if "photo" not in sent:
        return True
    photo = answer.get("photo")
    stored = photo if isinstance(photo, str) else ""
    return stored == sent["photo"]


def recipe_changed() -> EditError:
    """Return the error for a recipe changed since its form was read."""
    return EditError(
        ERR_RECIPE_CHANGED, "The recipe was changed elsewhere; nothing was written"
    )


# ----- memory stores ----------------------------------------------------------


@dataclass(slots=True)
class PendingPhoto:
    """A checked photo waiting to be saved with a recipe."""

    user_id: str | None
    content: bytes
    width: int
    height: int
    expires: float
    # The file name in KitchenOwl once uploaded (a retry reuses it).
    filename: str | None = None


class PhotoStore:
    """Photos in memory: at most 3, each for 10 minutes and one user."""

    def __init__(self) -> None:
        self._photos: OrderedDict[str, PendingPhoto] = OrderedDict()

    def _tidy(self) -> None:
        now = monotonic()
        for token in [t for t, p in self._photos.items() if p.expires <= now]:
            del self._photos[token]

    def add(self, user_id: str | None, content: bytes, width: int, height: int) -> str:
        """Keep a photo and return its token (32 hex signs). The oldest goes."""
        self._tidy()
        while len(self._photos) >= MAX_OPEN_PHOTOS:
            self._photos.popitem(last=False)
        token = secrets.token_hex(16)
        self._photos[token] = PendingPhoto(
            user_id, content, width, height, monotonic() + PHOTO_TTL
        )
        return token

    def get(self, token: str, user_id: str | None) -> PendingPhoto:
        """Return the photo of a token, or raise ``upload_expired``.

        A token of another user counts as unknown.
        """
        self._tidy()
        photo = self._photos.get(token)
        if photo is None or photo.user_id != user_id:
            raise EditError(
                ERR_UPLOAD_EXPIRED,
                "The photo is no longer there; choose it again",
                {"field": "photo"},
            )
        return photo

    def drop(self, token: str) -> None:
        """Forget a photo (after it was saved)."""
        self._photos.pop(token, None)

    def __len__(self) -> int:
        self._tidy()
        return len(self._photos)


@dataclass(slots=True)
class UndoState:
    """What a change wrote over: the fields and the memory of ingredients."""

    user_id: str | None
    kitchenowl_id: int
    fields: dict[str, Any]
    memory: list[dict[str, Any]] | None
    revision: str
    expires: float = 0.0


class UndoStore:
    """Undo states in memory: at most 20, each for 10 minutes and one user."""

    def __init__(self) -> None:
        self._states: OrderedDict[str, UndoState] = OrderedDict()

    def add(self, state: UndoState) -> str:
        """Keep an undo state and return its token. The oldest goes."""
        now = monotonic()
        for token in [t for t, s in self._states.items() if s.expires <= now]:
            del self._states[token]
        while len(self._states) >= MAX_UNDO:
            self._states.popitem(last=False)
        state.expires = now + UNDO_TTL
        token = secrets.token_hex(16)
        self._states[token] = state
        return token

    def get(self, token: str, user_id: str | None) -> UndoState:
        """Return the state of a token, or raise ``undo_expired``."""
        state = self._states.get(token)
        if state is not None and state.expires <= monotonic():
            del self._states[token]
            state = None
        if state is None or state.user_id != user_id:
            raise EditError(ERR_UNDO_EXPIRED, "Undo is no longer possible")
        return state

    def drop(self, token: str) -> None:
        """Forget an undo state (it was used)."""
        self._states.pop(token, None)


@dataclass(slots=True)
class _Done:
    result: dict[str, Any]
    expires: float = field(default=0.0)


class RequestStore:
    """Results of new recipes by user and request id (against double taps).

    A request whose create failed without a clear answer is kept as unsure
    with the time of its first try (wall clock, like KitchenOwl's
    ``created_at``), so the next try can look for the recipe first.
    """

    def __init__(self) -> None:
        self._done: OrderedDict[tuple[str | None, str], _Done] = OrderedDict()
        self._unsure: OrderedDict[tuple[str | None, str], tuple[float, float]] = (
            OrderedDict()
        )

    def get(self, user_id: str | None, request_id: str) -> dict[str, Any] | None:
        """Return the result of an earlier request with this id, or None."""
        now = monotonic()
        for key in [k for k, d in self._done.items() if d.expires <= now]:
            del self._done[key]
        done = self._done.get((user_id, request_id))
        return None if done is None else dict(done.result)

    def put(self, user_id: str | None, request_id: str, result: dict[str, Any]) -> None:
        """Remember the result of a new recipe."""
        while len(self._done) >= MAX_REQUESTS:
            self._done.popitem(last=False)
        expires = monotonic() + REQUEST_TTL
        self._done[(user_id, request_id)] = _Done(dict(result), expires)
        self._unsure.pop((user_id, request_id), None)

    def mark_unsure(self, user_id: str | None, request_id: str, started: float) -> None:
        """Remember that a create may have happened (first try at ``started``)."""
        self._unsure.pop((user_id, request_id), None)
        while len(self._unsure) >= MAX_REQUESTS:
            self._unsure.popitem(last=False)
        self._unsure[(user_id, request_id)] = (started, monotonic() + REQUEST_TTL)

    def unsure(self, user_id: str | None, request_id: str) -> float | None:
        """Return the time of the first try of an unsure request, or None."""
        entry = self._unsure.get((user_id, request_id))
        if entry is None:
            return None
        if entry[1] <= monotonic():
            del self._unsure[(user_id, request_id)]
            return None
        return entry[0]

    def known_ids(self) -> set[int]:
        """Return the ids of the recipes created by remembered requests."""
        ids: set[int] = set()
        for done in self._done.values():
            try:
                ids.add(int(done.result["kitchenowl_id"]))
            except KeyError, TypeError, ValueError:
                continue
        return ids


# ----- photos -----------------------------------------------------------------


def sniff(raw: bytes) -> str | None:
    """Return "jpeg", "png" or "webp" from the first bytes, else None."""
    if raw[:3] == b"\xff\xd8\xff":
        return "jpeg"
    if raw[:8] == b"\x89PNG\r\n\x1a\n":
        return "png"
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "webp"
    return None


class PhotoTooLarge(ValueError):
    """The photo has more pixels than allowed."""


def reencode(pil: ModuleType, raw: bytes) -> tuple[bytes, int, int]:
    """Return the photo as a new JPEG without metadata, at most 1600 px.

    Blocking: run it in a worker thread. The image is turned upright from
    its EXIF orientation; EXIF (location included), ICC and comments are not
    written. Raises :class:`PhotoTooLarge` above the pixel limits of the
    image cache and ``ValueError`` (or any Pillow error) on anything else.
    """
    with pil.open(io.BytesIO(raw)) as source:
        image = source
        if image.format not in ("JPEG", "PNG", "WEBP"):
            raise ValueError("Not a JPEG, PNG or WebP image")
        width, height = image.size
        limit = PHOTO_MAX_PIXELS_JPEG if image.format == "JPEG" else PHOTO_MAX_PIXELS
        if width < 1 or height < 1:
            raise ValueError("Empty image")
        if width * height > limit:
            raise PhotoTooLarge("Too many pixels")
        try:
            orientation = image.getexif().get(0x0112)
        except Exception:  # noqa: BLE001 - a broken EXIF block: keep as it is
            orientation = None
        if image.format == "JPEG":
            image.draft("RGB", (PHOTO_MAX_SIDE, PHOTO_MAX_SIDE))
        if image.mode in ("P", "PA", "1"):
            image = image.convert("RGBA")
        image.thumbnail(
            (PHOTO_MAX_SIDE, PHOTO_MAX_SIDE), pil.Resampling.LANCZOS, reducing_gap=3.0
        )
        if (turn := _TURN.get(orientation)) is not None:
            image = image.transpose(getattr(pil.Transpose, turn))
        if image.mode in ("RGBA", "LA", "PA"):
            rgba = image.convert("RGBA")
            image = pil.new("RGB", rgba.size, (255, 255, 255))
            image.paste(rgba, mask=rgba.getchannel("A"))
        elif image.mode != "RGB":
            image = image.convert("RGB")
        out = io.BytesIO()
        image.save(out, "JPEG", quality=PHOTO_QUALITY, optimize=True)
        return out.getvalue(), image.width, image.height


# Start-of-frame markers carry the size of a JPEG.
_SOF = frozenset(range(0xC0, 0xD0)) - {0xC4, 0xC8, 0xCC}


def strip_jpeg(raw: bytes) -> tuple[bytes, int, int]:  # noqa: PLR0912
    """Return a JPEG without metadata segments and its size (no Pillow).

    Keeps the image data and the segments needed to decode it (JFIF and
    Adobe markers included); drops APP1 to APP13, APP15 (EXIF with the
    location, XMP, ICC, ...) and comments. Raises ``ValueError`` on anything
    that is not a well formed JPEG with a size.

    Limits, accepted because the panel writes every photo anew in the
    browser (canvas) before sending it: with APP1 the EXIF orientation goes
    too, so a photo taken upright that was not written anew may lie on its
    side; segments after the first scan (rare, progressive JPEG) are kept
    as they are.
    """
    if sniff(raw) != "jpeg":
        raise ValueError("Not a JPEG")
    out = bytearray(b"\xff\xd8")
    width = height = 0
    scan = False
    index = 2
    end = len(raw)
    while index < end:
        if raw[index] != 0xFF:
            raise ValueError("Broken JPEG")
        while index < end and raw[index] == 0xFF:
            index += 1
        if index >= end:
            raise ValueError("Broken JPEG")
        marker = raw[index]
        index += 1
        if marker == 0xD9:
            break
        if 0xD0 <= marker <= 0xD7 or marker == 0x01:
            out += bytes((0xFF, marker))
            continue
        if index + 2 > end:
            raise ValueError("Broken JPEG")
        length = int.from_bytes(raw[index : index + 2], "big")
        if length < 2 or index + length > end:
            raise ValueError("Broken JPEG")
        segment = raw[index : index + length]
        if marker in _SOF and length >= 7:
            height = int.from_bytes(segment[3:5], "big")
            width = int.from_bytes(segment[5:7], "big")
        if marker == 0xDA:
            # Start of scan: the image data follows up to the end.
            out += bytes((0xFF, marker)) + raw[index:]
            scan = True
            break
        if not (0xE1 <= marker <= 0xEF and marker != 0xEE) and marker != 0xFE:
            out += bytes((0xFF, marker)) + segment
        index += length
    else:
        raise ValueError("Broken JPEG")
    if width < 1 or height < 1 or not scan:
        raise ValueError("JPEG without size or image data")
    return bytes(out), width, height
