"""1.0.0: both copies of THIRD_PARTY_NOTICES.md say the same.

The README links the copy in the root folder; the copy next to the built
files ships with the integration. Both describe what the two built files
contain, so they must not drift apart.
"""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ROOT_NOTICES = ROOT / "THIRD_PARTY_NOTICES.md"
SHIPPED_NOTICES = (
    ROOT / "custom_components" / "eatfresh" / "frontend" / "THIRD_PARTY_NOTICES.md"
)


def _text(path: Path) -> str:
    return path.read_text(encoding="utf-8").replace("\r\n", "\n")


def test_both_copies_are_the_same() -> None:
    assert _text(ROOT_NOTICES) == _text(SHIPPED_NOTICES)


def test_notices_name_exactly_the_two_built_files() -> None:
    text = _text(ROOT_NOTICES)
    built = sorted(
        path.name
        for path in (ROOT / "custom_components" / "eatfresh" / "frontend").glob("*.js")
    )
    assert built == ["eatfresh-cards.js", "eatfresh-panel.js"]
    for name in built:
        assert f"custom_components/eatfresh/frontend/{name}" in text, name
    assert "eatfresh-app.js" not in text
