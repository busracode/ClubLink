"""The logged-in user's own data: memberships, notifications, KVKK data erasure."""
from fastapi import APIRouter, Depends, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Membership, Notification, User
from app.schemas import MembershipOut, NotificationOut
from app.security import get_current_user

router = APIRouter(prefix="/me", tags=["Me"])


@router.get("/memberships", response_model=list[MembershipOut])
def my_memberships(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Membership).where(Membership.user_id == user.id)).all()


@router.get("/notifications", response_model=list[NotificationOut])
def my_notifications(unread_only: bool = False, db: Session = Depends(get_db),
                     user: User = Depends(get_current_user)):
    stmt = select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc())
    if unread_only:
        stmt = stmt.where(Notification.is_read.is_(False))
    return db.scalars(stmt).all()


@router.post("/notifications/read-all", status_code=status.HTTP_204_NO_CONTENT)
def read_all(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.execute(update(Notification).where(Notification.user_id == user.id).values(is_read=True))
    db.commit()


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def anonymize_me(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """KVKK Art. 7 — erasure/anonymisation of personal data.
    The record is not deleted so attendance statistics stay correct; identifying data is anonymised."""
    user.email = f"deleted-{user.id}@anon.invalid"
    user.full_name = "Deleted User"
    user.student_no = None
    user.password_hash = "!"
    db.commit()
