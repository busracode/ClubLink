# 🐍 ClubLink Backend — Event and Student Club Management Platform

REST API for the ClubLink platform. **FastAPI + SQLAlchemy 2 + PostgreSQL/SQLite + JWT**

Features: club creation, membership application and approval, event creation/publishing, capacity-controlled ticket reservation, QR-code tickets, QR check-in, attendance report (attendance rate, no-shows), in-app notifications, profile photo upload, KVKK consent and data anonymisation.

## 🚀 Running the project

### 💻 Option 1 — Local (SQLite, fastest)
```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # Windows: copy .env.example .env
python seed.py                    # demo data (optional)
python run.py                     # or: uvicorn app.main:app --reload
```
API documentation: **http://localhost:8000/docs** (Swagger). Click *Authorize* in the top right and paste the token you get from `/auth/login`.

In PyCharm you can simply open `run.py` and press the green ▶ Run button.

### 🐳 Option 2 — Docker (with PostgreSQL)
```bash
docker compose up --build
docker compose exec api python seed.py
```

### 🧪 Tests
```bash
pytest -v
```
There are 35 tests (31 API scenarios TC01–TC28 + TC11b, TC16b and TC26b, and 4 state machine unit tests).

## 👤 Demo accounts

`seed.py` loads two demo sets. Frontend (Campus Hub) accounts use the password `Campus123!`: `alex.morgan@campus.edu` (student), `emma.carter@campus.edu` (Software and Technology Club manager), `admin@campus.edu` (system admin), `sam.wilson@campus.edu` (student).

Backend/Postman accounts use the password `Demo1234`:
| E-mail | Role |
|---|---|
| ayse@clubhub.edu | Robotics Club president (approves memberships) |
| zeynep@clubhub.edu | Robotics Club officer (creates events, runs check-in) |
| can@clubhub.edu | Student who applied to Robotics Club (PENDING) |
| mehmet@clubhub.edu | Music Club president |
| admin@clubhub.edu | System admin |

Check-in demo: event "Members Meeting" (id=2), `qr_token = DEMO-QR-ZEYNEP`.

## 📁 Project structure
```
app/
  main.py               FastAPI app, router registration, CORS
  config.py             settings from .env
  database.py           SQLAlchemy engine / session
  models.py             database tables (User, Club, Membership, Event, Ticket, Notification)
  schemas.py            request/response schemas (Pydantic)
  security.py           bcrypt, JWT, authentication
  routers/
    auth.py             /auth/*
    clubs.py            /clubs/*, /memberships/*
    events.py           /events/*, /tickets/*, check-in, attendance
    me.py               /me/* (my memberships, my notifications, profile photo, KVKK erasure)
  services/
    state_machine.py    State pattern — state transition tables
    ticket_policy.py    Strategy / Chain of Rules — ticket reservation decision table
    notifier.py         Observer pattern — notifications
    permissions.py      role-based access control inside a club (RBAC)
    avatars.py          profile photo files: type check by magic bytes, 2 MB limit
tests/                  pytest tests
seed.py                 demo data
run.py                  starts the server (for PyCharm)
```

## 🏗️ Architecture (layered)
```
[Frontend]  --HTTP/JSON + JWT-->  [Router layer (FastAPI)]
                                        |
                                  [Service layer: state_machine, ticket_policy, notifier, permissions]
                                        |
                                  [Data access layer (SQLAlchemy ORM)]
                                        |
                                  [PostgreSQL / SQLite]
```

## 🔌 API endpoints
| Method | Path | Access | Description |
|---|---|---|---|
| POST | /auth/register | public | Register (KVKK consent required) |
| POST | /auth/login | public | Get a JWT token |
| GET | /auth/me | logged in | Current user profile + clubs they manage |
| PATCH | /auth/me | logged in | Update profile (name, department, year, bio) |
| GET | /users | SYSTEM_ADMIN | List all users |
| POST | /clubs | SYSTEM_ADMIN | Create a club (assign its manager with POST /clubs/{id}/manager) |
| GET | /clubs | public | List/search clubs (`?q=`) |
| GET | /clubs/{id} | public | Club details (with member count and manager) |
| PATCH | /clubs/{id} | PRESIDENT / admin | Edit a club |
| POST | /clubs/{id}/manager | SYSTEM_ADMIN | Assign the club manager (PRESIDENT) |
| POST | /clubs/{id}/join | logged in | Apply for membership |
| GET | /clubs/{id}/memberships | OFFICER+ | Applications (`?status_filter=PENDING`) |
| POST | /memberships/{id}/decision | PRESIDENT | Approve / reject (`{"approve": true}`) |
| PATCH | /memberships/{id}/role | PRESIDENT | Change a member's role |
| POST | /memberships/{id}/leave | the member | Leave the club |
| POST | /clubs/{id}/events | OFFICER+ | Create an event (DRAFT) |
| GET | /clubs/{id}/events | logged in | Club's events (officers also see drafts) |
| GET | /events | public | Published events |
| GET | /events/{id} | public | Event details + seats left |
| PATCH | /events/{id} | OFFICER+ | Edit an event |
| POST | /events/{id}/publish | OFFICER+ | Publish |
| POST | /events/{id}/cancel | OFFICER+ | Cancel (tickets cancelled, holders notified) |
| POST | /events/{id}/complete | OFFICER+ | Close (no-shows marked NO_SHOW) |
| POST | /events/{id}/tickets | logged in | Reserve a ticket |
| GET | /me/tickets | logged in | My tickets |
| POST | /tickets/{id}/cancel | ticket owner | Cancel a ticket |
| GET | /tickets/{id}/qr | ticket owner | QR code (PNG) |
| POST | /events/{id}/check-in | OFFICER+ | Check in with a QR token |
| GET | /events/{id}/attendance | OFFICER+ | Attendance report (with attendee names) |
| POST | /events/{id}/attendance | OFFICER+ | Manual attendance: `{"marks": {ticket_id: "PRESENT" or "ABSENT"}}` |
| GET | /me/memberships | logged in | My memberships |
| GET | /me/notifications | logged in | My notifications |
| POST | /me/notifications/read-all | logged in | Mark all as read |
| PUT | /me/avatar | logged in | Upload a profile photo (raw JPEG/PNG/WebP body, max 2 MB; 415 wrong type, 413 too large) |
| GET | /me/avatar | logged in | My profile photo (404 if none); `/auth/me` returns `has_avatar` |
| DELETE | /me/avatar | logged in | Remove my profile photo |
| DELETE | /me | logged in | KVKK: anonymise my account (also deletes the photo) |

## 🔄 State machines (for the UML State Machine diagrams)
- **Membership:** PENDING → APPROVED / REJECTED / LEFT · APPROVED → LEFT · REJECTED → PENDING · LEFT → PENDING
- **Event:** DRAFT → PUBLISHED / CANCELLED · PUBLISHED → CANCELLED / COMPLETED
- **Ticket:** RESERVED → CHECKED_IN / CANCELLED / NO_SHOW

## 🎟️ Ticket reservation decision table (report 5.6)
At the top of `app/services/ticket_policy.py`. 6 conditions (2⁶ = 64 rules, including the registration deadline) are reduced to 7 rules using "don't care" entries.

## 🧩 Design patterns (report 5.7)
1. **State:** `services/state_machine.py`. All transitions live in one table; invalid transitions are blocked.
2. **Strategy / Chain of Rules:** `services/ticket_policy.py`. Each ticket rule is its own class; adding a rule does not change existing code (Open/Closed).
3. **Observer:** `services/notifier.py`. Services publish events and listeners create notifications.
4. **Repository / Dependency Injection:** FastAPI `Depends(get_db)` and `Depends(get_current_user)`.

## 🔒 Security and KVKK (report 5.8)
- Passwords are hashed with **bcrypt**; plain-text passwords are never stored.
- Authentication uses **JWT** (24-hour lifetime by default).
- Two levels of authorization: system role (STUDENT / SYSTEM_ADMIN) and club role (MEMBER / OFFICER / PRESIDENT).
- **KVKK privacy notice consent** is required at registration, and the consent time is stored.
- QR codes contain no personal data, only an unguessable random token (`secrets.token_urlsafe`).
- `DELETE /me` anonymises personal data (KVKK Art. 7) and deletes the profile photo while keeping attendance statistics intact.
- Profile photos are files in `uploads/avatars/<user_id>.<ext>` (folder ignored by Git, configurable with `UPLOAD_DIR`); the type is detected from the file content and the size is limited to 2 MB (`AVATAR_MAX_BYTES`).
- On PostgreSQL, concurrent ticket reservations use a row lock (`SELECT ... FOR UPDATE`) so capacity is never exceeded.

## ☁️ Deployment (for a live demo)
**Render.com:** New → Web Service → GitHub repository → Docker. Add the environment variables `DATABASE_URL` (the Render PostgreSQL "Internal URL", with the prefix changed to `postgresql+psycopg://`), `JWT_SECRET` and `CORS_ORIGINS`. Then run `python seed.py` from the Shell.
