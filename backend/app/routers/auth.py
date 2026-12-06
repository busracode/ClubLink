from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ClubRole, Membership, MembershipStatus, User
from app.schemas import (
    LoginIn, ManagedClubOut, MeOut, ProfileUpdate, RegisterIn, TokenOut, UserOut,
)
from app.services.avatars import avatar_path
from app.security import (
    create_access_token, get_current_user, hash_password, require_system_admin, verify_password,
)

router = APIRouter(tags=["Auth"])


@router.post("/auth/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    if not body.kvkk_consent:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You must accept the KVKK privacy notice")
    conds = [User.email == body.email.lower()]
    if body.student_no:
        conds.append(User.student_no == body.student_no)
    if db.scalar(select(User.id).where(or_(*conds))):
        raise HTTPException(status.HTTP_409_CONFLICT, "This e-mail or student number is already registered")
    user = User(
        email=body.email.lower(),
        full_name=body.full_name,
        student_no=body.student_no,
        department=body.department,
        year=body.year,
        password_hash=hash_password(body.password),
    )
    db.add(user)
    db.commit()
    return user


@router.post("/auth/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect e-mail or password")
    return TokenOut(access_token=create_access_token(user.id))


def _me_out(db: Session, user: User) -> MeOut:
    """Current user plus the clubs they manage (OFFICER or PRESIDENT)."""
    managed = db.scalars(select(Membership).where(
        Membership.user_id == user.id,
        Membership.status == MembershipStatus.APPROVED,
        Membership.club_role.in_([ClubRole.OFFICER, ClubRole.PRESIDENT]),
    ).order_by(Membership.club_role.desc(), Membership.id)).all()
    out = MeOut.model_validate(user)
    out.managed_clubs = [ManagedClubOut(club_id=m.club_id, club_role=m.club_role) for m in managed]
    out.has_avatar = avatar_path(user.id) is not None
    return out


@router.get("/auth/me", response_model=MeOut)
def me(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _me_out(db, user)


@router.patch("/auth/me", response_model=MeOut)
def update_profile(body: ProfileUpdate, db: Session = Depends(get_db),
                   user: User = Depends(get_current_user)):
    for key, value in body.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(user, key, value)
    db.commit()
    return _me_out(db, user)


@router.get("/users", response_model=list[UserOut], tags=["Admin"])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_system_admin)):
    """All users — system admin only."""
    return db.scalars(select(User).order_by(User.full_name)).all()
