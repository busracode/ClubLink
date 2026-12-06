# 5.4 Fact-Finding and Requirements Analysis

## 5.4.1 Fact-finding techniques used

> ⚠️ **TEAM TODO:** The techniques, questions and instruments below are ready. Insert the **real** results you collected (number of respondents, answers, dates, photos/screenshots as evidence). Do not invent numbers — the instructor may ask for the evidence.

| Technique | Who / what | Purpose | Evidence (attach in appendix) |
| --- | --- | --- | --- |
| **Questionnaire (online survey)** | Students of our university | Measure how students learn about events, problems with registration and interest in a single platform | Google Forms link, response summary, charts — *[TEAM: insert]* |
| **Interviews** | Club presidents / officers | Understand the current membership, event and attendance workflow and its pain points | Interview notes with date and role (names may be anonymised) — *[TEAM: insert]* |
| **Observation** | A club event entrance | Observe the paper sign-in process: queue time, errors, data re-typing | Observation notes, timing, photo of sign-in sheet (without personal data) — *[TEAM: insert]* |
| **Document review** | Existing Google Forms, Instagram announcements, Excel attendance lists, the UX/UI design package in `design-reference/`, KVKK Law No. 6698, product documentation of existing solutions (Section 5.3.4) | Identify data fields, rules and legal constraints | Screenshots / list of reviewed documents — *[TEAM: insert]* |

### Survey instrument (questions used)
1. How do you usually hear about club events? *(Instagram / WhatsApp / posters / friends / e-mail / other)*
2. How many club events did you attend this semester? *(0 / 1–2 / 3–5 / 6+)*
3. Have you ever missed an event because you did not know about it in time? *(Yes / No)*
4. Have you ever applied to a club and not received an answer? *(Yes / No)*
5. How long did you wait at the entrance of the last event you attended? *(< 1 min / 1–5 min / > 5 min)*
6. How comfortable are you sharing your student number on Google Forms? *(1–5)*
7. Would you use one website to see all clubs and events and reserve a seat? *(1–5)*
8. Which features matter most? *(seat reservation, QR ticket, reminders, membership tracking, other)*

**Results:** *[TEAM: insert response count, a table or chart per question and 3–4 key findings.]*

### Interview guide (club officers)
1. Walk us through how a new member joins your club today.
2. How do you announce an event and collect registrations?
3. How do you take attendance and report it to Student Affairs?
4. What takes the most time? What goes wrong most often?
5. Where is the members' personal data stored, and who can see it?
6. Which feature would save you the most time?

**Findings:** *[TEAM: insert summary of each interview.]*

## 5.4.2 Fishbone (cause-and-effect) diagram
**Effect (problem):** *Low and unreliable club participation and attendance data.*

```mermaid
flowchart LR
    P1["Officers overloaded<br/>with paperwork"] --> PE
    P2["Students unaware<br/>of events"] --> PE
    P3["Officer turnover<br/>every year"] --> PE
    R1["Manual approval<br/>by DM / forms"] --> PR
    R2["Paper sign-in sheets<br/>re-typed later"] --> PR
    R3["No capacity<br/>control"] --> PR
    T1["Many disconnected<br/>tools"] --> TE
    T2["No single event<br/>calendar"] --> TE
    T3["No QR / digital<br/>check-in"] --> TE
    D1["Duplicate, inconsistent<br/>lists"] --> DA
    D2["Attendance easy<br/>to manipulate"] --> DA
    D3["No participation<br/>history"] --> DA
    L1["No consent records<br/>for personal data"] --> PO
    L2["Data kept on<br/>personal accounts"] --> PO
    C1["Announcements spread<br/>over many channels"] --> CO
    C2["Applicants never<br/>get a decision"] --> CO
    PE[["👥 People"]] --> S1
    DA[["🗃️ Data"]] --> S1
    PR[["⚙️ Process"]] --> S2
    PO[["⚖️ Policy"]] --> S2
    TE[["💻 Technology"]] --> S3
    CO[["📢 Communication"]] --> S3
    S1(( )) ==> S2(( )) ==> S3(( )) ==> E{{"EFFECT<br/>Low and unreliable club<br/>participation and attendance data"}}
    classDef cat fill:#e8efff,stroke:#2b50aa,stroke-width:2px,font-weight:bold
    classDef effect fill:#ffe1e1,stroke:#d33,stroke-width:2px,font-weight:bold
    class PE,DA,PR,PO,TE,CO cat
    class E effect
```

## 5.4.3 Functional requirements

| ID | Requirement | Priority (MoSCoW) | Implemented |
| --- | --- | --- | --- |
| FR-01 | A visitor can register with name, e-mail, password (≥ 8 chars), department, year and **mandatory KVKK consent**. | Must | ✅ |
| FR-02 | A user can log in and log out; the session uses a signed token. | Must | ✅ |
| FR-03 | A user can view and update their profile. | Should | ✅ |
| FR-04 | A student can browse and search clubs by name and category. | Must | ✅ |
| FR-05 | A student can apply for membership of a club with an interest area and a short introduction. | Must | ✅ |
| FR-06 | A club president can approve or reject pending applications; the applicant is notified. | Must | ✅ |
| FR-07 | A rejected or former member can apply again. | Should | ✅ |
| FR-08 | A club president can change a member's role (member / officer / president). | Could | ✅ |
| FR-09 | A club officer can create an event (title, category, description, location, start/end, capacity, visibility, registration deadline, cover image) as a draft. | Must | ✅ |
| FR-10 | A club officer can edit, publish, cancel or complete an event; capacity cannot drop below reserved seats. | Must | ✅ |
| FR-11 | A student can browse published events and see the number of seats left. | Must | ✅ |
| FR-12 | A student can reserve a ticket if the event is published, has not started, has seats left, the student has no active ticket and (for members-only events) is an approved member. | Must | ✅ |
| FR-13 | Each ticket has a unique registration number and a QR code. | Must | ✅ |
| FR-14 | A student can cancel a ticket before the event starts; the seat is released. | Must | ✅ |
| FR-15 | A club officer can check in an attendee by scanning the QR code within the check-in window. | Must | ✅ |
| FR-16 | A club officer can record attendance manually (present / absent). | Should | ✅ |
| FR-17 | Completing an event marks tickets that were not checked in as no-show. | Should | ✅ |
| FR-18 | A club officer can view an attendance report (reserved, present, no-show, rate). | Must | ✅ |
| FR-19 | Users receive in-app notifications (application decision, ticket, event cancellation). | Should | ✅ |
| FR-20 | A system administrator can create and edit clubs, list users and assign a club manager. | Must | ✅ |
| FR-21 | A user can anonymise their account (KVKK right to erasure). | Should | ✅ |

## 5.4.4 Non-functional requirements

| ID | Category | Requirement | How it is met |
| --- | --- | --- | --- |
| NFR-01 | Security | Passwords are never stored in plain text. | bcrypt hashing with salt |
| NFR-02 | Security | Every protected endpoint requires a valid, unexpired token; tokens expire after 24 h. | JWT (HS256) with expiry |
| NFR-03 | Security / authorisation | Users can only perform actions allowed by their system and club role. | Server-side RBAC checks on every request |
| NFR-04 | Privacy (KVKK) | Explicit consent is collected and timestamped; QR codes contain no personal data; users can request erasure. | `kvkk_consent_at`, random `qr_token`, `DELETE /me` |
| NFR-05 | Integrity | An event can never be over-booked, even with simultaneous requests. | Capacity rule + row lock (`SELECT … FOR UPDATE`) on PostgreSQL |
| NFR-06 | Performance | API responses under 500 ms for typical requests with 1,000 users and 200 events. | Indexed queries; measured average 38 ms in API tests |
| NFR-07 | Usability | Main tasks (find event → reserve seat) take at most 3 clicks; check-in under 5 s per attendee. | Event card → details → *Register* |
| NFR-08 | Compatibility | Works on current Chrome, Edge, Firefox and Safari, on desktop and mobile screens. | Responsive React UI |
| NFR-09 | Maintainability | Layered architecture, automated tests, documented API (OpenAPI). | Routers / services / ORM layers; 31 backend tests; Swagger at `/docs` |
| NFR-10 | Portability | Runs locally with SQLite and in production with PostgreSQL via Docker. | `DATABASE_URL` setting, Dockerfile, docker-compose |
| NFR-11 | Availability | 99 % availability during the semester. | Containerised deployment, daily database backup |
| NFR-12 | Localisation | All interface text and messages in English (Turkish planned). | English UI and API messages |
