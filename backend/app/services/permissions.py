"""Role-based access control (RBAC) inside a club."""
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import ClubRole, Membership, MembershipStatus, User, UserRole

ROLE_RANK = {ClubRole.MEMBER: 1, ClubRole.OFFICER: 2, ClubRole.PRESIDENT: 3}


def club_role_of(db: Session, user_id: int, club_id: int) -> ClubRole | None:
    m = db.scalar(select(Membership).where(
        Membership.user_id == user_id,
        Membership.club_id == club_id,
        Membership.status == MembershipStatus.APPROVED,
    ))
    return m.club_role if m else None


def require_club_role(db: Session, user: User, club_id: int, minimum: ClubRole) -> None:
    """Checks that the user has at least the `minimum` role in the club.
    A system admin can do everything in every club."""
    if user.role == UserRole.SYSTEM_ADMIN:
        return
    role = club_role_of(db, user.id, club_id)
    if role is None or ROLE_RANK[role] < ROLE_RANK[minimum]:
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            f"This action requires at least the {minimum.value} role in the club")
