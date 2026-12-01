"""Sensors: "Today" (the meals planned for today) and "Version" (diagnostic)."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .const import STORAGE_MINOR_VERSION, STORAGE_VERSION, VERSION, WEEK_DAYS
from .coordinator import PlannerCoordinator
from .entity import EatFreshEntity
from .image_proxy import image_fields, sign_photo
from .portions import DEFAULT_SERVINGS
from .runtime import (
    EatFreshConfigEntry,
    dated_entries,
    default_servings,
    entry_servings,
    plan_item,
    planner_date,
    today,
)

PARALLEL_UPDATES = 0

# The state holds names joined by commas; HA allows 255 characters.
MAX_STATE_LENGTH = 255


async def async_setup_entry(
    hass: HomeAssistant,
    entry: EatFreshConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the today sensor and the diagnostic version sensor."""
    coordinator = entry.runtime_data.coordinator
    assert coordinator is not None
    async_add_entities(
        [
            EatFreshTodaySensor(coordinator, "today"),
            EatFreshVersionSensor(coordinator, "version"),
        ]
    )


def todays_entries(entries: list[dict[str, Any]] | None) -> list[dict[str, Any]]:
    """Return the meal plan entries of today (time zone of Home Assistant)."""
    now = today()
    return [
        entry
        for entry in entries or []
        if isinstance(entry.get("recipe_id"), int) and planner_date(entry) == now
    ]


def week_entries(
    entries: list[dict[str, Any]] | None, default: int = DEFAULT_SERVINGS
) -> list[dict[str, Any]]:
    """Return ``{date, recipe_id, name, servings}`` from today to six days on."""
    return [
        plan_item(day, entry, default)
        for day, entry in dated_entries(entries, today(), WEEK_DAYS)
    ]


class EatFreshTodaySensor(EatFreshEntity, SensorEntity):
    """Names of today's meals, or unknown when nothing is planned.

    The attribute ``week`` lists the meals of today and the next six days, so
    a script or an assistant can read them without asking the calendar.
    """

    # The signed image paths change twice a day; keep them out of history.
    _unrecorded_attributes = frozenset({"recipes"})

    async def async_added_to_hass(self) -> None:
        """Update the state (and ``week``) shortly after midnight as well."""
        await super().async_added_to_hass()
        self.async_on_remove(
            async_track_time_change(
                self.hass, self._async_new_day, hour=0, minute=0, second=5
            )
        )

    @callback
    def _async_new_day(self, _now: datetime) -> None:
        """Write the state for the new day."""
        self.async_write_ha_state()

    @property
    def native_value(self) -> str | None:
        """Return the names of today's meals joined by commas."""
        entries = todays_entries(self.coordinator.data)
        names = [name for entry in entries if (name := str(entry.get("name") or ""))]
        if not names:
            return None
        value = ", ".join(names)
        if len(value) > MAX_STATE_LENGTH:
            value = value[: MAX_STATE_LENGTH - 1].rstrip(", ") + "…"
        return value

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return today's recipes (id, name, image, servings) and the week."""
        default = default_servings(self.coordinator.config_entry.options)
        return {
            "week": week_entries(self.coordinator.data, default),
            "recipes": [
                {
                    "kitchenowl_id": entry["recipe_id"],
                    "name": entry.get("name"),
                    "image": sign_photo(
                        self.hass, entry.get("photo"), content_user=True
                    ),
                    "servings": entry_servings(entry, default),
                    # 1.0.0: the photo 480 px wide (the original without Pillow).
                    "image_small": image_fields(
                        self.hass, photo=entry.get("photo"), content_user=True
                    )["image_small"],
                }
                for entry in todays_entries(self.coordinator.data)
            ],
        }


class EatFreshVersionSensor(EatFreshEntity, SensorEntity):
    """Version of the integration, for diagnostics.

    The attributes tell the store version, whether the last fetch of the
    meal plan worked and when this entry was set up. Nothing is fetched for
    them: they follow the meal plan coordinator that runs anyway.
    """

    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_native_value = VERSION

    def __init__(self, coordinator: PlannerCoordinator, key: str) -> None:
        """Remember when the entry was set up."""
        super().__init__(coordinator, key)
        self._started = dt_util.utcnow().isoformat()

    @property
    def available(self) -> bool:
        """Stay available when a fetch fails; the attribute tells it."""
        return True

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the store version, the last fetch result and the start."""
        return {
            "storage_version": f"{STORAGE_VERSION}.{STORAGE_MINOR_VERSION}",
            "planner_fetch_ok": self.coordinator.last_update_success,
            "started": self._started,
        }
