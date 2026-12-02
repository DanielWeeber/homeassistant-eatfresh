"""1.0.0: one rule for the address of a recipe page, in the core and in the panel.

The panel compares addresses with its own copy of ``normalize_source``
(frontend/src/ui/app/source.ts, ``sameSource``). Both read the examples in
tests/fixtures/source_examples.json: this test holds the core to them, the
browser check of the panel holds ``sameSource`` to the same list.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from custom_components.eatfresh.kitchenowl import normalize_source

ROOT = Path(__file__).resolve().parent.parent
EXAMPLES = json.loads(
    (ROOT / "tests" / "fixtures" / "source_examples.json").read_text(encoding="utf-8")
)["examples"]
PANEL_RULE = ROOT / "frontend" / "src" / "ui" / "app" / "source.ts"


@pytest.mark.parametrize(
    ("url", "normalized"), [(e["url"], e["normalized"]) for e in EXAMPLES]
)
def test_core_gives_the_form_of_the_examples(url: str, normalized: str) -> None:
    assert normalize_source(url) == normalized


def test_examples_cover_each_part_of_the_rule() -> None:
    urls = [e["url"] for e in EXAMPLES]
    forms = {e["normalized"] for e in EXAMPLES}
    assert len(urls) == len(set(urls))
    # Scheme, www, port, user, case, slash, amp, encoding, fragment, tracking, order.
    for needle in ("http://", "www.", ":443", ":80", "@", "HTTPS", "//doppelt", "/amp", "%C3%BC", "#", "utm_", "fbclid", "&b=1"):
        assert any(needle in url for url in urls), needle
    # Several spellings fall together, and a parameter that names a recipe keeps it apart.
    assert len(forms) < len(urls)
    assert "example.com/r?p=123" in forms


def test_panel_rule_has_the_tracking_list_of_the_core() -> None:
    source = PANEL_RULE.read_text(encoding="utf-8")
    from custom_components.eatfresh import kitchenowl

    for name in kitchenowl._TRACKING_PARAMS:
        assert f'"{name}"' in source, name
    for prefix in kitchenowl._TRACKING_PREFIXES:
        assert f'"{prefix}"' in source, prefix
