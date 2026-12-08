import os
from datetime import datetime, timedelta, timezone

os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["JWT_SECRET"] = "test-secret-key-that-is-at-least-32-bytes-long"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def register_and_login(client, email, name="Test User"):
    r = client.post("/auth/register", json={
        "email": email, "full_name": name, "password": "password123", "kvkk_consent": True,
    })
    assert r.status_code == 201, r.text
    token = client.post("/auth/login", json={"email": email, "password": "password123"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def iso(delta: timedelta) -> str:
    return (datetime.now(timezone.utc) + delta).isoformat()


def make_club(client, name, president_headers):
    """Clubs can only be created by the system admin (POST /clubs requires SYSTEM_ADMIN),
    so the fixture inserts the club directly and makes the given user its PRESIDENT."""
    from app.database import SessionLocal
    from app.models import Club, ClubRole, Membership, MembershipStatus

    uid = client.get("/auth/me", headers=president_headers).json()["id"]
    with SessionLocal() as db:
        club = Club(name=name, description="x", created_by_id=uid)
        db.add(club)
        db.flush()
        db.add(Membership(user_id=uid, club_id=club.id, status=MembershipStatus.APPROVED,
                          club_role=ClubRole.PRESIDENT))
        db.commit()
        club_id = club.id
    return client.get(f"/clubs/{club_id}").json()


@pytest.fixture
def setup(client):
    """One president, one student, one club and one published event (tomorrow, capacity 2)."""
    pres = register_and_login(client, "pres@uni.edu", "President")
    stu = register_and_login(client, "stu@uni.edu", "Student")
    club = make_club(client, "Robotics", president_headers=pres)
    ev = client.post(f"/clubs/{club['id']}/events", headers=pres, json={
        "title": "Arduino Workshop", "location": "B-201",
        "starts_at": iso(timedelta(days=1)), "ends_at": iso(timedelta(days=1, hours=2)), "capacity": 2,
    }).json()
    client.post(f"/events/{ev['id']}/publish", headers=pres)
    return {"pres": pres, "stu": stu, "club": club, "event": ev}
