"""Memory-only parts of free list entries (1.0.0, stage 3).

Undo marks of ``eatfresh/shopping/add``, ``update`` and ``remove`` and the
request ids of ``add`` live here, never on disk: after a restart an undo
gives ``undo_expired`` and a request id counts as new. Pure Python, no Home
Assistant imports.
"""

from __future__ import annotations

import secrets
from collections import OrderedDict
from dataclasses import dataclass, field
from time import monotonic
from typing import Any

from .const import MAX_SHOP_REQUESTS, MAX_SHOP_UNDO, SHOP_REQUEST_TTL, SHOP_UNDO_TTL


@dataclass(slots=True)
class ShopUndo:
    """What one change of the list wrote over.

    ``before`` is the amount text before the change, None when the entry
    was not on the list; ``after`` the text after it, None when the entry
    left the list. So "undo" takes a new entry off (``before`` None), puts
    the old text back (both set) or puts the entry back (``after`` None).
    ``origin``, ``picnic`` and ``exact`` are the origin, the mark of the
    Picnic cart and the exact pack count of the entry before the change.
    ``unsure``: an earlier undo failed without a clear answer, so its write
    may have happened.
    """

    kind: str  # "add", "update" or "remove"
    item_id: int
    name: str
    before: str | None
    after: str | None
    origin: dict[str, Any] | None = None
    picnic: dict[str, Any] | None = None
    exact: dict[str, Any] | None = None
    unsure: bool = False
    expires: float = 0.0


class ShopUndoStore:
    """Undo marks: at most 20, each for 10 minutes, valid once.

    Not bound to a user (one shopping list for the household).
    """

    def __init__(self) -> None:
        self._marks: OrderedDict[str, ShopUndo] = OrderedDict()

    def _tidy(self) -> None:
        now = monotonic()
        for token in [t for t, mark in self._marks.items() if mark.expires <= now]:
            del self._marks[token]

    def add(self, mark: ShopUndo) -> str:
        """Keep an undo mark and return its token (32 hex signs)."""
        self._tidy()
        while len(self._marks) >= MAX_SHOP_UNDO:
            self._marks.popitem(last=False)
        mark.expires = monotonic() + SHOP_UNDO_TTL
        token = secrets.token_hex(16)
        self._marks[token] = mark
        return token

    def get(self, token: str) -> ShopUndo | None:
        """Return the mark of a token, None when unknown or expired."""
        self._tidy()
        return self._marks.get(token) if isinstance(token, str) else None

    def drop(self, token: str) -> None:
        """Forget a mark (it was used)."""
        self._marks.pop(token, None)

    def __len__(self) -> int:
        self._tidy()
        return len(self._marks)


@dataclass(slots=True)
class _Remembered:
    value: dict[str, Any]
    expires: float = field(default=0.0)


class ShopRequestStore:
    """Answers of ``add`` by user and request id (against a double tap).

    A write that failed without a clear answer is kept as unsure, with what
    the list showed before (``before``: the amount text, None when the name
    was not on the list), so the next try with the same id can see whether
    the first one went through.
    """

    def __init__(self) -> None:
        self._done: OrderedDict[tuple[str | None, str], _Remembered] = OrderedDict()
        self._unsure: OrderedDict[tuple[str | None, str], _Remembered] = OrderedDict()

    @staticmethod
    def _tidy(store: OrderedDict[Any, _Remembered]) -> None:
        now = monotonic()
        for key in [k for k, value in store.items() if value.expires <= now]:
            del store[key]

    @staticmethod
    def _put(
        store: OrderedDict[Any, _Remembered], key: Any, value: dict[str, Any]
    ) -> None:
        store.pop(key, None)
        while len(store) >= MAX_SHOP_REQUESTS:
            store.popitem(last=False)
        store[key] = _Remembered(dict(value), monotonic() + SHOP_REQUEST_TTL)

    def get(self, user_id: str | None, request_id: str) -> dict[str, Any] | None:
        """Return the answer of an earlier request with this id, or None."""
        self._tidy(self._done)
        done = self._done.get((user_id, request_id))
        return None if done is None else dict(done.value)

    def put(self, user_id: str | None, request_id: str, answer: dict[str, Any]) -> None:
        """Remember the answer of a request (and forget it as unsure)."""
        self._put(self._done, (user_id, request_id), answer)
        self._unsure.pop((user_id, request_id), None)

    def mark_unsure(
        self, user_id: str | None, request_id: str, info: dict[str, Any]
    ) -> None:
        """Remember that the write of a request may have happened."""
        if (user_id, request_id) in self._unsure:
            return  # keep what the list showed before the first try
        self._put(self._unsure, (user_id, request_id), info)

    def forget_unsure(self, user_id: str | None, request_id: str) -> None:
        """Forget an unsure request: its write was clearly refused."""
        self._unsure.pop((user_id, request_id), None)

    def unsure(self, user_id: str | None, request_id: str) -> dict[str, Any] | None:
        """Return what an unsure request saw before its first try, or None."""
        self._tidy(self._unsure)
        entry = self._unsure.get((user_id, request_id))
        return None if entry is None else dict(entry.value)
