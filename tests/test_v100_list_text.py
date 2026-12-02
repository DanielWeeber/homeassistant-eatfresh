"""1.0.0, stage 3: reading a typed entry of the shopping list (pure)."""

from __future__ import annotations

import pytest

from custom_components.eatfresh.list_text import (
    MAX_LIST_AMOUNT,
    MAX_LIST_TEXT,
    check_name,
    clean_list_text,
    normalize_amount,
    parse_list_text,
)

# Every row of the table of the contract: text -> (name, amount text).
TABLE = [
    ("2 l Milch", ("Milch", "2l")),
    ("Milch 2 l", ("Milch", "2l")),  # R1: the amount at the end
    ("3 Bananen", ("Bananen", "3")),  # the name as typed, no singular
    ("Klopapier", ("Klopapier", "")),
    ("500g Hack", ("Hack", "500g")),
    ("1 Packung Nudeln", ("Nudeln", "1 Pck.")),
    ("½ l Sahne", ("Sahne", "0.5l")),
    ("Tomaten 500g", ("Tomaten", "500g")),  # R1
    ("Eier 10", ("Eier", "10")),  # R1
    ("Zewa 2 Pck", ("Zewa", "2 Pck.")),  # R1
    ("Milch, 2 l", ("Milch", "2l")),  # R1 with a comma before
    ("2x Milch", ("Milch", "2")),  # R2
    ("Milch x2", ("Milch", "2")),  # R2
    ("7up", ("7up", "")),  # R3
    ("2-3 Äpfel", ("Äpfel", "3")),  # R4: the larger number
    ("4 Joghurt (Natur)", ("Joghurt", "4, (Natur)")),  # the note as its own part
]


@pytest.mark.parametrize(("text", "expected"), TABLE)
def test_table_of_the_contract(text: str, expected: tuple[str, str]) -> None:
    assert parse_list_text(text) == expected


def test_a_number_alone_has_no_name() -> None:
    # "2" -> invalid_text in the core (no name).
    name, _description = parse_list_text("2")
    assert name == ""
    assert not check_name(name)


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("2 x Milch", ("Milch", "2")),
        ("2× Milch", ("Milch", "2")),
        ("Milch 2x", ("Milch", "2")),
        ("Milch 2 x", ("Milch", "2")),
        ("Äpfel 2-3", ("Äpfel", "3")),
        ("2 bis 3 Äpfel", ("Äpfel", "3")),
        ("Cola 1,5 l", ("Cola", "1.5l")),
        ("Salz und Pfeffer", ("Salz und Pfeffer", "")),
        ("Vitamin B12", ("Vitamin B12", "")),
        ("7up 2", ("7up", "2")),
        ("2 große Zwiebeln", ("große Zwiebeln", "2")),
        ("Pizza 4 Käse", ("Pizza 4 Käse", "")),  # no amount at the end
    ],
)
def test_more_rules(text: str, expected: tuple[str, str]) -> None:
    assert parse_list_text(text) == expected


def test_a_unit_alone_is_no_name() -> None:
    assert parse_list_text("2 l")[0] == ""
    assert parse_list_text("500 g")[0] == ""


@pytest.mark.parametrize("text", ["", "   ", "\t\n", "\x00\x07", " "])
def test_only_spaces_or_control_signs(text: str) -> None:
    assert clean_list_text(text) == ""
    assert parse_list_text(text) == ("", "")


def test_control_signs_count_as_spaces() -> None:
    assert parse_list_text("Milch\x00 2\tl") == ("Milch", "2l")
    assert parse_list_text("  Milch   Bio  ") == ("Milch Bio", "")
    assert clean_list_text("a\r\nb") == "a b"


def test_lengths_120_and_121() -> None:
    # The core refuses more than 120 signs after tidying; the reader itself
    # keeps the name as typed.
    assert MAX_LIST_TEXT == 120
    text = "a" * 120
    assert len(clean_list_text(text)) == 120
    assert parse_list_text(text) == (text, "")
    assert len(clean_list_text("a" * 121)) == 121
    assert len(clean_list_text("  " + "a" * 120 + "  ")) == 120


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("3 l", "3l"),
        ("2 Päckchen", "2 Pck."),
        ("500 g", "500g"),
        ("1,5 kg", "1.5kg"),
        ("4", "4"),
        ("  4   ", "4"),
        ("2-3", "3"),
        ("etwas", "etwas"),
        ("2 große", "2 große"),
        ("2  große", "2 große"),
        ("", ""),
        ("x2", "x2"),
    ],
)
def test_normalize_amount(text: str, expected: str) -> None:
    assert normalize_amount(text) == expected


def test_amount_limit() -> None:
    assert MAX_LIST_AMOUNT == 60


@pytest.mark.parametrize("text", ["2 2", "1,5 2", "2x", "x2", "2 x", "2×", "3 X"])
def test_a_name_needs_a_letter(text: str) -> None:
    # Review of the core (K1): a count or a number alone is no name.
    name, _description = parse_list_text(text)
    assert name == ""
    assert not check_name(name)


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        # A comma between two digits is a decimal comma, never a separator.
        ("Wasser 6x1,5l", ("Wasser 6x1,5l", "")),
        ("Bier 6x0,5l", ("Bier 6x0,5l", "")),
        ("Milch,2l", ("Milch", "2l")),
        ("Milch , 2 l", ("Milch", "2l")),
        ("Milch, 1,5 l", ("Milch", "1.5l")),
    ],
)
def test_a_comma_between_digits_is_no_separator(
    text: str, expected: tuple[str, str]
) -> None:
    assert parse_list_text(text) == expected


def test_signs_without_width() -> None:
    # A zero width space counts as a space; a byte order mark or a word
    # joiner is dropped (both are invisible).
    assert parse_list_text("Milch\u200b2l") == ("Milch", "2l")
    assert parse_list_text("\ufeffMilch\u2060") == ("Milch", "")
    assert clean_list_text("\u200b\ufeff") == ""


def test_check_name() -> None:
    assert check_name("a")
    assert check_name("a" * 128)
    assert not check_name("a" * 129)
    assert not check_name("")


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        # "Type <number>" and "Typ <number>" are part of the name, never an
        # amount (any case).
        ("Mehl Type 405", ("Mehl Type 405", "")),
        ("Roggenmehl Typ 1150", ("Roggenmehl Typ 1150", "")),
        ("mehl TYPE 550", ("mehl TYPE 550", "")),
        ("Weizenmehl typ 405", ("Weizenmehl typ 405", "")),
        # An amount around it still reads as the amount.
        ("Mehl Type 405 1 kg", ("Mehl Type 405", "1kg")),
        ("1 kg Mehl Type 405", ("Mehl Type 405", "1kg")),
        ("Mehl Type 405, 2 kg", ("Mehl Type 405", "2kg")),
        ("2x Mehl Type 405", ("Mehl Type 405", "2")),
        ("Mehl Type 405 2x", ("Mehl Type 405", "2")),
        # Other words before a number keep R1.
        ("Mehl 405", ("Mehl", "405")),
        ("Typen 3", ("Typen", "3")),
        ("Prototyp 3", ("Prototyp", "3")),
        # A hyphen before the word counts like a space.
        ("Mehl-Type 405", ("Mehl-Type 405", "")),
        ("Roggenmehl-Typ 1150", ("Roggenmehl-Typ 1150", "")),
        # A unit after the number makes it an amount, not a grade.
        ("Kaffee Typ 500 g", ("Kaffee Typ", "500g")),
        ("Mehl Typ, 2 kg", ("Mehl Typ", "2kg")),
    ],
)
def test_type_and_a_number_stay_in_the_name(
    text: str, expected: tuple[str, str]
) -> None:
    assert parse_list_text(text) == expected
