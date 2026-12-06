"""Event creation/publishing, ticket reservation, QR check-in and attendance report."""
import io
from datetime import datetime, timedelta, timezone

import qrcode
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import ClubRole, Event, EventStatus, Ticket, TicketStatus, User
from app.schemas import (
    AttendanceMarksIn, AttendanceOut, AttendeeOut, CheckInIn, EventIn, EventOut, EventUpdate,
    TicketOut,
)
from app.security import get_current_user
from app.services import notifier
from app.services.permissions import club_role_of, require_club_role
from app.services.state_machine import InvalidTransition, transition_event, transition_ticket
from app.services.ticket_policy import (
    ACTIVE_TICKET_STATUSES, TicketContext, as_utc, first_violation, seats_left,
)
from app.routers.clubs import get_club_or_404

router = APIRouter(tags=["Events & Tickets"])


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def to_out(db: Session, e: Event) -> EventOut:
    out = EventOut.model_validate(e)
    out.seats_left = seats_left(db, e)
    return out


def get_event_or_404(db: Session, event_id: int, lock: bool = False) -> Event:
    stmt = select(Event).where(Event.id == event_id)
    if lock:
        stmt = stmt.with_for_update()  # row lock on PostgreSQL to prevent overselling under concurrent reservations
    e = db.scalar(stmt)
    if not e:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    return e


# ---------------- Event CRUD ----------------
@router.post("/clubs/{club_id}/events", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(club_id: int, body: EventIn, db: Session = Depends(get_db),
                 user: User = Depends(get_current_user)):
    get_club_or_404(db, club_id)
    require_club_role(db, user, club_id, ClubRole.OFFICER)
    e = Event(club_id=club_id, created_by_id=user.id, **body.model_dump())
    db.add(e)
    db.commit()
    return to_out(db, e)


@router.get("/events", response_model=list[EventOut])
def list_events(club_id: int | None = None, upcoming: bool = True, db: Session = Depends(get_db)):
    """Public event feed: PUBLISHED events only."""
    stmt = select(Event).where(Event.status == EventStatus.PUBLISHED).order_by(Event.starts_at)
    if club_id:
        stmt = stmt.where(Event.club_id == club_id)
    if upcoming:
        stmt = stmt.where(Event.ends_at >= now_utc())
    return [to_out(db, e) for e in db.scalars(stmt).all()]


@router.get("/clubs/{club_id}/events", response_model=list[EventOut])
def list_club_events(club_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Club officers also see drafts."""
    get_club_or_404(db, club_id)
    stmt = select(Event).where(Event.club_id == club_id).order_by(Event.starts_at)
    role = club_role_of(db, user.id, club_id)
    if role not in (ClubRole.OFFICER, ClubRole.PRESIDENT) and user.role.value != "SYSTEM_ADMIN":
        stmt = stmt.where(Event.status != EventStatus.DRAFT)
    return [to_out(db, e) for e in db.scalars(stmt).all()]


@router.get("/events/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: Session = Depends(get_db)):
    e = get_event_or_404(db, event_id)
    if e.status == EventStatus.DRAFT:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    return to_out(db, e)


@router.patch("/events/{event_id}", response_model=EventOut)
def update_event(event_id: int, body: EventUpdate, db: Session = Depends(get_db),
                 user: User = Depends(get_current_user)):
    e = get_event_or_404(db, event_id)
    require_club_role(db, user, e.club_id, ClubRole.OFFICER)
    if e.status not in (EventStatus.DRAFT, EventStatus.PUBLISHED):
        raise HTTPException(status.HTTP_409_CONFLICT, f"A {e.status.value} event cannot be edited")
    data = body.model_dump(exclude_unset=True)
    if "capacity" in data:
        taken = e.capacity - seats_left(db, e)
        if data["capacity"] < taken:
            raise HTTPException(status.HTTP_409_CONFLICT, f"Capacity cannot be lower than tickets already reserved ({taken})")
    for k, v in data.items():
        setattr(e, k, v)
    if as_utc(e.ends_at) <= as_utc(e.starts_at):
        raise HTTPException(422, "ends_at must be after starts_at")
    db.commit()
    return to_out(db, e)


def _change_event_status(db: Session, user: User, event_id: int, target: EventStatus) -> Event:
    e = get_event_or_404(db, event_id)
    require_club_role(db, user, e.club_id, ClubRole.OFFICER)
    try:
        transition_event(e, target)
    except InvalidTransition as ex:
        raise HTTPException(status.HTTP_409_CONFLICT, str(ex))
    return e


@router.post("/events/{event_id}/publish", response_model=EventOut)
def publish_event(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    e = _change_event_status(db, user, event_id, EventStatus.PUBLISHED)
    db.commit()
    return to_out(db, e)


@router.post("/events/{event_id}/cancel", response_model=EventOut)
def cancel_event(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    e = _change_event_status(db, user, event_id, EventStatus.CANCELLED)
    holders = []
    for t in e.tickets:
        if t.status == TicketStatus.RESERVED:
            transition_ticket(t, TicketStatus.CANCELLED)
            holders.append(t.user_id)
    notifier.notify(db, "event.cancelled", holders, event=e.title)
    db.commit()
    return to_out(db, e)


@router.post("/events/{event_id}/complete", response_model=EventOut)
def complete_event(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Closes the event; tickets that were not checked in become NO_SHOW."""
    e = _change_event_status(db, user, event_id, EventStatus.COMPLETED)
    for t in e.tickets:
        if t.status == TicketStatus.RESERVED:
            transition_ticket(t, TicketStatus.NO_SHOW)
    db.commit()
    return to_out(db, e)


# ---------------- Tickets ----------------
@router.post("/events/{event_id}/tickets", response_model=TicketOut, status_code=status.HTTP_201_CREATED)
def reserve_ticket(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    e = get_event_or_404(db, event_id, lock=True)
    rule = first_violation(TicketContext(db=db, event=e, user=user, now=now_utc()))
    if rule:
        raise HTTPException(status.HTTP_409_CONFLICT, {"code": rule.code, "message": rule.message})
    t = Ticket(event_id=e.id, user_id=user.id)
    db.add(t)
    notifier.notify(db, "ticket.reserved", [user.id], event=e.title)
    db.commit()
    return t


@router.get("/me/tickets", response_model=list[TicketOut])
def my_tickets(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Ticket).where(Ticket.user_id == user.id).order_by(Ticket.created_at.desc())).all()


def _own_ticket(db: Session, ticket_id: int, user: User) -> Ticket:
    t = db.get(Ticket, ticket_id)
    if not t or t.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ticket not found")
    return t


@router.post("/tickets/{ticket_id}/cancel", response_model=TicketOut)
def cancel_ticket(ticket_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    t = _own_ticket(db, ticket_id, user)
    if as_utc(t.event.starts_at) <= now_utc():
        raise HTTPException(status.HTTP_409_CONFLICT, "Tickets for an event that has started cannot be cancelled")
    try:
        transition_ticket(t, TicketStatus.CANCELLED)
    except InvalidTransition as e:
        raise HTTPException(status.HTTP_409_CONFLICT, str(e))
    db.commit()
    return t


@router.get("/tickets/{ticket_id}/qr", response_class=StreamingResponse,
            responses={200: {"content": {"image/png": {}}}})
def ticket_qr(ticket_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Returns the ticket QR code as PNG. The QR holds only a random token (no personal data)."""
    t = _own_ticket(db, ticket_id, user)
    buf = io.BytesIO()
    qrcode.make(t.qr_token).save(buf, format="PNG")
    buf.seek(0)
    return StreamingResponse(buf, media_type="image/png")


# ---------------- Check-in & attendance ----------------
@router.post("/events/{event_id}/check-in", response_model=TicketOut)
def check_in(event_id: int, body: CheckInIn, db: Session = Depends(get_db),
             user: User = Depends(get_current_user)):
    e = get_event_or_404(db, event_id)
    require_club_role(db, user, e.club_id, ClubRole.OFFICER)
    if e.status != EventStatus.PUBLISHED:
        raise HTTPException(status.HTTP_409_CONFLICT, "Event is not open for check-in")
    now = now_utc()
    opens = as_utc(e.starts_at) - timedelta(minutes=settings.checkin_open_minutes_before)
    if not (opens <= now <= as_utc(e.ends_at)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Outside the check-in time window")
    t = db.scalar(select(Ticket).where(Ticket.qr_token == body.qr_token))
    if not t or t.event_id != e.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No valid ticket found for this event")
    if t.status == TicketStatus.CHECKED_IN:
        raise HTTPException(status.HTTP_409_CONFLICT, "This ticket has already been checked in")
    try:
        transition_ticket(t, TicketStatus.CHECKED_IN)
    except InvalidTransition as ex:
        raise HTTPException(status.HTTP_409_CONFLICT, str(ex))
    t.checked_in_at = now
    db.commit()
    return t


def _attendance_report(e: Event) -> AttendanceOut:
    tickets = [t for t in e.tickets if t.status != TicketStatus.CANCELLED]
    checked = sum(t.status == TicketStatus.CHECKED_IN for t in tickets)
    no_show = sum(t.status == TicketStatus.NO_SHOW for t in tickets)
    reserved = len(tickets)
    return AttendanceOut(
        event_id=e.id, capacity=e.capacity, reserved=reserved, checked_in=checked, no_show=no_show,
        attendance_rate=round(checked / reserved, 3) if reserved else 0.0,
        attendees=[AttendeeOut.model_validate(t) for t in tickets],
    )


@router.get("/events/{event_id}/attendance", response_model=AttendanceOut)
def attendance(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    e = get_event_or_404(db, event_id)
    require_club_role(db, user, e.club_id, ClubRole.OFFICER)
    return _attendance_report(e)


@router.post("/events/{event_id}/attendance", response_model=AttendanceOut)
def mark_attendance(event_id: int, body: AttendanceMarksIn, db: Session = Depends(get_db),
                    user: User = Depends(get_current_user)):
    """Manual attendance (alternative to QR check-in): ticket id -> PRESENT / ABSENT.
    Only RESERVED tickets can be marked; a ticket that was already marked keeps its status."""
    e = get_event_or_404(db, event_id)
    require_club_role(db, user, e.club_id, ClubRole.OFFICER)
    if e.status not in (EventStatus.PUBLISHED, EventStatus.COMPLETED):
        raise HTTPException(status.HTTP_409_CONFLICT, "Attendance is only available for published events")
    targets = {"PRESENT": TicketStatus.CHECKED_IN, "ABSENT": TicketStatus.NO_SHOW}
    by_id = {t.id: t for t in e.tickets}
    now = now_utc()
    for ticket_id, mark in body.marks.items():
        t = by_id.get(ticket_id)
        target = targets.get(str(mark).upper())
        if t is None or target is None:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Invalid attendance entry for ticket {ticket_id}")
        if t.status == target:
            continue
        try:
            transition_ticket(t, target)
        except InvalidTransition:
            raise HTTPException(status.HTTP_409_CONFLICT,
                                f"Attendance for ticket {ticket_id} was already recorded as {t.status.value}")
        if target == TicketStatus.CHECKED_IN:
            t.checked_in_at = now
    db.commit()
    return _attendance_report(e)
