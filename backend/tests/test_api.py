"""API test scenarios. Test IDs match the test table in report section 5.12."""
from datetime import datetime, timedelta, timezone

from app.database import SessionLocal
from app.models import Event
from tests.conftest import iso, register_and_login


# ---------- AUTH ----------
def test_TC01_register_login_me(client):
    h = register_and_login(client, "a@uni.edu", "Ali")
    r = client.get("/auth/me", headers=h)
    assert r.status_code == 200 and r.json()["email"] == "a@uni.edu"


def test_TC02_register_requires_kvkk_consent(client):
    r = client.post("/auth/register", json={"email": "b@uni.edu", "full_name": "Bora",
                                            "password": "password123", "kvkk_consent": False})
    assert r.status_code == 400


def test_TC03_wrong_password_rejected(client):
    register_and_login(client, "c@uni.edu")
    r = client.post("/auth/login", json={"email": "c@uni.edu", "password": "wrongpass1"})
    assert r.status_code == 401


def test_TC04_protected_endpoint_requires_token(client):
    assert client.get("/auth/me").status_code == 401


# ---------- MEMBERSHIP ----------
def test_TC05_membership_approval_flow(client, setup):
    cid = setup["club"]["id"]
    m = client.post(f"/clubs/{cid}/join", json={"application_note": "Hello"}, headers=setup["stu"]).json()
    assert m["status"] == "PENDING"
    pending = client.get(f"/clubs/{cid}/memberships?status_filter=PENDING", headers=setup["pres"]).json()
    assert len(pending) == 1
    r = client.post(f"/memberships/{m['id']}/decision", json={"approve": True}, headers=setup["pres"])
    assert r.json()["status"] == "APPROVED"
    notes = client.get("/me/notifications", headers=setup["stu"]).json()
    assert any("approved" in n["message"] for n in notes)


def test_TC06_student_cannot_approve(client, setup):
    cid = setup["club"]["id"]
    other = register_and_login(client, "o@uni.edu")
    m = client.post(f"/clubs/{cid}/join", json={}, headers=other).json()
    r = client.post(f"/memberships/{m['id']}/decision", json={"approve": True}, headers=setup["stu"])
    assert r.status_code == 403


def test_TC07_duplicate_join_rejected(client, setup):
    cid = setup["club"]["id"]
    client.post(f"/clubs/{cid}/join", json={}, headers=setup["stu"])
    assert client.post(f"/clubs/{cid}/join", json={}, headers=setup["stu"]).status_code == 409


def test_TC08_rejected_can_reapply(client, setup):
    cid = setup["club"]["id"]
    m = client.post(f"/clubs/{cid}/join", json={}, headers=setup["stu"]).json()
    client.post(f"/memberships/{m['id']}/decision", json={"approve": False}, headers=setup["pres"])
    r = client.post(f"/clubs/{cid}/join", json={}, headers=setup["stu"])
    assert r.status_code == 201 and r.json()["status"] == "PENDING"


# ---------- EVENTS ----------
def test_TC09_student_cannot_create_event(client, setup):
    r = client.post(f"/clubs/{setup['club']['id']}/events", headers=setup["stu"], json={
        "title": "Xx", "location": "Y", "starts_at": iso(timedelta(days=1)),
        "ends_at": iso(timedelta(days=1, hours=1)), "capacity": 10})
    assert r.status_code == 403


def test_TC10_event_end_before_start_invalid(client, setup):
    r = client.post(f"/clubs/{setup['club']['id']}/events", headers=setup["pres"], json={
        "title": "Xx", "location": "Y", "starts_at": iso(timedelta(days=2)),
        "ends_at": iso(timedelta(days=1)), "capacity": 10})
    assert r.status_code == 422


def test_TC11_draft_not_in_public_feed(client, setup):
    client.post(f"/clubs/{setup['club']['id']}/events", headers=setup["pres"], json={
        "title": "Draft event", "location": "Y", "starts_at": iso(timedelta(days=3)),
        "ends_at": iso(timedelta(days=3, hours=1)), "capacity": 10})
    titles = [e["title"] for e in client.get("/events").json()]
    assert "Draft event" not in titles and "Arduino Workshop" in titles


def test_TC11b_event_times_keep_utc_offset(client, setup):
    """MT-22: times read back from the database must still say they are UTC,
    otherwise the browser shows them in local time (3 hours early in Turkey)."""
    pres = setup["pres"]
    r = client.post(f"/clubs/{setup['club']['id']}/events", headers=pres, json={
        "title": "Time check", "location": "Y",
        "starts_at": "2030-05-10T14:00:00+03:00", "ends_at": "2030-05-10T16:00:00+03:00",
        "capacity": 10})
    assert r.status_code == 201, r.text
    client.post(f"/events/{r.json()['id']}/publish", headers=pres)
    ev = client.get(f"/events/{r.json()['id']}").json()
    start = datetime.fromisoformat(ev["starts_at"].replace("Z", "+00:00"))
    assert start.tzinfo is not None
    assert start == datetime(2030, 5, 10, 11, 0, tzinfo=timezone.utc)


# ---------- TICKETS (decision table rules) ----------
def test_TC12_reserve_ticket_and_seats_decrease(client, setup):
    eid = setup["event"]["id"]
    r = client.post(f"/events/{eid}/tickets", headers=setup["stu"])
    assert r.status_code == 201 and r.json()["status"] == "RESERVED"
    assert client.get(f"/events/{eid}").json()["seats_left"] == 1


def test_TC13_duplicate_ticket_rejected_R4(client, setup):
    eid = setup["event"]["id"]
    client.post(f"/events/{eid}/tickets", headers=setup["stu"])
    r = client.post(f"/events/{eid}/tickets", headers=setup["stu"])
    assert r.status_code == 409 and r.json()["detail"]["code"] == "ALREADY_HAS_TICKET"


def test_TC14_capacity_full_R5(client, setup):
    eid = setup["event"]["id"]
    for i in range(2):
        h = register_and_login(client, f"u{i}@uni.edu")
        assert client.post(f"/events/{eid}/tickets", headers=h).status_code == 201
    r = client.post(f"/events/{eid}/tickets", headers=setup["stu"])
    assert r.json()["detail"]["code"] == "SOLD_OUT"


def test_TC15_members_only_R3(client, setup):
    cid = setup["club"]["id"]
    ev = client.post(f"/clubs/{cid}/events", headers=setup["pres"], json={
        "title": "Members meeting", "location": "Z", "starts_at": iso(timedelta(days=1)),
        "ends_at": iso(timedelta(days=1, hours=1)), "capacity": 50, "visibility": "MEMBERS_ONLY"}).json()
    client.post(f"/events/{ev['id']}/publish", headers=setup["pres"])
    r = client.post(f"/events/{ev['id']}/tickets", headers=setup["stu"])
    assert r.json()["detail"]["code"] == "MEMBERS_ONLY"
    m = client.post(f"/clubs/{cid}/join", json={}, headers=setup["stu"]).json()
    client.post(f"/memberships/{m['id']}/decision", json={"approve": True}, headers=setup["pres"])
    assert client.post(f"/events/{ev['id']}/tickets", headers=setup["stu"]).status_code == 201


def test_TC16_unpublished_event_R1(client, setup):
    ev = client.post(f"/clubs/{setup['club']['id']}/events", headers=setup["pres"], json={
        "title": "Dd", "location": "Z", "starts_at": iso(timedelta(days=1)),
        "ends_at": iso(timedelta(days=1, hours=1)), "capacity": 5}).json()
    r = client.post(f"/events/{ev['id']}/tickets", headers=setup["stu"])
    assert r.json()["detail"]["code"] == "EVENT_NOT_PUBLISHED"


def test_TC16b_registration_deadline_passed_R2b(client, setup):
    cid = setup["club"]["id"]
    ev = client.post(f"/clubs/{cid}/events", headers=setup["pres"], json={
        "title": "Late", "location": "Z", "starts_at": iso(timedelta(days=1)),
        "ends_at": iso(timedelta(days=1, hours=1)), "capacity": 5,
        "registration_deadline": iso(timedelta(hours=-1))}).json()
    client.post(f"/events/{ev['id']}/publish", headers=setup["pres"])
    r = client.post(f"/events/{ev['id']}/tickets", headers=setup["stu"])
    assert r.status_code == 409 and r.json()["detail"]["code"] == "REGISTRATION_CLOSED"

    ev2 = client.post(f"/clubs/{cid}/events", headers=setup["pres"], json={
        "title": "Open", "location": "Z", "starts_at": iso(timedelta(days=2)),
        "ends_at": iso(timedelta(days=2, hours=1)), "capacity": 5,
        "registration_deadline": iso(timedelta(days=1))}).json()
    client.post(f"/events/{ev2['id']}/publish", headers=setup["pres"])
    assert client.post(f"/events/{ev2['id']}/tickets", headers=setup["stu"]).status_code == 201


def test_TC17_cancel_ticket_frees_seat_and_can_rebook(client, setup):
    eid = setup["event"]["id"]
    t = client.post(f"/events/{eid}/tickets", headers=setup["stu"]).json()
    assert client.post(f"/tickets/{t['id']}/cancel", headers=setup["stu"]).json()["status"] == "CANCELLED"
    assert client.get(f"/events/{eid}").json()["seats_left"] == 2
    assert client.post(f"/events/{eid}/tickets", headers=setup["stu"]).status_code == 201


def test_TC18_ticket_qr_png(client, setup):
    t = client.post(f"/events/{setup['event']['id']}/tickets", headers=setup["stu"]).json()
    r = client.get(f"/tickets/{t['id']}/qr", headers=setup["stu"])
    assert r.status_code == 200 and r.content[:4] == b"\x89PNG"


# ---------- CHECK-IN & ATTENDANCE ----------
def _move_event_to_now(event_id):
    """Move the event to now for check-in tests."""
    from datetime import datetime, timezone
    with SessionLocal() as db:
        e = db.get(Event, event_id)
        e.starts_at = datetime.now(timezone.utc) - timedelta(minutes=5)
        e.ends_at = datetime.now(timezone.utc) + timedelta(hours=1)
        db.commit()


def test_TC19_checkin_too_early_rejected(client, setup):
    eid = setup["event"]["id"]
    t = client.post(f"/events/{eid}/tickets", headers=setup["stu"]).json()
    r = client.post(f"/events/{eid}/check-in", json={"qr_token": t["qr_token"]}, headers=setup["pres"])
    assert r.status_code == 409 and "window" in r.json()["detail"]


def test_TC20_checkin_and_attendance_report(client, setup):
    eid = setup["event"]["id"]
    t1 = client.post(f"/events/{eid}/tickets", headers=setup["stu"]).json()
    other = register_and_login(client, "x@uni.edu")
    client.post(f"/events/{eid}/tickets", headers=other)
    _move_event_to_now(eid)

    r = client.post(f"/events/{eid}/check-in", json={"qr_token": t1["qr_token"]}, headers=setup["pres"])
    assert r.status_code == 200 and r.json()["status"] == "CHECKED_IN"
    # the same QR cannot be scanned twice
    r2 = client.post(f"/events/{eid}/check-in", json={"qr_token": t1["qr_token"]}, headers=setup["pres"])
    assert r2.status_code == 409

    client.post(f"/events/{eid}/complete", headers=setup["pres"])
    rep = client.get(f"/events/{eid}/attendance", headers=setup["pres"]).json()
    assert rep["checked_in"] == 1 and rep["no_show"] == 1 and rep["attendance_rate"] == 0.5


def test_TC21_invalid_qr_rejected(client, setup):
    eid = setup["event"]["id"]
    _move_event_to_now(eid)
    r = client.post(f"/events/{eid}/check-in", json={"qr_token": "fake"}, headers=setup["pres"])
    assert r.status_code == 404


def test_TC22_student_cannot_check_in_others(client, setup):
    eid = setup["event"]["id"]
    t = client.post(f"/events/{eid}/tickets", headers=setup["stu"]).json()
    _move_event_to_now(eid)
    r = client.post(f"/events/{eid}/check-in", json={"qr_token": t["qr_token"]}, headers=setup["stu"])
    assert r.status_code == 403


def test_TC23_cancel_event_cancels_tickets_and_notifies(client, setup):
    eid = setup["event"]["id"]
    client.post(f"/events/{eid}/tickets", headers=setup["stu"])
    client.post(f"/events/{eid}/cancel", headers=setup["pres"])
    tickets = client.get("/me/tickets", headers=setup["stu"]).json()
    assert tickets[0]["status"] == "CANCELLED"
    assert any("cancelled" in n["message"] for n in client.get("/me/notifications", headers=setup["stu"]).json())


def test_TC24_kvkk_anonymize(client):
    h = register_and_login(client, "del@uni.edu")
    assert client.delete("/me", headers=h).status_code == 204
    assert client.post("/auth/login", json={"email": "del@uni.edu", "password": "password123"}).status_code == 401


# ---------- FRONTEND INTEGRATION ENDPOINTS ----------
def _make_admin(email="root@uni.edu"):
    from app.models import User, UserRole
    with SessionLocal() as db:
        u = db.query(User).filter_by(email=email).one()
        u.role = UserRole.SYSTEM_ADMIN
        db.commit()


def test_TC25_me_lists_managed_clubs_and_profile_update(client, setup):
    me = client.get("/auth/me", headers=setup["pres"]).json()
    assert me["managed_clubs"][0]["club_role"] == "PRESIDENT"
    r = client.patch("/auth/me", json={"department": "CS", "year": "3", "bio": "Hi"}, headers=setup["stu"])
    assert r.status_code == 200 and r.json()["department"] == "CS"


def test_TC26_admin_lists_users_and_assigns_manager(client, setup):
    admin = register_and_login(client, "root@uni.edu", "Root Admin")
    _make_admin()
    assert client.get("/users", headers=setup["stu"]).status_code == 403
    users = client.get("/users", headers=admin).json()
    assert len(users) == 3
    club = client.post("/clubs", json={"name": "Chess Club", "category": "Social"}, headers=admin).json()
    assert club["manager_id"] is None and club["member_count"] == 0
    stu_id = client.get("/auth/me", headers=setup["stu"]).json()["id"]
    r = client.post(f"/clubs/{club['id']}/manager", json={"user_id": stu_id}, headers=admin)
    assert r.status_code == 200 and r.json()["manager_id"] == stu_id
    me = client.get("/auth/me", headers=setup["stu"]).json()
    assert me["managed_clubs"][0]["club_id"] == club["id"]


def test_TC26b_only_admin_can_create_club(client, setup):
    r = client.post("/clubs", json={"name": "Student Club", "category": "Social"}, headers=setup["stu"])
    assert r.status_code == 403
    r = client.post("/clubs", json={"name": "President Club", "category": "Social"}, headers=setup["pres"])
    assert r.status_code == 403
    assert client.post("/clubs", json={"name": "Anon Club"}).status_code == 401
    assert all(c["name"] == "Robotics" for c in client.get("/clubs").json())


def test_TC27_manual_attendance(client, setup):
    eid = setup["event"]["id"]
    t = client.post(f"/events/{eid}/tickets", headers=setup["stu"]).json()
    r = client.post(f"/events/{eid}/attendance", json={"marks": {str(t["id"]): "PRESENT"}}, headers=setup["pres"])
    assert r.status_code == 200 and r.json()["checked_in"] == 1
    assert r.json()["attendees"][0]["user"]["email"] == "stu@uni.edu"
    r2 = client.post(f"/events/{eid}/attendance", json={"marks": {str(t["id"]): "ABSENT"}}, headers=setup["pres"])
    assert r2.status_code == 409
    r3 = client.post(f"/events/{eid}/attendance", json={"marks": {str(t["id"]): "PRESENT"}}, headers=setup["stu"])
    assert r3.status_code == 403


# ---------- PROFILE PHOTO ----------
def test_TC28_profile_photo_upload_and_reject_non_image(client, tmp_path, monkeypatch):
    from app.config import settings
    monkeypatch.setattr(settings, "upload_dir", str(tmp_path))
    h = register_and_login(client, "pic@uni.edu")
    assert client.get("/auth/me", headers=h).json()["has_avatar"] is False
    assert client.get("/me/avatar", headers=h).status_code == 404

    png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
    r = client.put("/me/avatar", content=png, headers={**h, "Content-Type": "image/png"})
    assert r.status_code == 204
    assert client.get("/auth/me", headers=h).json()["has_avatar"] is True
    r = client.get("/me/avatar", headers=h)
    assert r.status_code == 200 and r.headers["content-type"] == "image/png" and r.content == png

    # A text file renamed to .jpg is rejected by its content, whatever the client claims.
    r = client.put("/me/avatar", content=b"<html>not an image</html>", headers={**h, "Content-Type": "image/jpeg"})
    assert r.status_code == 415
    too_big = b"\xff\xd8\xff" + b"\x00" * (settings.avatar_max_bytes + 1)
    assert client.put("/me/avatar", content=too_big, headers={**h, "Content-Type": "image/jpeg"}).status_code == 413
    assert client.get("/me/avatar", headers=h).content == png  # the old photo is kept

    jpg = b"\xff\xd8\xff" + b"\x01" * 32
    assert client.put("/me/avatar", content=jpg, headers={**h, "Content-Type": "image/jpeg"}).status_code == 204
    assert client.get("/me/avatar", headers=h).headers["content-type"] == "image/jpeg"
    assert sorted(p.name for p in (tmp_path / "avatars").iterdir()) == [f"{client.get('/auth/me', headers=h).json()['id']}.jpg"]
