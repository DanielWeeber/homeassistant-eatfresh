"""0.6.3: diagnostic sensor "Version"."""

from __future__ import annotations

from datetime import datetime
from unittest.mock import MagicMock

from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.eatfresh.const import (
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
    VERSION,
)
from custom_components.eatfresh.errors import KitchenOwlError

VERSION_SENSOR = "sensor.eatfresh_version"
TODAY_SENSOR = "sensor.eatfresh_today"
CALENDAR = "calendar.eatfresh_week_plan"


async def test_version_sensor(
    hass: HomeAssistant, init_integration: MockConfigEntry
) -> None:
    entity = er.async_get(hass).async_get(VERSION_SENSOR)
    assert entity is not None
    assert entity.entity_id.endswith("_version")
    assert entity.entity_category is EntityCategory.DIAGNOSTIC
    assert entity.translation_key == "version"
    assert entity.unique_id == f"{init_integration.entry_id}_version"
    state = hass.states.get(VERSION_SENSOR)
    assert state.state == VERSION
    assert state.attributes["friendly_name"] == "EatFresh Version"
    assert state.attributes["storage_version"] == (
        f"{STORAGE_VERSION}.{STORAGE_MINOR_VERSION}"
    )
    assert state.attributes["storage_version"] == "1.6"
    assert state.attributes["planner_fetch_ok"] is True
    started = datetime.fromisoformat(state.attributes["started"])
    assert started.tzinfo is not None


async def test_version_sensor_follows_planner(
    hass: HomeAssistant, init_integration: MockConfigEntry, mock_client: MagicMock
) -> None:
    coordinator = init_integration.runtime_data.coordinator
    started = hass.states.get(VERSION_SENSOR).attributes["started"]
    calls = mock_client.method_calls[:]
    mock_client.list_planner.side_effect = KitchenOwlError("down")
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    state = hass.states.get(VERSION_SENSOR)
    assert state.state == VERSION
    assert state.attributes["planner_fetch_ok"] is False
    assert state.attributes["started"] == started
    mock_client.list_planner.side_effect = None
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    assert hass.states.get(VERSION_SENSOR).attributes["planner_fetch_ok"] is True
    # The sensor itself fetches nothing: only the two planner refreshes ran.
    new = mock_client.method_calls[len(calls) :]
    assert {c[0] for c in new} <= {"list_planner"}


async def test_other_entities_unchanged(
    hass: HomeAssistant, init_integration: MockConfigEntry
) -> None:
    registry = er.async_get(hass)
    today = registry.async_get(TODAY_SENSOR)
    calendar = registry.async_get(CALENDAR)
    assert today.entity_category is None
    assert calendar.entity_category is None
    assert today.unique_id == f"{init_integration.entry_id}_today"
    assert calendar.unique_id == f"{init_integration.entry_id}_week_plan"
    assert hass.states.get(TODAY_SENSOR).attributes["friendly_name"] == (
        "EatFresh Today"
    )
    entities = er.async_entries_for_config_entry(registry, init_integration.entry_id)
    assert sorted(e.entity_id for e in entities) == [
        CALENDAR,
        TODAY_SENSOR,
        VERSION_SENSOR,
    ]
