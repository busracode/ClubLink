"""Clubs and the membership application / approval flow."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Club, ClubRole, Membership, MembershipStatus, User
from app.schemas import (
    ClubIn, ClubOut, JoinIn, MembershipDecisionIn, MembershipOut, MembershipRoleIn,
)
from app.security import get_current_user
from app.services import notifier
from app.services.permissions import require_club_role
from app.services.state_machine import InvalidTransition, transition_membership

router = APIRouter(tags=["Clubs & Memberships"])


def get_club_or_404(db: Session, club_id: int) -> Club:
    club = db.get(Club, club_id)
    if not club:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Club not found")
    return club


@router.post("/clubs", response_model=ClubOut, status_code=status.HTTP_201_CREATED)
def create_club(body: ClubIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if db.scalar(select(Club.id).where(Club.name == body.name)):
        raise HTTPException(status.HTTP_409_CONFLICT, "A club with this name already exists")
    club = Club(name=body.name, description=body.description, created_by_id=user.id)
    db.add(club)
    db.flush()
    # The founder automatically becomes an approved PRESIDENT
    db.add(Membership(user_id=user.id, club_id=club.id, status=MembershipStatus.APPROVED,
                      club_role=ClubRole.PRESIDENT, decided_by_id=user.id,
                      decided_at=datetime.now(timezone.utc)))
    db.commit()
    return club


@router.get("/clubs", response_model=list[ClubOut])
def list_clubs(q: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Club).order_by(Club.name)
    if q:
        stmt = stmt.where(Club.name.ilike(f"%{q}%"))
    return db.scalars(stmt).all()


@router.get("/clubs/{club_id}", response_model=ClubOut)
def get_club(club_id: int, db: Session = Depends(get_db)):
    return get_club_or_404(db, club_id)


# ---------------- Membership ----------------
@router.post("/clubs/{club_id}/join", response_model=MembershipOut, status_code=status.HTTP_201_CREATED)
def join_club(club_id: int, body: JoinIn, db: Session = Depends(get_db),
              user: User = Depends(get_current_user)):
    club = get_club_or_404(db, club_id)
    m = db.scalar(select(Membership).where(Membership.user_id == user.id, Membership.club_id == club_id))
    try:
        if m is None:
            m = Membership(user_id=user.id, club_id=club_id, application_note=body.application_note)
            db.add(m)
        else:
            transition_membership(m, MembershipStatus.PENDING)  # REJECTED/LEFT -> PENDING
            m.application_note = body.application_note
            m.club_role = ClubRole.MEMBER
            m.decided_by_id = m.decided_at = None
    except InvalidTransition:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            f"You already have a {m.status.value} membership in this club")
    db.flush()
    officers = [x.user_id for x in club.memberships
                if x.status == MembershipStatus.APPROVED and x.club_role == ClubRole.PRESIDENT]
    notifier.notify(db, "membership.requested", officers, club=club.name, user=user.full_name)
    db.commit()
    db.refresh(m)
    return m


@router.get("/clubs/{club_id}/memberships", response_model=list[MembershipOut])
def list_memberships(club_id: int, status_filter: MembershipStatus | None = None,
                     db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    get_club_or_404(db, club_id)
    require_club_role(db, user, club_id, ClubRole.OFFICER)
    stmt = select(Membership).where(Membership.club_id == club_id).order_by(Membership.created_at)
    if status_filter:
        stmt = stmt.where(Membership.status == status_filter)
    return db.scalars(stmt).all()


def _get_membership(db: Session, membership_id: int) -> Membership:
    m = db.get(Membership, membership_id)
    if not m:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Membership not found")
    return m


@router.post("/memberships/{membership_id}/decision", response_model=MembershipOut)
def decide_membership(membership_id: int, body: MembershipDecisionIn,
                      db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Approve/reject a membership — club PRESIDENT or system admin only."""
    m = _get_membership(db, membership_id)
    require_club_role(db, user, m.club_id, ClubRole.PRESIDENT)
    target = MembershipStatus.APPROVED if body.approve else MembershipStatus.REJECTED
    try:
        transition_membership(m, target)
    except InvalidTransition as e:
        raise HTTPException(status.HTTP_409_CONFLICT, str(e))
    m.decided_by_id = user.id
    m.decided_at = datetime.now(timezone.utc)
    event_name = "membership.approved" if body.approve else "membership.rejected"
    notifier.notify(db, event_name, [m.user_id], club=m.club.name)
    db.commit()
    return m


@router.patch("/memberships/{membership_id}/role", response_model=MembershipOut)
def change_role(membership_id: int, body: MembershipRoleIn,
                db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    m = _get_membership(db, membership_id)
    require_club_role(db, user, m.club_id, ClubRole.PRESIDENT)
    if m.status != MembershipStatus.APPROVED:
        raise HTTPException(status.HTTP_409_CONFLICT, "Only approved members can have their role changed")
    m.club_role = body.club_role
    db.commit()
    return m


@router.post("/memberships/{membership_id}/leave", response_model=MembershipOut)
def leave(membership_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    m = _get_membership(db, membership_id)
    if m.user_id != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only leave your own membership")
    try:
        transition_membership(m, MembershipStatus.LEFT)
    except InvalidTransition as e:
        raise HTTPException(status.HTTP_409_CONFLICT, str(e))
    db.commit()
    return m
