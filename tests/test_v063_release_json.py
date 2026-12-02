"""0.6.3: release.json matches manifest.json, const.py and CHANGELOG.md."""

from __future__ import annotations

import json
import re
from datetime import date
from pathlib import Path

from custom_components.eatfresh.const import (
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
    VERSION,
)

ROOT = Path(__file__).resolve().parent.parent
RELEASE = json.loads((ROOT / "release.json").read_text(encoding="utf-8"))
MANIFEST = json.loads(
    (ROOT / "custom_components" / "eatfresh" / "manifest.json").read_text(
        encoding="utf-8"
    )
)

FIELDS: dict[str, type] = {
    "version": str,
    "date": str,
    "surface_only": bool,
    "core_changed": bool,
    "storage_version": str,
    "storage_changed": bool,
    "new_requirements": list,
    "new_outbound_hosts": list,
    "new_services": list,
    "new_ws_commands": list,
    "new_entities": list,
    "kitchenowl_rights_changed": bool,
    "summary": str,
}

# 1.0.0: origin and SHA-256 of the shipped font files (checked in test_v100_fonts.py).
OPTIONAL_FIELDS: dict[str, type] = {"fonts": dict}


def test_fields_and_types() -> None:
    assert set(FIELDS) <= set(RELEASE) <= set(FIELDS) | set(OPTIONAL_FIELDS)
    for key, kind in OPTIONAL_FIELDS.items():
        if key in RELEASE:
            assert isinstance(RELEASE[key], kind), key
    for key, kind in FIELDS.items():
        assert isinstance(RELEASE[key], kind), key
    # 1.0.0: a working branch carries ".devN" (never tagged or released).
    assert re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:\.dev[0-9]+)?", RELEASE["version"])
    date.fromisoformat(RELEASE["date"])
    assert RELEASE["summary"].strip()
    for key, kind in FIELDS.items():
        if kind is list:
            assert all(isinstance(item, str) for item in RELEASE[key]), key


def test_version_matches_manifest_and_const() -> None:
    assert RELEASE["version"] == MANIFEST["version"] == VERSION


def test_storage_version_matches_const() -> None:
    assert RELEASE["storage_version"] == f"{STORAGE_VERSION}.{STORAGE_MINOR_VERSION}"


def test_changelog_has_section() -> None:
    changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    pattern = rf"^## {re.escape(RELEASE['version'])}(?:\s|$)"
    assert re.search(pattern, changelog, re.M)
