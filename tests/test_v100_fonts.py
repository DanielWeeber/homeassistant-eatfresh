"""1.0.0: the font files match the SHA-256 and origin recorded in release.json."""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = ROOT / "custom_components" / "eatfresh"
FONTS = PACKAGE / "frontend" / "fonts"
RELEASE = json.loads((ROOT / "release.json").read_text(encoding="utf-8"))
SHIPPED = {"archivo-latin.woff2", "archivo-latin-ext.woff2", "OFL.txt"}


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def test_fonts_section_lists_the_three_files() -> None:
    files = RELEASE["fonts"]["files"]
    assert {Path(name).name for name in files} == SHIPPED
    for name in files:
        # Each file lies inside the integration package, so HACS installs it.
        assert (ROOT / name).resolve().parent == FONTS.resolve(), name


def test_sha256_matches_the_files() -> None:
    for name, digest in RELEASE["fonts"]["files"].items():
        path = ROOT / name
        assert path.is_file(), name
        assert _sha256(path) == digest, name


def test_no_other_files_in_the_font_folder() -> None:
    assert {p.name for p in FONTS.iterdir() if p.is_file()} == SHIPPED


def test_origin_and_command_are_recorded() -> None:
    fonts = RELEASE["fonts"]
    origin = fonts["origin"]
    assert origin["url"] == "https://github.com/Omnibus-Type/Archivo"
    assert re.fullmatch(r"[0-9a-f]{40}", origin["ref"])
    assert re.fullmatch(r"[0-9a-f]{64}", origin["sha256"])
    assert origin["version"]
    assert origin["license_sha256"] == _sha256(FONTS / "OFL.txt")
    assert fonts["subset"] is True
    assert fonts["tools"]["fonttools"] and fonts["tools"]["brotli"]
    assert fonts["command"].count("pyftsubset") == 1
    assert "--no-recalc-timestamp" in fonts["command"]
    assert set(fonts["unicodes"]) == SHIPPED - {"OFL.txt"}


def test_woff2_files_are_woff2() -> None:
    for name in ("archivo-latin.woff2", "archivo-latin-ext.woff2"):
        assert (FONTS / name).read_bytes()[:4] == b"wOF2", name
