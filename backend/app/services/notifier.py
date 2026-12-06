"""
DESIGN PATTERN #3 — Observer

Services publish an event (e.g. "membership.approved") and every listener
subscribed to that event runs. Right now the only listener stores an in-app
notification in the database; to send e-mail or push notifications later, a new
listener can be added without changing the existing code.
"""
from collections import defaultdict
from typing import Callable

from sqlalchemy.orm import Session

from app.models import Notification

Listener = Callable[[Session, dict], None]
_listeners: dict[str, list[Listener]] = defaultdict(list)


def subscribe(event_name: str, listener: Listener) -> None:
    _listeners[event_name].append(listener)


def publish(db: Session, event_name: str, payload: dict) -> None:
    for listener in _listeners[event_name]:
        listener(db, payload)


# ---- default listener: in-app notification ----
MESSAGES = {
    "membership.requested": "New membership application to {club}: {user}",
    "membership.approved": "Your membership in {club} has been approved 🎉",
    "membership.rejected": "Your membership application to {club} was rejected",
    "ticket.reserved": "Your ticket for '{event}' has been created",
    "event.cancelled": "The event '{event}' has been cancelled",
}


def _store_notification(db: Session, payload: dict) -> None:
    template = MESSAGES[payload["_event"]]
    for user_id in payload["recipients"]:
        db.add(Notification(user_id=user_id, message=template.format(**payload)))


for _name in MESSAGES:
    subscribe(_name, _store_notification)


def notify(db: Session, event_name: str, recipients: list[int], **data) -> None:
    publish(db, event_name, {"_event": event_name, "recipients": recipients, **data})
