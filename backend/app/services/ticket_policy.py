"""
DESIGN PATTERN #2 — Strategy / Chain of Rules (ticket reservation rules)

The ticket reservation decision follows the DECISION TABLE below (report 5.6):

  Conditions                        | R1 | R2 | R2b| R3 | R4 | R5 | R6
  ----------------------------------+----+----+----+----+----+----+----
  C1 Event is PUBLISHED?           | N  | Y  | Y  | Y  | Y  | Y  | Y
  C2 Event has not started?        | -  | N  | Y  | Y  | Y  | Y  | Y
  C2b Registration deadline passed?| -  | -  | Y  | N  | N  | N  | N
  C3 MEMBERS_ONLY and not member?  | -  | -  | -  | Y  | N  | N  | N
  C4 User has an active ticket?    | -  | -  | -  | -  | Y  | N  | N
  C5 Seats available?              | -  | -  | -  | -  | -  | N  | Y
  ----------------------------------+----+----+----+----+----+----+----
  A1 Reject: not published         | X  |    |    |    |    |    |
  A2 Reject: started/finished      |    | X  |    |    |    |    |
  A2b Reject: registration closed  |    |    | X  |    |    |    |
  A3 Reject: members only          |    |    |    | X  |    |    |
  A4 Reject: already has ticket    |    |    |    |    | X  |    |
  A5 Reject: sold out              |    |    |    |    |    | X  |
  A6 Create ticket                 |    |    |    |    |    |    | X

6 binary conditions → 2^6 = 64 rules; reduced to 7 rules with "-" (don't care) entries.
C2b is "N" for events without a registration_deadline (behaviour unchanged for them).

Each rule is a separate class (strategy). To add a new rule (e.g. "blacklisted
users cannot reserve"), just write a new class and add it to RULES
(Open/Closed principle).
"""
from dataclasses import dataclass
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import (
    Event, EventStatus, EventVisibility, Membership, MembershipStatus, Ticket, TicketStatus, User,
)

ACTIVE_TICKET_STATUSES = (TicketStatus.RESERVED, TicketStatus.CHECKED_IN)


@dataclass
class TicketContext:
    db: Session
    event: Event
    user: User
    now: datetime


class TicketRule:
    code: str = ""
    message: str = ""

    def violated(self, ctx: TicketContext) -> bool:  # pragma: no cover - interface
        raise NotImplementedError


class EventMustBePublished(TicketRule):
    code, message = "EVENT_NOT_PUBLISHED", "Event is not published"

    def violated(self, ctx):
        return ctx.event.status != EventStatus.PUBLISHED


class EventMustNotHaveStarted(TicketRule):
    code, message = "EVENT_STARTED", "Event has already started or finished"

    def violated(self, ctx):
        return as_utc(ctx.event.starts_at) <= ctx.now


class RegistrationDeadlineNotPassed(TicketRule):
    code, message = "REGISTRATION_CLOSED", "Registration for this event has closed"

    def violated(self, ctx):
        deadline = ctx.event.registration_deadline
        return deadline is not None and as_utc(deadline) <= ctx.now


class MembersOnlyRequiresMembership(TicketRule):
    code, message = "MEMBERS_ONLY", "This event is open to club members only"

    def violated(self, ctx):
        if ctx.event.visibility != EventVisibility.MEMBERS_ONLY:
            return False
        return not is_approved_member(ctx.db, ctx.user.id, ctx.event.club_id)


class NoDuplicateTicket(TicketRule):
    code, message = "ALREADY_HAS_TICKET", "You already have a ticket for this event"

    def violated(self, ctx):
        q = select(Ticket.id).where(
            Ticket.event_id == ctx.event.id,
            Ticket.user_id == ctx.user.id,
            Ticket.status.in_(ACTIVE_TICKET_STATUSES),
        )
        return ctx.db.scalar(q) is not None


class CapacityAvailable(TicketRule):
    code, message = "SOLD_OUT", "Event is sold out"

    def violated(self, ctx):
        return seats_left(ctx.db, ctx.event) <= 0


# Order matters: same order as R1..R5 (with R2b) in the decision table
RULES: list[TicketRule] = [
    EventMustBePublished(),
    EventMustNotHaveStarted(),
    RegistrationDeadlineNotPassed(),
    MembersOnlyRequiresMembership(),
    NoDuplicateTicket(),
    CapacityAvailable(),
]


def first_violation(ctx: TicketContext) -> TicketRule | None:
    for rule in RULES:
        if rule.violated(ctx):
            return rule
    return None


# ---- helpers ----
def as_utc(dt: datetime) -> datetime:
    """SQLite may drop timezone info; normalise to UTC before comparing."""
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)


def is_approved_member(db: Session, user_id: int, club_id: int) -> bool:
    q = select(Membership.id).where(
        Membership.user_id == user_id,
        Membership.club_id == club_id,
        Membership.status == MembershipStatus.APPROVED,
    )
    return db.scalar(q) is not None


def seats_left(db: Session, event: Event) -> int:
    taken = db.scalar(
        select(func.count(Ticket.id)).where(
            Ticket.event_id == event.id, Ticket.status.in_(ACTIVE_TICKET_STATUSES)
        )
    ) or 0
    return max(event.capacity - taken, 0)
