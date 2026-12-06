"""Request/response schemas (Pydantic). The Swagger docs are generated from these automatically."""
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

from app.models import (
    ClubRole, EventStatus, EventVisibility, MembershipStatus, TicketStatus, UserRole,
)

MAX_IMAGE_CHARS = 3_000_000  # ~2 MB image as a base64 data URL


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Auth / User ----------
class RegisterIn(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=120)
    student_no: str | None = Field(default=None, max_length=20)
    password: str = Field(min_length=8, max_length=72)
    department: str = Field(default="", max_length=120)
    year: str = Field(default="", max_length=10)
    kvkk_consent: bool = Field(description="Consent to the KVKK privacy notice (required)")


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(ORM):
    id: int
    email: EmailStr
    full_name: str
    student_no: str | None
    role: UserRole
    department: str = ""
    year: str = ""
    bio: str = ""


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    department: str | None = Field(default=None, max_length=120)
    year: str | None = Field(default=None, max_length=10)
    bio: str | None = Field(default=None, max_length=2000)


class ManagedClubOut(BaseModel):
    club_id: int
    club_role: ClubRole


class MeOut(UserOut):
    managed_clubs: list[ManagedClubOut] = []
    has_avatar: bool = False


# ---------- Club ----------
class ClubIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str = ""
    category: str = Field(default="Technology", max_length=40)
    image: str = Field(default="", max_length=MAX_IMAGE_CHARS)


class ClubUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = None
    category: str | None = Field(default=None, max_length=40)
    image: str | None = Field(default=None, max_length=MAX_IMAGE_CHARS)


class ClubOut(ORM):
    id: int
    name: str
    description: str
    category: str = "Technology"
    image: str = ""
    created_by_id: int
    created_at: datetime
    member_count: int = 0
    manager_id: int | None = None


class AssignManagerIn(BaseModel):
    user_id: int


# ---------- Membership ----------
class JoinIn(BaseModel):
    interest: str = Field(default="", max_length=120)
    application_note: str = ""


class MembershipDecisionIn(BaseModel):
    approve: bool


class MembershipRoleIn(BaseModel):
    club_role: ClubRole


class MembershipOut(ORM):
    id: int
    user_id: int
    club_id: int
    status: MembershipStatus
    club_role: ClubRole
    interest: str = ""
    application_note: str
    created_at: datetime
    decided_at: datetime | None
    user: UserOut


# ---------- Event ----------
class EventIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    description: str = ""
    location: str = Field(min_length=1, max_length=200)
    starts_at: datetime
    ends_at: datetime
    capacity: int = Field(gt=0, le=10000)
    visibility: EventVisibility = EventVisibility.PUBLIC
    category: str = Field(default="Technology", max_length=40)
    image: str = Field(default="", max_length=MAX_IMAGE_CHARS)
    registration_deadline: datetime | None = None

    @model_validator(mode="after")
    def check_times(self):
        if self.ends_at <= self.starts_at:
            raise ValueError("ends_at must be after starts_at")
        if self.registration_deadline and self.registration_deadline > self.starts_at:
            raise ValueError("registration_deadline must not be after starts_at")
        return self


class EventUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    location: str | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    capacity: int | None = Field(default=None, gt=0, le=10000)
    visibility: EventVisibility | None = None
    category: str | None = Field(default=None, max_length=40)
    image: str | None = Field(default=None, max_length=MAX_IMAGE_CHARS)
    registration_deadline: datetime | None = None


class EventOut(ORM):
    id: int
    club_id: int
    title: str
    description: str
    location: str
    starts_at: datetime
    ends_at: datetime
    capacity: int
    visibility: EventVisibility
    status: EventStatus
    category: str = "Technology"
    image: str = ""
    registration_deadline: datetime | None = None
    seats_left: int = 0


# ---------- Ticket ----------
class TicketOut(ORM):
    id: int
    event_id: int
    user_id: int
    qr_token: str
    status: TicketStatus
    created_at: datetime
    checked_in_at: datetime | None


class AttendeeOut(TicketOut):
    user: UserOut


class CheckInIn(BaseModel):
    qr_token: str


class AttendanceMarksIn(BaseModel):
    """Manual attendance: ticket id -> PRESENT or ABSENT."""
    marks: dict[int, str]


class AttendanceOut(BaseModel):
    event_id: int
    capacity: int
    reserved: int
    checked_in: int
    no_show: int
    attendance_rate: float
    attendees: list[AttendeeOut]


class NotificationOut(ORM):
    id: int
    message: str
    is_read: bool
    created_at: datetime
