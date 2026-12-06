"""Demo data: `python seed.py` resets the database and fills it with sample users, clubs and events.

Two demo sets are loaded:
  * Backend/Postman demo  — password Demo1234   (ayse@, zeynep@, can@, mehmet@, admin@clubhub.edu)
  * Frontend (Campus Hub) — password Campus123! (alex.morgan@, emma.carter@, sam.wilson@, admin@campus.edu)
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

    robotics = Club(name="Robotics Club", description="Arduino, ROS and competitions",
                    category="Technology", created_by_id=ayse.id)
    music = Club(name="Music Club", description="Concerts and jam sessions",
                 category="Arts", created_by_id=mehmet.id)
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
    db.flush()
    seed_frontend_demo(db)
    db.commit()
    db.close()
    print("Demo data loaded. Password: Demo1234")
    print("  ayse@clubhub.edu   -> Robotics Club president (can approve memberships)")
    print("  zeynep@clubhub.edu -> Robotics Club officer (can run check-in)")
    print("  can@clubhub.edu    -> student who applied to Robotics Club (PENDING)")
    print("  admin@clubhub.edu  -> system admin")
    print("  Check-in demo: event 'Members Meeting', qr_token = DEMO-QR-ZEYNEP")
    print("Frontend demo accounts. Password: Campus123!")
    print("  alex.morgan@campus.edu -> student")
    print("  emma.carter@campus.edu -> club manager (Software and Technology Club)")
    print("  admin@campus.edu       -> system admin")


FRONTEND_CLUBS = [
    ("Software and Technology Club", "Technology",
     "Weekly coding workshops, student hackathons, and collaborative software projects."),
    ("Photography Club", "Arts",
     "Campus photo walks, practical photography workshops, and student exhibitions."),
    ("Rowing Club", "Sports",
     "Morning water training, collegiate regattas, and beginner-friendly fitness sessions."),
    ("Astronomy and Space Club", "Science",
     "Night-sky observations, astronomy talks, and beginner telescope workshops."),
    ("Entrepreneurship Club", "Business",
     "Entrepreneurship talks, business model workshops, and student startup presentations."),
    ("Civic Impact & Volunteering", "Social",
     "Community outreach drives, campus sustainability initiatives, and local tutoring."),
]

# (title, club index, category, days from today, start hour, duration hours, location, capacity)
FRONTEND_EVENTS = [
    ("Python and Data Analytics Workshop", 0, "Technology", 3, 16, 2, "Technology Center, Workshop Room 2", 100),
    ("AI and Robotics Day", 0, "Technology", 6, 14, 3.5, "Main Campus, Conference Room B", 60),
    ("Career and Internship Fair", 4, "Business", 10, 10.5, 5.5, "Main Campus, Main Event Hall", 200),
    ("Acoustic Evening on Campus", 1, "Arts", 13, 18.5, 2.5, "Main Campus, Outdoor Event Area", 80),
    ("Stargazing at the Campus Observatory", 3, "Science", 33, 20, 2, "Observatory Terrace", 40),
    ("Campus Green Day Drive", 5, "Social", 39, 11, 4, "South Campus, Green Quad", 60),
]


def seed_frontend_demo(db):
    """Demo data matching the Campus Hub frontend (password Campus123!)."""
    pw = hash_password("Campus123!")
    alex = User(email="alex.morgan@campus.edu", full_name="Alex Morgan", password_hash=pw,
                department="Computer Science", year="3",
                bio="Curious about technology, photography and campus life.")
    emma = User(email="emma.carter@campus.edu", full_name="Emma Carter", password_hash=pw,
                department="Computer Science", year="4")
    admin = User(email="admin@campus.edu", full_name="System Admin", password_hash=pw,
                 department="Student Affairs", role=UserRole.SYSTEM_ADMIN)
    sam = User(email="sam.wilson@campus.edu", full_name="Sam Wilson", password_hash=pw,
               department="Engineering", year="2")
    db.add_all([alex, emma, admin, sam])
    db.flush()

    clubs = []
    for name, category, description in FRONTEND_CLUBS:
        club = Club(name=name, category=category, description=description, created_by_id=admin.id)
        db.add(club)
        clubs.append(club)
    db.flush()
    software, photography = clubs[0], clubs[1]

    db.add_all([
        Membership(user_id=emma.id, club_id=software.id, status=MembershipStatus.APPROVED,
                   club_role=ClubRole.PRESIDENT),
        Membership(user_id=alex.id, club_id=photography.id, status=MembershipStatus.PENDING,
                   interest="Photo walks", application_note="I would love to learn campus photography."),
        Membership(user_id=sam.id, club_id=software.id, status=MembershipStatus.PENDING,
                   interest="Weekly Coding Labs",
                   application_note="I enjoy building web applications and learning with others."),
    ])

    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    events = []
    for title, club_i, category, days, hour, hours, location, capacity in FRONTEND_EVENTS:
        starts = today + timedelta(days=days, hours=hour)
        club = clubs[club_i]
        event = Event(club_id=club.id, created_by_id=emma.id if club_i == 0 else admin.id,
                      title=title, category=category, location=location, capacity=capacity,
                      starts_at=starts, ends_at=starts + timedelta(hours=hours),
                      registration_deadline=starts, status=EventStatus.PUBLISHED,
                      description=f"Join {club.name} for {title}. Meet fellow students, explore new "
                                  "ideas and take part in a welcoming campus community. Open to all "
                                  "students, with no club membership required.")
        db.add(event)
        events.append(event)
    db.flush()
    db.add_all([
        Ticket(event_id=events[0].id, user_id=alex.id),
        Ticket(event_id=events[1].id, user_id=sam.id),
    ])


if __name__ == "__main__":
    main()
