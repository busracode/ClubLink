# 5.6 Analysis Models

## 5.6.1 Use case diagram
Actors: **Visitor** (not logged in), **Student**, **Club Manager** (an approved club *officer* or *president*; only the president decides on applications) and **System Administrator**. A Visitor becomes a Student by registering.

```mermaid
flowchart LR
    V(["👤 Visitor"])
    S(["🧑‍🎓 Student"])
    M(["🧑‍💼 Club Manager"])
    A(["🛡️ System Administrator"])

    subgraph SYS["ClubLink system"]
        UC1(["UC-01 Register account"])
        UC2(["UC-02 Log in / log out"])
        UC3(["UC-03 Browse clubs and events"])
        UC4(["UC-04 Apply for club membership"])
        UC5(["UC-05 Reserve event ticket"])
        UC6(["UC-06 Cancel ticket"])
        UC7(["UC-07 View ticket and QR code"])
        UC8(["UC-08 Review membership applications"])
        UC9(["UC-09 Create / edit / publish event"])
        UC10(["UC-10 Check in attendee with QR"])
        UC11(["UC-11 Record attendance manually"])
        UC12(["UC-12 View attendance report"])
        UC13(["UC-13 Manage clubs"])
        UC14(["UC-14 Assign club manager"])
        UC15(["UC-15 Manage profile / anonymise account"])
        UCV(["Validate reservation rules"])
        UCN(["Send notification"])
    end

    V --- UC1
    S --- UC2
    S --- UC3
    S --- UC4
    S --- UC5
    S --- UC6
    S --- UC7
    S --- UC15
    M --- UC2
    M --- UC8
    M --- UC9
    M --- UC10
    M --- UC11
    M --- UC12
    A --- UC2
    A --- UC13
    A --- UC14
    UC5 -. "«include»" .-> UCV
    UC8 -. "«include»" .-> UCN
    UC5 -. "«include»" .-> UCN
    UC9 -. "«extend» (on cancel)" .-> UCN
    UC7 -. "«extend»" .-> UC6
```

## 5.6.2 Detailed use case descriptions

### UC-05 Reserve event ticket

| Field | Description |
| --- | --- |
| Primary actor | Student |
| Stakeholders | Student (wants a seat), Club Manager (wants an accurate count), Student Affairs (reliable data) |
| Preconditions | Student is logged in; the event exists |
| Postconditions (success) | A ticket with status RESERVED, a unique registration number and a QR token exists; seats left decreases by one; a notification is stored |
| Trigger | Student presses **Register for Event** on the event details page |
| Main success scenario | 1. Student opens an event from the event list. 2. System shows details and seats left. 3. Student presses *Register for Event*. 4. System validates the reservation rules (decision table, Section 5.6.5). 5. System creates the ticket and a notification. 6. System shows the confirmation page with registration number and QR code. |
| Alternative flows | 4a. Event not published → "Event is not published". 4b. Event already started → "Event has already started or finished". 4c. Members-only event and student not an approved member → "This event is open to club members only". 4d. Student already has an active ticket → "You already have a ticket for this event". 4e. No seats left → "Event is sold out". |
| Special requirements | Concurrent requests must never exceed capacity (row lock). Response < 500 ms. |
| Frequency | Several hundred times per semester |

### UC-08 Review membership applications

| Field | Description |
| --- | --- |
| Primary actor | Club Manager (president) |
| Preconditions | Manager is an approved PRESIDENT of the club (or a system administrator); at least one PENDING application exists |
| Postconditions | Application is APPROVED or REJECTED; decision time and decider are stored; applicant is notified |
| Main success scenario | 1. Manager opens *Applications*. 2. System lists pending applications with applicant name, e-mail, interest and introduction. 3. Manager presses *Approve* (or *Reject*). 4. System checks the manager's role and the allowed state transition. 5. System updates the status and sends a notification to the applicant. 6. System shows "Application approved". |
| Alternative flows | 4a. User is only an officer → "This action requires at least the PRESIDENT role". 4b. Application is no longer pending → "invalid transition". |

### UC-10 Check in attendee with QR

| Field | Description |
| --- | --- |
| Primary actor | Club Manager (officer or president) |
| Preconditions | Event is PUBLISHED; current time is between 60 minutes before the start and the end of the event |
| Postconditions | Ticket status is CHECKED_IN with a check-in timestamp |
| Main success scenario | 1. Attendee shows the QR code on the phone. 2. Manager scans it; the token is sent to the server. 3. System verifies the manager's role, the event status and the time window. 4. System finds the ticket by token and checks it belongs to this event and is RESERVED. 5. System marks it CHECKED_IN. 6. Manager sees the attendee confirmed. |
| Alternative flows | 3a. Outside the window → "Outside the check-in time window". 4a. Unknown token or other event → "No valid ticket found for this event". 4b. Already used → "This ticket has already been checked in". |

### UC-09 Create / edit / publish event

| Field | Description |
| --- | --- |
| Primary actor | Club Manager |
| Preconditions | Manager is an approved OFFICER or PRESIDENT of the club |
| Postconditions | Event exists in DRAFT, then PUBLISHED and visible to students |
| Main success scenario | 1. Manager opens *Create Event*. 2. Enters title, category, description, date, start/end time, capacity, location, registration deadline and optional cover image. 3. System validates (end after start, deadline not after start, capacity ≥ 1). 4. System stores the event as DRAFT and publishes it. 5. Event appears in the public event list. |
| Alternative flows | 3a. Invalid fields → field errors are shown. Edit: capacity lower than reserved seats → "Capacity cannot be lower than tickets already reserved". Cancel: all reserved tickets become CANCELLED and holders are notified. |

### UC-04 Apply for club membership

| Field | Description |
| --- | --- |
| Primary actor | Student |
| Preconditions | Logged in; no PENDING or APPROVED membership in the club |
| Postconditions | Membership in PENDING; club president notified |
| Main success scenario | 1. Student opens a club page. 2. Selects an interest area and writes a short introduction. 3. Presses *Submit Request*. 4. System creates a PENDING membership (or moves a REJECTED/LEFT one back to PENDING) and notifies the president. 5. Page shows "Your application is pending". |
| Alternative flows | 4a. Already pending or approved → "You already have a … membership in this club". |

### UC-14 Assign club manager

| Field | Description |
| --- | --- |
| Primary actor | System Administrator |
| Preconditions | Administrator logged in; club and target user exist; target is not an administrator |
| Postconditions | Target user is an APPROVED PRESIDENT of the club; the previous president becomes a member |
| Main success scenario | 1. Admin opens *Role Assignments*. 2. Selects club and user. 3. Presses *Assign Club Manager*. 4. System updates memberships. 5. Next time the user logs in, the Club Manager portal is shown. |

## 5.6.3 User stories

| ID | As a… | I want to… | So that… | Acceptance criteria |
| --- | --- | --- | --- | --- |
| US-01 | student | create an account with my university e-mail | I can use the platform | Account created only if KVKK consent is ticked and password ≥ 8 characters |
| US-02 | student | see all clubs in one list and filter by category | I can find communities that match my interests | Search by name; category chips filter the list |
| US-03 | student | apply to a club with a short introduction | the club knows why I want to join | Application appears as *Pending* in My Applications |
| US-04 | student | be notified when my application is decided | I don't have to keep asking | Notification "Your membership in … has been approved" |
| US-05 | student | see how many seats are left | I know if I should hurry | Seats left updates after each reservation |
| US-06 | student | reserve a seat with one click and get a QR ticket | I can enter quickly | Confirmation shows registration number and QR code |
| US-07 | student | cancel my registration before the event | my seat goes to someone else | Seat count increases; ticket status *Cancelled* |
| US-08 | club president | approve or reject applications | only suitable members join | Pending list; decision stored with date |
| US-09 | club officer | create an event with capacity and deadline | registrations stop when full or late | Event cannot be over-booked; deadline enforced |
| US-10 | club officer | scan attendees' QR codes at the door | entry is fast and attendance is reliable | Used or foreign tickets are rejected |
| US-11 | club officer | mark attendance manually if a phone is dead | nobody is wrongly marked absent | Present/Absent saved; report updated |
| US-12 | club officer | see an attendance report | I can report participation to Student Affairs | Shows reserved, present, no-show and rate |
| US-13 | administrator | create clubs and assign managers | each club has a responsible person | Assigned user gets the manager portal |
| US-14 | student | delete my personal data | my KVKK rights are respected | Name and e-mail anonymised; login no longer possible |

## 5.6.4 UML activity diagrams

### Activity 1 — Reserve a ticket
```mermaid
flowchart TD
    start((●)) --> open[Student opens event details]
    open --> press[Press Register for Event]
    press --> pub{Event published?}
    pub -- No --> e1[Show: Event is not published] --> stop((◉))
    pub -- Yes --> started{Event already started?}
    started -- Yes --> e2[Show: Event has already started] --> stop
    started -- No --> mo{Members-only AND not an approved member?}
    mo -- Yes --> e3[Show: Members only] --> stop
    mo -- No --> dup{Active ticket exists?}
    dup -- Yes --> e4[Show: You already have a ticket] --> stop
    dup -- No --> seat{Seats left > 0?}
    seat -- No --> e5[Show: Event is sold out] --> stop
    seat -- Yes --> create[Create ticket RESERVED with random QR token]
    create --> fork{{fork}}
    fork --> notify[Store notification]
    fork --> confirm[Show confirmation with QR code]
    notify --> join{{join}}
    confirm --> join
    join --> stop
```

### Activity 2 — Membership application and approval (swimlanes)
```mermaid
flowchart TD
    subgraph Student
        s1((●)) --> s2[Open club page]
        s2 --> s3[Fill interest and introduction]
        s3 --> s4[Submit request]
        s9[See decision in My Applications] --> s10((◉))
    end
    subgraph System
        y1{Existing PENDING or APPROVED membership?}
        y2[Create / reopen membership as PENDING]
        y3[Notify club president]
        y5{Approve?}
        y6[Set APPROVED, store decider and time]
        y7[Set REJECTED, store decider and time]
        y8[Notify applicant]
        yerr[Show error: already a member / pending]
    end
    subgraph Club_President["Club President"]
        p1[Open Applications]
        p2[Read application]
        p3[Press Approve or Reject]
    end
    s4 --> y1
    y1 -- Yes --> yerr --> s10
    y1 -- No --> y2 --> y3 --> p1 --> p2 --> p3 --> y5
    y5 -- Yes --> y6 --> y8
    y5 -- No --> y7 --> y8
    y8 --> s9
```

### Activity 3 — Event day: check-in and completion
```mermaid
flowchart TD
    a0((●)) --> a1[Officer opens event check-in]
    a1 --> a2{Within window: 60 min before start ≤ now ≤ end?}
    a2 -- No --> a3[Show: outside check-in window] --> a0b((◉))
    a2 -- Yes --> a4[Scan attendee QR code]
    a4 --> a5{Valid token for this event?}
    a5 -- No --> a6[Reject: no valid ticket] --> a9
    a5 -- Yes --> a7{Already checked in?}
    a7 -- Yes --> a8[Reject: already used] --> a9
    a7 -- No --> a10[Mark CHECKED_IN with timestamp] --> a9
    a9{More attendees?}
    a9 -- Yes --> a4
    a9 -- No --> a11[Complete event]
    a11 --> a12[Remaining RESERVED tickets → NO_SHOW]
    a12 --> a13[Attendance report: present, no-show, rate] --> a0b
```

## 5.6.5 Data Flow Diagrams

### Context diagram (Level −1 / DFD 0)
```mermaid
flowchart LR
    ST[Student]
    CM[Club Manager]
    AD[System Administrator]
    SA[Student Affairs Office]
    P0(("0<br/>ClubLink<br/>System"))
    ST -- "registration data, membership application,<br/>ticket request, cancellation" --> P0
    P0 -- "club & event lists, application status,<br/>ticket + QR code, notifications" --> ST
    CM -- "event details, approval decisions,<br/>QR tokens, attendance marks" --> P0
    P0 -- "pending applications, registrations,<br/>attendance report" --> CM
    AD -- "club data, manager assignment" --> P0
    P0 -- "user list, club list" --> AD
    P0 -- "participation and attendance reports" --> SA
```

### Level 0 diagram
```mermaid
flowchart LR
    ST[Student]
    CM[Club Manager]
    AD[Administrator]
    SA[Student Affairs]

    P1(("1.0<br/>Manage accounts<br/>& authentication"))
    P2(("2.0<br/>Manage clubs<br/>& memberships"))
    P3(("3.0<br/>Manage events"))
    P4(("4.0<br/>Manage tickets<br/>& attendance"))
    P5(("5.0<br/>Send<br/>notifications"))

    D1[("D1 Users")]
    D2[("D2 Clubs")]
    D3[("D3 Memberships")]
    D4[("D4 Events")]
    D5[("D5 Tickets")]
    D6[("D6 Notifications")]

    ST -- "credentials, profile, KVKK consent" --> P1
    P1 -- "token" --> ST
    P1 <--> D1
    ST -- "membership application" --> P2
    CM -- "approval decision" --> P2
    AD -- "club data, manager assignment" --> P2
    P2 <--> D2
    P2 <--> D3
    P2 -- "decision event" --> P5
    CM -- "event details, publish / cancel" --> P3
    P3 <--> D4
    P3 -- "cancellation event" --> P5
    P3 -- "event list, seats left" --> ST
    ST -- "ticket request, cancellation" --> P4
    CM -- "QR token, attendance marks" --> P4
    D4 -- "event status, capacity" --> P4
    D3 -- "membership status" --> P4
    P4 <--> D5
    P4 -- "ticket + QR code" --> ST
    P4 -- "attendance report" --> CM
    P4 -- "attendance report" --> SA
    P5 --> D6
    D6 -- "notifications" --> ST
```

### Level 1 diagram — Process 4.0 Manage tickets & attendance
```mermaid
flowchart LR
    ST[Student]
    CM[Club Manager]
    D3[("D3 Memberships")]
    D4[("D4 Events")]
    D5[("D5 Tickets")]
    D6[("D6 Notifications")]

    P41(("4.1<br/>Validate<br/>reservation rules"))
    P42(("4.2<br/>Issue ticket<br/>& QR token"))
    P43(("4.3<br/>Cancel<br/>ticket"))
    P44(("4.4<br/>Check in<br/>by QR"))
    P45(("4.5<br/>Record manual<br/>attendance"))
    P46(("4.6<br/>Produce attendance<br/>report"))

    ST -- "ticket request" --> P41
    D4 -- "status, start time, capacity, visibility" --> P41
    D3 -- "approved membership" --> P41
    D5 -- "active tickets count" --> P41
    P41 -- "rule violation message" --> ST
    P41 -- "valid request" --> P42
    P42 -- "new ticket" --> D5
    P42 -- "ticket reserved" --> D6
    P42 -- "registration no. + QR code" --> ST
    ST -- "cancel request" --> P43
    D4 -- "start time" --> P43
    P43 -- "status CANCELLED" --> D5
    CM -- "scanned QR token" --> P44
    D4 -- "check-in window" --> P44
    P44 <-- "find by token / set CHECKED_IN" --> D5
    CM -- "Present / Absent marks" --> P45
    P45 -- "CHECKED_IN / NO_SHOW" --> D5
    D5 -- "tickets of event" --> P46
    P46 -- "reserved, present, no-show, rate" --> CM
```

## 5.6.6 Decision table — ticket reservation (with rule reduction)
The reservation decision depends on five binary conditions:

| Condition | Meaning |
| --- | --- |
| C1 | Event status is PUBLISHED |
| C2 | Event has not started yet |
| C3 | Event is MEMBERS_ONLY **and** the student is not an approved member |
| C4 | Student already has an active ticket (RESERVED or CHECKED_IN) |
| C5 | Seats are available |

Actions: A1 reject "not published", A2 reject "already started", A3 reject "members only", A4 reject "already has ticket", A5 reject "sold out", A6 create ticket.

### Step 1 — Complete table size
With 5 binary conditions the complete table has 2⁵ = **32 rules**. The first rows of the complete table illustrate the redundancy:

| Rule | C1 | C2 | C3 | C4 | C5 | Action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | N | N | N | N | N | A1 |
| 2 | N | N | N | N | Y | A1 |
| 3 | N | N | N | Y | N | A1 |
| … | N | … | … | … | … | A1 (all 16 rules with C1 = N) |
| 17 | Y | N | N | N | N | A2 |
| … | Y | N | … | … | … | A2 (all 8 rules with C1 = Y, C2 = N) |
| 25 | Y | Y | Y | N | N | A3 |
| … | Y | Y | Y | … | … | A3 (4 rules) |
| 29 | Y | Y | N | Y | N | A4 |
| 30 | Y | Y | N | Y | Y | A4 |
| 31 | Y | Y | N | N | N | A5 |
| 32 | Y | Y | N | N | Y | A6 |

### Step 2 — Rule reduction
Rules that lead to the same action and differ only in one condition are merged, replacing that condition with "–" (don't care):

- All 16 rules with C1 = N → A1 regardless of C2…C5 → **R1** (C1 = N, rest –) — 16 rules merged into 1.
- All 8 rules with C1 = Y, C2 = N → A2 → **R2** — 8 rules merged into 1.
- All 4 rules with C1 = Y, C2 = Y, C3 = Y → A3 → **R3** — 4 rules into 1.
- 2 rules with C1 = Y, C2 = Y, C3 = N, C4 = Y → A4 → **R4** — 2 rules into 1.
- Remaining 2 rules stay: **R5** (sold out) and **R6** (create ticket).

Check: 16 + 8 + 4 + 2 + 1 + 1 = 32 ✔

### Step 3 — Reduced decision table (6 rules)

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 | R6 |
| --- | --- | --- | --- | --- | --- | --- |
| C1 Event is PUBLISHED | N | Y | Y | Y | Y | Y |
| C2 Event has not started | – | N | Y | Y | Y | Y |
| C3 Members-only and not a member | – | – | Y | N | N | N |
| C4 Student has an active ticket | – | – | – | Y | N | N |
| C5 Seats available | – | – | – | – | N | Y |
| A1 Reject: not published | X | | | | | |
| A2 Reject: already started / finished | | X | | | | |
| A3 Reject: members only | | | X | | | |
| A4 Reject: already has a ticket | | | | X | | |
| A5 Reject: sold out | | | | | X | |
| A6 Create ticket | | | | | | X |

This reduced table is implemented one-to-one in `backend/app/services/ticket_policy.py`: each rule is a class, evaluated in the order R1…R5; if none is violated, the ticket is created (R6). Automated tests TC12–TC16 cover each rule.

## 5.6.7 Decision table — QR check-in

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 | R6 |
| --- | --- | --- | --- | --- | --- | --- |
| C1 User is OFFICER/PRESIDENT of the club | N | Y | Y | Y | Y | Y |
| C2 Event is PUBLISHED | – | N | Y | Y | Y | Y |
| C3 Now within check-in window | – | – | N | Y | Y | Y |
| C4 Token belongs to a ticket of this event | – | – | – | N | Y | Y |
| C5 Ticket already checked in | – | – | – | – | Y | N |
| Reject 403 (no permission) | X | | | | | |
| Reject: event not open | | X | | | | |
| Reject: outside window | | | X | | | |
| Reject 404: no valid ticket | | | | X | | |
| Reject: already checked in | | | | | X | |
| Mark CHECKED_IN | | | | | | X |

Complete table 2⁵ = 32 rules → reduced to 6 by the same procedure (16 + 8 + 4 + 2 + 1 + 1 = 32).
