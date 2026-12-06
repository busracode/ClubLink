# 5.8 Technical Architecture

## 5.8.1 Overall architecture
ClubLink follows a **three-tier, layered client–server architecture**: a single-page web client, a stateless REST API organised in layers, and a relational database.

```mermaid
flowchart TB
    subgraph T1["Presentation tier — React SPA (frontend/)"]
        direction LR
        P1["Pages<br/>Auth · Student · Manager · Admin"] --> P2["State provider<br/>store.jsx"] --> P3["API client<br/>api.js (JWT)"]
    end
    subgraph T2["Application tier — FastAPI (backend/app)"]
        direction TB
        L1["API layer — routers<br/>auth · clubs · events · me<br/>validation with Pydantic schemas"]
        L2["Business layer — services<br/>state_machine · ticket_policy · notifier · permissions"]
        L3["Security — JWT, bcrypt, RBAC"]
        L4["Data access layer — SQLAlchemy ORM models"]
        L1 --> L2
        L1 --> L3
        L2 --> L4
        L1 --> L4
    end
    subgraph T3["Data tier"]
        DB[("PostgreSQL (production)<br/>SQLite (development)")]
    end
    P3 -- "HTTPS · REST · JSON<br/>Authorization: Bearer token" --> L1
    L4 -- "SQL" --> DB
```

**Request flow example:** the student presses *Register for Event* → `api.js` sends `POST /events/7/tickets` with the JWT → the router validates the token and loads the event with a row lock → the ticket policy checks the decision-table rules → the state machine and ORM create the ticket → the notifier stores a notification → JSON is returned → the store refreshes the data and the page shows the QR code.

## 5.8.2 Technology stack and reasons

| Layer | Technology | Reason for the choice |
| --- | --- | --- |
| Frontend framework | **React 19** | Component model fits the many repeated cards, tables and forms; largest ecosystem; team members already knew it. |
| Frontend tooling | **Vite 6**, React Router 7, lucide-react icons | Very fast dev server and build; client-side routing for role-based portals; lightweight icon set. |
| Backend language | **Python 3.12+** | Readable, widely taught at our university, fast to write; good libraries for QR codes and testing. |
| Backend framework | **FastAPI** | Automatic request validation and **OpenAPI/Swagger documentation**, async-capable, high performance, dependency injection for security and database sessions. |
| Validation | **Pydantic 2** | Declarative schemas; clear error messages returned to the UI. |
| ORM | **SQLAlchemy 2** | Database-independent models (SQLite in development, PostgreSQL in production), relationships, row locking. |
| Database | **PostgreSQL 16** (prod), **SQLite** (dev/test) | PostgreSQL: reliable, ACID, row-level locking for capacity control, free. SQLite: zero-setup for every team member. |
| Authentication | **JWT (PyJWT)**, **bcrypt** | Stateless sessions that scale horizontally; industry-standard password hashing. |
| QR codes | **qrcode + Pillow** | Generates PNG QR codes server-side from random tokens. |
| Testing | **pytest + httpx TestClient**, **Postman/Newman**, Node test runner, Playwright (E2E) | Automated API tests in CI-like fashion; manual and scripted API checks; frontend rule tests; browser end-to-end tests. |
| Deployment | **Docker, docker-compose, Uvicorn, Nginx** | Same environment everywhere; one command to start API + database. |
| Version control | **Git + GitHub** | Collaboration, history, repository link for submission. |

## 5.8.3 Data model / database design
```mermaid
erDiagram
    USERS ||--o{ MEMBERSHIPS : "applies (user_id)"
    USERS ||--o{ MEMBERSHIPS : "decides (decided_by_id)"
    CLUBS ||--o{ MEMBERSHIPS : has
    USERS ||--o{ CLUBS : "creates (created_by_id)"
    CLUBS ||--o{ EVENTS : organises
    USERS ||--o{ EVENTS : "creates (created_by_id)"
    EVENTS ||--o{ TICKETS : issues
    USERS ||--o{ TICKETS : holds
    USERS ||--o{ NOTIFICATIONS : receives

    USERS {
        int id PK
        string email UK
        string full_name
        string student_no UK "nullable"
        string password_hash "bcrypt"
        enum role "STUDENT | SYSTEM_ADMIN"
        string department
        string year
        text bio
        datetime kvkk_consent_at
        datetime created_at
    }
    CLUBS {
        int id PK
        string name UK
        text description
        string category
        text image
        int created_by_id FK
        datetime created_at
    }
    MEMBERSHIPS {
        int id PK
        int user_id FK
        int club_id FK
        enum status "PENDING | APPROVED | REJECTED | LEFT"
        enum club_role "MEMBER | OFFICER | PRESIDENT"
        string interest
        text application_note
        int decided_by_id FK "nullable"
        datetime decided_at "nullable"
        datetime created_at
    }
    EVENTS {
        int id PK
        int club_id FK
        string title
        text description
        string location
        string category
        text image
        datetime starts_at
        datetime ends_at
        datetime registration_deadline "nullable"
        int capacity
        enum visibility "PUBLIC | MEMBERS_ONLY"
        enum status "DRAFT | PUBLISHED | CANCELLED | COMPLETED"
        int created_by_id FK
        datetime created_at
    }
    TICKETS {
        int id PK
        int event_id FK
        int user_id FK
        string qr_token UK "random, no personal data"
        enum status "RESERVED | CHECKED_IN | CANCELLED | NO_SHOW"
        datetime created_at
        datetime checked_in_at "nullable"
    }
    NOTIFICATIONS {
        int id PK
        int user_id FK
        string message
        bool is_read
        datetime created_at
    }
```

**Integrity rules**
- `UNIQUE (user_id, club_id)` in MEMBERSHIPS: one membership record per user and club (re-applications reuse the record via the state machine).
- `UNIQUE qr_token`, `UNIQUE email`, `UNIQUE student_no`, `UNIQUE club name`.
- Capacity: `count(tickets WHERE status IN (RESERVED, CHECKED_IN)) ≤ capacity`, enforced in the service layer under a row lock on the event.
- Normalisation: all tables are in **3NF** — every non-key attribute depends only on the primary key; derived values (member count, seats left, attendance rate) are computed, not stored.

## 5.8.4 API / interface design
REST principles: resources as nouns, HTTP verbs for actions, JSON bodies, standard status codes (200, 201, 204, 400, 401, 403, 404, 409, 422). The full, interactive specification is generated automatically at `/docs` (OpenAPI 3).

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Register (KVKK consent required) |
| POST | `/auth/login` | public | Returns a JWT access token |
| GET / PATCH | `/auth/me` | logged in | Current profile (+ managed clubs) / update profile |
| GET | `/users` | SYSTEM_ADMIN | List users |
| GET / POST | `/clubs` | public / logged in | List clubs / create club |
| GET / PATCH | `/clubs/{id}` | public / PRESIDENT or admin | Club details / edit club |
| POST | `/clubs/{id}/manager` | SYSTEM_ADMIN | Assign club manager |
| POST | `/clubs/{id}/join` | logged in | Apply for membership |
| GET | `/clubs/{id}/memberships` | OFFICER+ | Applications and members |
| POST | `/memberships/{id}/decision` | PRESIDENT | Approve / reject |
| PATCH | `/memberships/{id}/role` | PRESIDENT | Change member role |
| POST | `/memberships/{id}/leave` | member | Leave club |
| GET / POST | `/clubs/{id}/events` | logged in / OFFICER+ | Club events (incl. drafts for officers) / create event |
| GET | `/events`, `/events/{id}` | public | Published events, details with seats left |
| PATCH | `/events/{id}` | OFFICER+ | Edit event |
| POST | `/events/{id}/publish` · `/cancel` · `/complete` | OFFICER+ | Lifecycle transitions |
| POST | `/events/{id}/tickets` | logged in | Reserve ticket |
| GET | `/me/tickets` | logged in | My tickets |
| POST | `/tickets/{id}/cancel` | ticket owner | Cancel ticket |
| GET | `/tickets/{id}/qr` | ticket owner | QR code (PNG) |
| POST | `/events/{id}/check-in` | OFFICER+ | QR check-in |
| GET / POST | `/events/{id}/attendance` | OFFICER+ | Attendance report / manual attendance |
| GET | `/me/memberships`, `/me/notifications` | logged in | My memberships, notifications |
| POST | `/me/notifications/read-all` | logged in | Mark notifications read |
| DELETE | `/me` | logged in | KVKK: anonymise account |

**Example — reserve a ticket**
```http
POST /events/7/tickets
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

201 Created
{ "id": 12, "event_id": 7, "user_id": 6, "qr_token": "k3J9xQ...", "status": "RESERVED",
  "created_at": "2026-12-06T15:02:11Z", "checked_in_at": null }

409 Conflict
{ "detail": { "code": "SOLD_OUT", "message": "Event is sold out" } }
```

## 5.8.5 Security and data privacy (KVKK)
### Security controls

| Threat | Control |
| --- | --- |
| Password theft from the database | bcrypt hashing with per-password salt; plain passwords never stored or logged |
| Session hijacking / forged identity | Signed JWT (HS256) with 24 h expiry; secret key from environment variables (≥ 32 characters); HTTPS in production |
| Privilege escalation | Server-side role checks on every endpoint: system role (STUDENT / SYSTEM_ADMIN) and club role (MEMBER < OFFICER < PRESIDENT); frontend guards are only for navigation |
| Ticket fraud (copying/forwarding QR) | Random 192-bit token per ticket (`secrets.token_urlsafe(24)`), bound to one event, single use, only officers can check in, check-in time window |
| Over-booking under concurrency | Row-level lock (`SELECT … FOR UPDATE`) on the event during reservation |
| Injection (SQL / JSON) | ORM parameterised queries; Pydantic validation of every request body and type |
| Illegal state changes | Central state machine rejects invalid transitions (HTTP 409) |
| Cross-origin abuse | CORS restricted to configured frontend origins in production |

### KVKK (Law No. 6698 on the Protection of Personal Data) compliance

| KVKK principle / obligation | How ClubLink addresses it |
| --- | --- |
| Lawfulness and **explicit consent** (Art. 5) | Registration requires ticking the privacy-notice checkbox; the timestamp is stored in `kvkk_consent_at` |
| **Obligation to inform** (Art. 10) | Privacy notice text on the registration page states which data is processed and why |
| Data minimisation, purpose limitation (Art. 4) | Only name, e-mail, optional student number, department, year and bio are collected; QR codes contain no personal data |
| **Data security** (Art. 12) | Hashed passwords, role-based access, HTTPS, server hosted by the university in Turkey (no cross-border transfer), daily encrypted backups |
| **Right to erasure** (Art. 7, Art. 11) | `DELETE /me` anonymises name, e-mail and student number and disables login; attendance statistics stay correct |
| Access only on a need-to-know basis | Club officers only see applicants and attendees of their own club; only administrators see the user list |
| Retention | Planned: anonymise accounts of graduated students after a retention period defined by the university's data inventory (VERBİS) |
