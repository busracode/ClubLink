"""The logged-in user's own data: memberships, notifications, profile photo, KVKK data erasure."""
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import FileResponse
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Membership, Notification, User
from app.schemas import MembershipOut, NotificationOut
from app.security import get_current_user
from app.services import avatars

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
    avatars.delete_avatar(user.id)
    db.commit()


# ---------------- Profile photo ----------------
@router.put("/avatar", status_code=status.HTTP_204_NO_CONTENT,
            openapi_extra={"requestBody": {"required": True, "content": {
                t: {"schema": {"type": "string", "format": "binary"}} for t in avatars.MEDIA_TYPES.values()}}})
async def upload_avatar(request: Request, user: User = Depends(get_current_user)):
    """Upload a profile photo as the raw request body (JPEG, PNG or WebP, max 2 MB).
    The file type is taken from the file's own first bytes, not from the client."""
    declared = request.headers.get("content-length")
    if declared and declared.isdigit() and int(declared) > avatars.max_bytes():
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "The photo must be 2 MB or smaller")
    data = await request.body()
    try:
        avatars.save_avatar(user.id, data)
    except avatars.AvatarError as ex:
        raise HTTPException(ex.status, str(ex))


@router.get("/avatar", response_class=FileResponse, responses={200: {"content": {"image/*": {}}}})
def get_avatar(user: User = Depends(get_current_user)):
    path = avatars.avatar_path(user.id)
    if path is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No profile photo")
    return FileResponse(path, media_type=avatars.MEDIA_TYPES[path.suffix],
                        headers={"Cache-Control": "no-store"})


@router.delete("/avatar", status_code=status.HTTP_204_NO_CONTENT)
def remove_avatar(user: User = Depends(get_current_user)):
    avatars.delete_avatar(user.id)
