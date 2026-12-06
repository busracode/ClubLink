"""Demo data: `python seed.py` fills the database with sample users, clubs and events.
Password for all demo accounts: Demo1234
"""
from datetime import datetime, timedelta, timezone

from app.database import Base, SessionLocal, engine
from app.models import (
    Club, ClubRole, Event, EventStatus, EventVisibility, Membership, MembershipStatus,
    Ticket, User, UserRole,
)
from app.security import hash_password

PW = hash_password("Demo1234")
now = datetime.now(timezone.utc)


def main():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    admin = User(email="admin@clubhub.edu", full_name="System Admin", password_hash=PW, role=UserRole.SYSTEM_ADMIN)
    ayse = User(email="ayse@clubhub.edu", full_name="Ayse Yilmaz", student_no="2021001", password_hash=PW)
    mehmet = User(email="mehmet@clubhub.edu", full_name="Mehmet Kaya", student_no="2021002", password_hash=PW)
    zeynep = User(email="zeynep@clubhub.edu", full_name="Zeynep Demir", student_no="2022003", password_hash=PW)
    can = User(email="can@clubhub.edu", full_name="Can Ozturk", student_no="2023004", password_hash=PW)
    db.add_all([admin, ayse, mehmet, zeynep, can])
    db.flush()

    robotics = Club(name="Robotics Club", description="Arduino, ROS and competitions", created_by_id=ayse.id)
    music = Club(name="Music Club", description="Concerts and jam sessions", created_by_id=mehmet.id)
    db.add_all([robotics, music])
    db.flush()

    db.add_all([
        Membership(user_id=ayse.id, club_id=robotics.id, status=MembershipStatus.APPROVED, club_role=ClubRole.PRESIDENT),
        Membership(user_id=zeynep.id, club_id=robotics.id, status=MembershipStatus.APPROVED, club_role=ClubRole.OFFICER),
        Membership(user_id=can.id, club_id=robotics.id, status=MembershipStatus.PENDING,
                   application_note="I was in an FRC team in high school"),
        Membership(user_id=mehmet.id, club_id=music.id, status=MembershipStatus.APPROVED, club_role=ClubRole.PRESIDENT),
        Membership(user_id=zeynep.id, club_id=music.id, status=MembershipStatus.PENDING),
    ])

    ev1 = Event(club_id=robotics.id, created_by_id=ayse.id, title="Intro to Arduino Workshop",
                description="Bring your laptop!", location="Engineering B-201",
                starts_at=now + timedelta(days=3), ends_at=now + timedelta(days=3, hours=2),
                capacity=30, status=EventStatus.PUBLISHED)
    ev2 = Event(club_id=robotics.id, created_by_id=ayse.id, title="Members Meeting",
                location="Club room", starts_at=now + timedelta(minutes=30), ends_at=now + timedelta(hours=2),
                capacity=20, visibility=EventVisibility.MEMBERS_ONLY, status=EventStatus.PUBLISHED)
    ev3 = Event(club_id=music.id, created_by_id=mehmet.id, title="Spring Concert",
                location="Conference Hall", starts_at=now + timedelta(days=10), ends_at=now + timedelta(days=10, hours=3),
                capacity=200, status=EventStatus.PUBLISHED)
    ev4 = Event(club_id=music.id, created_by_id=mehmet.id, title="Jam Session (draft)",
                location="Music room", starts_at=now + timedelta(days=14), ends_at=now + timedelta(days=14, hours=2),
                capacity=15, status=EventStatus.DRAFT)
    db.add_all([ev1, ev2, ev3, ev4])
    db.flush()

    db.add_all([
        Ticket(event_id=ev1.id, user_id=can.id),
        Ticket(event_id=ev1.id, user_id=mehmet.id),
        Ticket(event_id=ev2.id, user_id=zeynep.id, qr_token="DEMO-QR-ZEYNEP"),  # fixed token for the check-in demo
        Ticket(event_id=ev3.id, user_id=ayse.id),
    ])
    db.commit()
    db.close()
    print("Demo data loaded. Password: Demo1234")
    print("  ayse@clubhub.edu   -> Robotics Club president (can approve memberships)")
    print("  zeynep@clubhub.edu -> Robotics Club officer (can run check-in)")
    print("  can@clubhub.edu    -> student who applied to Robotics Club (PENDING)")
    print("  admin@clubhub.edu  -> system admin")
    print("  Check-in demo: event 'Members Meeting', qr_token = DEMO-QR-ZEYNEP")


if __name__ == "__main__":
    main()
