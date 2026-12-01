"""Print the section of one version from CHANGELOG.md (release notes).

Usage: python release_notes.py VERSION [CHANGELOG]

The section starts at the heading ``## VERSION`` (followed by a space or
the end of the line) and ends before the next ``## `` heading. Exit code 1
when the section is missing or empty.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

VERSION_RE = re.compile(r"^[0-9]+\.[0-9]+\.[0-9]+$")


def section(text: str, version: str) -> str:
    """Return the body of the section ``## version``, stripped, or ``""``."""
    heading = re.compile(rf"^## {re.escape(version)}(?:\s|$)")
    lines = text.splitlines()
    for start, line in enumerate(lines):
        if heading.match(line):
            body: list[str] = []
            for following in lines[start + 1 :]:
                if following.startswith("## "):
                    break
                body.append(following)
            return "\n".join(body).strip()
    return ""


def main(argv: list[str]) -> int:
    """Print the section; return the exit code."""
    if len(argv) not in (2, 3) or not VERSION_RE.match(argv[1]):
        print("usage: release_notes.py X.Y.Z [CHANGELOG.md]", file=sys.stderr)
        return 2
    path = Path(argv[2] if len(argv) == 3 else "CHANGELOG.md")
    notes = section(path.read_text(encoding="utf-8"), argv[1])
    if not notes:
        print(f"no section '## {argv[1]}' with text in {path}", file=sys.stderr)
        return 1
    print(notes)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
