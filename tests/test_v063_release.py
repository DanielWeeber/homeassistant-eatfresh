"""0.6.3: release notes script and the release workflow."""

from __future__ import annotations

import importlib.util
import io
import json
import re
from pathlib import Path
from types import ModuleType
from typing import Any

import pytest
import yaml

ROOT = Path(__file__).resolve().parent.parent
WORKFLOWS = ROOT / ".github" / "workflows"
SCRIPT = ROOT / ".github" / "scripts" / "release_notes.py"
CHECKS = ROOT / ".github" / "scripts" / "checks_state.py"

CHANGELOG = """# Changelog

## 0.6.10 (2026-12-20)

- Ten.

## 0.6.2 (2026-11-30)

- Two, first line.
- Two, second line.

## 0.6.1 (2026-11-30)

- One.

## 0.6.0 (2026-11-30)

## 0.5.0 (2026-11-25)

- Last section.
"""


def load_script(path: Path = SCRIPT) -> ModuleType:
    spec = importlib.util.spec_from_file_location(path.stem, path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture(name="notes")
def notes_fixture() -> ModuleType:
    return load_script()


@pytest.fixture(name="changelog")
def changelog_fixture(tmp_path: Path) -> Path:
    path = tmp_path / "CHANGELOG.md"
    path.write_text(CHANGELOG, encoding="utf-8")
    return path


def test_section_found(notes: ModuleType) -> None:
    assert notes.section(CHANGELOG, "0.6.2") == (
        "- Two, first line.\n- Two, second line."
    )


def test_last_section(notes: ModuleType) -> None:
    assert notes.section(CHANGELOG, "0.5.0") == "- Last section."


def test_missing_and_empty_section(notes: ModuleType) -> None:
    assert notes.section(CHANGELOG, "0.4.0") == ""
    assert notes.section(CHANGELOG, "0.6.0") == ""


def test_version_inside_another(notes: ModuleType) -> None:
    assert notes.section(CHANGELOG, "0.6.1") == "- One."
    assert notes.section(CHANGELOG, "0.6.10") == "- Ten."
    assert notes.section(CHANGELOG, "0.6.") == ""
    assert notes.section(CHANGELOG, "0.6") == ""


def test_main_exit_codes(
    notes: ModuleType, changelog: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    assert notes.main(["x", "0.6.1", str(changelog)]) == 0
    assert capsys.readouterr().out == "- One.\n"
    assert notes.main(["x", "0.4.0", str(changelog)]) == 1
    assert notes.main(["x", "0.6.0", str(changelog)]) == 1
    assert notes.main(["x", "v0.6.1", str(changelog)]) == 2
    assert notes.main(["x"]) == 2


def test_real_changelog_has_sections(notes: ModuleType) -> None:
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    assert notes.section(text, "0.6.2").startswith("- Week plan: a note per day.")


def load_workflow(path: Path) -> dict[Any, Any]:
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    assert isinstance(data, dict), path.name
    return data


def all_steps(workflow: dict[Any, Any]) -> list[dict[str, Any]]:
    return [step for job in workflow["jobs"].values() for step in job.get("steps", [])]


def test_all_workflows_load_and_pin_actions() -> None:
    files = sorted(WORKFLOWS.glob("*.y*ml"))
    assert {path.name for path in files} >= {
        "hacs.yaml",
        "hassfest.yaml",
        "release.yaml",
        "tests.yaml",
    }
    for path in files:
        for step in all_steps(load_workflow(path)):
            if "uses" in step:
                assert re.fullmatch(r"[\w.-]+/[\w./-]+@[0-9a-f]{40}", step["uses"]), (
                    path.name,
                    step["uses"],
                )


def test_release_workflow() -> None:
    workflow = load_workflow(WORKFLOWS / "release.yaml")
    # PyYAML reads the key "on" as True.
    triggers = workflow.get("on", workflow.get(True))
    assert set(triggers) == {"push", "workflow_dispatch"}
    assert triggers["push"] == {"tags": ["v*.*.*"]}
    assert triggers["workflow_dispatch"]["inputs"]["tag"]["required"] is True
    assert workflow["permissions"] == {"contents": "write", "checks": "read"}
    for job in workflow["jobs"].values():
        assert "permissions" not in job
    assert "concurrency" in workflow
    steps = all_steps(workflow)
    assert any("uses" in step for step in steps)
    for step in steps:
        run = step.get("run", "")
        assert "${{" not in run, step.get("name")
    text = (WORKFLOWS / "release.yaml").read_text(encoding="utf-8")
    assert r"^v[0-9]+\.[0-9]+\.[0-9]+$" in text
    for name in ("pytest", "panel", "hassfest", "hacs"):
        assert name in text
    assert "merge-base --is-ancestor" in text
    assert "git fetch --quiet origin main" in text
    assert "5 * 60" in text
    assert "::error::Tag commit" in text
    assert "--json isDraft,isPrerelease" in text
    assert "release not found" in text
    assert "draft or pre-release" in text
    assert "sleep 90" in text
    assert "40 * 60" in text
    assert "checks_state.py" in text
    assert "re-run it" in text and "workflow_dispatch" in text.split("on:")[0]
    names = [step.get("name") for step in steps]
    existing = names.index("Release exists already")
    for later in (
        "Release notes from CHANGELOG.md",
        "Wait for green checks",
        "Publish the release",
    ):
        assert names.index(later) > existing
        step = steps[names.index(later)]
        assert step["if"] == "steps.existing.outputs.exists == 'false'"
    assert "--verify-tag" in text
    assert "--draft" not in text
    assert "--prerelease" not in text


def test_check_names_stay() -> None:
    """The release waits for these job names; renaming them breaks it."""
    tests = load_workflow(WORKFLOWS / "tests.yaml")["jobs"]
    assert {"pytest", "panel"} <= set(tests)
    assert all("name" not in tests[job] for job in ("pytest", "panel"))
    for file, job in (("hassfest.yaml", "hassfest"), ("hacs.yaml", "hacs")):
        jobs = load_workflow(WORKFLOWS / file)["jobs"]
        assert job in jobs
        assert "name" not in jobs[job]


def test_panel_node_version_from_nvmrc() -> None:
    assert (ROOT / "frontend" / ".nvmrc").read_text().strip() == "24"
    panel = load_workflow(WORKFLOWS / "tests.yaml")["jobs"]["panel"]
    node = next(s for s in panel["steps"] if "setup-node" in s.get("uses", ""))
    assert node["with"]["node-version-file"] == "frontend/.nvmrc"
    assert "node-version" not in node["with"]


def test_pyproject_version_fixed() -> None:
    text = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    assert re.search(r'^version = "0"$', text, re.M)


def run(name: str, status: str, conclusion: str | None, started: str, rid: int):
    return {
        "name": name,
        "status": status,
        "conclusion": conclusion,
        "started_at": started,
        "id": rid,
    }


def green(started: str = "2026-12-01T10:00:00Z", first_id: int = 1) -> list:
    return [
        run(name, "completed", "success", started, first_id + i)
        for i, name in enumerate(("pytest", "panel", "hassfest", "hacs"))
    ]


@pytest.fixture(name="checks")
def checks_fixture() -> ModuleType:
    return load_script(CHECKS)


def test_checks_two_sets_green(checks: ModuleType) -> None:
    runs = green() + green("2026-12-01T10:05:00Z", 10)
    assert checks.state(runs) == "ok"


def test_checks_name_missing(checks: ModuleType) -> None:
    runs = [r for r in green() if r["name"] != "hacs"]
    assert checks.state(runs) == "wait"
    assert checks.state([]) == "wait"


def test_checks_run_in_progress(checks: ModuleType) -> None:
    runs = green() + [run("pytest", "in_progress", None, "2026-12-01T10:05:00Z", 9)]
    assert checks.state(runs) == "wait"
    runs = green() + [run("panel", "queued", None, "", 9)]
    assert checks.state(runs) == "wait"


def test_checks_old_failure_newer_success(checks: ModuleType) -> None:
    runs = green("2026-12-01T10:05:00Z", 10) + [
        run("hassfest", "completed", "failure", "2026-12-01T04:00:00Z", 3)
    ]
    assert checks.state(runs) == "ok"


def test_checks_newer_failure(checks: ModuleType) -> None:
    runs = green() + [run("hacs", "completed", "failure", "2026-12-01T10:05:00Z", 9)]
    assert checks.state(runs) == "fail: hacs"


def test_checks_same_start_highest_id_wins(checks: ModuleType) -> None:
    same = "2026-12-01T10:00:00Z"
    runs = green(same) + [run("pytest", "completed", "failure", same, 99)]
    assert checks.state(runs) == "fail: pytest"
    runs = green(same, 100) + [run("pytest", "completed", "failure", same, 1)]
    assert checks.state(runs) == "ok"


def test_checks_foreign_names_ignored(checks: ModuleType) -> None:
    runs = green() + [
        run("release", "in_progress", None, "2026-12-01T10:05:00Z", 9),
        run("other", "completed", "failure", "2026-12-01T10:06:00Z", 10),
    ]
    assert checks.state(runs) == "ok"


@pytest.mark.parametrize("conclusion", ["cancelled", "skipped", "timed_out", None])
def test_checks_newest_not_success_fails(checks: ModuleType, conclusion: str) -> None:
    runs = green() + [run("panel", "completed", conclusion, "2026-12-01T10:05:00Z", 9)]
    assert checks.state(runs) == "fail: panel"


def test_checks_main_reads_stdin(
    checks: ModuleType,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    monkeypatch.setattr("sys.stdin", io.StringIO(json.dumps(green())))
    assert checks.main() == 0
    assert capsys.readouterr().out == "ok\n"
    monkeypatch.setattr("sys.stdin", io.StringIO("{}"))
    assert checks.main() == 2
