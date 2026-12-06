from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import LoginIn, RegisterIn, TokenOut, UserOut
from app.security import create_access_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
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
        password_hash=hash_password(body.password),
    )
    db.add(user)
    db.commit()
    return user


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect e-mail or password")
    return TokenOut(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
