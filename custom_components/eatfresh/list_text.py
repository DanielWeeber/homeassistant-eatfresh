"""Reading a free entry of the shopping list (1.0.0, stage 3).

Pure Python, no Home Assistant imports. :func:`parse_list_text` splits a
typed line such as "Milch 2 l" into a name and an amount text in the form
KitchenOwl adds up (``2l``), so a free entry sums with the ingredients of
recipes. :func:`normalize_amount` does the same for an amount text alone.

Rules on top of :func:`.ingredients.parse_ingredient`:

- R1: a text that ends in a number and an optional known unit, with at
  least one letter before it, has its amount at the end ("Milch 2 l",
  "Eier 10", "Milch, 2 l"). "Type <number>" and "Typ <number>" stay in
  the name ("Mehl Type 405"), in any case.
- R2: ``2x``, ``2 x``, ``x2`` and ``2×`` at the start or the end are a
  count of pieces.
- R3: letters stuck to a number that are no known unit make the whole
  text a name ("7up").
- R4: a range ("2-3", "2 bis 3") counts as its larger number (better one
  too many than one too few).

The name stays as typed: no singular, no capitals, "Salz und Pfeffer"
stays one entry. Only white space is tidied.
"""

from __future__ import annotations

import re

from .ingredients import (
    _AMOUNT_RE,
    _QUANTITY,
    _RANGE_SEP,
    _UNIT_LOOKUP,
    _quantity_value,
    parse_ingredient,
)
from .kitchenowl import MAX_ITEM_NAME, item_description
from .models import Ingredient

# Limits of a free entry (after tidying white space).
MAX_LIST_TEXT = 120
MAX_LIST_AMOUNT = 60

# Control characters, line or paragraph separators and the zero width space
# count as spaces.
_CONTROL = re.compile(r"[\x00-\x1f\x7f-\x9f\u2028\u2029\u200b]")
# Invisible signs without any meaning in a name are dropped.
_INVISIBLE = re.compile(r"[\ufeff\u2060]")
_SPACE = re.compile(r"\s+")
_LETTER = re.compile(r"[^\W\d_]")
_TIMES = r"[x×X]"
# R2: a count of pieces at the start or at the end.
_COUNT_START = re.compile(
    rf"^(?:(\d{{1,4}})\s*{_TIMES}|{_TIMES}\s*(\d{{1,4}}))\s+(.+)$"
)
_COUNT_END = re.compile(
    rf"^(.+?)[\s,]+(?:(\d{{1,4}})\s*{_TIMES}|{_TIMES}\s*(\d{{1,4}}))$"
)
# An amount (a quantity or a range of two) and an optional unit word.
_AMOUNT = rf"(?P<first>{_QUANTITY})(?:{_RANGE_SEP}(?P<second>{_QUANTITY}))?"
_UNIT_WORD = r"(?P<unit>[^\W\d_]+\.?)"
# R1: the amount at the end, after a space or a comma. A comma between two
# digits is a decimal comma ("6x1,5l"), never a separator.
_END_SEP = r"(?:\s*(?:(?<!\d),|,(?!\d))\s*|\s+)"
_AMOUNT_END = re.compile(rf"^(?P<name>.*?){_END_SEP}{_AMOUNT}\s*{_UNIT_WORD}?$")
# R1 exception: a grade of flour ("Mehl Type 405", "Mehl-Type 405") is part
# of the name; with a unit after the number it is an amount ("Typ 500 g").
_GRADE_WORD = re.compile(r"(?:^|[\s,-])type?$", re.IGNORECASE)
# A whole amount text: number, optional range, optional unit.
_AMOUNT_ONLY = re.compile(rf"^{_AMOUNT}\s*{_UNIT_WORD}?$")
# Units of measure that are never the name of an entry ("2 l").
_MEASURES = frozenset({"g", "kg", "mg", "ml", "cl", "dl", "l", "EL", "TL"})
# R3: a number with letters stuck to it.
_STUCK = re.compile(r"^(?:\d+(?:[.,]\d+)?)([^\W\d_]+\.?)")
# A count of pieces alone ("2x", "x2"): no name.
_COUNT_ONLY = re.compile(rf"^(?:\d{{1,4}}\s*{_TIMES}|{_TIMES}\s*\d{{1,4}})$")


def clean_list_text(text: str) -> str:
    """Return a typed text as it is read: one line, single spaces, trimmed."""
    text = _INVISIBLE.sub("", str(text))
    return _SPACE.sub(" ", _CONTROL.sub(" ", text)).strip()


def _unit_of(word: str | None) -> str | None:
    """Return the canonical spelling of a known unit word, else None."""
    if not word:
        return None
    return _UNIT_LOOKUP.get(word.rstrip(".").lower())


def _larger(first: str, second: str | None) -> float:
    """R4: the larger number of a range, or the number."""
    value = _quantity_value(first)
    if second:
        value = max(value, _quantity_value(second))
    return round(value, 4)


def _description(
    amount: float | None, unit: str | None, note: str | None = None
) -> str:
    """Return the amount text in KitchenOwl's form (see ``item_description``)."""
    return item_description(Ingredient(name="x", amount=amount, unit=unit, note=note))


def _count(text: str) -> tuple[str, str] | None:
    """R2: ``2x Milch``, ``x2 Milch``, ``Milch 2x``, ``Milch x2``."""
    if match := _COUNT_START.match(text):
        number = match.group(1) or match.group(2)
        name = match.group(3).strip(" ,")
    elif match := _COUNT_END.match(text):
        number = match.group(2) or match.group(3)
        name = match.group(1).strip(" ,")
    else:
        return None
    if not _LETTER.search(name) or int(number) < 1:
        return None
    return name, _description(float(number), None)


def _amount_at_end(text: str) -> tuple[str, str] | None:
    """R1 (with R4): the amount and an optional known unit at the end."""
    match = _AMOUNT_END.match(text)
    if match is None:
        return None
    name = match.group("name").strip(" ,")
    word = match.group("unit")
    if not _LETTER.search(name) or (not word and _GRADE_WORD.search(name)):
        return None
    unit = _unit_of(word)
    if word and unit is None:
        return None
    amount = _larger(match.group("first"), match.group("second"))
    if amount <= 0:
        return None
    return name, _description(amount, unit)


def _amount_at_start(text: str) -> tuple[str, str] | None:
    """The amount at the start, read like an ingredient line (with R3, R4)."""
    stuck = _STUCK.match(text)
    if stuck is not None and _unit_of(stuck.group(1)) is None:
        return None  # R3: "7up" is a name
    ingredient = parse_ingredient(text)
    if ingredient.amount is None:
        return None
    match = _AMOUNT_RE.match(text)
    amount = ingredient.amount
    if match is not None and match.group("second"):
        amount = _larger(match.group("first"), match.group("second"))
    description = _description(amount, ingredient.unit, ingredient.note)
    return ingredient.name, description


def parse_list_text(text: str) -> tuple[str, str]:
    """Return ``(name, description)`` of a typed entry of the shopping list.

    ``description`` is the amount text in KitchenOwl's form (``2l``,
    ``500g``, ``1 Pck.``, ``3``) or ``""``. The name may come back empty
    ("2", "2x", "2 2": a name needs a letter): the caller refuses that.
    Lengths are the caller's business.
    """
    clean = clean_list_text(text)
    if not clean:
        return "", ""
    if _COUNT_ONLY.match(clean):
        return "", ""  # "2x": a count alone has no name
    for reader in (_count, _amount_at_start, _amount_at_end):
        found = reader(clean)
        if found is not None:
            name, description = found
            name = clean_list_text(name)
            if _unit_of(name) in _MEASURES or not _LETTER.search(name):
                # "2 l": a unit is no name; "2 2": a name needs a letter.
                return "", description
            return name, description
    if not _LETTER.search(clean):
        return "", ""  # only a number or signs: no name
    return clean, ""


def normalize_amount(text: str) -> str:
    """Return an amount text as EatFresh writes it to the list.

    A text that is only a number (or a range) with an optional known unit is
    written in KitchenOwl's form, so it adds up ("3 l" -> "3l", "2
    Päckchen" -> "2 Pck."); anything else stays as typed, with single
    spaces ("etwas", "2 große"). Empty stays empty.
    """
    clean = clean_list_text(text)
    match = _AMOUNT_ONLY.match(clean)
    if match is None:
        return clean
    word = match.group("unit")
    unit = _unit_of(word)
    if word and unit is None:
        return clean
    amount = _larger(match.group("first"), match.group("second"))
    if amount <= 0:
        return clean
    return _description(amount, unit)


def check_name(name: str) -> bool:
    """True for a name KitchenOwl keeps as it is (1 to 128 characters)."""
    return 0 < len(name) <= MAX_ITEM_NAME
