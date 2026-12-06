# 5.7 Software Design

## 5.7.1 UML class diagram
Domain classes come from `backend/app/models.py`; service classes from `backend/app/services/`.

```mermaid
classDiagram
    direction LR
    class User {
        +int id
        +str email
        +str full_name
        +str student_no
        +str password_hash
        +UserRole role
        +str department
        +str year
        +str bio
        +datetime kvkk_consent_at
        +datetime created_at
    }
    class Club {
        +int id
        +str name
        +str description
        +str category
        +str image
        +datetime created_at
        +memberCount() int
        +manager() User
    }
    class Membership {
        +int id
        +MembershipStatus status
        +ClubRole club_role
        +str interest
        +str application_note
        +datetime decided_at
        +datetime created_at
    }
    class Event {
        +int id
        +str title
        +str description
        +str location
        +str category
        +datetime starts_at
        +datetime ends_at
        +datetime registration_deadline
        +int capacity
        +EventVisibility visibility
        +EventStatus status
        +seatsLeft() int
    }
    class Ticket {
        +int id
        +str qr_token
        +TicketStatus status
        +datetime created_at
        +datetime checked_in_at
    }
    class Notification {
        +int id
        +str message
        +bool is_read
        +datetime created_at
    }
    class UserRole {
        <<enumeration>>
        STUDENT
        SYSTEM_ADMIN
    }
    class ClubRole {
        <<enumeration>>
        MEMBER
        OFFICER
        PRESIDENT
    }
    class MembershipStatus {
        <<enumeration>>
        PENDING
        APPROVED
        REJECTED
        LEFT
    }
    class EventStatus {
        <<enumeration>>
        DRAFT
        PUBLISHED
        CANCELLED
        COMPLETED
    }
    class TicketStatus {
        <<enumeration>>
        RESERVED
        CHECKED_IN
        CANCELLED
        NO_SHOW
    }

    User "1" -- "0..*" Membership : applies
    Club "1" -- "0..*" Membership : has
    User "1" -- "0..*" Membership : decides
    Club "1" *-- "0..*" Event : organises
    User "1" -- "0..*" Event : creates
    Event "1" *-- "0..*" Ticket : issues
    User "1" -- "0..*" Ticket : holds
    User "1" *-- "0..*" Notification : receives
    User "1" -- "0..*" Club : founds

    class TicketRule {
        <<abstract>>
        +str code
        +str message
        +violated(ctx) bool
    }
    class EventMustBePublished
    class EventMustNotHaveStarted
    class MembersOnlyRequiresMembership
    class NoDuplicateTicket
    class CapacityAvailable
    class TicketPolicy {
        +RULES : List~TicketRule~
        +first_violation(ctx) TicketRule
    }
    class StateMachine {
        +transition_membership(m, target)
        +transition_event(e, target)
        +transition_ticket(t, target)
    }
    class Notifier {
        -listeners : Map
        +subscribe(event, listener)
        +publish(db, event, payload)
        +notify(db, event, recipients)
    }
    TicketRule <|-- EventMustBePublished
    TicketRule <|-- EventMustNotHaveStarted
    TicketRule <|-- MembersOnlyRequiresMembership
    TicketRule <|-- NoDuplicateTicket
    TicketRule <|-- CapacityAvailable
    TicketPolicy o-- TicketRule
    TicketPolicy ..> Ticket : validates
    StateMachine ..> Membership
    StateMachine ..> Event
    StateMachine ..> Ticket
    Notifier ..> Notification : creates
```

## 5.7.2 UML sequence diagrams

### SD-1 Reserve a ticket
```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant UI as React UI (EventDetails)
    participant ST as store.jsx / api.js
    participant R as events router (FastAPI)
    participant SEC as security.get_current_user
    participant POL as TicketPolicy
    participant DB as Database
    participant N as Notifier

    S->>UI: click "Register for Event"
    UI->>ST: register(eventId)
    ST->>R: POST /events/{id}/tickets (Bearer JWT)
    R->>SEC: decode JWT
    SEC->>DB: SELECT user
    DB-->>SEC: user
    R->>DB: SELECT event FOR UPDATE
    DB-->>R: event
    R->>POL: first_violation(ctx)
    loop rules R1..R5
        POL->>DB: query status / membership / tickets / seats
        DB-->>POL: result
    end
    alt a rule is violated
        POL-->>R: rule (code, message)
        R-->>ST: 409 {code, message}
        ST-->>UI: Error
        UI-->>S: show message (e.g. "Event is sold out")
    else all rules pass
        POL-->>R: None
        R->>DB: INSERT ticket (RESERVED, qr_token)
        R->>N: notify("ticket.reserved")
        N->>DB: INSERT notification
        R->>DB: COMMIT
        R-->>ST: 201 Ticket
        ST->>R: GET /auth/me, /events, /me/tickets (refresh)
        ST-->>UI: ticket id
        UI-->>S: confirmation page with QR code
    end
```

### SD-2 QR check-in
```mermaid
sequenceDiagram
    autonumber
    actor A as Attendee
    actor O as Club Officer
    participant API as events router
    participant PERM as permissions.require_club_role
    participant SM as StateMachine
    participant DB as Database

    A->>O: shows QR code on phone
    O->>API: POST /events/{id}/check-in {qr_token}
    API->>DB: SELECT event
    API->>PERM: require OFFICER in event.club
    PERM->>DB: SELECT approved membership
    alt not officer
        PERM-->>API: 403 Forbidden
        API-->>O: "requires at least the OFFICER role"
    else officer
        API->>API: check status = PUBLISHED and time window
        API->>DB: SELECT ticket WHERE qr_token = ?
        alt token unknown or other event
            API-->>O: 404 "No valid ticket found for this event"
        else already CHECKED_IN
            API-->>O: 409 "already been checked in"
        else RESERVED
            API->>SM: transition_ticket(t, CHECKED_IN)
            SM-->>API: ok
            API->>DB: UPDATE ticket SET checked_in_at = now, then COMMIT
            API-->>O: 200 Ticket CHECKED_IN
        end
    end
```

### SD-3 Membership approval
```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    actor P as Club President
    participant API as clubs router
    participant SM as StateMachine
    participant N as Notifier
    participant DB as Database

    S->>API: POST /clubs/{id}/join {interest, note}
    API->>DB: INSERT membership (PENDING)
    API->>N: notify("membership.requested", [president])
    N->>DB: INSERT notification
    API-->>S: 201 PENDING
    P->>API: GET /clubs/{id}/memberships?status_filter=PENDING
    API-->>P: list of applications
    P->>API: POST /memberships/{mid}/decision {approve: true}
    API->>SM: transition_membership(m, APPROVED)
    SM-->>API: ok (PENDING → APPROVED allowed)
    API->>N: notify("membership.approved", [student])
    N->>DB: INSERT notification
    API->>DB: COMMIT
    API-->>P: 200 APPROVED
    S->>API: GET /me/notifications
    API-->>S: "Your membership in … has been approved 🎉"
```

## 5.7.3 UML state machine diagrams
Implemented as transition tables in `backend/app/services/state_machine.py`; any other transition raises `InvalidTransition` (HTTP 409).

### Membership
```mermaid
stateDiagram-v2
    [*] --> PENDING : apply
    PENDING --> APPROVED : president approves
    PENDING --> REJECTED : president rejects
    PENDING --> LEFT : student withdraws
    APPROVED --> LEFT : member leaves
    REJECTED --> PENDING : apply again
    LEFT --> PENDING : apply again
    note right of APPROVED
        club_role: MEMBER, OFFICER or PRESIDENT
        (changed by the president)
    end note
```

### Event
```mermaid
stateDiagram-v2
    [*] --> DRAFT : officer creates
    DRAFT --> PUBLISHED : publish
    DRAFT --> CANCELLED : cancel
    PUBLISHED --> CANCELLED : cancel / reserved tickets cancelled, holders notified
    PUBLISHED --> COMPLETED : complete / unchecked tickets become NO_SHOW
    CANCELLED --> [*]
    COMPLETED --> [*]
```

### Ticket
```mermaid
stateDiagram-v2
    [*] --> RESERVED : reserve [all decision-table rules pass]
    RESERVED --> CHECKED_IN : QR check-in or marked Present
    RESERVED --> CANCELLED : student cancels [before start] / event cancelled
    RESERVED --> NO_SHOW : event completed or marked Absent
    CHECKED_IN --> [*]
    CANCELLED --> [*]
    NO_SHOW --> [*]
```

## 5.7.4 UML component diagram
```mermaid
flowchart LR
    subgraph Browser["«component» Web client (React SPA)"]
        Pages["«component» Pages<br/>Auth, Student, Management"]
        Comp["«component» UI components"]
        Store["«component» CampusProvider (store.jsx)"]
        ApiC["«component» API client (api.js)"]
        Pages --> Comp
        Pages --> Store
        Store --> ApiC
    end
    subgraph Backend["«component» ClubLink API (FastAPI)"]
        direction TB
        RA["«component» Auth router"]
        RC["«component» Clubs & Memberships router"]
        RE["«component» Events & Tickets router"]
        RM["«component» Me router"]
        SEC["«component» Security (JWT, bcrypt)"]
        subgraph Services["«subsystem» Services"]
            SM["State machine"]
            TP["Ticket policy"]
            NT["Notifier"]
            PM["Permissions (RBAC)"]
        end
        ORM["«component» Data access (SQLAlchemy models)"]
        RA --> SEC
        RC --> PM
        RE --> PM
        RC --> SM
        RE --> SM
        RE --> TP
        RC --> NT
        RE --> NT
        RA --> ORM
        RC --> ORM
        RE --> ORM
        RM --> ORM
        Services --> ORM
    end
    DB[("«database» PostgreSQL / SQLite")]
    QR["«library» qrcode + Pillow"]
    ApiC -- "REST / JSON over HTTPS<br/>«interface» OpenAPI" --> RA
    ApiC --> RC
    ApiC --> RE
    ApiC --> RM
    RE --> QR
    ORM --> DB
```

## 5.7.5 UML deployment diagram
```mermaid
flowchart LR
    subgraph Client["«device» Student / officer smartphone or PC"]
        BR["«execution environment» Web browser<br/>ClubLink React SPA"]
    end
    subgraph Server["«device» University application server (Linux VM)"]
        subgraph Docker["«execution environment» Docker"]
            NGINX["«artifact» Nginx<br/>static frontend build + reverse proxy<br/>HTTPS :443"]
            API["«artifact» clubhub-api container<br/>Uvicorn + FastAPI :8000"]
        end
    end
    subgraph DBS["«device» Database server"]
        PG["«execution environment» PostgreSQL 16<br/>«artifact» clubhub database"]
    end
    BK["«device» Backup storage"]
    BR -- "HTTPS (TLS 1.2+)" --> NGINX
    NGINX -- "HTTP /api" --> API
    API -- "TCP 5432 (psycopg)" --> PG
    PG -- "nightly pg_dump" --> BK
```
During development the same artifacts run on one laptop: Vite dev server (:5173), Uvicorn (:8000) and an SQLite file.

## 5.7.6 Design patterns used

| # | Pattern | Where | Why we used it |
| --- | --- | --- | --- |
| 1 | **State** (table-driven state machine) | `services/state_machine.py` — `MEMBERSHIP_TRANSITIONS`, `EVENT_TRANSITIONS`, `TICKET_TRANSITIONS` | Memberships, events and tickets have lifecycles with strict rules (e.g. a checked-in ticket cannot be cancelled, a cancelled event cannot be re-published). Putting all allowed transitions in one place prevents illegal states, avoids scattered `if` statements across routers and maps one-to-one to the UML state machine diagrams. |
| 2 | **Strategy / Chain of Responsibility** | `services/ticket_policy.py` — one class per rule (`EventMustBePublished`, `CapacityAvailable`, …) evaluated in order by `first_violation()` | Each reservation rule is an interchangeable strategy with the same interface. New rules (e.g. "blacklisted students cannot register") can be added without changing existing code (Open/Closed Principle), and the order mirrors the reduced decision table. Each rule can be unit-tested alone. |
| 3 | **Observer (publish–subscribe)** | `services/notifier.py` — `subscribe()`, `publish()`, `notify()` | Routers only publish domain events ("membership.approved", "event.cancelled"). Listeners decide what to do; today one listener stores in-app notifications, tomorrow an e-mail or push listener can be added without touching the business code. This decouples the core logic from notification channels. |
| 4 | **Repository / Dependency Injection** | FastAPI `Depends(get_db)`, `Depends(get_current_user)`; SQLAlchemy session as unit of work | Database sessions and the authenticated user are injected into each endpoint. Endpoints are easy to test (tests swap the database URL) and data access is isolated in the ORM layer. |
| 5 | **Provider / Facade** (frontend) | `store.jsx` (`CampusProvider`) over `api.js` | Pages call simple actions (`register`, `review`, `saveAttendance`) and read one `data` object; the provider hides all HTTP calls, token handling and data mapping. The UI was moved from browser storage to the real API without rewriting the pages. |
