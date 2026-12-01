"""Decide whether the required checks of a commit are green.

Reads a JSON list of GitHub check runs (as in ``check_runs`` of
``GET /repos/{repo}/commits/{sha}/check-runs``) from stdin and prints one of:

- ``ok``: every required name has runs, none of them is queued or running,
  and the newest run of each name (by ``started_at``, then highest ``id``)
  succeeded;
- ``wait``: a required name has no run yet, or one of its runs is not done;
- ``fail: <name>``: all runs of that name are done and the newest one did not
  succeed (failure, cancelled, skipped, timed out, ...).

An older failed run that was re-run and then succeeded does not block.
Runs with other names (for example this release workflow) are ignored.
"""

from __future__ import annotations

import json
import sys
from typing import Any

REQUIRED = ("pytest", "panel", "hassfest", "hacs")


def state(runs: list[dict[str, Any]], required: tuple[str, ...] = REQUIRED) -> str:
    """Return ``ok``, ``wait`` or ``fail: <name>`` for the given check runs."""
    waiting = False
    for name in required:
        mine = [run for run in runs if run.get("name") == name]
        if not mine:
            waiting = True
            continue
        if any(run.get("status") != "completed" for run in mine):
            waiting = True
            continue
        newest = max(
            mine, key=lambda run: (run.get("started_at") or "", run.get("id") or 0)
        )
        if newest.get("conclusion") != "success":
            return f"fail: {name}"
    return "wait" if waiting else "ok"


def main() -> int:
    """Read the runs from stdin and print the state."""
    runs = json.load(sys.stdin)
    if not isinstance(runs, list):
        print("expected a JSON list of check runs", file=sys.stderr)
        return 2
    print(state(runs))
    return 0


if __name__ == "__main__":
    sys.exit(main())
