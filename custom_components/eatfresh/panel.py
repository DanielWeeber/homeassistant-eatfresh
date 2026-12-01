"""Sidebar panel of EatFresh.

1.0.0 (until the last stage): a second panel "EatFresh neu" with the new
surface stands next to the old one, but only when its file is there. The
addresses of both panel files and of the card file carry the first 8 signs
of the SHA-256 sum of the file (``?v=<version>-<sum>``), so browsers and the
app load a new build at once. The sums are read in a worker thread.
"""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.util.hass_dict import HassKey

from .const import (
    APP_ELEMENT,
    APP_FILENAME,
    APP_TITLE,
    APP_URL_PATH,
    CARDS_FILENAME,
    PANEL_ELEMENT,
    PANEL_FILENAME,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_URL_PATH,
    VERSION,
)

_LOGGER = logging.getLogger(__name__)

FRONTEND_DIR = Path(__file__).parent / "frontend"
DATA_STATIC_REGISTERED: HassKey[bool] = HassKey("eatfresh_static_registered")
DATA_PANEL_REGISTERED: HassKey[bool] = HassKey("eatfresh_panel_registered")
DATA_APP_REGISTERED: HassKey[bool] = HassKey("eatfresh_app_registered")
DATA_CARDS_URL: HassKey[str] = HassKey("eatfresh_cards_url")


def _file_version(path: Path) -> str:
    """Return ``<version>-<first 8 signs of the SHA-256 sum>`` of a file.

    Blocking: call it in a worker thread.
    """
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(65536), b""):
            digest.update(chunk)
    return f"{VERSION}-{digest.hexdigest()[:8]}"


def _file_url(filename: str, version: str) -> str:
    """Return the address of a file of the frontend folder."""
    return f"{STATIC_URL_PATH}/{filename}?v={version}"


def _versions(*paths: Path) -> list[str | None]:
    """Return the version of each file, None for a missing one (blocking)."""
    result: list[str | None] = []
    for path in paths:
        try:
            result.append(_file_version(path) if path.is_file() else None)
        except OSError as err:
            _LOGGER.warning("Could not read %s: %s", path.name, err)
            result.append(None)
    return result


async def _async_register_static(hass: HomeAssistant) -> None:
    """Serve the frontend folder (once per run: it cannot be removed again)."""
    if hass.data.get(DATA_STATIC_REGISTERED):
        return
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL_PATH, str(FRONTEND_DIR), cache_headers=False)]
    )
    hass.data[DATA_STATIC_REGISTERED] = True


async def async_register_panel(hass: HomeAssistant) -> bool:
    """Serve the panel file and add the sidebar entry.

    Return False (and only log a warning) when the built panel file is missing,
    so the integration still works without the sidebar entry. The second
    panel "EatFresh neu" is added whenever its own file is there.
    """
    panel_version, app_version = await hass.async_add_executor_job(
        _versions, FRONTEND_DIR / PANEL_FILENAME, FRONTEND_DIR / APP_FILENAME
    )
    if panel_version is None:
        _LOGGER.warning(
            "Panel file %s is missing, the sidebar entry is not added", PANEL_FILENAME
        )
    if panel_version is None and app_version is None:
        return False

    await _async_register_static(hass)

    if panel_version is not None and not hass.data.get(DATA_PANEL_REGISTERED):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL_PATH,
            webcomponent_name=PANEL_ELEMENT,
            sidebar_title=PANEL_TITLE,
            sidebar_icon=PANEL_ICON,
            module_url=_file_url(PANEL_FILENAME, panel_version),
            embed_iframe=False,
            require_admin=False,
        )
        hass.data[DATA_PANEL_REGISTERED] = True
    if app_version is not None and not hass.data.get(DATA_APP_REGISTERED):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=APP_URL_PATH,
            webcomponent_name=APP_ELEMENT,
            sidebar_title=APP_TITLE,
            sidebar_icon=PANEL_ICON,
            module_url=_file_url(APP_FILENAME, app_version),
            embed_iframe=False,
            require_admin=False,
            # The new surface keeps the notch and the home bar free itself (it
            # reads --safe-area-inset-*). Without this flag Home Assistant pads
            # the panel too, and the room would be left free twice.
            handle_safe_area=True,
        )
        hass.data[DATA_APP_REGISTERED] = True
    return panel_version is not None


def async_unregister_panel(hass: HomeAssistant) -> None:
    """Remove the sidebar entries that were added."""
    if hass.data.pop(DATA_PANEL_REGISTERED, False):
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
    if hass.data.pop(DATA_APP_REGISTERED, False):
        frontend.async_remove_panel(hass, APP_URL_PATH, warn_if_unknown=False)


async def async_register_cards(hass: HomeAssistant) -> bool:
    """Load the dashboard cards on every dashboard.

    Return False (and only log a warning) when the card file is missing.
    """
    (cards_version,) = await hass.async_add_executor_job(
        _versions, FRONTEND_DIR / CARDS_FILENAME
    )
    if cards_version is None:
        _LOGGER.warning(
            "Card file %s is missing, the dashboard cards are not loaded",
            CARDS_FILENAME,
        )
        return False
    await _async_register_static(hass)
    if hass.data.get(DATA_CARDS_URL):
        return True
    cards_url = _file_url(CARDS_FILENAME, cards_version)
    try:
        frontend.add_extra_js_url(hass, cards_url)
    except KeyError:
        # The frontend is not set up (for example in safe mode).
        _LOGGER.warning("The frontend is not loaded, the dashboard cards are not added")
        return False
    hass.data[DATA_CARDS_URL] = cards_url
    return True


def async_unregister_cards(hass: HomeAssistant) -> None:
    """Stop loading the dashboard cards if they were added."""
    if url := hass.data.pop(DATA_CARDS_URL, None):
        try:
            frontend.remove_extra_js_url(hass, url)
        except KeyError:
            _LOGGER.debug("Card file %s was not registered", url)
