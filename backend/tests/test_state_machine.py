"""State machine unit tests (verify the UML State Machine diagrams)."""
from types import SimpleNamespace

import pytest

from app.models import EventStatus, MembershipStatus, TicketStatus
from app.services.state_machine import (
    InvalidTransition, transition_event, transition_membership, transition_ticket,
)


def test_membership_valid_path():
    m = SimpleNamespace(status=MembershipStatus.PENDING)
    transition_membership(m, MembershipStatus.APPROVED)
    transition_membership(m, MembershipStatus.LEFT)
    assert m.status == MembershipStatus.LEFT


def test_membership_cannot_approve_twice():
    m = SimpleNamespace(status=MembershipStatus.APPROVED)
    with pytest.raises(InvalidTransition):
        transition_membership(m, MembershipStatus.APPROVED)


def test_cancelled_event_is_final():
    e = SimpleNamespace(status=EventStatus.CANCELLED)
    with pytest.raises(InvalidTransition):
        transition_event(e, EventStatus.PUBLISHED)


def test_checked_in_ticket_cannot_be_cancelled():
    t = SimpleNamespace(status=TicketStatus.CHECKED_IN)
    with pytest.raises(InvalidTransition):
        transition_ticket(t, TicketStatus.CANCELLED)
