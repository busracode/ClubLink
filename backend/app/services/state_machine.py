"""
DESIGN PATTERN #1 — State (table-driven state machine)

The allowed state transitions of Membership, Event and Ticket objects are defined
in one place. Any invalid transition raises InvalidTransition.
The UML State Machine diagrams in report section 5.7 can be drawn directly from these tables.
"""
from enum import Enum

from app.models import EventStatus, MembershipStatus, TicketStatus

M, E, T = MembershipStatus, EventStatus, TicketStatus

MEMBERSHIP_TRANSITIONS: dict[Enum, set[Enum]] = {
    M.PENDING: {M.APPROVED, M.REJECTED, M.LEFT},   # LEFT = withdraw the application
    M.APPROVED: {M.LEFT},
    M.REJECTED: {M.PENDING},                        # may apply again
    M.LEFT: {M.PENDING},                            # may apply again to rejoin
}

EVENT_TRANSITIONS: dict[Enum, set[Enum]] = {
    E.DRAFT: {E.PUBLISHED, E.CANCELLED},
    E.PUBLISHED: {E.CANCELLED, E.COMPLETED},
    E.CANCELLED: set(),
    E.COMPLETED: set(),
}

TICKET_TRANSITIONS: dict[Enum, set[Enum]] = {
    T.RESERVED: {T.CHECKED_IN, T.CANCELLED, T.NO_SHOW},
    T.CANCELLED: set(),          # rebooking creates a new ticket
    T.CHECKED_IN: set(),
    T.NO_SHOW: set(),
}


class InvalidTransition(Exception):
    def __init__(self, entity: str, current: Enum, target: Enum):
        super().__init__(f"{entity}: invalid transition {current.value} -> {target.value}")


def _transition(entity: str, table: dict, obj, target):
    if target not in table.get(obj.status, set()):
        raise InvalidTransition(entity, obj.status, target)
    obj.status = target


def transition_membership(m, target: MembershipStatus):
    _transition("Membership", MEMBERSHIP_TRANSITIONS, m, target)


def transition_event(e, target: EventStatus):
    _transition("Event", EVENT_TRANSITIONS, e, target)


def transition_ticket(t, target: TicketStatus):
    _transition("Ticket", TICKET_TRANSITIONS, t, target)
