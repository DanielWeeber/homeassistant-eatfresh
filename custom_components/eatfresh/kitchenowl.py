"""Client for the KitchenOwl REST API (tested against KitchenOwl 0.8.1).

Pure Python: no Home Assistant imports. The client never deletes recipes,
items, categories or lists. It sends exactly two kinds of DELETE: one removes
a meal plan entry, the other takes an entry off the shopping list
(``DELETE /api/shoppinglist/<id>/item``). Taking an entry off the list keeps
the item and every recipe that uses it (measured on the test KitchenOwl,
0.5.0). Deleting an item itself would take it out of all recipes, so the
client has no call for it.

Facts taken from the KitchenOwl 0.8.1 backend source:

* Authentication is ``Authorization: Bearer <token>`` (a long-lived token).
* All times (``time``, ``prep_time``, ``cook_time``) are minutes, ``yields``
  is the number of servings.
* ``POST /api/household/<id>/recipe`` requires ``name`` and ``description``;
  a ``photo`` containing a ``/`` is downloaded by the server itself, and a
  failed download silently leaves the recipe without a photo.
* Shopping list entries are merged by ``description_merger``. See
  :func:`item_description` for the format it understands.
* ``POST /api/recipe/<id>`` changes only the fields that are sent; ``tags``
  replaces the tag links (names, case sensitive, created when missing).
  ``items`` replaces the ingredient links too: a link whose item name (case
  sensitive) is not sent is removed. Each sent entry is found by name (any
  case) or created as a new item. An entry may not carry ``id`` (the server
  answers 400), ``optional`` defaults to true and ``description`` is required
  for a new link. The answer is the full recipe with the item ids.
* The meal plan (``/api/household/<id>/planner``) stores a real date per
  entry. See :meth:`KitchenOwlClient.list_planner`.
* Categories (measured on the test KitchenOwl, 0.5.0): a new household has
  ten of its own with a ``default_key`` (``bread``, ``canned``, ``dairy``,
  ``drinks``, ``freezer``, ``fruits_vegetables``, ``grain``, ``hygiene``,
  ``refrigerated``, ``snacks``); their names depend on the language of the
  server. ``POST /api/household/<id>/category`` creates one more even when
  the name exists already. ``POST /api/item/<id>`` with ``category: {id}``
  sets the category of an item (``category_id`` alone is ignored).
* 1.0.0, stage 2: own recipes are changed with ``POST /api/recipe/<id>``,
  created with ``POST /api/household/<id>/recipe`` without ``source``, and
  their photos uploaded with ``POST /api/upload``; see
  :meth:`KitchenOwlClient.update_recipe`. Still no DELETE of a recipe, an
  item or a file.
* ``DELETE /api/shoppinglist/<id>/item`` answers 200 also for an entry not on
  the list, and ``recipeitems`` answers 200 also for an item that no longer
  exists (nothing is added then).
"""

from __future__ import annotations

import logging
import math
import re
import time
from collections.abc import Callable, Iterable, Mapping
from datetime import UTC, date, datetime, timedelta
from typing import Any
from urllib.parse import parse_qsl, quote, unquote, urlencode, urlsplit

import aiohttp

from .errors import EatFreshError, KitchenOwlAuthError, KitchenOwlError, RecipeNotFound
from .models import Ingredient, Recipe
from .portions import MAX_SERVINGS, MIN_SERVINGS, Scaled, scale_description

_LOGGER = logging.getLogger(__name__)

REQUEST_TIMEOUT = 20  # seconds
# KitchenOwl cuts item names to this many characters.
MAX_ITEM_NAME = 128
# How long ``find_by_source`` may reuse the last list of recipes. Creating a
# recipe through this client drops the copy at once.
RECIPE_LIST_TTL = 120.0  # seconds
# A "fresh" list of recipe ids may be this old, so repeated lookups of an
# unknown id do not load the whole list again every time.
RECIPE_LIST_FRESH_AGE = 5.0  # seconds
_USER_AGENT = "EatFresh (Home Assistant integration)"

# Units the KitchenOwl merger converts between (written without a space).
_SI_UNITS = frozenset({"mg", "g", "kg", "ml", "l"})
# Spellings mapped to one canonical unit so that equal units merge.
_UNIT_ALIASES: dict[str, str] = {
    "mg": "mg",
    "milligramm": "mg",
    "g": "g",
    "gr": "g",
    "gr.": "g",
    "gramm": "g",
    "gram": "g",
    "grams": "g",
    "kg": "kg",
    "kilo": "kg",
    "kilogramm": "kg",
    "ml": "ml",
    "milliliter": "ml",
    "l": "l",
    "liter": "l",
    "litre": "l",
    "el": "EL",
    "esslöffel": "EL",
    "tl": "TL",
    "teelöffel": "TL",
}
# Units that only count pieces: written as a bare number (merges with "x").
_COUNT_UNITS = frozenset(
    {"x", "stk", "stk.", "stück", "stueck", "st", "st.", "piece", "pieces", "pc", "pcs"}
)
_STEP_NUMBER = re.compile(r"^\s*(?:schritt|step)?\s*\d+\s*[.):]\s*", re.IGNORECASE)
_NUMBERED_LINE = re.compile(
    r"^\s*(?:schritt|step)?\s*\d+\s*[.):]\s+(.*)$", re.IGNORECASE
)
_EPOCH = datetime(1970, 1, 1, tzinfo=UTC)
_AUTH_HINT = re.compile(r"token|segments|authorization|signature|jwt|subject", re.I)


def _format_number(value: float) -> str:
    """Return a number with a dot as decimal separator, at most 3 decimals."""
    text = f"{value:.3f}".rstrip("0").rstrip(".")
    return text or "0"


def _clean_unit(unit: str | None) -> str:
    """Return the unit in its canonical spelling ("" means plain count)."""
    if not unit:
        return ""
    text = " ".join(unit.replace(",", " ").split())
    lowered = text.lower()
    if lowered in _COUNT_UNITS:
        return ""
    return _UNIT_ALIASES.get(lowered, text)


def _clean_note(note: str | None) -> str:
    """Return a note that is safe as one part of a description."""
    if not note:
        return ""
    text = " ".join(note.replace(",", ";").split())
    if text.startswith("(") and text.endswith(")") and text.count("(") == 1:
        text = text[1:-1].strip()
    return text


def item_description(ingredient: Ingredient) -> str:
    """Return the shopping list description KitchenOwl can add up.

    KitchenOwl splits a description at commas; each part is ``NUMBER? UNIT?``.
    Parts with the same unit are summed, g/kg/mg and ml/l are converted.
    Decimals use a dot (``1.5``). Weights and volumes are written without a
    space (``250g``), other units with one (``2 EL``), plain counts as a bare
    number (``3``). A note becomes its own trailing part in parentheses
    (``250g, (Type 405)``): the leading bracket keeps it from being read as
    a number or unit, so it never disturbs the sum.
    """
    unit = _clean_unit(ingredient.unit)
    amount = ingredient.amount
    parts: list[str] = []
    valid = (
        isinstance(amount, (int, float))
        and not isinstance(amount, bool)
        and math.isfinite(amount)
        and round(amount, 3) > 0
    )
    if valid:
        number = _format_number(float(amount))  # type: ignore[arg-type]
        if not unit:
            parts.append(number)
        elif unit in _SI_UNITS:
            parts.append(f"{number}{unit}")
        else:
            parts.append(f"{number} {unit}")
    elif unit and unit not in _SI_UNITS:
        parts.append(unit)
    note = _clean_note(ingredient.note)
    if note:
        parts.append(f"({note})")
    return ", ".join(parts)


# Query parameters that only track where a click came from. They never change
# the recipe, so ``normalize_source`` drops them.
_TRACKING_PARAMS = frozenset(
    {
        "fbclid",
        "gclid",
        "gclsrc",
        "dclid",
        "gbraid",
        "wbraid",
        "msclkid",
        "yclid",
        "twclid",
        "ttclid",
        "igshid",
        "igsh",
        "li_fat_id",
        "mc_cid",
        "mc_eid",
        "mkt_tok",
        "_ga",
        "_gl",
        "_hsenc",
        "_hsmi",
        "oly_anon_id",
        "oly_enc_id",
        "vero_id",
        "s_cid",
        "ncid",
        "amp",
        # Share buttons and referrers ("?ref=pin", "?share=1"). Parameters
        # that can name a recipe ("id", "p", "s" and unknown ones) stay.
        "ref",
        "share",
    }
)
_TRACKING_PREFIXES = ("utm_", "pk_", "mtm_", "hsa_")
_DEFAULT_PORTS = {":80", ":443"}


def _is_tracking(name: str) -> bool:
    key = name.strip().lower()
    return key in _TRACKING_PARAMS or key.startswith(_TRACKING_PREFIXES)


def normalize_source(url: str) -> str:
    """Return a comparable form of a recipe address.

    Two spellings of the same page give the same text: the scheme (http,
    https or none), the case of the host, a leading ``www.``, a default
    port, a trailing slash, an ``amp`` path segment at the start or the end
    (AMP pages), percent encoding in the path (``k%C3%BCrbis`` is
    ``kürbis``), the fragment and tracking parameters (``utm_*``,
    ``fbclid``, ``gclid``, ``ref``, ``share`` and the like) do not matter.
    Other query parameters are kept, in sorted order.
    """
    text = url.strip()
    if not text:
        return ""
    parts = urlsplit(text if "//" in text else f"//{text}")
    host = parts.netloc.rsplit("@", 1)[-1].lower().rstrip(".")
    for port in _DEFAULT_PORTS:
        if host.endswith(port):
            host = host[: -len(port)]
    host = host.removeprefix("www.")
    # Decode each segment on its own; an encoded slash stays "%2F".
    segments = [
        unquote(segment).replace("/", "%2F")
        for segment in parts.path.split("/")
        if segment
    ]
    if segments and segments[-1].lower() == "amp":
        segments.pop()
    if segments and segments[0].lower() == "amp":
        segments.pop(0)
    path = "/" + "/".join(segments) if segments else ""
    params = sorted(
        (name, value)
        for name, value in parse_qsl(parts.query, keep_blank_values=True)
        if not _is_tracking(name)
    )
    query = f"?{urlencode(params)}" if params else ""
    return f"{host}{path}{query}"


def _minutes(value: int | None) -> int | None:
    if value is None or isinstance(value, bool):
        return None
    return max(0, int(value))


def _build_description(recipe: Recipe) -> str:
    """Short text first, then the numbered steps (KitchenOwl renders Markdown)."""
    blocks: list[str] = []
    if recipe.description and recipe.description.strip():
        blocks.append(recipe.description.strip())
    steps = [
        " ".join(_STEP_NUMBER.sub("", step, count=1).split())
        for step in recipe.steps
        if step and step.strip()
    ]
    steps = [step for step in steps if step]
    if steps:
        blocks.append("\n".join(f"{i}. {step}" for i, step in enumerate(steps, 1)))
    return "\n\n".join(blocks)


def _build_items(ingredients: list[Ingredient]) -> list[dict[str, Any]]:
    """Return recipe items; one entry per name (KitchenOwl allows one each)."""
    merged: dict[str, dict[str, Any]] = {}
    for ingredient in ingredients:
        name = " ".join(ingredient.name.split())
        if not name:
            continue
        description = item_description(ingredient)
        entry = merged.get(name.lower())
        if entry is None:
            merged[name.lower()] = {
                "name": name,
                "description": description,
                "optional": False,
            }
        elif description:
            entry["description"] = ", ".join(
                part for part in (entry["description"], description) if part
            )
    return list(merged.values())


def _clean_tags(tags: list[str]) -> list[str]:
    """Return tag names trimmed and without duplicates (case-insensitive)."""
    seen: set[str] = set()
    result: list[str] = []
    for tag in tags:
        if not isinstance(tag, str):
            continue
        name = " ".join(tag.split())
        if name and name.lower() not in seen:
            seen.add(name.lower())
            result.append(name)
    return result


def _tag_names(raw: Any) -> list[str]:
    """Return tag names from KitchenOwl's ``[{id, name, ...}]``."""
    if not isinstance(raw, list):
        return []
    names = [t.get("name") for t in raw if isinstance(t, dict)]
    return _clean_tags([n for n in names if isinstance(n, str)])


def _item_names(raw: Any) -> list[str]:
    """Return the names of the items of a recipe (``[{name, ...}]``)."""
    if not isinstance(raw, list):
        return []
    return [
        name
        for item in raw
        if isinstance(item, dict) and isinstance(name := item.get("name"), str) and name
    ]


def ingredient_key(name: Any) -> str:
    """Return the key of an ingredient name: lower case, single spaces."""
    return " ".join(str(name).split()).lower()


def _item_id(value: Any) -> int | None:
    """Return a KitchenOwl item id, or None if it is not a whole number."""
    if isinstance(value, bool) or not isinstance(value, int):
        return None
    return value


def recipe_created_at(value: Any) -> int | None:
    """Return KitchenOwl's ``created_at`` (milliseconds) or None if unusable."""
    if isinstance(value, bool) or not isinstance(value, int):
        return None
    return value


def item_rows(raw: Any) -> list[dict[str, Any]]:
    """Return the items of a recipe as ``[{id, name, description, optional}]``.

    ``id`` is the KitchenOwl item id or None, ``description`` the amount text
    (``""`` when it is empty or null). An answer without the field
    ``description`` or ``optional`` gives None there: unknown, so
    :func:`merge_items` keeps the remembered value. Entries without a name
    are skipped.
    """
    if not isinstance(raw, list):
        return []
    rows: list[dict[str, Any]] = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        name = " ".join(str(item.get("name") or "").split())
        if not name:
            continue
        description = item.get("description")
        rows.append(
            {
                "id": _item_id(item.get("id")),
                "name": name,
                "description": None
                if "description" not in item
                else description
                if isinstance(description, str)
                else "",
                "optional": None
                if "optional" not in item
                else item.get("optional") is True,
            }
        )
    return rows


def created_item_rows(ingredients: list[Ingredient]) -> list[dict[str, Any]]:
    """Return the rows of the items ``create_recipe`` sends (without ids).

    Names are cut like KitchenOwl does, so they match what it stores.
    """
    return [
        {
            "id": None,
            "name": item["name"][:MAX_ITEM_NAME].strip(),
            "description": item["description"],
            "optional": item["optional"],
        }
        for item in _build_items(ingredients)
        if item["name"][:MAX_ITEM_NAME].strip()
    ]


def merge_items(
    memory: Iterable[Mapping[str, Any]] | None,
    current: Iterable[Mapping[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Merge the remembered items of a recipe with the ones in KitchenOwl.

    Return ``(memory, missing)``. A remembered entry matches a current item
    with the same id, or else with the same name (any case, spaces folded).
    A matched entry takes id, name, amount text and ``optional`` from
    KitchenOwl (an amount text or ``optional`` of None is unknown: the
    remembered one stays). Current items without an entry are added at the
    end. Entries without a current item stay (in their place) and are
    missing; their id is dropped, because KitchenOwl may give it to a new
    item. An unmatched entry whose name is already that of a current item
    is dropped: it is not missing, and restoring could never resolve it.
    With no memory yet (``None``) the current items are the memory.
    """
    rows = [dict(row) for row in current]
    if memory is None:
        return rows, []
    entries = [dict(entry) for entry in memory]
    matched: dict[int, int] = {}
    used: set[int] = set()
    by_id: dict[int, int] = {}
    by_name: dict[str, list[int]] = {}
    for index, row in enumerate(rows):
        if row.get("id") is not None:
            by_id.setdefault(row["id"], index)
        by_name.setdefault(ingredient_key(row.get("name", "")), []).append(index)
    # Ids first, so a name never takes the item another entry has by id.
    for position, entry in enumerate(entries):
        index = by_id.get(entry["id"]) if entry.get("id") is not None else None
        if index is not None and index not in used:
            matched[position] = index
            used.add(index)
    for position, entry in enumerate(entries):
        if position in matched:
            continue
        for index in by_name.get(ingredient_key(entry.get("name", "")), ()):
            if index not in used:
                matched[position] = index
                used.add(index)
                break
    merged: list[dict[str, Any]] = []
    missing: list[dict[str, Any]] = []
    for position, entry in enumerate(entries):
        if position in matched:
            now = dict(rows[matched[position]])
            for field in ("description", "optional"):
                if now.get(field) is None and entry.get(field) is not None:
                    now[field] = entry[field]
            merged.append(now)
        elif ingredient_key(entry.get("name", "")) in by_name:
            continue
        else:
            gone = {**entry, "id": None}
            merged.append(gone)
            missing.append(dict(gone))
    merged.extend(dict(row) for index, row in enumerate(rows) if index not in used)
    return merged, missing


_EDIT_FIELDS = frozenset(
    {"name", "description", "yields", "time", "photo", "items", "tags"}
)


def _edit_body(fields: Mapping[str, Any]) -> dict[str, Any]:
    """Return the body of a change of a recipe, or raise before any request.

    Guards what KitchenOwl takes silently or half: null (HTTP 400), an item
    without ``optional`` (becomes optional) or ``description`` (HTTP 500
    half way), an empty or too long name, an item with ``id`` (HTTP 400).
    """
    if not fields or not set(fields) <= _EDIT_FIELDS:
        raise KitchenOwlError("Unknown fields for a recipe")
    body: dict[str, Any] = {}
    for key, value in fields.items():
        if key in ("name", "description", "photo"):
            ok = isinstance(value, str)
            if key == "photo" and ok:
                ok = "/" not in value and "\\" not in value and ".." not in value
            if key == "name" and ok:
                ok = 0 < len(value.strip()) <= MAX_ITEM_NAME
        elif key in ("yields", "time"):
            ok = isinstance(value, int) and not isinstance(value, bool) and value >= 0
        elif key == "tags":
            ok = isinstance(value, list) and all(isinstance(t, str) for t in value)
        else:
            ok = isinstance(value, list) and all(
                isinstance(item, dict)
                and set(item) == {"name", "description", "optional"}
                and isinstance(item["name"], str)
                and 0 < len(item["name"].strip()) <= MAX_ITEM_NAME
                and isinstance(item["description"], str)
                and isinstance(item["optional"], bool)
                for item in value
            )
        if not ok:
            raise KitchenOwlError(f"Invalid field {key} for a recipe")
        body[key] = list(value) if isinstance(value, list) else value
    return body


def _copy_recipes(recipes: list[dict]) -> list[dict]:
    """Return copies of reduced recipes, so callers cannot change the cache."""
    return [
        {
            **item,
            "tags": list(item["tags"]),
            "items": list(item["items"]),
            "item_rows": [dict(row) for row in item["item_rows"]],
        }
        for item in recipes
    ]


def _day_to_ms(day: date) -> int:
    """Return midnight UTC of ``day`` in milliseconds (KitchenOwl's format)."""
    midnight = datetime(day.year, day.month, day.day, tzinfo=UTC)
    return (midnight - _EPOCH) // timedelta(milliseconds=1)


def _ms_to_day(value: Any) -> date | None:
    """Return the date of a ``cooking_date``; ``None`` for "no day"."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if value < -2_208_988_800_000:  # before 1900, covers the "no day" value
        return None
    try:
        return (_EPOCH + timedelta(milliseconds=value)).date()
    except OverflowError:
        return None


def _split_description(text: str) -> tuple[str | None, list[str]]:
    """Split a KitchenOwl description into (text before the steps, steps).

    EatFresh writes a short text, a blank line and numbered lines. Everything
    before the first numbered line is the text; each numbered line starts a
    step, following lines up to a blank line belong to it, and a paragraph
    after a blank line becomes a step of its own. Without numbered lines
    (a recipe written in the KitchenOwl app) every paragraph is one step.
    Nothing is dropped: only the numbers are removed.
    """
    lines = [
        line.rstrip()
        for line in text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    ]
    first = next(
        (i for i, line in enumerate(lines) if _NUMBERED_LINE.match(line)), None
    )
    if first is None:
        paragraphs = [
            "\n".join(part.strip() for part in block.split("\n") if part.strip())
            for block in re.split(r"\n\s*\n", "\n".join(lines))
        ]
        return None, [p for p in paragraphs if p]
    before = "\n".join(lines[:first]).strip()
    steps: list[list[str]] = []
    blank_before = False
    for line in lines[first:]:
        if not line.strip():
            blank_before = True
            continue
        match = _NUMBERED_LINE.match(line)
        if match:
            steps.append([match.group(1).strip()])
        elif blank_before or not steps:
            steps.append([line.strip()])
        else:
            steps[-1].append(line.strip())
        blank_before = False
    return before or None, [" ".join(part for part in step if part) for step in steps]


def _positive_minutes(value: Any) -> int | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return int(value) if value > 0 else None


def yields_of(value: Any) -> int | None:
    """Return a ``yields`` of KitchenOwl as a whole number from 1, else None."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if isinstance(value, float) and (
        not math.isfinite(value) or not value.is_integer()
    ):
        return None
    return int(value) if value >= 1 else None


def shopping_items(
    recipe: Mapping[str, Any], servings: int | None
) -> list[tuple[dict[str, Any], Scaled]]:
    """Return the items of a recipe for the shopping list, scaled to ``servings``.

    This is the one place where the amount texts for the list are scaled.
    Each entry is the item as ``recipeitems`` takes it (``id``, ``name``,
    ``description``, ``optional``) and the result of
    :func:`~.portions.scale_description` for its amount text. The base is
    the ``yields`` of the recipe. With unknown base, no ``servings`` or the
    same number, every amount text stays character for character.

    A recipe that is not scalable (base above 99, so no counter) is never
    scaled: ``servings`` is dropped here, for every way to the list (the
    panel, the week, the actions).
    """
    base = yields_of(recipe.get("yields"))
    if base is None or not MIN_SERVINGS <= base <= MAX_SERVINGS:
        servings = None
    result: list[tuple[dict[str, Any], Scaled]] = []
    for item in recipe.get("items") or []:
        if not isinstance(item, dict) or "id" not in item or not item.get("name"):
            continue
        scaled = scale_description(item.get("description") or "", base, servings)
        result.append(
            (
                {
                    "id": int(item["id"]),
                    "name": item["name"],
                    "description": scaled.description,
                    "optional": bool(item.get("optional", False)),
                },
                scaled,
            )
        )
    return result


class ItemNotFound(KitchenOwlError):
    """KitchenOwl has no item with this id (any more)."""


def refused(err: BaseException) -> bool:
    """True when KitchenOwl clearly refused a request (HTTP 4xx).

    Then nothing of it was written. A time-out, a lost connection, a server
    error (5xx) or an unreadable answer leave open whether it was.
    """
    if isinstance(err, KitchenOwlAuthError):
        return True
    status = getattr(err, "http_status", None)
    return isinstance(status, int) and 400 <= status < 500


class PhotoRefused(KitchenOwlError):
    """KitchenOwl refused the photo file of a recipe write (HTTP 403).

    It takes a file no recipe uses only from the user who uploaded it (from
    KitchenOwl's source code); nothing of the write was stored.
    """


def category_of(row: Mapping[str, Any]) -> dict[str, Any] | None:
    """Return the category of a list row or item as ``{id, name, default_key}``.

    KitchenOwl sends ``category`` (the whole category) when there is one and
    ``category_id: null`` otherwise. A row with only ``category_id`` gets an
    empty name. None without a category.
    """
    raw = row.get("category")
    if isinstance(raw, Mapping):
        cat_id = _item_id(raw.get("id"))
        if cat_id is not None:
            name = raw.get("name")
            key = raw.get("default_key")
            return {
                "id": cat_id,
                "name": " ".join(name.split()) if isinstance(name, str) else "",
                "default_key": key if isinstance(key, str) and key else None,
            }
    cat_id = _item_id(row.get("category_id"))
    if cat_id is not None:
        return {"id": cat_id, "name": "", "default_key": None}
    return None


def recipe_to_model(data: dict) -> Recipe:
    """Turn a KitchenOwl recipe (from ``get_recipe``) into a :class:`Recipe`.

    ``source`` is ``"kitchenowl"`` and ``id`` the KitchenOwl recipe id. The
    description is split into text and numbered steps (see
    :func:`_split_description`). Ingredients keep name and the KitchenOwl
    description as ``raw`` (``"<description> <name>"``); amount and unit are
    not parsed. Whether an ingredient is optional is not carried over.
    """
    try:
        recipe_id = int(data["id"])
    except (KeyError, TypeError, ValueError) as err:
        raise KitchenOwlError("KitchenOwl recipe has no id") from err
    description, steps = _split_description(str(data.get("description") or ""))
    ingredients: list[Ingredient] = []
    for item in data.get("items") or []:
        if not isinstance(item, dict):
            continue
        name = " ".join(str(item.get("name") or "").split())
        if not name:
            continue
        note = " ".join(str(item.get("description") or "").split())
        ingredients.append(
            Ingredient(name=name, raw=f"{note} {name}" if note else name)
        )
    photo = data.get("photo")
    source = data.get("source")
    return Recipe(
        source="kitchenowl",
        id=str(recipe_id),
        url=source.strip() if isinstance(source, str) else "",
        title=" ".join(str(data.get("name") or "").split()),
        description=description,
        image=photo if isinstance(photo, str) and photo else None,
        servings=_positive_minutes(data.get("yields")),
        prep_time=_positive_minutes(data.get("prep_time")),
        cook_time=_positive_minutes(data.get("cook_time")),
        total_time=_positive_minutes(data.get("time")),
        ingredients=ingredients,
        steps=steps,
        tags=_tag_names(data.get("tags")),
    )


class KitchenOwlClient:
    """Small async client for the parts of the KitchenOwl API EatFresh uses."""

    def __init__(
        self, session: aiohttp.ClientSession, base_url: str, token: str
    ) -> None:
        base = base_url.strip().rstrip("/")
        if base.lower().endswith("/api"):
            base = base[:-4].rstrip("/")
        self._session = session
        self._base = base
        self._token = token
        # household id -> (time of fetch, recipes), for find_by_source only.
        self._recipe_lists: dict[int, tuple[float, list[dict]]] = {}
        # Called with (household id, recipes) after every recipe list that
        # was loaded, and with the recipe after every full recipe read or
        # written, so the caller can learn from answers it gets anyway.
        self.on_recipe_list: Callable[[int, list[dict]], None] | None = None
        self.on_recipe: Callable[[dict], None] | None = None
        # A recipe list asked for before a write may come back after it, with
        # the recipe as it was. Each forget and each recipe write counts up;
        # a list keeps the count of its start, see :meth:`list_recipes`.
        self._forgets = 0
        self._writes = 0
        self._written: dict[int, int] = {}
        # ``created_at`` of the recipe created last, see :meth:`created_at_of`.
        self._created_at: dict[int, int] = {}

    @staticmethod
    def _notify(listener: Callable[..., None] | None, *args: Any) -> None:
        """Call a listener; a failing listener never breaks a request."""
        if listener is None:
            return
        try:
            listener(*args)
        except Exception:
            _LOGGER.exception("Error in a KitchenOwl listener")

    # ------------------------------------------------------------------ core

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json: Any = None,
        raw: bool = False,
        data: Any = None,
    ) -> Any:
        """Send a request; return parsed JSON, or (bytes, content type) if raw.

        ``data`` is a form (``aiohttp.FormData``), only for the photo upload.
        """
        url = f"{self._base}{path}"
        headers = {
            "Authorization": f"Bearer {self._token}",
            "Accept": "*/*" if raw else "application/json",
            "User-Agent": _USER_AGENT,
        }
        try:
            async with self._session.request(
                method,
                url,
                params=params,
                json=json,
                data=data,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=REQUEST_TIMEOUT),
            ) as response:
                status = response.status
                if status >= 400:
                    body = (await response.text())[:300]
                    raise self._error_for(status, path, body)
                if raw:
                    content_type = response.headers.get(
                        "Content-Type", "application/octet-stream"
                    )
                    return await response.read(), content_type
                try:
                    return await response.json(content_type=None)
                except (ValueError, aiohttp.ContentTypeError) as err:
                    raise KitchenOwlError(
                        f"Invalid JSON from KitchenOwl ({path})"
                    ) from err
        except KitchenOwlError:
            raise
        except TimeoutError as err:
            raise KitchenOwlError(f"KitchenOwl timed out ({path})") from err
        except aiohttp.ClientError as err:
            raise KitchenOwlError(f"KitchenOwl not reachable ({path}): {err}") from err

    @staticmethod
    def _error_for(status: int, path: str, body: str) -> EatFreshError:
        """Return the error of an HTTP status; it keeps it as ``http_status``."""
        error = KitchenOwlClient._error_of_status(status, path, body)
        error.http_status = status  # type: ignore[attr-defined]
        return error

    @staticmethod
    def _error_of_status(status: int, path: str, body: str) -> EatFreshError:
        if status == 404 and path.startswith("/api/item/"):
            return ItemNotFound(f"The item is gone from KitchenOwl ({path})")
        # KitchenOwl answers 403 for a recipe of a household the user of the
        # token is not in. The token is fine, so this is no reason to log in
        # again.
        if status == 403 and path.startswith("/api/recipe/"):
            return RecipeNotFound(f"KitchenOwl refused the recipe ({path})")
        # flask-jwt-extended answers 422 for a malformed token.
        if status in (401, 403) or (status == 422 and _AUTH_HINT.search(body)):
            return KitchenOwlAuthError(f"KitchenOwl rejected the token (HTTP {status})")
        return KitchenOwlError(f"KitchenOwl error HTTP {status} ({path}): {body[:120]}")

    @staticmethod
    def _expect(data: Any, kind: type, path: str) -> Any:
        if not isinstance(data, kind):
            raise KitchenOwlError(f"Unexpected answer from KitchenOwl ({path})")
        return data

    # ------------------------------------------------------------------- API

    async def get_user(self) -> dict:
        """Return the user of the token (``GET /api/user``)."""
        path = "/api/user"
        return self._expect(await self._request("GET", path), dict, path)

    async def list_households(self) -> list[dict]:
        """Return ``[{id, name}]`` (``GET /api/household``)."""
        path = "/api/household"
        data = self._expect(await self._request("GET", path), list, path)
        return [{"id": item["id"], "name": item.get("name", "")} for item in data]

    async def list_shoppinglists(self, household_id: int) -> list[dict]:
        """Return ``[{id, name}]`` (``GET /api/household/<id>/shoppinglist``)."""
        path = f"/api/household/{int(household_id)}/shoppinglist"
        data = self._expect(await self._request("GET", path), list, path)
        return [{"id": item["id"], "name": item.get("name", "")} for item in data]

    async def list_shoppinglist_items(self, shoppinglist_id: int) -> list[dict]:
        """Return the open entries of a list as ``[{id, name, description, category}]``.

        Read only: nothing on the list is changed or removed. Uses
        ``GET /api/shoppinglist/<id>/items`` (KitchenOwl 0.8.1). KitchenOwl
        keeps no "checked" state on the server: an entry that is bought is
        taken off the list, so every row it returns is open. The order is the
        one of the server (by name). ``description`` is the amount text and
        is ``""`` when there is none. ``category`` is the category of the
        item (``{id, name, default_key}``, see :func:`category_of`) or None.
        ``created_at`` (1.0.0, stage 3) is when the row was put on the list
        (milliseconds, new each time it comes back on the list) or None.
        Rows without an id or a name are skipped.
        """
        path = f"/api/shoppinglist/{int(shoppinglist_id)}/items"
        data = self._expect(await self._request("GET", path), list, path)
        items: list[dict] = []
        for row in data:
            if not isinstance(row, dict):
                continue
            name = row.get("name")
            if not isinstance(name, str) or not name.strip():
                continue
            try:
                item_id = int(row["id"])
            except KeyError, TypeError, ValueError:
                continue
            description = row.get("description")
            items.append(
                {
                    "id": item_id,
                    "name": name,
                    "description": description if isinstance(description, str) else "",
                    "category": category_of(row),
                    "created_at": recipe_created_at(row.get("created_at")),
                }
            )
        return items

    async def remove_from_shoppinglist(
        self, shoppinglist_id: int, item_id: int
    ) -> None:
        """Take one entry off a shopping list (``DELETE …/<id>/item``).

        The item itself stays, and so does every recipe that uses it: this
        is what KitchenOwl does when an entry is ticked off. The caller reads
        the list first, because KitchenOwl also answers 200 for an entry
        that is not on the list.
        """
        path = f"/api/shoppinglist/{int(shoppinglist_id)}/item"
        await self._request("DELETE", path, json={"item_id": int(item_id)})

    async def add_item_to_shoppinglist(
        self, shoppinglist_id: int, item_id: int, name: str, description: str
    ) -> None:
        """Put one item with an amount text on a list, summing like recipes do.

        Uses ``recipeitems``: an entry already on the list gets the amount
        added (``200g`` and ``100g`` make ``300g``), a new one gets the text.
        KitchenOwl answers 200 for an item that no longer exists as well, so
        the caller checks the list afterwards.
        """
        path = f"/api/shoppinglist/{int(shoppinglist_id)}/recipeitems"
        item = {
            "id": int(item_id),
            "name": name,
            "description": description or "",
            "optional": False,
        }
        await self._request("POST", path, json={"items": [item]})

    async def add_item_by_name(
        self, shoppinglist_id: int, name: str, description: str
    ) -> dict:
        """Put an entry on a list by its name (1.0.0, stage 3, free entries).

        ``POST …/<id>/add-item-by-name`` finds the item of that name (lower
        case, without spaces at the edges) or creates a new one in the
        catalog; that item stays in KitchenOwl. Returns the item (``id``,
        ``name``), not the row of the list. On an entry that is on the list
        already KitchenOwl does nothing (measured), so the caller reads the
        list first and uses this only for a name that is not on it. An empty
        name is refused here (KitchenOwl would create a nameless item).
        """
        clean = name.strip()
        if not clean or len(clean) > MAX_ITEM_NAME:
            raise KitchenOwlError("The name of an entry needs 1 to 128 characters")
        path = f"/api/shoppinglist/{int(shoppinglist_id)}/add-item-by-name"
        data = self._expect(
            await self._request(
                "POST", path, json={"name": clean, "description": description or ""}
            ),
            dict,
            path,
        )
        if _item_id(data.get("id")) is None:
            raise KitchenOwlError(f"Unexpected answer from KitchenOwl ({path})")
        return data

    async def set_list_item_description(
        self, shoppinglist_id: int, item_id: int, description: str
    ) -> dict:
        """Set the amount text of an entry of a list (1.0.0, stage 3).

        ``POST …/<id>/item/<item id>`` with ``description`` replaces the
        text (no adding up); the name and the category stay. KitchenOwl puts
        the item on the list when it is not on it (measured), so the caller
        reads the list first and calls this only for an entry on it.
        Returns the row of the list.
        """
        path = f"/api/shoppinglist/{int(shoppinglist_id)}/item/{int(item_id)}"
        return self._expect(
            await self._request("POST", path, json={"description": description or ""}),
            dict,
            path,
        )

    async def get_item(self, item_id: int) -> dict | None:
        """Return an item as ``{id, name, category}``, or None if it is gone."""
        path = f"/api/item/{int(item_id)}"
        try:
            data = self._expect(await self._request("GET", path), dict, path)
        except ItemNotFound:
            return None
        name = data.get("name")
        return {
            "id": int(item_id),
            "name": name if isinstance(name, str) else "",
            "category": category_of(data),
        }

    async def list_categories(self, household_id: int) -> list[dict]:
        """Return the categories of a household as ``[{id, name, default_key}]``.

        In the order of KitchenOwl (``ordering``, then id). Rows without a
        whole id are skipped.
        """
        path = f"/api/household/{int(household_id)}/category"
        data = self._expect(await self._request("GET", path), list, path)
        rows: list[tuple[int, int, dict]] = []
        for row in data:
            if not isinstance(row, dict):
                continue
            category = category_of({"category": row})
            if category is None:
                continue
            ordering = row.get("ordering")
            if isinstance(ordering, bool) or not isinstance(ordering, int):
                ordering = 0
            rows.append((ordering, category["id"], category))
        return [category for _order, _id, category in sorted(rows, key=lambda r: r[:2])]

    async def create_category(self, household_id: int, name: str) -> dict:
        """Create a category and return it as ``{id, name, default_key}``.

        KitchenOwl creates a second one with the same name as well, so the
        caller looks for an existing one first.
        """
        path = f"/api/household/{int(household_id)}/category"
        data = self._expect(
            await self._request("POST", path, json={"name": name}), dict, path
        )
        category = category_of({"category": data})
        if category is None:
            raise KitchenOwlError(f"Unexpected answer from KitchenOwl ({path})")
        return category

    async def set_item_category(self, item_id: int, category_id: int | None) -> None:
        """Set the category of an item (None: no category).

        Only the category is sent; the item keeps its name, and no recipe
        or list entry changes.
        """
        path = f"/api/item/{int(item_id)}"
        body = {"category": None if category_id is None else {"id": int(category_id)}}
        await self._request("POST", path, json=body)

    async def list_recipes(self, household_id: int) -> list[dict]:
        """Return all recipes of a household, reduced to the fields we use.

        Fields: id, name, source, photo, time, yields, ``tags`` (names),
        ``items`` (names of the ingredients, for the search of the collection)
        and ``item_rows`` (``[{id, name, description, optional}]``, see
        :func:`item_rows`) and ``created_at`` (milliseconds or None; a
        reused id gets a new one, see :func:`recipe_created_at`).
        """
        path = f"/api/household/{int(household_id)}/recipe"
        forgets, writes = self._forgets, self._writes
        data = self._expect(await self._request("GET", path), list, path)
        recipes = [
            {
                "id": item["id"],
                "name": item.get("name", ""),
                "source": item.get("source"),
                "photo": item.get("photo"),
                "time": item.get("time"),
                "yields": item.get("yields"),
                "tags": _tag_names(item.get("tags")),
                "items": _item_names(item.get("items")),
                "item_rows": item_rows(item.get("items")),
                "created_at": recipe_created_at(item.get("created_at")),
            }
            for item in data
        ]
        # A list that was under way while a recipe was written may show that
        # recipe as it was before: it is not cached, and its items of that
        # recipe are not learned (a recipe without ``item_rows`` is kept as
        # it is by the listener). The caller still gets the list.
        if forgets == self._forgets:
            self._recipe_lists[int(household_id)] = (time.monotonic(), recipes)
        learn = _copy_recipes(recipes)
        for recipe in learn:
            try:
                stale = self._written.get(int(recipe["id"]), 0) > writes
            except KeyError, TypeError, ValueError:
                stale = False
            if stale:
                recipe.pop("item_rows", None)
        self._notify(self.on_recipe_list, int(household_id), learn)
        return _copy_recipes(recipes)

    def _mark_written(self, recipe_id: int) -> None:
        """Count a write of a recipe (before it is sent and after the answer)."""
        self._writes += 1
        self._written[int(recipe_id)] = self._writes

    async def _cached_recipes(
        self, household_id: int, max_age: float = RECIPE_LIST_TTL
    ) -> list[dict]:
        """Return the recipe list, reusing a copy younger than ``max_age``."""
        cached = self._recipe_lists.get(int(household_id))
        if cached is not None and time.monotonic() - cached[0] < max_age:
            return cached[1]
        return await self.list_recipes(household_id)

    async def recipe_summary(self, household_id: int, recipe_id: int) -> dict | None:
        """Return one recipe of the (cached) recipe list, or None.

        Reuses the list for a short time (see ``RECIPE_LIST_TTL``), so it
        normally sends no request; ``yields`` of the recipe is in it.
        """
        for recipe in await self._cached_recipes(household_id):
            try:
                if int(recipe["id"]) == int(recipe_id):
                    return dict(recipe)
            except KeyError, TypeError, ValueError:
                continue
        return None

    async def recipe_ids(self, household_id: int, *, fresh: bool = False) -> set[int]:
        """Return the ids of all recipes of a household.

        Reuses the recipe list for a short time (see ``RECIPE_LIST_TTL``);
        with ``fresh`` only a list younger than ``RECIPE_LIST_FRESH_AGE`` is
        reused, so an unknown id loads the list at most every few seconds.
        """
        recipes = await self._cached_recipes(
            household_id, RECIPE_LIST_FRESH_AGE if fresh else RECIPE_LIST_TTL
        )
        ids: set[int] = set()
        for recipe in recipes:
            try:
                ids.add(int(recipe["id"]))
            except KeyError, TypeError, ValueError:
                continue
        return ids

    def forget_recipes(self, household_id: int | None = None) -> None:
        """Drop the cached recipe list (of one household or of all)."""
        self._forgets += 1
        if household_id is None:
            self._recipe_lists.clear()
        else:
            self._recipe_lists.pop(int(household_id), None)

    async def get_recipe(self, recipe_id: int) -> dict:
        """Return one full recipe (``GET /api/recipe/<id>``)."""
        data, _fresh = await self.get_recipe_checked(recipe_id)
        return data

    async def get_recipe_checked(self, recipe_id: int) -> tuple[dict, bool]:
        """Return one full recipe and whether the answer is fresh.

        A read that was under way while EatFresh wrote the recipe may show it
        as it was before the write: it comes back with ``fresh`` False. The
        caller still gets it, but neither ``on_recipe`` nor the caller may
        learn from it.
        """
        path = f"/api/recipe/{int(recipe_id)}"
        writes = self._writes
        data = self._expect(await self._request("GET", path), dict, path)
        fresh = self._written.get(int(recipe_id), 0) <= writes
        if fresh:
            self._notify(self.on_recipe, data)
        return data, fresh

    async def list_tags(self, household_id: int) -> list[str]:
        """Return the names of all tags of a household (``GET .../tag``)."""
        path = f"/api/household/{int(household_id)}/tag"
        data = self._expect(await self._request("GET", path), list, path)
        return _tag_names(data)

    async def set_recipe_tags(self, recipe_id: int, tags: list[str]) -> list[str]:
        """Replace the tags of a recipe and return the names now stored.

        Sends only ``tags`` to ``POST /api/recipe/<id>``; KitchenOwl leaves
        every other field (name, description, items, times, source, photo)
        as it is, creates missing tags and unlinks tags not in the list.
        Names are trimmed and duplicates (any case) dropped. Does not delete
        the tags themselves.
        """
        names = _clean_tags(list(tags))
        path = f"/api/recipe/{int(recipe_id)}"
        # The cached recipe list carries tags, so it is out of date now.
        self.forget_recipes()
        try:
            data = self._expect(
                await self._request("POST", path, json={"tags": names}), dict, path
            )
        finally:
            self.forget_recipes()
        return _tag_names(data.get("tags"))

    async def list_planner(self, household_id: int) -> list[dict]:
        """Return the meal plan as ``[{recipe_id, name, photo, date, yields, base}]``.

        ``yields`` is the number of servings of the entry and ``base`` the
        ``yields`` of the recipe (whole numbers from 1, else None).
        ``created_at`` is when the entry was created (milliseconds) or None.

        KitchenOwl 0.8.1 stores one row per recipe and day: ``cooking_date``
        is a timestamp (ms) of midnight UTC of a real date, so the date is
        that timestamp read in UTC. A recipe can be planned on several days.
        A recipe planned without a day is stored as 0001-01-01; it comes
        back with ``date`` set to ``None``. (The ``day`` weekday number the
        server also sends is ignored: it is -1 for anything after a week.)
        """
        path = f"/api/household/{int(household_id)}/planner"
        data = self._expect(await self._request("GET", path), list, path)
        entries: list[dict] = []
        for item in data:
            if not isinstance(item, dict):
                continue
            recipe = item.get("recipe") if isinstance(item.get("recipe"), dict) else {}
            try:
                recipe_id = int(item.get("recipe_id", recipe.get("id")))
            except TypeError, ValueError:
                continue
            entries.append(
                {
                    "recipe_id": recipe_id,
                    "name": recipe.get("name") or "",
                    "photo": recipe.get("photo") or None,
                    "date": _ms_to_day(item.get("cooking_date")),
                    "yields": yields_of(item.get("yields")),
                    "base": yields_of(recipe.get("yields")),
                    # 1.0.0: when the entry was created (ms, KitchenOwl's
                    # ``created_at``; a move or new servings create it anew).
                    "created_at": recipe_created_at(item.get("created_at")),
                }
            )
        return entries

    async def add_planner_entry(
        self,
        household_id: int,
        recipe_id: int,
        day: date,
        yields: int | None = None,
    ) -> None:
        """Plan a recipe on a day (``POST .../planner/recipe``).

        ``day`` is sent as midnight UTC, the way KitchenOwl stores it.
        ``yields`` (servings of the entry) is sent when given; KitchenOwl
        refuses null. Planning the same recipe on the same day again changes
        nothing, not even ``yields`` (measured 25.11.2026); a recipe that was
        planned without a day loses that entry (the server replaces it).
        """
        if not isinstance(day, date) or isinstance(day, datetime):
            raise KitchenOwlError("The planner needs a date")
        path = f"/api/household/{int(household_id)}/planner/recipe"
        body: dict[str, Any] = {
            "recipe_id": int(recipe_id),
            "cooking_date": _day_to_ms(day),
        }
        if yields is not None:
            body["yields"] = int(yields)
        await self._request("POST", path, json=body)

    async def remove_planner_entry(
        self, household_id: int, recipe_id: int, day: date | None
    ) -> None:
        """Take a recipe out of the meal plan; the recipe itself stays.

        With ``day`` only that day's entry goes; with ``None`` only the entry
        without a day (other days stay). Removing an entry that does not
        exist is not an error. This is the only DELETE the client sends.
        """
        if day is not None and (not isinstance(day, date) or isinstance(day, datetime)):
            raise KitchenOwlError("The planner needs a date")
        path = f"/api/household/{int(household_id)}/planner/recipe/{int(recipe_id)}"
        body: dict[str, Any] = {} if day is None else {"cooking_date": _day_to_ms(day)}
        await self._request("DELETE", path, json=body)

    async def find_by_source(
        self, household_id: int, url: str, *, fresh: bool = False
    ) -> int | None:
        """Return the id of the recipe whose ``source`` is this address.

        KitchenOwl cannot search by source, so all recipes are fetched; the
        list is reused for a short time (see ``RECIPE_LIST_TTL``). With
        ``fresh`` the list is always loaded again, so a recipe that was added
        in KitchenOwl in the meantime is found.
        """
        wanted = normalize_source(url)
        if not wanted:
            return None
        recipes = (
            await self.list_recipes(household_id)
            if fresh
            else await self._cached_recipes(household_id)
        )
        for recipe in recipes:
            source = recipe.get("source")
            if isinstance(source, str) and source.strip():
                if normalize_source(source) == wanted:
                    return int(recipe["id"])
        return None

    async def create_recipe(self, household_id: int, recipe: Recipe) -> int:
        """Create a recipe and return its id (``POST /api/household/<id>/recipe``)."""
        name = " ".join(recipe.title.split())
        if not name:
            raise KitchenOwlError("Recipe has no title")
        prep = _minutes(recipe.prep_time)
        cook = _minutes(recipe.cook_time)
        total = _minutes(recipe.total_time)
        if total is None and (prep is not None or cook is not None):
            total = (prep or 0) + (cook or 0)
        body: dict[str, Any] = {
            "name": name,
            "description": _build_description(recipe),
            "source": recipe.url,
            "items": _build_items(recipe.ingredients),
            "tags": [t for t in dict.fromkeys(t.strip() for t in recipe.tags) if t],
        }
        for field, value in (
            ("time", total),
            ("prep_time", prep),
            ("cook_time", cook),
            ("yields", _minutes(recipe.servings)),
        ):
            if value is not None:
                body[field] = value
        if recipe.image and recipe.image.startswith(("http://", "https://")):
            body["photo"] = recipe.image
        path = f"/api/household/{int(household_id)}/recipe"
        # Whatever happens, the cached list may now be out of date.
        self.forget_recipes(household_id)
        try:
            data = self._expect(
                await self._request("POST", path, json=body), dict, path
            )
        finally:
            self.forget_recipes(household_id)
        try:
            recipe_id = int(data["id"])
        except (KeyError, TypeError, ValueError) as err:
            raise KitchenOwlError("KitchenOwl did not return a recipe id") from err
        created_at = recipe_created_at(data.get("created_at"))
        self._created_at = {} if created_at is None else {recipe_id: created_at}
        return recipe_id

    def created_at_of(self, recipe_id: int) -> int | None:
        """Return KitchenOwl's creation time of the recipe created last.

        None for any other recipe. It tells a new recipe from a deleted one
        whose id KitchenOwl gave away again.
        """
        return self._created_at.get(int(recipe_id))

    async def restore_recipe_items(
        self, recipe_id: int, missing: Iterable[Mapping[str, Any]]
    ) -> dict[str, Any]:
        """Add remembered items back to a recipe; never remove one.

        ``missing`` are rows like :func:`item_rows`. The recipe is read first
        (``GET /api/recipe/<id>``); rows it has now (by id or name, see
        :func:`merge_items`) are left out. If any are left, ``POST
        /api/recipe/<id>`` sends ``items``: every item the recipe has with
        its name, amount text and ``optional`` unchanged, then the missing
        ones. KitchenOwl replaces the item links with this list, so nothing
        the recipe had is lost. If the read fails, nothing is written.

        Measured on KitchenOwl (19.11.2026): an item sent without
        ``description`` keeps its amount text, but one sent without
        ``optional`` becomes optional, and null is refused (HTTP 400). So an
        amount text that is not text is left out (kept as it is), and an item
        whose ``optional`` is not true or false stops the restore before
        anything is written. These checks only run when there is something
        to add: a recipe that misses nothing is returned as it was read.

        Return ``{restored, missing, recipe}``: the names added, the names
        that are still not in the answer (normally none) and the recipe as
        KitchenOwl returned it last.
        """
        path = f"/api/recipe/{int(recipe_id)}"
        recipe = await self.get_recipe(recipe_id)
        raw = recipe.get("items")
        if not isinstance(raw, list):
            raise KitchenOwlError(f"Unexpected answer from KitchenOwl ({path})")
        current = item_rows(raw)
        _, wanted = merge_items(missing, current)
        seen = {ingredient_key(row["name"]) for row in current}
        new_items: list[dict[str, Any]] = []
        for row in wanted:
            name = str(row.get("name") or "")[:MAX_ITEM_NAME].strip()
            if not name or ingredient_key(name) in seen:
                continue
            seen.add(ingredient_key(name))
            description = row.get("description")
            new_items.append(
                {
                    "name": name,
                    "description": description if isinstance(description, str) else "",
                    "optional": row.get("optional") is True,
                }
            )
        if not new_items:
            return {"restored": [], "missing": [], "recipe": recipe}
        # Something will be written: now every item the recipe has must be
        # safe to send back, or nothing is sent at all.
        items: list[dict[str, Any]] = []
        for item in raw:
            name = item.get("name") if isinstance(item, dict) else None
            if not isinstance(name, str) or not name.strip():
                # Not sending an item would remove it from the recipe.
                raise KitchenOwlError(f"Unexpected item from KitchenOwl ({path})")
            if not isinstance(item.get("optional"), bool):
                # Sent without it, KitchenOwl would make the item optional.
                raise KitchenOwlError(f"Unexpected item from KitchenOwl ({path})")
            entry: dict[str, Any] = {"name": name}
            if isinstance(item.get("description"), str):
                entry["description"] = item["description"]
            entry["optional"] = item["optional"]
            items.append(entry)
        items.extend(new_items)
        added = [entry["name"] for entry in new_items]
        # The cached recipe list carries items, so it is out of date now.
        self.forget_recipes()
        self._mark_written(recipe_id)
        try:
            data = self._expect(
                await self._request("POST", path, json={"items": items}), dict, path
            )
        finally:
            self._mark_written(recipe_id)
            self.forget_recipes()
        self._notify(self.on_recipe, data)
        present = {ingredient_key(row["name"]) for row in item_rows(data.get("items"))}
        return {
            "restored": [name for name in added if ingredient_key(name) in present],
            "missing": [
                entry["name"]
                for entry in items
                if ingredient_key(entry["name"]) not in present
            ],
            "recipe": data,
        }

    async def add_recipe_to_shoppinglist(
        self,
        shoppinglist_id: int,
        recipe_id: int,
        recipe: dict | None = None,
        servings: int | None = None,
    ) -> int:
        """Put all ingredients of a recipe on a list; return how many.

        Uses ``POST /api/shoppinglist/<id>/recipeitems``, the only call that
        merges amounts with entries already on the list. ``recipe`` is the
        recipe as KitchenOwl just returned it; without it, it is read. Each
        amount text is scaled to ``servings`` (see :func:`shopping_items`);
        the recipe itself is not changed.
        """
        if recipe is None:
            recipe = await self.get_recipe(recipe_id)
        items = [item for item, _scaled in shopping_items(recipe, servings)]
        if not items:
            return 0
        path = f"/api/shoppinglist/{int(shoppinglist_id)}/recipeitems"
        await self._request("POST", path, json={"items": items})
        return len(items)

    # --------------------------------------------- own recipes (1.0.0, stage 2)

    async def upload_photo(self, content: bytes) -> str:
        """Upload a photo and return its file name in KitchenOwl.

        ``POST /api/upload``, multipart with the field ``file``. The photo is
        always sent as ``foto.jpg`` with ``image/jpeg``: EatFresh wrote it as
        a new JPEG before. KitchenOwl checks only the ending of the name,
        never the content (measured 1.12.2026), and answers HTTP 200 with
        ``{"msg": …}`` when something is missing; only an answer with a
        plain ``filename`` counts. Nothing is ever deleted: KitchenOwl has
        no call for it, and removes files no recipe uses by itself.
        """
        form = aiohttp.FormData()
        form.add_field("file", content, filename="foto.jpg", content_type="image/jpeg")
        path = "/api/upload"
        data = await self._request("POST", path, data=form)
        filename = data.get("filename") if isinstance(data, dict) else None
        if (
            not isinstance(filename, str)
            or not filename
            or "/" in filename
            or "\\" in filename
            or ".." in filename
        ):
            raise KitchenOwlError(f"KitchenOwl did not store the photo ({path})")
        return filename

    async def update_recipe(self, recipe_id: int, fields: Mapping[str, Any]) -> dict:
        """Change fields of a recipe (``POST /api/recipe/<id>``); return the answer.

        Only ``name``, ``description``, ``yields``, ``time``, ``photo``
        (a file name, ``""`` removes it), ``items`` and ``tags`` may be sent,
        never null; each item has exactly ``name``, ``description`` and
        ``optional`` (true or false). Anything else stops the write before a
        request. KitchenOwl changes only what is sent and answers with the
        full recipe (measured 1.12.2026). An HTTP 500 may leave a part
        written. A 403 for a write with a photo means the photo file belongs
        to another user: :class:`PhotoRefused` (a KitchenOwl error, not a
        missing recipe); nothing was written then.
        """
        body = _edit_body(fields)
        path = f"/api/recipe/{int(recipe_id)}"
        self.forget_recipes()
        self._mark_written(recipe_id)
        try:
            data = self._expect(
                await self._request("POST", path, json=body), dict, path
            )
        except RecipeNotFound as err:
            if "photo" in body:
                raise PhotoRefused(f"KitchenOwl refused the photo ({path})") from err
            raise
        finally:
            self._mark_written(recipe_id)
            self.forget_recipes()
        self._notify(self.on_recipe, data)
        return data

    async def create_own_recipe(
        self, household_id: int, fields: Mapping[str, Any]
    ) -> dict:
        """Create a recipe without a web page; return KitchenOwl's answer.

        ``POST /api/household/<id>/recipe`` without ``source``. ``name`` and
        ``description`` are required (without ``description`` KitchenOwl
        answers 500 and creates nothing); ``photo`` is a file name from
        :meth:`upload_photo`. Same checks as :meth:`update_recipe`.
        """
        body = _edit_body(fields)
        if not isinstance(body.get("name"), str) or not body["name"].strip():
            raise KitchenOwlError("Recipe has no title")
        body.setdefault("description", "")
        path = f"/api/household/{int(household_id)}/recipe"
        self.forget_recipes(household_id)
        try:
            data = self._expect(
                await self._request("POST", path, json=body), dict, path
            )
        finally:
            self.forget_recipes(household_id)
        try:
            recipe_id = int(data["id"])
        except (KeyError, TypeError, ValueError) as err:
            raise KitchenOwlError("KitchenOwl did not return a recipe id") from err
        created_at = recipe_created_at(data.get("created_at"))
        self._created_at = {} if created_at is None else {recipe_id: created_at}
        return data

    async def fetch_photo(self, filename: str) -> tuple[bytes, str]:
        """Return a recipe photo as (content, content type)."""
        if not filename or "/" in filename or "\\" in filename or ".." in filename:
            raise KitchenOwlError("Invalid photo file name")
        path = f"/api/upload/{quote(filename, safe='')}"
        content, content_type = await self._request("GET", path, raw=True)
        return content, content_type
