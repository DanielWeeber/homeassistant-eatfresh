"""Tests for EatFresh 0.6.1: move a meal plan entry to another day (Kern)."""

from __future__ import annotations

import asyncio
from datetime import date, timedelta
from typing import Any
from unittest.mock import MagicMock, patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.errors import KitchenOwlError

from .test_websocket_api import WS

TODAY = date(2026, 11, 18)
NEXT = date(2026, 11, 20)
MOVE = "eatfresh/planner/move"


def entry(rid: int, day: date | None, yields: int | None = None) -> dict[str, Any]:
    """Return a meal plan entry like ``list_planner``."""
    return {
        "recipe_id": rid,
        "name": f"R{rid}",
        "photo": None,
        "date": day,
        "yields": yields,
        "base": 4,
    }


@pytest.fixture(autouse=True)
def fixed_today() -> Any:
    """Make today 2026-11-18, 12:00 in the time zone of Home Assistant."""

    def now() -> Any:
        return dt_util.as_local(dt_util.start_of_local_day(TODAY) + timedelta(hours=12))

    with patch("custom_components.eatfresh.runtime.dt_util.now", side_effect=now):
        yield


@pytest.fixture
async def ws(init_integration: MockConfigEntry, hass_ws_client) -> WS:
    helper = WS(await hass_ws_client())
    helper.entry = init_integration  # type: ignore[attr-defined]
    return helper


class Plan:
    """A tiny KitchenOwl meal plan behind the mocked client."""

    def __init__(self, mock_client: MagicMock, rows: list[dict[str, Any]]) -> None:
        self.rows = rows
        self.fail_add: list[Exception | None] = []
        self.fail_remove: list[Exception | None] = []
        mock_client.list_planner.side_effect = self.list
        mock_client.add_planner_entry.side_effect = self.add
        mock_client.remove_planner_entry.side_effect = self.remove

    async def list(self, household: int) -> list[dict[str, Any]]:
        return [dict(row) for row in self.rows]

    async def add(
        self, household: int, rid: int, day: date, yields: int | None = None
    ) -> None:
        if self.fail_add and (err := self.fail_add.pop(0)) is not None:
            raise err
        if not any(r["recipe_id"] == rid and r["date"] == day for r in self.rows):
            self.rows = [
                r
                for r in self.rows
                if not (r["recipe_id"] == rid and r["date"] is None)
            ]
            self.rows.append(entry(rid, day, yields))

    async def remove(self, household: int, rid: int, day: date | None) -> None:
        err = self.fail_remove.pop(0) if self.fail_remove else None
        # An error marked ``written`` reached KitchenOwl (only the answer got lost).
        if err is None or getattr(err, "written", False):
            self.rows = [
                r for r in self.rows if not (r["recipe_id"] == rid and r["date"] == day)
            ]
        if err is not None:
            raise err

    def days(self, rid: int = 11) -> list[tuple[date | None, int | None]]:
        return sorted(
            ((r["date"], r["yields"]) for r in self.rows if r["recipe_id"] == rid),
            key=lambda x: x[0] or date.min,
        )


def written_error(message: str) -> KitchenOwlError:
    """An error whose request still reached KitchenOwl (lost answer)."""
    err = KitchenOwlError(message)
    err.written = True  # type: ignore[attr-defined]
    return err


async def move(
    ws: WS, rid: int = 11, frm: str = "2026-11-18", to: str = "2026-11-20"
) -> dict:
    return await ws.call(MOVE, kitchenowl_id=rid, from_date=frm, to_date=to)


async def test_move_plans_new_day_first_then_takes_old_off(
    ws: WS, mock_client: MagicMock
) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3), entry(12, NEXT, 2)])
    order: list[str] = []

    async def add(*args: Any, **kwargs: Any) -> None:
        order.append("add")
        await plan.add(*args, **kwargs)

    async def remove(*args: Any) -> None:
        order.append("remove")
        await plan.remove(*args)

    mock_client.add_planner_entry.side_effect = add
    mock_client.remove_planner_entry.side_effect = remove
    coordinator = ws.entry.runtime_data.coordinator
    with patch.object(
        coordinator, "async_refresh", wraps=coordinator.async_refresh
    ) as refresh:
        msg = await move(ws)
    assert msg["result"] == {}
    assert order == ["add", "remove"]
    mock_client.add_planner_entry.assert_awaited_once_with(1, 11, NEXT, yields=3)
    mock_client.remove_planner_entry.assert_awaited_once_with(1, 11, TODAY)
    # Servings kept, the other recipe on the target day stays (added to it).
    assert plan.days(11) == [(NEXT, 3)]
    assert plan.days(12) == [(NEXT, 2)]
    assert refresh.await_count == 1
    mock_client.add_recipe_to_shoppinglist.assert_not_awaited()


async def test_move_entry_without_servings(ws: WS, mock_client: MagicMock) -> None:
    plan = Plan(mock_client, [entry(11, TODAY)])
    msg = await move(ws)
    assert msg["success"], msg
    assert mock_client.add_planner_entry.await_args.kwargs == {}
    assert plan.days() == [(NEXT, None)]


async def test_move_same_day_writes_nothing(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    msg = await move(ws, to="2026-11-18")
    assert msg["result"] == {}
    mock_client.add_planner_entry.assert_not_awaited()
    mock_client.remove_planner_entry.assert_not_awaited()


async def test_move_not_found(ws: WS, mock_client: MagicMock) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    msg = await move(ws, frm="2026-11-19")
    assert msg["error"]["code"] == "not_found"
    # Same day but not planned there: still not_found.
    msg = await move(ws, frm="2026-11-19", to="2026-11-19")
    assert msg["error"]["code"] == "not_found"
    # Not in the own collection.
    msg = await move(ws, rid=99)
    assert msg["error"]["code"] == "not_found"
    mock_client.add_planner_entry.assert_not_awaited()
    mock_client.remove_planner_entry.assert_not_awaited()


async def test_move_already_planned(
    ws: WS, mock_client: MagicMock, hass: HomeAssistant
) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3), entry(11, NEXT, 5)])
    msg = await move(ws)
    assert msg["error"]["code"] == "already_planned"
    assert (
        msg["error"]["message"]
        == "This recipe is already in the meal plan on this day."
    )
    hass.config.language = "de"
    msg = await move(ws)
    assert (
        msg["error"]["message"]
        == "Dieses Rezept steht an diesem Tag schon im Wochenplan."
    )
    mock_client.add_planner_entry.assert_not_awaited()
    mock_client.remove_planner_entry.assert_not_awaited()
    assert plan.days() == [(TODAY, 3), (NEXT, 5)]


async def test_move_refused_with_entry_without_day(
    ws: WS, mock_client: MagicMock, hass: HomeAssistant
) -> None:
    """KitchenOwl drops the entry without a day when planning on a day."""
    plan = Plan(mock_client, [entry(11, TODAY, 3), entry(11, None)])
    msg = await move(ws)
    assert msg["error"]["code"] == "unscheduled_entry"
    assert "when moving" in msg["error"]["message"]
    hass.config.language = "de"
    msg = await move(ws)
    assert "beim Verschieben" in msg["error"]["message"]
    mock_client.add_planner_entry.assert_not_awaited()
    mock_client.remove_planner_entry.assert_not_awaited()
    assert plan.days() == [(None, None), (TODAY, 3)]
    # Another recipe without a day is fine.
    plan.rows = [entry(11, TODAY, 3), entry(12, None)]
    msg = await move(ws)
    assert msg["success"], msg
    assert plan.days(12) == [(None, None)]


async def test_move_add_fails_nothing_lost(ws: WS, mock_client: MagicMock) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    plan.fail_add = [KitchenOwlError("500")]
    msg = await move(ws)
    assert msg["error"]["code"] == "kitchenowl_error"
    assert plan.days() == [(TODAY, 3)]
    # The old day is never touched; a maybe written new entry goes again.
    mock_client.remove_planner_entry.assert_awaited_once_with(1, 11, NEXT)
    assert not ws.entry.runtime_data._servings_lock.locked()


async def test_move_add_fails_and_cleanup_fails(ws: WS, mock_client: MagicMock) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    plan.fail_add = [KitchenOwlError("down")]
    plan.fail_remove = [KitchenOwlError("down")]
    msg = await move(ws)
    assert msg["error"]["code"] == "kitchenowl_error"
    assert plan.days() == [(TODAY, 3)]


async def test_move_remove_fails_restores_old_state(
    ws: WS, mock_client: MagicMock
) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    plan.fail_remove = [KitchenOwlError("500")]
    msg = await move(ws)
    assert msg["error"]["code"] == "kitchenowl_error"
    assert plan.days() == [(TODAY, 3)]
    assert [c.args for c in mock_client.remove_planner_entry.await_args_list] == [
        (1, 11, TODAY),
        (1, 11, NEXT),
    ]


async def test_move_remove_answer_lost_but_done(ws: WS, mock_client: MagicMock) -> None:
    """The DELETE reached KitchenOwl, only the answer got lost: moved."""
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    plan.fail_remove = [written_error("timeout")]
    msg = await move(ws)
    assert msg["result"] == {}
    assert plan.days() == [(NEXT, 3)]
    # The new entry is never taken out again.
    assert mock_client.remove_planner_entry.await_count == 1


async def test_move_remove_fails_and_undo_fails(ws: WS, mock_client: MagicMock) -> None:
    """Taking the new entry out again fails: planned twice, nothing lost."""
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    plan.fail_remove = [KitchenOwlError("500"), KitchenOwlError("500")]
    msg = await move(ws)
    assert msg["error"]["code"] == "kitchenowl_error"
    assert plan.days() == [(TODAY, 3), (NEXT, 3)]


async def test_move_remove_fails_and_plan_unreadable(
    ws: WS, mock_client: MagicMock
) -> None:
    """State unknown after the failed DELETE: nothing more is written."""
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    plan.fail_remove = [KitchenOwlError("500")]
    reads = 0

    async def flaky(household: int) -> list[dict[str, Any]]:
        nonlocal reads
        reads += 1
        if reads == 2:
            raise KitchenOwlError("down")
        return await plan.list(household)

    mock_client.list_planner.side_effect = flaky
    msg = await move(ws)
    assert msg["error"]["code"] == "kitchenowl_error"
    assert mock_client.remove_planner_entry.await_count == 1
    assert plan.days() == [(TODAY, 3), (NEXT, 3)]


async def test_move_both_gone_plans_old_day_again(
    ws: WS, mock_client: MagicMock
) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3)])

    async def remove(household: int, rid: int, day: date | None) -> None:
        # Somebody took the new entry out meanwhile, the old one went too.
        plan.rows = []
        raise KitchenOwlError("500")

    mock_client.remove_planner_entry.side_effect = remove
    msg = await move(ws)
    assert msg["error"]["code"] == "kitchenowl_error"
    assert plan.days() == [(TODAY, 3)]


async def test_move_restore_fails_plan_entry_lost(
    ws: WS, mock_client: MagicMock, hass: HomeAssistant
) -> None:
    plan = Plan(mock_client, [entry(11, TODAY, 3)])

    async def remove(household: int, rid: int, day: date | None) -> None:
        plan.rows = []
        raise KitchenOwlError("500")

    mock_client.remove_planner_entry.side_effect = remove
    plan.fail_add = [None, KitchenOwlError("down")]
    msg = await move(ws)
    assert msg["error"]["code"] == "plan_entry_lost"
    assert "The move did not work" in msg["error"]["message"]
    assert [c.args[2] for c in mock_client.add_planner_entry.await_args_list] == [
        NEXT,
        TODAY,
    ]
    assert mock_client.add_planner_entry.await_args_list[1].kwargs == {"yields": 3}
    assert not ws.entry.runtime_data._servings_lock.locked()
    hass.config.language = "de"
    plan.rows = [entry(11, TODAY, 3)]
    plan.fail_add = [None, KitchenOwlError("down")]
    msg = await move(ws)
    assert msg["error"]["message"].startswith("Das Verschieben hat nicht geklappt")


@pytest.mark.parametrize(
    ("frm", "to"),
    [
        ("1999-12-31", "2026-11-20"),
        ("2026-11-18", "2101-01-01"),
        ("2026-11-18", "0001-01-01"),
        ("2026-11-18", "20.11.2026"),
        ("2026-02-30", "2026-11-20"),
    ],
)
async def test_move_date_limits(
    ws: WS, mock_client: MagicMock, frm: str, to: str
) -> None:
    Plan(mock_client, [entry(11, TODAY, 3)])
    msg = await move(ws, frm=frm, to=to)
    assert msg["error"]["code"] == "invalid_format"
    mock_client.add_planner_entry.assert_not_awaited()


async def test_move_date_limits_inside(ws: WS, mock_client: MagicMock) -> None:
    plan = Plan(mock_client, [entry(11, date(2000, 1, 1), 2)])
    msg = await move(ws, frm="2000-01-01", to="2100-12-31")
    assert msg["success"], msg
    assert plan.days() == [(date(2100, 12, 31), 2)]


async def test_move_missing_fields(ws: WS, mock_client: MagicMock) -> None:
    msg = await ws.call(MOVE, kitchenowl_id=11, from_date="2026-11-18")
    assert msg["error"]["code"] == "invalid_format"
    msg = await ws.call(MOVE, kitchenowl_id=11, to_date="2026-11-18")
    assert msg["error"]["code"] == "invalid_format"


async def test_move_finishes_when_the_caller_is_cancelled(
    ws: WS, mock_client: MagicMock
) -> None:
    """Planned on the new day, then the caller goes: the old day still goes."""
    data = ws.entry.runtime_data
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    added = asyncio.Event()

    async def add(*args: Any, **kwargs: Any) -> None:
        await plan.add(*args, **kwargs)
        added.set()

    async def remove(*args: Any) -> None:
        await asyncio.sleep(0.05)
        await plan.remove(*args)

    mock_client.add_planner_entry.side_effect = add
    mock_client.remove_planner_entry.side_effect = remove
    caller = asyncio.ensure_future(data.async_planner_move(11, TODAY, NEXT))
    await added.wait()
    caller.cancel()
    with pytest.raises(asyncio.CancelledError):
        await caller
    assert data._servings_lock.locked()
    for _ in range(50):
        if not data._servings_tasks:
            break
        await asyncio.sleep(0.01)
    assert plan.days() == [(NEXT, 3)]
    assert not data._servings_lock.locked()
    assert not data._servings_tasks
    # The next move runs normally (and back again, like "undo").
    await data.async_planner_move(11, NEXT, TODAY)
    assert plan.days() == [(TODAY, 3)]


async def test_move_waits_for_a_change_of_servings(
    ws: WS, mock_client: MagicMock
) -> None:
    """Moves and changes of servings share one lock."""
    data = ws.entry.runtime_data
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    async with data._servings_lock:
        task = asyncio.ensure_future(data.async_planner_move(11, TODAY, NEXT))
        await asyncio.sleep(0.02)
        assert not task.done()
        mock_client.add_planner_entry.assert_not_awaited()
    await task
    assert plan.days() == [(NEXT, 3)]


# ----- after the review (0.6.1): planning and taking off share the lock -----


async def call(hass: HomeAssistant, action: str, **data: Any) -> Any:
    return await hass.services.async_call(
        "eatfresh", action, data, blocking=True, return_response=True
    )


@pytest.mark.parametrize("way", ["ws_add", "ws_remove", "plan_recipe", "unplan_recipe"])
async def test_plan_and_take_off_wait_for_the_lock(
    ws: WS, mock_client: MagicMock, hass: HomeAssistant, way: str
) -> None:
    """Panel and actions write only while no move or change runs."""
    data = ws.entry.runtime_data
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    if way == "ws_add":
        start = ws.call("eatfresh/planner/add", kitchenowl_id=11, date="2026-11-20")
    elif way == "ws_remove":
        start = ws.call("eatfresh/planner/remove", kitchenowl_id=11, date="2026-11-18")
    elif way == "plan_recipe":
        start = call(hass, "plan_recipe", recipe_id=11, date="2026-11-20")
    else:
        start = call(hass, "unplan_recipe", recipe_id=11, date="2026-11-18")
    async with data._servings_lock:
        task = asyncio.ensure_future(start)
        await asyncio.sleep(0.05)
        assert not task.done()
        mock_client.add_planner_entry.assert_not_awaited()
        mock_client.remove_planner_entry.assert_not_awaited()
    await task
    assert not data._servings_lock.locked()
    if way in ("ws_add", "plan_recipe"):
        assert plan.days()[0] == (TODAY, 3)
        assert [d for d, _ in plan.days()] == [TODAY, NEXT]
    else:
        assert plan.days() == []


async def test_move_and_plan_at_once_run_one_after_the_other(
    ws: WS, mock_client: MagicMock
) -> None:
    """A move whose POST fails never takes off an entry planned meanwhile."""
    data = ws.entry.runtime_data
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    order: list[str] = []
    gate = asyncio.Event()

    async def add(
        household: int, rid: int, day: date, yields: int | None = None
    ) -> None:
        order.append(f"add {day.isoformat()}")
        if len(order) == 1:
            await gate.wait()
            raise KitchenOwlError("500")
        await plan.add(household, rid, day, yields)

    async def remove(household: int, rid: int, day: date | None) -> None:
        order.append(f"remove {day.isoformat() if day else None}")
        await plan.remove(household, rid, day)

    mock_client.add_planner_entry.side_effect = add
    mock_client.remove_planner_entry.side_effect = remove
    moving = asyncio.ensure_future(data.async_planner_move(11, TODAY, NEXT))
    await asyncio.sleep(0.01)
    planning = asyncio.ensure_future(data.async_planner_add(11, NEXT, 5))
    await asyncio.sleep(0.02)
    assert not planning.done()
    gate.set()
    with pytest.raises(KitchenOwlError):
        await moving
    await planning
    # The failed move cleaned up before the other plan was written.
    assert order == ["add 2026-11-20", "remove 2026-11-20", "add 2026-11-20"]
    assert plan.days() == [(TODAY, 3), (NEXT, 5)]
    assert not data._servings_lock.locked()


async def test_set_servings_and_move_do_not_deadlock(
    ws: WS, mock_client: MagicMock
) -> None:
    data = ws.entry.runtime_data
    plan = Plan(mock_client, [entry(11, TODAY, 3)])
    await asyncio.wait_for(data.async_planner_set_servings(11, TODAY, 5), 2)
    await asyncio.wait_for(data.async_planner_move(11, TODAY, NEXT), 2)
    await asyncio.wait_for(data.async_planner_add(12, TODAY), 2)
    await asyncio.wait_for(data.async_planner_remove(12, TODAY), 2)
    assert plan.days() == [(NEXT, 5)]
    assert not data._servings_lock.locked()
