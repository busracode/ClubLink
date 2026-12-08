# ClubLink — Event and Student Club Management Platform

**Project Report**

| | |
| --- | --- |
| Course | SWE307 – Software Systems Analysis and Design (Fall 2026) |
| Instructor | Dr. Alper ÖNER |
| Group | Group 12 — **ClubLink** |
| Project title | University Club and Event Management Platform |
| Topic source | Example topic (No. 7: Event and student club management platform) |
| Group leader | Ali Abbara (220911236) |
| Group size | 8 members, mixed sections (Section 1 + Section 2) |
| Group members | Bilgesu Karakurum (2309111044) · Rumeysa Bal (220911785) · Ali Abbara (220911236) · Ayşe Sude Şirin (2309011078) · Aleyna Öner (2309111078) · Büşra Ceylan (2309111011) · Zelal Bayram (2309111074) · Arda Duman (2309111032) |
| Scope | Event creation, tickets/attendance, membership approval |
| Repository | <https://github.com/busracode/ClubLink> |
| Submission date | 8 December 2026 |

## Table of Contents
- 5.1 Executive Summary
- 5.2 Problem Definition, Scope and Stakeholders
- 5.3 Academic Literature Review
- 5.4 Fact-Finding and Requirements Analysis
- 5.5 Software Process Model and Project Management
- 5.6 Analysis Models
- 5.7 Software Design
- 5.8 Technical Architecture
- 5.9 Alternative Approaches
- 5.10 Feasibility Analysis
- 5.11 Value and Benefit Analysis
- 5.12 Implementation and Testing
- 5.13 Team Roles and Contribution Matrix
- 5.14 AI Usage Statement
- 5.15 References

# 5.1 Executive Summary

ClubLink is a web application designed to manage student clubs, membership applications, events, event registrations, and attendance records in a single platform. The project aims to reduce fragmented record-keeping and repetitive administrative coordination across student organisations. Stakeholder fact-finding (survey, interview, and observation results for Section 5.4.1) was reported as conducted and incorporated into the repository report by the Frontend Developer, whereas projected multi-year financial savings remain scenario assumptions subject to post-deployment validation.

The implemented system uses a React frontend and a FastAPI backend with SQLAlchemy. SQLite supports local development and demonstration, while PostgreSQL is the intended production database. Compared against the initial Project Charter (Version 1.0, 30 November 2026), functional additions introduced during implementation include unique registration QR codes with authorised manual or QR-based check-in (CR-01), open versus approved-members-only event options in both backend and event UI forms (CR-02), and in-app notifications (CR-04), alongside quality-of-life controls such as manager club switching and registration deadline validation. An intermediate permission deviation that permitted students to create clubs was reverted so that club creation remains restricted to the System Administrator—returning HTTP 403 for students, verified by automated test TC26b (CR-03 closed).

Retrospective team effort allocation totals 320 person-hours across eight roles. At TRY 400 per hour, estimated labour cost is TRY 128,000; adding a provisional TRY 10,000 non-labour setup allowance (TRY 3,000 one-time test environment, TRY 2,000 test tools, TRY 2,000 migration tools, and TRY 3,000 contingency; excluding labour and recurring costs) produces an initial project cost of TRY 138,000. Over a five-year operating horizon using a 12% real discount rate and staged adoption rates of 60%, 90%, 100%, 100%, and 100%, the financial model yields a Net Present Value (NPV) of TRY 528,194.57, a Return on Investment (ROI) of 224.17%, and a simple payback period of approximately 13.65 months. Estimated time savings reflect economic value and do not necessarily translate into direct cash savings.

Verification results span three documented test executions across project revisions: the latest developer-verified build reports 50 passing automated tests (35 backend, 15 frontend), incorporating fixes for two defects previously logged by QA (a 3-hour UI timezone offset and a CORS configuration issue); the System Architect independently executed and screenshot-documented 34 passing backend tests on an earlier reviewed build; and the QA Engineer executed 47 passing automated tests (33 backend, 14 frontend), 23 manual tests (22 passed, 1 failed), a frontend production build check, and verification of 9 academic sources (merged to main). Open quality limitations include unverified manual QA retesting of the timezone/CORS fixes, valid-window QR scanning, and members-only events, as well as incomplete PostgreSQL concurrency and production-environment validation; no claim of production readiness is made. The retrospective PERT and Gantt reference plan for software and report preparation spans 10 working days and excludes presentation, video production, and individual submission tasks. The confirmed final submission deadline is 8 December 2026 at 23:59.

# 5.2 Problem Definition, Scope and Stakeholders

## 5.2.1 Problem statement
Student clubs are a key part of campus life: they build skills, friendships and a sense of belonging. At our university, however, the processes around clubs are manual and fragmented:

1. **Membership** requests arrive through Google Forms, Instagram DMs or in person; officers track them in spreadsheets and students rarely learn the outcome.
2. **Events** are announced on several social media accounts; there is no single calendar and no reliable seat count, so popular events overflow and others are half empty.
3. **Attendance** is collected on paper sign-in sheets that are later re-typed; numbers reported to Student Affairs are incomplete and easy to manipulate.
4. **Personal data** (names, e-mails, phone and student numbers) is spread over personal drives and chat groups, without consent records or deletion — a KVKK (Law No. 6698) compliance risk.

> **Problem statement:** *Students, club officers and Student Affairs lack a single, reliable and privacy-compliant system to manage club memberships, event registrations and attendance, which wastes officers' time, lowers participation and produces unreliable activity data.*

## 5.2.2 Objectives

| # | Objective | Measure of success |
| --- | --- | --- |
| O1 | Centralise clubs, events and memberships in one platform | All clubs and events visible from one web application |
| O2 | Digitise membership applications and approvals | Application → decision → notification without e-mail or forms |
| O3 | Control event capacity and prevent duplicate registrations | No event is over-booked; one active ticket per student per event |
| O4 | Make attendance fast and reliable | QR check-in in under 5 seconds per attendee; attendance report generated automatically |
| O5 | Protect personal data in line with KVKK | Consent recorded, passwords hashed, role-based access, account anonymisation |
| O6 | Deliver a working application within the 3-week project window | Working demo by 6 December 2026 |

## 5.2.3 Project scope

| In scope ✅ | Out of scope ❌ |
| --- | --- |
| Student registration and login with KVKK consent | Single sign-on with the university's identity system |
| Club catalogue, club creation and editing (admin) | Club budgeting, finance and sponsorship management |
| Membership application, approval/rejection, member roles | Elections of club boards |
| Event creation, editing, publishing, cancellation, completion | Room booking integration with the facilities system |
| Capacity-controlled ticket reservation and cancellation | Paid tickets and payment gateway |
| QR code tickets, QR check-in and manual attendance | Native iOS/Android apps (the web app is responsive) |
| Attendance reports per event | Campus-wide analytics dashboards |
| In-app notifications | E-mail / SMS / push notifications |
| Administrator: users list, assign club managers | Waiting lists, chat, social feed |

## 5.2.4 Stakeholders

| Stakeholder | Type | Interest / needs | Influence | Interest level | Strategy |
| --- | --- | --- | --- | --- | --- |
| Students (members and non-members) | Primary user | Discover clubs and events easily, secure a seat, quick entry | Medium | High | Keep informed |
| Club presidents and officers | Primary user | Less paperwork, reliable attendance, simple approvals | Medium | High | Involve closely (interviews, testing) |
| Student Affairs office (SKS) | Sponsor / secondary user | Reliable activity reports, compliance, oversight of clubs | High | High | Manage closely |
| University IT department | Operator | Hosting, security, maintenance effort | High | Medium | Keep satisfied |
| Data protection officer / legal | Regulator (internal) | KVKK compliance, consent, retention | High | Medium | Keep satisfied |
| Course instructor | Evaluator | Complete analysis, design and a working application | High | High | Manage closely |
| Development team (8 students) | Builder | Feasible scope, clear roles | Medium | High | Coordinate weekly |
| Event guests / speakers | Indirect | Accurate attendee numbers | Low | Low | Monitor |

### Power–interest grid
```mermaid
quadrantChart
    title Stakeholder power-interest grid
    x-axis Low interest --> High interest
    y-axis Low power --> High power
    quadrant-1 Manage closely
    quadrant-2 Keep satisfied
    quadrant-3 Monitor
    quadrant-4 Keep informed
    Student Affairs: [0.85, 0.85]
    Instructor: [0.8, 0.9]
    IT department: [0.4, 0.75]
    Data protection officer: [0.45, 0.7]
    Club officers: [0.9, 0.45]
    Students: [0.8, 0.35]
    Development team: [0.75, 0.3]
    Event guests: [0.2, 0.15]
```


# 5.3 Academic Literature Review

The review covers three themes: (1) why student clubs and extra-curricular activities matter, which justifies investing in a platform that increases participation; (2) digital attendance systems based on QR codes, which inform our check-in design; and (3) software size and effort estimation, which underpins Section 5.5. All sources are peer-reviewed journal or conference papers and are listed in Section 5.15.

## 5.3.1 Value of student clubs and extra-curricular activities

| # | Source | Method | Key finding | Implication for ClubLink |
| --- | --- | --- | --- | --- |
| 1 | Buckley & Lee (2021), *Active Learning in Higher Education* | Large qualitative survey of students | Beyond academic and skills benefits, students attribute many additional benefits of the overall student experience to extra-curricular activity. | Participation itself is valuable; the system should lower the barrier to joining clubs and events. |
| 2 | Winstone, Balloo, Gravett, Jacobs & Keen (2022), *Active Learning in Higher Education* | Two online surveys, mixed methods | Engagement in extra-curricular activities mediates the link between extraversion and both wellbeing and sense of belonging; not all students benefit equally, and access matters for equity. | A single, easy-to-find catalogue of clubs and open events helps less sociable students discover opportunities. |
| 3 | Foley, Darcy, Hergesell, Almond, McDonald, Nguyen & Morgan-Brett (2023), *Leisure Studies* | Survey of club members | Participation in university-based clubs contributes to graduate attributes such as leadership, teamwork, communication and resilience; competitive sport showed a stronger effect than social-cultural clubs. | Club officers develop leadership skills; reducing their administrative workload lets them focus on activities. |
| 4 | Li, Hu, Wang & Xia (2023), *Frontiers in Psychology* | Analysis of 166 postgraduate scholarship applications using IEO, DEA and fsQCA | Extracurricular involvement and social practice may support postgraduate development under certain conditions; student leadership alone was not linked to high development efficiency. | ClubLink can facilitate access to extracurricular opportunities and reduce administrative barriers. |
| 5 | Dunstone (2021), *Student Engagement in Higher Education Journal* | Qualitative case study (art and design) | Extra-curricular engagement activities form communities of practice in which students move from newcomers to expert practitioners. | Membership roles (member → officer → president) model this progression in the data model. |

## 5.3.2 QR-code based attendance systems

| # | Source | Method | Key finding | Implication for ClubLink |
| --- | --- | --- | --- | --- |
| 6 | Masalha & Hirzallah (2014), *International Journal of Advanced Computer Science and Applications* | System design and implementation | A QR code displayed in class and scanned by students' smartphones speeds up attendance taking; the system includes identity checks to prevent false registrations. | QR attendance is feasible with ordinary smartphones; identity binding is needed to stop fraud. |
| 7 | Shah (2020), *International Journal of Computer Applications* | System design | Biometric and scanner-based attendance needs dedicated infrastructure or is tedious; a QR-based technique avoids extra hardware. Integration and request security remain open challenges. | ClubLink uses no special hardware; security is handled by signed JWT sessions and server-side validation. |
| 8 | Abu Sneineh & Salah (2025), *Journal of Electrical and Electronics Engineering* | System design and testing | A QR-code attendance system replaces manual attendance tracking for university students. | Confirms current relevance of QR attendance in universities. |

**Synthesis.** Most QR attendance papers put the QR code on the *lecturer's* screen and let students scan it, which allows students to forward the code to absent friends. ClubLink reverses the direction: every **ticket** has its own random, single-use token (no personal data inside the code), and only an authorised club officer can perform the check-in. The server rejects tokens that belong to another event, were already used or are outside the check-in window.

## 5.3.3 Software size and effort estimation

| # | Source | Key contribution | Use in this report |
| --- | --- | --- | --- |
| 9 | Albrecht & Gaffney (1983), *IEEE Transactions on Software Engineering* | Showed that function points (external inputs, outputs, inquiries and files) predict source lines of code and development effort. | Basis of the Function Point Analysis in Section 5.5.3. |

## 5.3.4 Existing solutions on the market

| Solution | Type | Strengths | Weaknesses for our context |
| --- | --- | --- | --- |
| **CampusGroups** (Ready Education) | Commercial campus engagement SaaS | Very complete: organisations, events, ticketing, payments, mobile app, branding | Licence quoted per institution; personal data hosted by a foreign vendor (KVKK cross-border transfer rules apply); far more features than needed |
| **Anthology Engage** | Commercial student-engagement SaaS | Mature organisation and event management, co-curricular pathways | Licence cost; competitors report vendor restructuring, creating continuity risk; limited customisation |
| **Modern Campus Involve (formerly Presence)** | Commercial SaaS | Events, attendance and engagement tracking | Licence cost; designed for US campuses; English-only workflows |
| **Eventbrite / Luma** | General event ticketing | Easy event pages, QR tickets, check-in apps | No club membership or approval workflow; not tied to university identity; fees on paid events |
| **Google Forms + Sheets + Instagram** (current practice) | Free general tools | Zero cost, familiar | No capacity control, no single catalogue, manual attendance, personal data scattered, no access control |
| **Student projects in the literature** (e.g. college event management systems in PHP/MySQL or MERN) | Academic prototypes | Show the feasibility of web-based campus event systems | Usually cover events only; little attention to membership approval, QR check-in security or privacy law |

## 5.3.5 What ClubLink does differently
1. **Membership + events + attendance in one system**, instead of only event ticketing or only organisation pages.
2. **Ticket-bound, single-use QR tokens** scanned in the browser by an authorised officer (no app or scanner hardware needed), preventing reuse after check-in. Token possession alone does not establish attendee identity; forwarding a valid unused ticket remains possible without an identity check.
3. **Business rules enforced on the server** with an explicit decision table (publication, event start, registration deadline, members-only events, duplicate tickets, capacity) and explicit state machines for memberships, events and tickets.
4. **KVKK by design**: mandatory consent with timestamp, bcrypt password hashing, role-based access, QR codes without personal data and self-service account anonymisation.
5. **Low cost and locally hosted**: open-source stack that the university's IT department can run on its own servers, keeping personal data in Turkey.


# 5.4 Fact-Finding and Requirements Analysis

## 5.4.1 Fact-finding techniques used

| Technique | Who / what | Purpose | Evidence |
| --- | --- | --- | --- |
| **Questionnaire (online survey)** | Students of our university | Measure how students learn about events, problems with registration and interest in a single platform | [Google Form](https://docs.google.com/forms/d/e/1FAIpQLSfZMW74Md_Ksd4lnV1GEpv3s5cVYMx118vPPqGhsX0nC0XMqg/viewform) "Üniversite Kulüp ve Etkinlik Deneyimi Araştırması"; 9 responses on 8 December 2026 (spreadsheet export kept by the team); summary below |
| **Interviews** | Club presidents / officers | Understand the current membership, event and attendance workflow and its pain points | Interview 1: written questions and answers, 8 December 2026, president of a student club (summary below) |
| **Observation** | A club event entrance | Observe the paper sign-in process: queue time, errors, data re-typing | Observation 1: notes of a team member who attended a student club event in the week of 30 November – 6 December 2026 (summary below; no photo taken) |
| **Document review** | Existing Google Forms, Instagram announcements, Excel attendance lists, the UX/UI design package supplied separately by the UX/UI Designer, KVKK Law No. 6698, product documentation of existing solutions (Section 5.3.4) | Identify data fields, rules and legal constraints | Reviewed documents are listed in this row |

### Survey instrument (questions used)
1. How do you usually hear about club events? *(Instagram / WhatsApp / posters / friends / e-mail / other)*
2. How many club events did you attend this semester? *(0 / 1–2 / 3–5 / 6+)*
3. Have you ever missed an event because you did not know about it in time? *(Yes / No)*
4. Have you ever applied to a club and not received an answer? *(Yes / No)*
5. How long did you wait at the entrance of the last event you attended? *(< 1 min / 1–5 min / > 5 min)*
6. How comfortable are you sharing your student number on Google Forms? *(1–5)*
7. Would you use one website to see all clubs and events and reserve a seat? *(1–5)*
8. Which features matter most? *(seat reservation, QR ticket, reminders, membership tracking, other)*

**Results.** The form (in Turkish) was answered by **9 students** on 8 December 2026 between 15:27 and 15:43. Percentages are of the 9 respondents; questions 1 and 8 allowed several answers, so their percentages add up to more than 100 %.

| # | Question | Answers (n = 9) |
| --- | --- | --- |
| 1 | Where do you hear about club events? *(several answers)* | Instagram 6 (67 %) · WhatsApp groups 4 (44 %) · campus posters 3 (33 %) · friends 2 (22 %) · e-mail 1 (11 %) |
| 2 | Club events attended this semester | 0: 3 (33 %) · 1–2: 5 (56 %) · 3–5: 1 (11 %) · 6+: 0 |
| 3 | Missed an event because you did not know about it in time | Yes 5 (56 %) · No 4 (44 %) |
| 4 | Applied to a club and received no answer | Yes 3 (33 %) · No 6 (67 %) |
| 5 | Waiting time at the entrance of the last event | < 1 min: 2 (22 %) · 1–5 min: 4 (44 %) · > 5 min: 3 (33 %) |
| 6 | Comfort sharing the student number on Google Forms (1 = not at all, 5 = fully) | 1: 2 · 2: 2 · 3: 1 · 4: 1 · 5: 3 — mean **3.1** |
| 7 | Would use one website for all clubs and events with seat reservation (1–5) | 5: 8 · 4: 1 — mean **4.9** |
| 8 | Most important features *(several answers)* | Reminders 8 (89 %) · seat reservation 6 (67 %) · QR ticket 6 (67 %) · membership tracking 4 (44 %) |

**Key findings.**
1. **Announcements are scattered.** Students hear about events from several channels (Instagram 67 %, WhatsApp 44 %, posters 33 %), and 5 of 9 (56 %) missed an event because they did not know about it in time. This supports one event list per club and a single calendar (FR-11).
2. **There is clear demand for a single platform.** 8 of 9 gave 5/5 to using one website for all clubs and events (mean 4.9). The most wanted features are reminders (89 %), seat reservation (67 %) and QR tickets (67 %), which match FR-12/FR-13 and FR-19.
3. **Applications and entrances are pain points.** 3 of 9 applied to a club and never got an answer (supports the approval flow with notifications, FR-05/FR-06/FR-19). 3 of 9 waited more than 5 minutes at the entrance of their last event (supports QR check-in, FR-15).
4. **Students are divided about sharing personal data on forms.** The comfort score for sharing the student number on Google Forms is spread from 1 to 5 (mean 3.1; 4 of 9 answered 1 or 2), which supports keeping personal data inside the system with KVKK consent and role-based access (NFR-03, NFR-04, Section 5.8.5).

**Limitation.** The sample is small (n = 9) and is a convenience sample collected on a single day, so the results are indicative only and cannot be generalised to all students of the university.

### Interview guide (club officers)
1. Walk us through how a new member joins your club today.
2. How do you announce an event and collect registrations?
3. How do you take attendance and report it to Student Affairs?
4. What takes the most time? What goes wrong most often?
5. Where is the members' personal data stored, and who can see it?
6. Which feature would save you the most time?

**Findings — Interview 1** (8 December 2026, written answers to the guide above, collected and passed on by a team member; interviewee: president of a student club, not a member of the project team).

| # | Answer (summary, translated from Turkish) | What it means for ClubLink |
| --- | --- | --- |
| 1 | New members fill in an application form and are then evaluated in an interview. | Supports the online application with an introduction note and an officer's approve / reject decision (FR-05, FR-06). |
| 2 | Events are announced on Instagram, in WhatsApp groups and with posters on campus; registrations are collected with Google Forms. | Same scattered channels as in the survey (question 1); supports one event list with seat reservation (FR-11, FR-12). |
| 3 | Attendance is not recorded by name; only the total number of attendees is reported to Student Affairs. | Supports a personal ticket per student with QR check-in and an attendance report (FR-13, FR-15, FR-18). |
| 4 | The biggest problem is low attendance because events are not announced well enough. | Matches the survey: 5 of 9 students missed an event because they did not know about it in time. |
| 5 | Member data is kept in an Excel "club members" file and may also be in the student information system; the club's executive board can see it. | Supports keeping member data inside the system with role-based access and KVKK consent (NFR-03, NFR-04, Section 5.8.5). |
| 6 | The feature that would save the most time: club members being able to reach all event announcements from a single place. | Supports the central event listing and club pages (FR-04, FR-11). |

**Limitation.** This is a single interview with one club, so the findings describe that club's workflow only. Interviews with officers of other clubs are needed to confirm them.

**Findings — Observation 1** (a student club event in the week of 30 November – 6 December 2026, exact date not recorded; a project team member, Büşra Ceylan, attended as a participant and noted what she saw).

- **About 25 people attended**, mostly members of the club's executive board and their friends. The observer attributes this to the event not being announced widely enough. This matches the survey (5 of 9 students missed an event because they did not know about it in time) and interview answer 4 (low attendance because of weak announcements), and supports one central event list (FR-11).
- **No registration or attendance was taken at the entrance**, so the club has no record of who attended. Together with interview answer 3 (only a headcount is reported), this supports seat reservation with a personal ticket, QR check-in and an attendance report (FR-12, FR-13, FR-15, FR-18).

**Limitation.** This is one informal participant observation of a single event by a member of the project team, without timing measurements or photos, so it illustrates the problem rather than measuring it.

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

Implementation marks below include API support; they do not mean that every operation has a dedicated web screen. QR check-in, event completion and event cancellation have a web screen (*QR Check-in*, Section 5.12.1). Membership role changes/leaving, notifications and account anonymisation are exposed by the API (documented in Swagger at `/docs`) without a complete web workflow yet.

| ID | Requirement | Priority (MoSCoW) | Implemented |
| --- | --- | --- | --- |
| FR-01 | A visitor can register with name, e-mail, password (≥ 8 chars), department, year and **mandatory KVKK consent**. | Must | ✅ |
| FR-02 | A user can log in and log out; the session uses a signed token. | Must | ✅ |
| FR-03 | A user (any role) can view and update their profile and upload or replace a profile photo (JPG, PNG or WebP, max. 2 MB). | Should | ✅ |
| FR-04 | A student can browse and search clubs by name and category. | Must | ✅ |
| FR-05 | A student can apply for membership of a club with an interest area and a short introduction. | Must | ✅ |
| FR-06 | A club president can approve or reject pending applications; the applicant is notified. | Must | ✅ |
| FR-07 | A rejected or former member can apply again. | Should | ✅ |
| FR-08 | A club president can change a member's role (member / officer / president). | Could | ✅ |
| FR-09 | A club officer can create an event (title, category, description, location, start/end, capacity, visibility, registration deadline, cover image) as a draft. | Must | ✅ |
| FR-10 | A club officer can edit, publish, cancel or complete an event; capacity cannot drop below reserved seats. | Must | ✅ |
| FR-11 | A student can browse published events and see the number of seats left. | Must | ✅ |
| FR-12 | A student can reserve a ticket if the event is published, has not started, its registration deadline (if set) has not passed, has seats left, the student has no active ticket and (for members-only events) is an approved member. | Must | ✅ |
| FR-13 | Each ticket has a unique registration number and a QR code. | Must | ✅ |
| FR-14 | A student can cancel a ticket before the event starts; the seat is released. | Must | ✅ |
| FR-15 | A club officer can check in an attendee by scanning the QR code with the device camera (or typing the ticket code / registration number) within the check-in window. | Must | ✅ |
| FR-16 | A club officer can record attendance manually (present / absent). | Should | ✅ |
| FR-17 | Completing an event marks tickets that were not checked in as no-show. | Should | ✅ |
| FR-18 | A club officer can view an attendance report (reserved, present, no-show, rate). | Must | ✅ |
| FR-19 | Users receive in-app notifications (application decision, ticket, event cancellation). | Should | ✅ |
| FR-20 | A system administrator can create and edit clubs, list users and assign a club manager. | Must | ✅ |
| FR-21 | A user can anonymise their account (KVKK right to erasure). | Should | ✅ |
| FR-22 | A user who manages several clubs can switch the club being managed without logging out. | Should | ✅ |
| FR-23 | The student dashboard shows the most popular clubs (by member count, with the student's membership state) and the student's own upcoming registered events, soonest first. | Should | ✅ |

## 5.4.4 Non-functional requirements

| ID | Category | Requirement | How it is met |
| --- | --- | --- | --- |
| NFR-01 | Security | Passwords are never stored in plain text. | bcrypt hashing with salt |
| NFR-02 | Security | Every protected endpoint requires a valid, unexpired token; tokens expire after 24 h. | JWT (HS256) with expiry |
| NFR-03 | Security / authorisation | Users can only perform actions allowed by their system and club role. | Server-side RBAC checks on every request |
| NFR-04 | Privacy (KVKK) | Explicit consent is collected and timestamped; QR codes contain no personal data; users can request erasure. | `kvkk_consent_at`, random `qr_token`, `DELETE /me` (also deletes the profile photo) |
| NFR-05 | Integrity | An event can never be over-booked, even with simultaneous requests. | Capacity rule + row lock (`SELECT … FOR UPDATE`) on PostgreSQL |
| NFR-06 | Performance | API responses under 500 ms for typical requests with 1,000 users and 200 events. | Indexed queries; measured average 38 ms in API tests |
| NFR-07 | Usability | Main tasks (find event → reserve seat) take at most 3 clicks; check-in under 5 s per attendee. | Event card → details → *Register*; the check-in page scans continuously (every 250 ms) and shows the result immediately |
| NFR-08 | Compatibility | Works on current Chrome, Edge, Firefox and Safari, on desktop and mobile screens. | Responsive React UI; sidebar can be collapsed to icons; design images are served locally from `public/assets` |
| NFR-09 | Maintainability | Layered architecture, automated tests, documented API (OpenAPI). | Routers / services / ORM layers; 35 backend and 15 frontend tests; Swagger at `/docs` |
| NFR-10 | Portability | Runs locally with SQLite and in production with PostgreSQL via Docker. | `DATABASE_URL` setting, Dockerfile, docker-compose |
| NFR-11 | Availability | 99 % availability during the semester. | Containerised deployment, daily database backup |
| NFR-12 | Localisation | All interface text and messages in English (Turkish planned). | English UI and API messages |


# 5.5 Software Process Model and Project Management

## 5.5.1 Chosen SDLC / process model
The Project Charter planned an iterative and incremental development approach, progressing from core authentication and club management toward events, registrations, and attendance tracking. This model was chosen because core student-club workflows are modular, high-risk integration boundaries (authentication, capacity rules, and role checks) benefit from early executable validation, and requirements could be refined without blocking independent analysis and design streams.

In actual execution, the team followed a parallel component-preparation pattern across eight specialised roles, followed by system assembly, integration, and corrective review. Distinguishing between the planned iterative model and reported parallel practice avoids overclaiming formal Scrum ceremonies or time-boxed sprint records that were not formally kept. Parallel work accelerated role specialisation, while late consolidation surfaced inconsistencies across code, financial assumptions, and schedules—resolved through a unified Scope Change Register (Section 5.5.7) and cross-document checks. For comparable future projects, freezing shared API contracts earlier and integrating smaller increments continuously would reduce late reconciliation effort.

## 5.5.2 Work Breakdown Structure (WBS)

| Work package | Scope of work and coordination |
| --- | --- |
| **1. Project Management** | Charter maintenance (TR/EN), scope and change control, WBS, effort estimation (FPA, COCOMO), PERT/Gantt scheduling, contribution matrix, AI disclosure consolidation, and report integration. |
| **2. Business Analysis** | Stakeholder evidence gathering, functional/non-functional requirements, use cases, user stories, analysis models (DFDs, fishbone), and literature/reference coordination. |
| **3. System & UX Design** | System architecture, technology selection, data models, UML diagrams (Class, Sequence, State, Component, Deployment), design patterns, security design, wireframes, user flows, Activity Diagrams, and Decision Tables. |
| **4. Implementation** | Backend business rules, database models, access controls, and REST APIs; frontend screens, API integration, QR check-in UI, club switcher, and local setup instructions. |
| **5. Verification & QA** | Test planning, automated and manual test execution, defect tracking, retesting, usability review, academic source verification, and test evidence documentation. |
| **6. Feasibility & Value** | Alternative evaluation, weighted decision matrix, technical/operational/legal/schedule/economic feasibility, cost–benefit assumptions, NPV, ROI, and payback modelling. |
| **7. Consolidation & Delivery** | Final English PDF report assembly, presentation slides, two-minute demonstration video, repository packaging, and individual submissions. |

### Effort allocation and modelling limitations
The team effort baseline totals 320 retrospective person-hours across eight members and is an estimate rather than time-sheet recorded work. The reference schedule models up to eight working hours per person per working day as a planning assumption rather than confirmed full-time student availability. While the financial workbook includes deployment and onboarding labour within the 320-hour total, those activities are not isolated as separate line items in the PERT network below; this granularity difference is documented as a scope-alignment boundary between the scheduling and financial models.

## 5.5.3 Effort estimation — Function Point Analysis (FPA)
Function points are counted from the user's point of view (Albrecht & Gaffney, 1983). Complexity was rated with the standard IFPUG matrices (number of data element types and record/file types).

**Step 1 — Identify and rate the functions**

*Internal Logical Files (ILF)*

| # | Logical file | Complexity | Weight |
| --- | --- | --- | --- |
| 1 | User | Average | 10 |
| 2 | Club | Low | 7 |
| 3 | Membership | Low | 7 |
| 4 | Event | Average | 10 |
| 5 | Ticket | Low | 7 |
| 6 | Notification | Low | 7 |

*External Interface Files (EIF):* none — the system does not read files maintained by another application.

*External Inputs (EI)*

| # | Input | Complexity | Weight |
| --- | --- | --- | --- |
| 1 | Register account | Average | 4 |
| 2 | Log in | Low | 3 |
| 3 | Update profile | Low | 3 |
| 4 | Create club | Low | 3 |
| 5 | Edit club | Low | 3 |
| 6 | Assign club manager | Average | 4 |
| 7 | Apply for membership | Average | 4 |
| 8 | Approve / reject application | Average | 4 |
| 9 | Change member role | Low | 3 |
| 10 | Leave club | Low | 3 |
| 11 | Create event | High | 6 |
| 12 | Edit event | High | 6 |
| 13 | Publish event | Low | 3 |
| 14 | Cancel event (cascade + notify) | Average | 4 |
| 15 | Complete event (mark no-shows) | Average | 4 |
| 16 | Reserve ticket (6 business rules) | High | 6 |
| 17 | Cancel ticket | Low | 3 |
| 18 | QR check-in | Average | 4 |
| 19 | Manual attendance | Average | 4 |
| 20 | Anonymise account (KVKK) | Low | 3 |
| 21 | Mark notifications read | Low | 3 |

*External Outputs (EO)* — outputs that contain derived or calculated data

| # | Output | Complexity | Weight |
| --- | --- | --- | --- |
| 1 | Attendance report (rates, counts) | Average | 5 |
| 2 | Ticket QR code image | Average | 5 |
| 3 | Club list with member count & manager | Low | 4 |
| 4 | Event details with seats left | Low | 4 |

*External Inquiries (EQ)* — simple retrievals without calculation

| # | Inquiry | Complexity | Weight |
| --- | --- | --- | --- |
| 1 | Current user profile | Low | 3 |
| 2 | Club details | Low | 3 |
| 3 | Public event list (filters) | Average | 4 |
| 4 | Club events | Low | 3 |
| 5 | Membership applications list | Average | 4 |
| 6 | My memberships | Low | 3 |
| 7 | My tickets | Low | 3 |
| 8 | My notifications | Low | 3 |
| 9 | User list (admin) | Low | 3 |

**Step 2 — Unadjusted Function Points (UFP)**

Standard weights: EI 3/4/6, EO 4/5/7, EQ 3/4/6, ILF 7/10/15, EIF 5/7/10 (low/average/high).

| Function type | Low (count × weight) | Average (count × weight) | High (count × weight) | Total |
| --- | --- | --- | --- | --- |
| External Inputs (EI) | 10 × 3 = 30 | 8 × 4 = 32 | 3 × 6 = 18 | **80** |
| External Outputs (EO) | 2 × 4 = 8 | 2 × 5 = 10 | 0 × 7 = 0 | **18** |
| External Inquiries (EQ) | 7 × 3 = 21 | 2 × 4 = 8 | 0 × 6 = 0 | **29** |
| Internal Logical Files (ILF) | 4 × 7 = 28 | 2 × 10 = 20 | 0 × 15 = 0 | **48** |
| External Interface Files (EIF) | 0 × 5 = 0 | 0 × 7 = 0 | 0 × 10 = 0 | **0** |
| **Unadjusted Function Points (UFP)** | | | | **175** |

UFP = 80 (EI) + 18 (EO) + 29 (EQ) + 48 (ILF) + 0 (EIF) = **175**

*Note on the final increment:* the registration-deadline rule is part of EI 16 (already rated High), the camera scanner is a new user interface for EI 18 (QR check-in) and the club switcher reads the managed clubs already returned by EQ 1 (current user profile). None of them adds a new logical file or elementary process, so the count is unchanged. The student dashboard sections reuse EO 3 (club list with member count) and EQ 7 (my tickets). Profile-photo upload/removal, added in the last increment, would be one more Low EI (+3 UFP → 178 × 1.09 = 194.02 FP, +1.7 %); the estimate below is kept at 190.75 FP so that it matches the effort and cost figures used elsewhere.

**Step 3 — Value Adjustment Factor (VAF)** from the 14 general system characteristics (0 = no influence … 5 = essential)

| # | General system characteristic | Rating |
| --- | --- | --- |
| 1 | Data communications | 4 |
| 2 | Distributed data processing | 2 |
| 3 | Performance | 3 |
| 4 | Heavily used configuration | 2 |
| 5 | Transaction rate | 3 |
| 6 | On-line data entry | 5 |
| 7 | End-user efficiency | 4 |
| 8 | On-line update | 4 |
| 9 | Complex processing | 3 |
| 10 | Reusability | 3 |
| 11 | Installation ease | 3 |
| 12 | Operational ease | 3 |
| 13 | Multiple sites | 1 |
| 14 | Facilitate change | 4 |
| | **Total Degree of Influence (TDI)** | **44** |

VAF = 0.65 + 0.01 × TDI = 0.65 + 0.01 × 44 = **1.09**

**Step 4 — Adjusted Function Points**

FP = UFP × VAF = 175 × 1.09 = **190.75**

*Provisional baseline.* Because complexity tiers have not been exhaustively re-audited against final DET/FTR/RET counts after late increments, 190.75 FP serves as a provisional sizing baseline. Profile-photo upload/removal added in the final increment would represent one additional Low EI (+3 UFP → 178 × 1.09 = 194.02 FP, +1.7 %); the 190.75 FP baseline is retained for consistency across planning and comparative analyses.

## 5.5.4 Effort estimation — COCOMO
### Basic COCOMO (organic mode)
The system is a small, in-house application built by a team familiar with the domain, so the **organic** mode is used: a = 2.4, b = 1.05, c = 2.5, d = 0.38.

**Size.** The delivered source code was counted at the end of increment 2 (non-blank, non-comment lines, excluding tests and CSS): backend application 1,049 + seed/run scripts 153 + frontend JavaScript/JSX 2,650 = **3,852 LOC = 3.852 KLOC**. The final additions (registration-deadline rule, QR check-in page, club switcher) are not included in this count. This corresponds to 3,852 / 190.75 ≈ **20.2 LOC per function point**.

1. Effort: E = a × (KLOC)^b = 2.4 × 3.852^1.05 = 2.4 × 4.1207 = **9.89 person-months**
2. Development time: D = c × E^d = 2.5 × 9.89^0.38 = 2.5 × 2.3887 = **5.97 months**
3. Average staffing: P = E / D = 9.89 / 5.97 = **1.66 persons**

### Intermediate COCOMO (organic mode, a = 3.2)
Nominal effort: E_nom = 3.2 × 3.852^1.05 = 3.2 × 4.1207 = **13.19 person-months**

| Cost driver | Rating | Multiplier |
| --- | --- | --- |
| RELY Required reliability | Nominal | 1.00 |
| DATA Database size | Low | 0.94 |
| CPLX Product complexity | Nominal | 1.00 |
| TIME Execution time constraint | Nominal | 1.00 |
| STOR Main storage constraint | Nominal | 1.00 |
| VIRT Platform volatility | Low | 0.87 |
| TURN Turnaround time | Low | 0.87 |
| ACAP Analyst capability | Nominal | 1.00 |
| AEXP Applications experience | Low | 1.13 |
| PCAP Programmer capability | Nominal | 1.00 |
| VEXP Platform experience | Low | 1.10 |
| LEXP Language experience | Nominal | 1.00 |
| MODP Modern programming practices | High | 0.91 |
| TOOL Use of software tools | Very High | 0.83 |
| SCED Required schedule | Very Low | 1.23 |
| **EAF (product of all multipliers)** | | **0.8216** |

E = E_nom × EAF = 13.19 × 0.8216 = **10.83 person-months**; D = 2.5 × 10.83^0.38 = **6.18 months**; P = 10.83 / 6.18 = **1.75 persons**.

### Interpretation
COCOMO predicts about **10 person-months**, while the team delivered in about 3 weeks. COCOMO is calibrated on industrial projects without modern frameworks; our team used FastAPI, React and SQLAlchemy, AI coding assistants (Section 5.14) and a reduced scope. The estimate is therefore the budget a professional team would need and is used in the sensitivity analysis (Section 5.11.6).

*Comparative interpretation.* Using an explicit convention of 160 hours per person-month, rounded Basic COCOMO effort of 9.89 PM corresponds to 1,582.4 hours, whereas the team's retrospective 320-hour allocation equals 2.00 PM. This difference reflects structural gaps between industrial COCOMO calibration (full lifecycle overhead, production hardening, and maintenance) and an academic prototype built with modern frameworks (FastAPI, React, SQLAlchemy) and AI-assisted tooling; it is not evidence of measured productivity.

## 5.5.5 PERT chart and critical path analysis
The retrospective PERT reference network models parallel workstreams following initial scope coordination. Durations are in working days, covering software development and report preparation. Expected duration is tₑ = (a + 4m + b) / 6 and variance is σ² = ((b − a) / 6)², where a is optimistic, m is most likely, and b is pessimistic duration.

![PERT network](images/pert_network.png)

*Figure 5.5.5: ClubLink retrospective PERT network and parallel critical paths (A–E–H–I–J–M and A–F–H–I–J–M; 10 working days).*

| ID / Activity | Pred. | a | m | b | tₑ | σ² | Hrs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A Scope baseline and coordination\*** | — | 0.5 | 1 | 1.5 | 1 | 0.0278 | 8 |
| B Requirements and analysis | A | 2 | 3 | 4 | 3 | 0.1111 | 24 |
| C Architecture and software design | A | 2 | 3 | 4 | 3 | 0.1111 | 24 |
| D UX/UI design | A | 2 | 3 | 4 | 3 | 0.1111 | 24 |
| **E Backend implementation\*** | A | 4 | 5 | 6 | 5 | 0.1111 | 40 |
| **F Frontend implementation\*** | A | 4 | 5 | 6 | 5 | 0.1111 | 40 |
| G Test preparation | A | 0.5 | 1 | 1.5 | 1 | 0.0278 | 8 |
| **H Integration\*** | B, C, D, E, F | 0.5 | 1 | 1.5 | 1 | 0.0278 | 16 |
| **I Integrated testing and design review\*** | G, H | 0.5 | 1 | 1.5 | 1 | 0.0278 | 24 |
| **J Corrections and retesting\*** | I | 0.5 | 1 | 1.5 | 1 | 0.0278 | 24 |
| K Feasibility and financial analysis | A | 2 | 3 | 4 | 3 | 0.1111 | 24 |
| L Report assembly and consistency review | B, C, D, K | 2 | 3 | 4 | 3 | 0.1111 | 48 |
| **M Final report and software checks\*** | J, L | 0.5 | 1 | 1.5 | 1 | 0.0278 | 16 |
| **Total allocated effort** | | | | | | | **320** |

Worked example (Activity E): tₑ = (4 + 4×5 + 6) / 6 = 5.0 working days; σ² = ((6 − 4) / 6)² = (2/6)² = 0.1111 day². Each critical path (A–E–H–I–J–M and A–F–H–I–J–M) sums to 1 + 5 + 1 + 1 + 1 + 1 = 10 working days, with path variance 5 × 0.0278 + 0.1111 = 0.2500 day² (SD = 0.50 day under independence). Because both critical paths share activities A, H, I, J, and M, no overall completion probability is claimed.

## 5.5.6 Schedule and Gantt chart
Forward-pass (ES/EF) and backward-pass (LS/LF) calculations start at t = 0 in relative working days. Total float = LS − ES; zero-float activities lie on the critical paths.

| ID | ES | EF | LS | LF | Float |
| --- | --- | --- | --- | --- | --- |
| **A\*** | 0 | 1 | 0 | 1 | 0 |
| B | 1 | 4 | 3 | 6 | 2 |
| C | 1 | 4 | 3 | 6 | 2 |
| D | 1 | 4 | 3 | 6 | 2 |
| **E\*** | 1 | 6 | 1 | 6 | 0 |
| **F\*** | 1 | 6 | 1 | 6 | 0 |
| G | 1 | 2 | 6 | 7 | 5 |
| **H\*** | 6 | 7 | 6 | 7 | 0 |
| **I\*** | 7 | 8 | 7 | 8 | 0 |
| **J\*** | 8 | 9 | 8 | 9 | 0 |
| K | 1 | 4 | 3 | 6 | 2 |
| L | 4 | 7 | 6 | 9 | 2 |
| **M\*** | 9 | 10 | 9 | 10 | 0 |

**Relative working-day Gantt chart** (■ critical-path activity, ▒ non-critical activity)

| ID | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A\*** | ■ |  |  |  |  |  |  |  |  |  |
| B |  | ▒ | ▒ | ▒ |  |  |  |  |  |  |
| C |  | ▒ | ▒ | ▒ |  |  |  |  |  |  |
| D |  | ▒ | ▒ | ▒ |  |  |  |  |  |  |
| **E\*** |  | ■ | ■ | ■ | ■ | ■ |  |  |  |  |
| **F\*** |  | ■ | ■ | ■ | ■ | ■ |  |  |  |  |
| G |  | ▒ |  |  |  |  |  |  |  |  |
| **H\*** |  |  |  |  |  |  | ■ |  |  |  |
| **I\*** |  |  |  |  |  |  |  | ■ |  |  |
| **J\*** |  |  |  |  |  |  |  |  | ■ |  |
| K |  | ▒ | ▒ | ▒ |  |  |  |  |  |  |
| L |  |  |  |  | ▒ | ▒ | ▒ |  |  |  |
| **M\*** |  |  |  |  |  |  |  |  |  | ■ |

*\* Critical-path activities: A, E, F, H, I, J, M. Non-critical activities: B, C, D, G, K, L.*

*Schedule constraint note.* The 10-working-day reference model exceeds an eight-day execution window between charter issuance (30 November 2026) and final submission (8 December 2026, 23:59) by two working days. This identifies schedule compression risk absorbed through weekend overlap and parallel finalisation rather than asserting a missed deadline. Presentation slides, the two-minute demonstration video, deployment/onboarding detail, and individual submission checks sit outside this 10-day software-and-report model.

## 5.5.7 Scope change register
Baseline source: Project Charter (Version 1.0, dated 30 November 2026, Sections 3 and 11). Section 11 requires logging proposed changes and rationale, assessing impact on effort, dependencies, testing, and delivery, consulting affected members, and recording the Project Manager's decision alongside synchronised updates to both charter language versions. The original v1.0 baseline history is preserved separately from implemented deviations.

| ID | Baseline vs. implemented behaviour | Assessment and review status |
| --- | --- | --- |
| **CR-01** QR attendance | Charter Section 3.2 excluded QR generation/scanning; attendance was manual only. Implemented system generates a unique QR code with a single-use backend token per registration and supports authorised QR check-in or manual attendance recording. | PM decision: Approved (8 Dec 2026). Rationale: faster, lower-error event check-in. Reviewed and confirmed by System Architect (Ali Abbara), Backend Developer (Aleyna Öner: single-use token per ticket), Frontend Developer (Büşra Ceylan: QR check-in UI), Business Analyst (Rumeysa Bal), and QA (Zelal Bayram: QR generation and early check-in block verified; valid-window manual QR scan noted as open QA retest). |
| **CR-02** Members-only events | Charter Section 3.1 allowed any authenticated student to register regardless of club membership. Implemented system supports both open and approved-members-only events enforced in the backend and exposed in the frontend event form. | PM decision: Approved (8 Dec 2026). Rationale: support club-specific events without unrestricted registration. Reviewed and confirmed by System Architect (Ali Abbara), Backend Developer (Aleyna Öner: backend membership enforcement), Frontend Developer (Büşra Ceylan: event form UI), Business Analyst (Rumeysa Bal), and QA (Zelal Bayram: separate manual test scenario noted as open). |
| **CR-03** Club creation permission | Charter Section 3.1 assigned club creation and club-manager appointment strictly to the System Administrator. An intermediate build permitted students to create clubs and become PRESIDENTs; the latest build restricts club creation back to the System Administrator (HTTP 403 for students, verified by automated test TC26b). | PM decision: Closed — aligned with baseline (8 Dec 2026). Confirmed by System Architect (Ali Abbara), Backend Developer (Aleyna Öner), and Frontend Developer (Büşra Ceylan; TC26b passing); admin club creation/editing verified by QA (Zelal Bayram). No permission deviation remains. |
| **CR-04** In-app notifications | Charter Section 3.2 excluded automated email/SMS notifications and in-app chat/messaging, and did not list in-app notifications in Section 3.1. In-app notifications were added during implementation. | PM decision: Approved (8 Dec 2026). Rationale: provide in-platform status visibility without introducing external email/SMS infrastructure. Architecturally approved by System Architect (Ali Abbara) and reflected in BA scope documentation (Rumeysa Bal) as distinct from excluded email/SMS notifications. |

*Verification and defect status.* Latest developer-verified build passes 50 automated tests (35 backend, 15 frontend), including TC26b (student club-creation 403 check) and fixes for the timezone offset and CORS issues previously reported by QA. Earlier independent verification comprises 34 screenshot-documented backend tests by the System Architect and 47 automated tests (33 backend, 14 frontend), 23 manual tests (22 passed, 1 failed), frontend production build verification, and 9 academic reference checks by QA (merged to main). Independent QA retesting of the timezone/CORS fixes and PostgreSQL concurrency/production-environment validation remain open; no claim of production readiness is made.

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
        UC15(["UC-15 Manage profile and photo / anonymise account"])
        UC16(["UC-16 Switch managed club"])
        UC17(["UC-17 Complete / cancel event"])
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
    M --- UC16
    M --- UC17
    M --- UC15
    A --- UC2
    A --- UC13
    A --- UC14
    A --- UC15
    UC5 -. "«include»" .-> UCV
    UC8 -. "«include»" .-> UCN
    UC5 -. "«include»" .-> UCN
    UC17 -. "«extend» (on cancel)" .-> UCN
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
| Main success scenario | 1. Student opens an event from the event list. 2. System shows details and seats left. 3. Student presses *Register for Event*. 4. System validates the reservation rules (decision table, Section 5.6.6). 5. System creates the ticket and a notification. 6. System shows the confirmation page with registration number and QR code. |
| Alternative flows | 4a. Event not published → "Event is not published". 4b. Event already started → "Event has already started or finished". 4b′. Registration deadline passed → "Registration for this event has closed". 4c. Members-only event and student not an approved member → "This event is open to club members only". 4d. Student already has an active ticket → "You already have a ticket for this event". 4e. No seats left → "Event is sold out". |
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
| Main success scenario | 1. Manager opens *QR Check-in*, selects the event and presses *Start Camera*. 2. Attendee shows the QR code on the phone; the page decodes it from the camera and sends the token to the server. 3. System verifies the manager's role, the event status and the time window. 4. System finds the ticket by token and checks it belongs to this event and is RESERVED. 5. System marks it CHECKED_IN. 6. Manager sees the attendee confirmed. |
| Alternative flows | 3a. Outside the window → "Outside the check-in time window". 4a. Unknown token or other event → "No valid ticket found for this event". 4b. Already used → "This ticket has already been checked in". 2a. Camera unavailable or permission denied → manager types the ticket code or the registration number (e.g. REG-2026-000012) and presses *Check In*. |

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

### UC-17 Complete / cancel event

| Field | Description |
| --- | --- |
| Primary actor | Club Manager (officer or president) |
| Preconditions | Event is PUBLISHED |
| Postconditions | Complete: event COMPLETED, tickets not checked in become NO_SHOW. Cancel: event CANCELLED, reserved tickets CANCELLED, holders notified |
| Main success scenario | 1. Manager opens *QR Check-in* for the event. 2. Presses *Complete Event* (or *Cancel Event*). 3. System asks for confirmation because the step cannot be undone. 4. System applies the state transition and updates the tickets. 5. Attendance report reflects the result. |
| Alternative flows | 4a. Event is not PUBLISHED → "invalid transition" (HTTP 409). |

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
| US-09 | club officer | create an event with capacity and deadline | registrations stop when full or late | Reservation after the deadline is rejected with 409 REGISTRATION_CLOSED; reservation beyond capacity with 409 SOLD_OUT |
| US-10 | club officer | scan attendees' QR codes at the door with my phone or laptop camera | entry is fast and attendance is reliable | Camera scan or typed code checks the attendee in; used or foreign tickets are rejected |
| US-11 | club officer | mark attendance manually if a phone is dead | nobody is wrongly marked absent | Present/Absent saved; report updated |
| US-12 | club officer | see an attendance report | I can report participation to Student Affairs | Shows reserved, present, no-show and rate |
| US-13 | administrator | create clubs and assign managers | each club has a responsible person | Assigned user gets the manager portal |
| US-14 | student | delete my personal data | my KVKK rights are respected | Name and e-mail anonymised; login no longer possible |
| US-15 | manager of several clubs | switch between my clubs | I can run each club without logging out | Sidebar selector lists only clubs I manage; pages reload for the chosen club |
| US-16 | user (any role) | upload a profile photo | others recognise me in the portal | JPG/PNG/WebP up to 2 MB is shown in the sidebar and profile; other files are rejected with a message |
| US-17 | student | see popular clubs and my next events on the dashboard | I know where to go next without searching | Clubs ranked by members with Join / Pending / Member state; my registered events listed soonest first |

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
    started -- No --> dl{Registration deadline passed?}
    dl -- Yes --> e2b[Show: Registration has closed] --> stop
    dl -- No --> mo{Members-only AND not an approved member?}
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
    a0((●)) --> a1[Officer opens QR Check-in page and selects the event]
    a1 --> a2{Within window: 60 min before start ≤ now ≤ end?}
    a2 -- No --> a3[Show: outside check-in window] --> a0b((◉))
    a2 -- Yes --> a4[Scan attendee QR code with camera or type code]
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
    D4 -- "status, start time, deadline, capacity, visibility" --> P41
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
The reservation decision depends on six binary conditions:

| Condition | Meaning |
| --- | --- |
| C1 | Event status is PUBLISHED |
| C2 | Event has not started yet |
| C3 | Registration deadline has passed (always N when the event has no deadline) |
| C4 | Event is MEMBERS_ONLY **and** the student is not an approved member |
| C5 | Student already has an active ticket (RESERVED or CHECKED_IN) |
| C6 | Seats are available |

Actions: A1 reject "not published", A2 reject "already started", A3 reject "registration closed", A4 reject "members only", A5 reject "already has ticket", A6 reject "sold out", A7 create ticket.

### Step 1 — Complete table size
With 6 binary conditions the complete table has 2⁶ = **64 rules**. The rows below group the complete table and show the redundancy:

| Rule(s) | C1 | C2 | C3 | C4 | C5 | C6 | Action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | N | N | N | N | N | N | A1 |
| 2 | N | N | N | N | N | Y | A1 |
| … | N | … | … | … | … | … | A1 (all 32 rules with C1 = N) |
| 33 | Y | N | N | N | N | N | A2 |
| … | Y | N | … | … | … | … | A2 (all 16 rules with C1 = Y, C2 = N) |
| 49 | Y | Y | Y | N | N | N | A3 |
| … | Y | Y | Y | … | … | … | A3 (all 8 rules with C3 = Y) |
| 57 | Y | Y | N | Y | N | N | A4 |
| … | Y | Y | N | Y | … | … | A4 (4 rules) |
| 61 | Y | Y | N | N | Y | N | A5 |
| 62 | Y | Y | N | N | Y | Y | A5 |
| 63 | Y | Y | N | N | N | N | A6 |
| 64 | Y | Y | N | N | N | Y | A7 |

### Step 2 — Rule reduction
Rules that lead to the same action and differ only in one condition are merged, replacing that condition with "–" (don't care):

- All 32 rules with C1 = N → A1 regardless of C2…C6 → **R1** (C1 = N, rest –) — 32 rules merged into 1.
- All 16 rules with C1 = Y, C2 = N → A2 → **R2** — 16 rules merged into 1.
- All 8 rules with C1 = Y, C2 = Y, C3 = Y → A3 → **R3** — 8 rules into 1.
- All 4 rules with C1 = Y, C2 = Y, C3 = N, C4 = Y → A4 → **R4** — 4 rules into 1.
- 2 rules with C1 = Y, C2 = Y, C3 = N, C4 = N, C5 = Y → A5 → **R5** — 2 rules into 1.
- Remaining 2 rules stay: **R6** (sold out) and **R7** (create ticket).

Check: 32 + 16 + 8 + 4 + 2 + 1 + 1 = 64 ✔

### Step 3 — Reduced decision table (7 rules)

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 | R6 | R7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 Event is PUBLISHED | N | Y | Y | Y | Y | Y | Y |
| C2 Event has not started | – | N | Y | Y | Y | Y | Y |
| C3 Registration deadline passed | – | – | Y | N | N | N | N |
| C4 Members-only and not a member | – | – | – | Y | N | N | N |
| C5 Student has an active ticket | – | – | – | – | Y | N | N |
| C6 Seats available | – | – | – | – | – | N | Y |
| A1 Reject: not published | X | | | | | | |
| A2 Reject: already started / finished | | X | | | | | |
| A3 Reject: registration closed | | | X | | | | |
| A4 Reject: members only | | | | X | | | |
| A5 Reject: already has a ticket | | | | | X | | |
| A6 Reject: sold out | | | | | | X | |
| A7 Create ticket | | | | | | | X |

This reduced table is implemented one-to-one in `backend/app/services/ticket_policy.py`: each rule is a class (`EventMustBePublished`, `EventMustNotHaveStarted`, `RegistrationDeadlineNotPassed`, `MembersOnlyRequiresMembership`, `NoDuplicateTicket`, `CapacityAvailable`), evaluated in the order R1…R6; if none is violated, the ticket is created (R7). In the source code comment R3 is labelled "R2b" because it was added after the first version of the table. Automated tests: TC16 (R1), TC16b (R3), TC15 (R4), TC13 (R5), TC14 (R6), TC12 (R7). R2 (event already started) is enforced by the same rule chain but has no dedicated automated API test.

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
    class RegistrationDeadlineNotPassed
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
    TicketRule <|-- RegistrationDeadlineNotPassed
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
    loop rules R1..R6
        POL->>DB: query status / membership / tickets / seats
        DB-->>POL: result
    end
    alt a rule is violated
        POL-->>R: rule (code, message)
        R-->>ST: 409 {code, message}
        ST-->>UI: Error
        UI-->>S: show message (e.g. "Event is sold out", "Registration for this event has closed")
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

    participant UI as React UI (CheckIn page)
    A->>O: shows QR code on phone
    O->>UI: Start Camera
    UI->>UI: decode frame (BarcodeDetector or jsQR)
    UI->>API: POST /events/{id}/check-in {qr_token} (Bearer JWT)
    API->>DB: SELECT event
    API->>PERM: require OFFICER in event.club
    PERM->>DB: SELECT approved membership
    alt not officer
        PERM-->>API: 403 Forbidden
        API-->>UI: 403 "requires at least the OFFICER role"
    else officer
        API->>API: check status = PUBLISHED and time window
        API->>DB: SELECT ticket WHERE qr_token = ?
        alt token unknown or other event
            API-->>UI: 404 "No valid ticket found for this event"
        else already CHECKED_IN
            API-->>UI: 409 "already been checked in"
        else RESERVED
            API->>SM: transition_ticket(t, CHECKED_IN)
            SM-->>API: ok
            API->>DB: UPDATE ticket SET checked_in_at = now, then COMMIT
            API-->>UI: 200 Ticket CHECKED_IN
        end
    end
    UI-->>O: result card (✓ name / ✗ reason) and checked-in list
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
        Pages["«component» Pages<br/>Auth, Student, Management, CheckIn"]
        Scan["«component» QR scanner<br/>BarcodeDetector / jsQR"]
        Comp["«component» UI components"]
        Store["«component» CampusProvider (store.jsx)"]
        ApiC["«component» API client (api.js)"]
        Pages --> Comp
        Pages --> Scan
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
            AV["Avatar storage"]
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
        RM --> AV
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
    FS[("«file store» uploads/avatars")]
    AV --> FS
```

## 5.7.5 UML deployment diagram

Proposed production deployment (locally verified with SQLite; the Nginx/PostgreSQL setup has not been run in production).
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
| 2 | **Strategy / Chain of Responsibility** | `services/ticket_policy.py` — one class per rule (`EventMustBePublished`, `RegistrationDeadlineNotPassed`, `CapacityAvailable`, …) evaluated in order by `first_violation()` | Each reservation rule is an interchangeable strategy with the same interface. New rules can be added without changing existing code (Open/Closed Principle) — this was demonstrated in the last increment, when the registration-deadline rule was added as one new class plus one line in `RULES`, and the order mirrors the reduced decision table. Each rule can be unit-tested alone. |
| 3 | **Observer (publish–subscribe)** | `services/notifier.py` — `subscribe()`, `publish()`, `notify()` | Routers only publish domain events ("membership.approved", "event.cancelled"). Listeners decide what to do; today one listener stores in-app notifications, tomorrow an e-mail or push listener can be added without touching the business code. This decouples the core logic from notification channels. |
| 4 | **Repository / Dependency Injection** | FastAPI `Depends(get_db)`, `Depends(get_current_user)`; SQLAlchemy session as unit of work | Database sessions and the authenticated user are injected into each endpoint. Endpoints are easy to test (tests swap the database URL) and data access is isolated in the ORM layer. |
| 5 | **Provider / Facade** (frontend) | `store.jsx` (`CampusProvider`) over `api.js` | Pages call simple actions (`register`, `review`, `saveAttendance`) and read one `data` object; the provider hides all HTTP calls, token handling and data mapping. The UI was moved from browser storage to the real API without rewriting the pages. |


# 5.8 Technical Architecture

## 5.8.1 Overall architecture
ClubLink follows a **three-tier, layered client–server architecture**: a single-page web client, a stateless REST API organised in layers, and a relational database.

```mermaid
flowchart TB
    subgraph T1["Presentation tier — React SPA (frontend/)"]
        direction LR
        P1["Pages<br/>Auth · Student · Manager · Check-in · Admin"] --> P2["State provider<br/>store.jsx"] --> P3["API client<br/>api.js (JWT)"]
    end
    subgraph T2["Application tier — FastAPI (backend/app)"]
        direction TB
        L1["API layer — routers<br/>auth · clubs · events · me<br/>validation with Pydantic schemas"]
        L2["Business layer — services<br/>state_machine · ticket_policy · notifier · permissions · avatars"]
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
| Frontend tooling | **Vite 6**, React Router 7, lucide-react icons | Very fast dev server and build; client-side routing for role-based portals; lightweight icon set, also used for per-club icons (by club name or category). Design photos are stored in `frontend/public/assets` instead of expiring external links. |
| Backend language | **Python 3.12+** | Readable, widely taught at our university, fast to write; good libraries for QR codes and testing. |
| Backend framework | **FastAPI** | Automatic request validation and **OpenAPI/Swagger documentation**, async-capable, high performance, dependency injection for security and database sessions. |
| Validation | **Pydantic 2** | Declarative schemas; clear error messages returned to the UI. |
| ORM | **SQLAlchemy 2** | Database-independent models (SQLite in development, PostgreSQL in production), relationships, row locking. |
| Database | **PostgreSQL 16** (prod), **SQLite** (dev/test) | PostgreSQL: reliable, ACID, row-level locking for capacity control, free. SQLite: zero-setup for every team member. |
| Authentication | **JWT (PyJWT)**, **bcrypt** | Stateless sessions that scale horizontally; industry-standard password hashing. |
| QR codes | **qrcode + Pillow** (server), **BarcodeDetector API / jsQR** (browser) | qrcode generates PNG QR codes server-side from random tokens. For scanning, the check-in page uses the browser's built-in BarcodeDetector where available (Chrome, Edge, Android) and loads the small open-source jsQR library only on other browsers (Safari, Firefox), so no app or scanner hardware is needed. |
| Testing | **pytest + httpx TestClient**, Node test runner; supplied Postman collection | Verified backend and frontend unit/API checks; Newman run of the Postman collection (53/53 assertions) and browser E2E suite (8/8 scenarios) passed. |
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
- Profile photos are **not stored in the database**: they are files `uploads/avatars/<user_id>.<ext>` on the API server (folder excluded from Git); `/auth/me` reports `has_avatar`. This needs no schema migration.
- Normalisation: all tables are in **3NF** — every non-key attribute depends only on the primary key; derived values (member count, seats left, attendance rate) are computed, not stored.

## 5.8.4 API / interface design
REST principles: resources as nouns, HTTP verbs for actions, JSON bodies, standard status codes (200, 201, 204, 400, 401, 403, 404, 409, 422). The full, interactive specification is generated automatically at `/docs` (OpenAPI 3).

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Register (KVKK consent required) |
| POST | `/auth/login` | public | Returns a JWT access token |
| GET / PATCH | `/auth/me` | logged in | Current profile (+ managed clubs) / update profile |
| GET | `/users` | SYSTEM_ADMIN | List users |
| GET / POST | `/clubs` | public / SYSTEM_ADMIN | List clubs / create club (manager assigned separately) |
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
| POST | `/events/{id}/check-in` | OFFICER+ | QR check-in (used by the *QR Check-in* page) |
| GET / POST | `/events/{id}/attendance` | OFFICER+ | Attendance report / manual attendance |
| GET | `/me/memberships`, `/me/notifications` | logged in | My memberships, notifications |
| POST | `/me/notifications/read-all` | logged in | Mark notifications read |
| PUT / GET / DELETE | `/me/avatar` | logged in | Upload (raw JPEG/PNG/WebP body, ≤ 2 MB), view or remove own profile photo |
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

409 Conflict   (registration deadline passed)
{ "detail": { "code": "REGISTRATION_CLOSED", "message": "Registration for this event has closed" } }
```

## 5.8.5 Security and data privacy (KVKK)
### Security controls

| Threat | Control |
| --- | --- |
| Password theft from the database | bcrypt hashing with per-password salt; plain passwords never stored or logged |
| Malicious or oversized file upload (profile photo) | File type detected from the file's own first bytes (JPEG/PNG/WebP only, 415 otherwise), 2 MB limit (413), file named by user id, never executed; served only to its owner with `Cache-Control: no-store` |
| Session hijacking / forged identity | Signed JWT (HS256) with 24 h expiry; secret key from environment variables (≥ 32 characters); HTTPS in production |
| Privilege escalation | Server-side role checks on every endpoint: system role (STUDENT / SYSTEM_ADMIN) and club role (MEMBER < OFFICER < PRESIDENT); frontend guards are only for navigation |
| Ticket fraud (copying/forwarding QR) | Random 192-bit token per ticket (`secrets.token_urlsafe(24)`), bound to one event, single use, only officers can check in, check-in time window |
| Over-booking under concurrency | Row-level lock (`SELECT … FOR UPDATE`) on the event during reservation |
| Injection (SQL / JSON) | ORM parameterised queries; Pydantic validation of every request body and type |
| Illegal state changes | Central state machine rejects invalid transitions (HTTP 409) |
| Cross-origin abuse | CORS restricted to configured frontend origins in production |

### Privacy controls related to KVKK (legal review pending)

| KVKK principle / obligation | How ClubLink addresses it |
| --- | --- |
| Lawfulness and **explicit consent** (Art. 5) | Registration requires ticking the privacy-notice checkbox; the timestamp is stored in `kvkk_consent_at` |
| **Obligation to inform** (Art. 10) | Privacy notice text on the registration page states which data is processed and why |
| Data minimisation, purpose limitation (Art. 4) | Only name, e-mail, optional student number, department, year, bio and an optional profile photo are collected; QR codes contain no personal data |
| **Data security** (Art. 12) | Hashed passwords, role-based access, HTTPS, server hosted by the university in Turkey (no cross-border transfer), daily encrypted backups |
| **Right to erasure** (Art. 7, Art. 11) | `DELETE /me` anonymises name, e-mail and student number, deletes the profile photo file and disables login; attendance statistics stay correct |
| Access only on a need-to-know basis | Club officers only see applicants and attendees of their own club; only administrators see the user list |
| Retention | Planned: anonymise accounts of graduated students after a retention period defined by the university's data inventory (VERBİS) |


# 5.9 Alternative Approaches

Four alternative solutions were considered for meeting the objectives in Section 5.2.

## 5.9.1 The alternatives

| | Alternative | Description |
| --- | --- | --- |
| **A** | **Custom web application** (React + FastAPI + PostgreSQL) — *chosen* | Build our own responsive web platform, hosted on university servers. |
| **B** | **Commercial SaaS** (e.g. CampusGroups, Anthology Engage, Modern Campus Involve) | License an existing campus-engagement platform and configure it. |
| **C** | **No-code / office tools** (Google Forms + Google Sheets + Google Calendar + Instagram) | Formalise the current practice with shared templates and a public calendar. |
| **D** | **Native mobile app** (Flutter + Firebase) | Build iOS/Android apps on a managed backend-as-a-service. |

## 5.9.2 Advantages and disadvantages

| Alternative | Advantages | Disadvantages |
| --- | --- | --- |
| **A. Custom web app** | Exactly fits our workflow (membership approval, QR tickets, attendance); no licence fees; data stays on university servers (KVKK); works on any device with a browser; open, documented API for future mobile app; team learns full-stack skills | Development and maintenance effort; the university needs to host it; features must be built (no ready-made payments, e-mail, analytics) |
| **B. Commercial SaaS** | Feature-rich and mature; vendor support and updates; mobile apps included | Annual licence per institution; personal data hosted by a foreign vendor (cross-border transfer under KVKK Art. 9); limited customisation and Turkish localisation; vendor lock-in |
| **C. No-code tools** | Free and immediately available; everyone already knows the tools | No capacity control or duplicate prevention; no role-based access; manual attendance remains; data scattered across personal accounts; does not satisfy "working application" goals |
| **D. Native mobile app** | Best mobile experience; camera access for QR scanning; push notifications | Two app stores, longer development, app review delays; students must install an app; Firebase stores data abroad; team has less mobile experience; hard to finish in 3 weeks |

## 5.9.3 Architecture alternatives inside option A

| Decision | Options considered | Chosen | Reason |
| --- | --- | --- | --- |
| Backend structure | Monolith vs. microservices | Layered **monolith** | Small team and scope; one deployable unit; clean layers (routers / services / ORM) keep it modular. Microservices would add network, deployment and consistency overhead without benefit. |
| Rendering | Server-side rendered pages vs. SPA + REST API | **SPA + REST API** | Frontend and backend teams work in parallel against the API contract; the same API can later serve a mobile app. |
| Database | Document DB (MongoDB) vs. relational | **Relational (PostgreSQL)** | Data is highly relational (users–clubs–memberships–events–tickets) and capacity needs transactions and row locks. |
| Sessions | Server sessions vs. JWT | **JWT** | Stateless, simple to scale; no session store needed. |

## 5.9.4 Weighted decision matrix
Scores: 1 = very poor … 5 = excellent. Weights were agreed by the team (sum = 1.00). Weighted score = score × weight.

| Criterion | Weight | A. Custom web app | B. Commercial SaaS | C. No-code | D. Native mobile app |
| --- | --- | --- | --- | --- | --- |
| Development and licence cost | 0.25 | 4 × 0.25 = 1.00 | 1 × 0.25 = 0.25 | 5 × 0.25 = 1.25 | 3 × 0.25 = 0.75 |
| Fit to our requirements | 0.25 | 5 × 0.25 = 1.25 | 4 × 0.25 = 1.00 | 2 × 0.25 = 0.50 | 4 × 0.25 = 1.00 |
| Data control and KVKK compliance | 0.15 | 5 × 0.15 = 0.75 | 2 × 0.15 = 0.30 | 2 × 0.15 = 0.30 | 3 × 0.15 = 0.45 |
| Time to deliver | 0.15 | 3 × 0.15 = 0.45 | 4 × 0.15 = 0.60 | 5 × 0.15 = 0.75 | 1 × 0.15 = 0.15 |
| Maintainability and scalability | 0.10 | 4 × 0.10 = 0.40 | 4 × 0.10 = 0.40 | 1 × 0.10 = 0.10 | 3 × 0.10 = 0.30 |
| Usability | 0.10 | 4 × 0.10 = 0.40 | 5 × 0.10 = 0.50 | 2 × 0.10 = 0.20 | 4 × 0.10 = 0.40 |
| **Weighted total** | **1.00** | **4.25** | **3.05** | **3.10** | **3.05** |

## 5.9.5 Final choice
**Alternative A — the custom web application — has the highest weighted score (4.25).** It is the only option that fully satisfies our functional requirements *and* keeps personal data under the university's control, at a low cost. Its main weakness, *time to deliver*, was managed with an incremental plan, productive frameworks and a reduced scope (Section 5.5). The commercial SaaS (B) is strong in features and usability but expensive and weak on KVKK data control; the no-code option (C) is cheap and fast but cannot enforce capacity, roles or reliable attendance; the native app (D) offers the best mobile experience but would not be deliverable within the project window.


# 5.10 Feasibility Analysis

## 5.10.1 Operational feasibility
*Will the system be used, and does it solve the problem?*
- **Fit with current work:** ClubLink replaces Google Forms, Instagram DMs, Excel lists and paper sign-in sheets with one place, without changing who does what (students apply and register, presidents approve, officers take attendance, Student Affairs oversees).
- **Ease of use:** students already use web apps daily; reserving a seat takes three clicks; QR codes are familiar from e-tickets. The UI follows the high-fidelity prototypes created by the UX team.
- **Resistance to change:** low — officers lose paperwork rather than gain it. Risk: officers who prefer Instagram announcements; mitigation: a short onboarding session per club and keeping social media for promotion with links to ClubLink.
- **PIECES assessment**

| PIECES | Current problem | ClubLink improvement |
| --- | --- | --- |
| Performance | Queues at the door with paper sign-in | QR check-in in seconds |
| Information | Attendance numbers unreliable, no single calendar | Live seat counts, automatic attendance reports |
| Economics | Officer and staff hours wasted on re-typing | Time savings quantified in Section 5.11 |
| Control | Anyone can edit a shared sheet; no consent records | Role-based access, consent timestamps |
| Efficiency | Same data typed several times | Data entered once by its owner |
| Service | Applicants never hear back | Notifications on every decision |

**Conclusion:** operationally feasible ✅

## 5.10.2 Technical feasibility
*Can it be built and run with available technology and skills?*
- All technologies are mature, free and open-source (React, FastAPI, PostgreSQL, Docker).
- The team has Python and JavaScript experience from previous courses; frameworks provide authentication, validation and documentation out of the box.
- No special hardware: QR scanning runs in the browser with the camera of any smartphone or laptop; the server needs only a small Linux VM (2 vCPU, 4 GB RAM is sufficient for a few thousand users).
- **Verified technical evidence:** 35 backend tests, 15 frontend tests, a successful frontend build and live API smoke checks. Newman (53/53), browser E2E (8/8) and 22 of 23 manual functional tests passed; PostgreSQL concurrency/load behavior remains to be evidenced (Section 5.12).
- Technical risks: concurrency on popular events (solved with row locks), lost phones at check-in (solved with manual attendance), scaling beyond one university (stateless API can be scaled horizontally).

**Conclusion:** technically feasible ✅

## 5.10.3 Legal feasibility
*Does the system comply with laws and regulations?*
- **KVKK (Law No. 6698):** explicit consent with timestamp, obligation to inform via the privacy notice, data minimisation, security measures, right to erasure (account anonymisation), no cross-border data transfer when hosted at the university. The university, as data controller, must list the processing activity in its data inventory and VERBİS registration.
- **Law No. 5651 (internet publications)**: if hosted publicly, access logs must be kept by the hosting provider — handled by the university IT infrastructure.
- **Licensing:** all libraries use permissive open-source licences (MIT, BSD, Apache-2.0, PSF); no licence fees or copyleft obligations for the backend. Images in the design package are used for demonstration only and must be replaced with university-owned images before production.
- **University regulations:** student club activities fall under the university's student clubs directive; ClubLink supports, not replaces, the official approval of clubs by Student Affairs.

- **Before launch:** legal approval of the privacy notice, retention rules, applicable logging obligations and rights to production images must be checked. These are implementation features; no claim of certified compliance is made.

**Conclusion:** legally feasible ✅, provided the privacy notice text is approved by the university's legal / data protection office before go-live.

## 5.10.4 Schedule feasibility
*Can it be delivered on time?* The PM plan (Section 5.5) estimates **320 person-hours** and a **10-working-day** critical path (two parallel critical paths A–E–H–I–J–M and A–F–H–I–J–M; SD ≈ 0.5 day), two working days beyond the eight-day reference window between charter issuance (30 November 2026) and final submission (8 December 2026, 23:59). This is a retrospective planning estimate, not actual elapsed time; the gap was absorbed through weekend overlap and parallel finalisation (Section 5.5.6). Slides, video, deployment/onboarding and individual submission are outside the 10-day model and require schedule reconciliation. *Could-have* features (e-mail, waiting lists, payments) were kept out of scope with MoSCoW priorities.

**Conclusion:** schedule feasibility is **conditional** ⚠️ — no completion probability is claimed.

## 5.10.5 Economic feasibility
*Do the benefits outweigh the costs?* Yes — Section 5.11 shows an initial investment of 138,000 TRY, operating costs of 45,000 TRY/year and benefits of 261,500 TRY/year, giving **NPV 528,195 TRY**, **ROI 224.2 %** and **payback 1.14 years (≈ 13.65 months)** under the shared assumptions; realised adoption and savings must be validated after deployment.

**Conclusion:** economically feasible ✅ — NPV stays positive even if benefits are 50 % lower (113,990 TRY) or the discount rate is 25 % (343,813 TRY).


# 5.11 Value and Benefit Analysis

All amounts are in **Turkish lira (TRY) at constant 2026 prices**. The horizon is **5 years** of operation after a one-time development (year 0). Every assumption is listed so that the numbers can be checked and changed. All figures are scenario assumptions, not invoices or measured savings.

## 5.11.1 Assumptions

| # | Assumption | Value | Basis |
| --- | --- | --- | --- |
| 1 | Development effort | **320 person-hours** across eight team members | Retrospective estimate (not recorded hours) including analysis, design, implementation, testing, management, documentation and deployment/onboarding labour; per-member split in Section 5.13 |
| 2 | Hourly cost of a junior developer | **400 TRY/h** | Typical junior / intern rate in Istanbul, 2026 (assumption) |
| 3 | Number of active clubs | 40 | Assumed size of the university's club ecosystem |
| 4 | Events per year | 400 | ≈ 10 events per club per year |
| 5 | Active weeks per academic year | 28 | Two semesters, excluding exams and holidays |
| 6 | Club officer time saved | 1 h per club per week | Forms, lists, re-typing attendance; to be validated with interviews |
| 7 | Value of a student officer's hour | 100 TRY | Student-assistant hourly rate |
| 8 | Student Affairs time saved | 240 h per year at 300 TRY/h | Approval checks and attendance reporting |
| 9 | Printing saved | 100 TRY per event | Sign-in sheets, application forms, posters replaced by links |
| 10 | No-show waste reduced | 50 catered events × 5 seats × 150 TRY | Cancellation frees seats; reliable counts for catering/rooms |
| 11 | Adoption ramp-up | Year 1: 60 %, Year 2: 90 %, Years 3–5: 100 % | Gradual onboarding of clubs |
| 12 | Discount rate | **12 %** (real) | Opportunity cost of university funds; sensitivity with 25 % |

## 5.11.2 Development and operating costs
**One-time costs (year 0)**

| Item | TRY |
| --- | --- |
| Development: 320 h × 400 TRY/h | 128,000 |
| Provisional non-labour setup allowance: one-time test environment 3,000; test tools 2,000; data migration tools 2,000; setup contingency 3,000 (excludes labour and recurring costs; amounts require team confirmation) | 10,000 |
| **Total initial investment** | **138,000** |

**Annual operating costs (years 1–5)**

| Item | TRY / year |
| --- | --- |
| Cloud hosting (app server + managed PostgreSQL), 12 x 1,500 TRY | 18,000 |
| Maintenance and support, 60 h x 400 TRY | 24,000 |
| Domain, SSL, backups | 3,000 |
| **Total annual operating cost** | **45,000** |

## 5.11.3 Tangible and intangible benefits
**Tangible benefits (at 100 % adoption)**

| Benefit | TRY / year |
| --- | --- |
| Student Affairs staff time saved (event approval, attendance reporting): 240 h x 300 TRY | 72,000 |
| Club officers' time saved (forms, lists, manual attendance): 40 clubs x 28 weeks x 1 h x 100 TRY | 112,000 |
| Printing and paper forms avoided: 400 events x 100 TRY | 40,000 |
| Reduced no-show waste (catering/room): 50 events x 5 seats x 150 TRY | 37,500 |
| **Total annual tangible benefit** | **261,500** |

**Intangible benefits**
- Higher participation and **sense of belonging** for students — linked in the literature to wellbeing, retention and graduate attributes (Buckley & Lee, 2021; Winstone et al., 2022; Foley et al., 2023).
- **Reliable data** for Student Affairs: real attendance and no-show rates support decisions on budgets and rooms.
- **KVKK compliance** and lower legal and reputational risk from scattered personal data.
- **Fairness and transparency**: first-come-first-served seats, every applicant receives a decision.
- Better **experience for club officers**, who can focus on leadership instead of paperwork.
- A **reusable API** for a future mobile app or integration with the university portal.

## 5.11.4 Cost–benefit table
Benefits in year n = 261,500 × ramp-up(n). Net cash flow = benefits − costs. Discount factor = 1 / (1 + 0.12)ⁿ. Present value = net cash flow × discount factor.

| Year | Benefits (TRY) | Costs (TRY) | Net cash flow (TRY) | Discount factor 1/(1.12)ⁿ | Present value (TRY) | Cumulative net (TRY) | Cumulative PV (TRY) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 138,000 | -138,000 | 1.0000 | -138,000 | -138,000 | -138,000 |
| 1 | 156,900 | 45,000 | 111,900 | 0.8929 | 99,911 | -26,100 | -38,089 |
| 2 | 235,350 | 45,000 | 190,350 | 0.7972 | 151,746 | 164,250 | 113,657 |
| 3 | 261,500 | 45,000 | 216,500 | 0.7118 | 154,100 | 380,750 | 267,757 |
| 4 | 261,500 | 45,000 | 216,500 | 0.6355 | 137,590 | 597,250 | 405,347 |
| 5 | 261,500 | 45,000 | 216,500 | 0.5674 | 122,848 | 813,750 | 528,195 |
| **Total** | **1,176,750** | **363,000** | **813,750** | | **NPV = 528,195** | | |

## 5.11.5 NPV, ROI and payback — step by step
**Net Present Value**

NPV = −C₀ + Σ (Bₙ − Cₙ) / (1 + r)ⁿ, n = 1…5

| n | Bₙ − Cₙ | ÷ (1.12)ⁿ | = PV |
| --- | --- | --- | --- |
| 1 | 156,900 − 45,000 = 111,900 | ÷ 1.1200 | 99,911 |
| 2 | 235,350 − 45,000 = 190,350 | ÷ 1.2544 | 151,746 |
| 3 | 261,500 − 45,000 = 216,500 | ÷ 1.4049 | 154,100 |
| 4 | 261,500 − 45,000 = 216,500 | ÷ 1.5735 | 137,590 |
| 5 | 261,500 − 45,000 = 216,500 | ÷ 1.7623 | 122,848 |

NPV = −138,000 + 99,911 + 151,746 + 154,100 + 137,590 + 122,848 = **528,195 TRY** > 0 ✅

**Return on Investment (5 years, undiscounted)**

ROI = (total benefits − total costs) / total costs × 100
= (1,176,750 − 363,000) / 363,000 × 100 = **224.2 %**

(Total costs = initial investment 138,000 + 5 × 45,000 operating = 363,000.)

**Payback period (undiscounted)**

Cumulative net cash flow: year 0 = −138,000; year 1 = −138,000 + 111,900 = -26,100; year 2 = -26,100 + 190,350 = 164,250.
The cumulative value turns positive during year 2:
payback = 1 + 26,100 / 190,350 = **1.1371 years** (≈ **13.65 months**).

**Discounted payback period**

Cumulative PV: year 1 = -38,089; year 2 = 113,657.
discounted payback = 1 + 38,089.29 / 151,745.85 = **1.2510 years**. Both use within-year linear interpolation.

## 5.11.6 Sensitivity analysis

| Scenario | NPV (5 years) | Decision |
| --- | --- | --- |
| Base case (r = 12 %) | 528,195 TRY | Invest ✅ |
| Higher discount rate (r = 25 %) | 343,813 TRY | Invest ✅ |
| Benefits 50 % lower (r = 12 %) | 113,990 TRY | Invest ✅ |
| Development at COCOMO effort (9.89 person-months × 160 h × 400 TRY = 632,960 TRY, plus the 10,000 TRY setup allowance) | ≈ 23,235 TRY | Invest ✅ (marginal) |

The project remains worthwhile under all scenarios; a positive NPV is conditional on these assumptions.

## 5.11.7 What value the system creates, and for whom

| Stakeholder | Value created |
| --- | --- |
| 🧑‍🎓 Students | One place to discover clubs and events; guaranteed seat with a QR ticket; transparent application status; control over their personal data |
| 🧑‍💼 Club officers | ≈ 1 hour per week saved; fast entry with QR; accurate attendance lists; no paperwork |
| 🏛️ Student Affairs | Reliable participation data; less manual reporting (≈ 240 h/year); oversight of clubs and managers |
| 🖥️ University IT / legal | Self-hosted, KVKK-compliant system with documented API and no licence fees |
| 🏫 University as a whole | Stronger campus community and student belonging, which supports retention and the student experience |


# 5.12 Implementation and Testing

## 5.12.1 Screenshots of the working application
Screenshots from the running application on 6 December 2026 (React frontend + FastAPI backend, demo data from `seed.py`).

| | | |
| --- | --- | --- |
| ![Fig. 1](images/01_register_kvkk.png) **Fig. 1** Registration with mandatory KVKK consent | ![Fig. 2](images/02_login.png) **Fig. 2** Login with demo accounts | ![Fig. 3](images/03_student_dashboard.png) **Fig. 3** Student dashboard: featured events, popular clubs, upcoming registered events |
| ![Fig. 4](images/04_explore_clubs.png) **Fig. 4** Club catalogue with search and categories | ![Fig. 5](images/05_events.png) **Fig. 5** Event list with date and category filters | ![Fig. 6](images/06_event_details.png) **Fig. 6** Event details with live seat count |
| ![Fig. 7](images/07_ticket_confirmation_qr.png) **Fig. 7** Ticket confirmation with registration number and QR code | ![Fig. 8](images/08_my_applications.png) **Fig. 8** Student's membership applications | ![Fig. 9](images/09_my_registrations.png) **Fig. 9** Student's registrations with cancel option |
| ![Fig. 10](images/10_manager_dashboard.png) **Fig. 10** Club manager dashboard | ![Fig. 11](images/11_review_applications.png) **Fig. 11** Reviewing membership applications | ![Fig. 12](images/12_create_event.png) **Fig. 12** Creating an event |
| ![Fig. 13](images/13_attendance.png) **Fig. 13** Recording attendance | ![Fig. 14](images/14_admin_dashboard.png) **Fig. 14** System administrator dashboard | ![Fig. 15](images/15_admin_roles.png) **Fig. 15** Assigning a club manager |
| ![Fig. 16](images/16_qr_checkin.png) **Fig. 16** QR check-in: camera scan or typed code, result, checked-in list, Complete/Cancel Event | ![Fig. 17](images/17_club_switcher.png) **Fig. 17** Club switcher (*Managing* selector) for a manager of two clubs | ![Fig. 18](images/18_profile_photo.png) **Fig. 18** My Profile with photo upload (all roles) |
| ![Fig. 19](images/19_club_details.png) **Fig. 19** Club details with emblem and membership application |  |  |

### UX/UI design update — members-only events

The UX/UI Designer (Ayşe Sude Şirin) updated the design package on 8 December 2026 for the members-only event option (see the change in FR-09/FR-12): the event form gets a *Who Can Register* field (all signed-in students / approved club members only), and the event details page tells non-members that the event is open to approved members of the organising club only and disables registration. The implemented screens follow these designs.

| | |
| --- | --- |
| ![Fig. 20](images/20_design_create_event_visibility.jpg) **Fig. 20** Design: *Create Event* form with the new *Who Can Register* field | ![Fig. 21](images/21_design_event_details_members_only.jpg) **Fig. 21** Design: event details of a members-only event for a non-member (registration disabled) |

## 5.12.2 Test strategy

Tests were run on 6 December 2026 with Python 3.12 and SQLite and re-run on 7 December 2026 after the MT-22 time-zone fix and on 8 December 2026 after restricting club creation to the administrator and adding the members-only option to the event form: **35 backend tests** (31 API tests TC01–TC28 + TC11b + TC16b + TC26b, 4 state-machine tests) and **15 frontend tests** passed, and the Vite production build succeeded. Newman and browser E2E runs also passed on 7 December 2026: 53 / 53 assertions and 8 / 8 scenarios.

| Level | Tool | Scope | Result |
| --- | --- | --- | --- |
| Unit tests | pytest | State machine transitions (4 tests) | 4 / 4 passed |
| API / integration tests | pytest + FastAPI TestClient, fresh database per test | Scenarios covered by the 31 API tests (TC01–TC28, TC11b, TC16b and TC26b); not exhaustive coverage | 31 / 31 passed |
| Manual / scripted API tests | Postman collection run with Newman (`backend/ClubHub.postman_collection.json`) | 44 requests, 53 assertions, every endpoint and decision-table rule | 53 / 53 assertions passed (Newman, 7 Dec 2026; `report/newman_run.txt`) |
| Frontend unit tests | Node test runner (`npm test`) | Client-side rules: capacity, cancellation, ownership, form validation, club switcher selection, members-only registration, check-in code resolution, dashboard lists | 15 / 15 passed |
| End-to-end tests | Playwright in Chrome against the running system | Register, student, manager and admin flows (8 scenarios) | 8 / 8 passed (7 Dec 2026; `report/e2e/`) |
| Manual functional tests | Browser, with student, club manager and administrator accounts | Main workflows of all three roles (23 cases, MT-01…MT-23) | 22 / 23 passed; MT-22 fixed afterwards (regression test TC11b) |

## 5.12.3 Test cases and results

| ID | Requirement | Test case | Steps / input | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- | --- |
| TC01 | FR-01, FR-02 | Register, log in, read profile | Register valid student → login → GET /auth/me | 201, token returned, profile e-mail matches | As expected | ✅ Pass |
| TC02 | FR-01, NFR-04 | KVKK consent required | Register with `kvkk_consent=false` | 400 "You must accept the KVKK privacy notice" | As expected | ✅ Pass |
| TC03 | FR-02 | Wrong password | Login with wrong password | 401 | As expected | ✅ Pass |
| TC04 | NFR-02 | Protected endpoint without token | GET /auth/me without header | 401 | As expected | ✅ Pass |
| TC05 | FR-05, FR-06, FR-19 | Membership approval flow | Student applies → president lists PENDING → approves | Status APPROVED; student gets "approved" notification | As expected | ✅ Pass |
| TC06 | NFR-03 | Student cannot approve | Student calls decision endpoint | 403 | As expected | ✅ Pass |
| TC07 | FR-05 | Duplicate application | Apply twice to the same club | 409 | As expected | ✅ Pass |
| TC08 | FR-07 | Re-apply after rejection | Reject → apply again | 201, status PENDING | As expected | ✅ Pass |
| TC09 | NFR-03 | Student cannot create event | POST /clubs/{id}/events as student | 403 | As expected | ✅ Pass |
| TC10 | FR-09 | Invalid event times | End before start | 422 | As expected | ✅ Pass |
| TC11 | FR-11 | Drafts are hidden | Create draft → GET /events | Draft not listed, published event listed | As expected | ✅ Pass |
| TC11b | FR-09 | Event times keep UTC (MT-22) | Create event 14:00–16:00 (+03:00) → publish → GET /events/{id} | starts_at returned as 11:00 UTC with time zone | As expected | ✅ Pass |
| TC12 | FR-12 (R7) | Reserve ticket | Reserve published event | 201 RESERVED; seats left 2 → 1 | As expected | ✅ Pass |
| TC13 | FR-12 (R5) | Duplicate ticket | Reserve twice | 409 ALREADY_HAS_TICKET | As expected | ✅ Pass |
| TC14 | FR-12 (R6), NFR-05 | Capacity full | Capacity 2, two other students reserve, third tries | 409 SOLD_OUT | As expected | ✅ Pass |
| TC15 | FR-12 (R4) | Members-only event | Non-member reserves → approve membership → reserve | First 409 MEMBERS_ONLY, then 201 | As expected | ✅ Pass |
| TC16 | FR-12 (R1) | Unpublished event | Reserve a DRAFT event | 409 EVENT_NOT_PUBLISHED | As expected | ✅ Pass |
| TC16b | FR-12 (R3), US-09 | Registration deadline | Reserve a published event whose deadline passed 1 h ago → reserve another event whose deadline is tomorrow | First 409 REGISTRATION_CLOSED, then 201 | As expected | ✅ Pass |
| TC17 | FR-14 | Cancel frees seat | Reserve → cancel → reserve again | Seat count restored; new ticket 201 | As expected | ✅ Pass |
| TC18 | FR-13 | Ticket QR code | GET /tickets/{id}/qr | 200, PNG image | As expected | ✅ Pass |
| TC19 | FR-15 | Check-in too early | Check in 1 day before event | 409 "Outside the check-in time window" | As expected | ✅ Pass |
| TC20 | FR-15, FR-17, FR-18 | Check-in and report | Two tickets → check in one → scan again → complete → report | 200, second scan 409, report: 1 present, 1 no-show, rate 0.5 | As expected | ✅ Pass |
| TC21 | FR-15 | Fake QR | Check in with unknown token | 404 | As expected | ✅ Pass |
| TC22 | NFR-03 | Student cannot check in | Student posts a token to check-in | 403 | As expected | ✅ Pass |
| TC23 | FR-10, FR-19 | Cancel event | Reserve → officer cancels event | Ticket CANCELLED; "cancelled" notification | As expected | ✅ Pass |
| TC24 | FR-21 | KVKK anonymisation | DELETE /me → login again | 204; login 401 | As expected | ✅ Pass |
| TC25 | FR-03 | Managed clubs and profile | GET /auth/me as president; PATCH profile | managed_clubs contains PRESIDENT; department updated | As expected | ✅ Pass |
| TC26 | FR-20 | Admin users and manager assignment | Student calls /users; admin lists users, creates club, assigns manager | 403 for student; manager_id set; user manages club | As expected | ✅ Pass |
| TC26b | FR-20, NFR-03 | Only the administrator creates clubs | POST /clubs as student, as club president, without a token | 403, 403, 401; no club created | As expected | ✅ Pass |
| TC27 | FR-16 | Manual attendance | Mark PRESENT → try ABSENT → student tries | 200 checked_in = 1; correction 409; student 403 | As expected | ✅ Pass |
| TC28 | FR-03, NFR-04 | Profile photo upload | No photo → 404; upload PNG → 204 and `has_avatar` true; text file named .jpg → 415; file > 2 MB → 413 (old photo kept); replace with JPEG → only one file left | As listed | As expected | ✅ Pass |
| FE-01…09 | FR-12, FR-14, FR-10 | Frontend domain rules | `npm test`: registration allowed/blocked (capacity, duplicate, start time), cancellation rules, ownership, manager access, event form validation | Correct message or empty result | As expected | ✅ Pass |
| FE-10 | FR-22 | Club switcher selection | Remembered club still managed → kept; no longer managed → first managed club | Correct club chosen | As expected | ✅ Pass |
| FE-11…12 | FR-15 | Check-in code resolution | Registration number REG-2026-… resolved to its ticket token; scanned token passed through; empty input rejected | Correct token or error | As expected | ✅ Pass |
| FE-13…14 | FR-23 | Dashboard lists | Only the student's own future registrations, soonest first; clubs ranked by members with the student's membership state | Correct order and state | As expected | ✅ Pass |
| FE-15 | FR-12 | Members-only registration | Members-only event with no application, a pending application, an approved membership | Blocked, blocked, allowed | As expected | ✅ Pass |
| SM-1…4 | State machines | Valid and invalid transitions | PENDING→APPROVED→LEFT; approve twice; publish cancelled event; cancel checked-in ticket | Valid passes, invalid raises InvalidTransition | As expected | ✅ Pass |
| E2E-1…8 | End-to-end | Browser scenarios | Register with KVKK; student reserves ticket and sees QR; applies to club; updates profile; manager approves, creates event, saves attendance; admin creates club and assigns manager; new manager sees their club | All pages respond correctly with success messages | As expected (`report/e2e/e2e_run.txt`) | ✅ Pass |

### Manual Functional Testing

Manual functional testing was performed on the ClubLink application using student, club manager, and system administrator accounts. The backend was running locally on port 8000 and the frontend on port 5173.

| ID | Test Case | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| MT-01 | Student login | Student dashboard opens | Dashboard displayed successfully | Pass |
| MT-02 | Explore clubs | Available clubs are displayed | 8 clubs displayed | Pass |
| MT-03 | Category filtering | Only selected category is displayed | 2 technology clubs displayed | Pass |
| MT-04 | Club details | Selected club information opens | Robotics Club details displayed | Pass |
| MT-05 | Membership application | Application status becomes Pending | Pending status displayed | Pass |
| MT-06 | Event listing | Available events are displayed | 9 events displayed | Pass |
| MT-07 | Event details | Selected event information opens | Event details displayed | Pass |
| MT-08 | QR ticket display | Registration number and QR code are visible | Both displayed successfully | Pass |
| MT-09 | Cancel registration | Ticket is cancelled and seat becomes available | Available seats increased from 99 to 100 | Pass |
| MT-10 | Event re-registration | New ticket is generated | New ticket created and available seats decreased to 99 | Pass |
| MT-11 | Club manager login | Manager dashboard opens | Dashboard displayed successfully | Pass |
| MT-12 | Membership applications | Managed club applications are displayed | Pending application displayed | Pass |
| MT-13 | Membership approval | Application status becomes Approved | Approved status displayed | Pass |
| MT-14 | Event creation | New event is created and published | Event published successfully | Pass |
| MT-15 | Event editing | Event capacity is updated | Capacity changed from 50 to 60 | Pass |
| MT-16 | Attendance report | Registered participants are displayed | Registered student displayed | Pass |
| MT-17 | Early check-in validation | Check-in outside the allowed time is rejected | Outside the check-in time window message displayed | Pass |
| MT-18 | Admin user listing | Registered users are displayed | User list displayed | Pass |
| MT-19 | Club creation | New club is created | Quality Assurance Club created | Pass |
| MT-20 | Club editing | Club information is updated | Club name updated successfully | Pass |
| MT-21 | Required field validation | Empty required fields prevent submission | Required field warning displayed | Pass |
| MT-22 | Event time consistency | Saved event time matches the entered time | Entered 14:00-16:00, displayed 11:00-13:00 | Fail |
| MT-23 | Club manager assignment through UI | Administrator can assign a manager | Assignment successful; Club Manager Portal displayed after login | Pass |

### Automated Test Execution Results

QA run of 7 December 2026 (before the MT-22 fix). The suites have grown since then; the current totals are in the last column.

| Test Suite | Passed (7 Dec QA run) | Failed | Current suite (8 Dec 2026) |
| --- | --- | --- | --- |
| Backend (pytest) | 33 | 0 | 35 passed (adds TC11b and TC26b) |
| Frontend (npm test) | 14 | 0 | 15 passed (adds FE-15) |
| Total | 47 | 0 | 50 passed |

- Frontend production build: PASS — 1600 modules transformed in 1.11 seconds, with 2 non-blocking warnings and no errors.

Backend execution time: 24.50 seconds.  
Frontend execution time: 61.77 milliseconds.

### Manual Test Summary
- Total manual test cases: 23
- Passed: 22
- Failed: 1
- Not verified: 0
- Pass rate: 95.65%

Manual checks still to be run (not yet executed, so not counted above): MT-22 re-test after the time-zone fix; successful QR check-in inside the check-in window; members-only event (non-member blocked, approved member registers); a student cannot create a club (only the administrator).

### Identified Issues and Limitations

- Event Time Discrepancy: The displayed event time was three hours earlier than the entered time. Cause: SQLite drops the time zone, so times were returned without the UTC marker and the browser read them as local time. **Fixed after the manual test run** with a UTC-aware column type; automated regression test TC11b now covers it (backend suite now: 35 tests, all passing).
- CORS Configuration: Login initially failed when the frontend was accessed through 127.0.0.1. Cause: `backend/.env.example`, which the setup copies to `.env`, allowed only `http://localhost:5173`, while the frontend runs on `http://127.0.0.1:5173` by default. **Fixed after the manual test run:** `http://127.0.0.1:5173` was added to `CORS_ORIGINS` in `.env.example` (an existing `.env` must be updated the same way).
- Backend Warnings: Two deprecation warnings were observed during automated testing.

### Testing Conclusion
All 47 automated tests of the QA run passed successfully (the current suite has 50, all passing), and the frontend production build completed without errors. Of the 23 manual test cases, 22 passed and 1 failed, resulting in a 95.65% pass rate. Student, club manager, and administrator workflows were verified successfully, including club manager assignment. The event time discrepancy found in MT-22 was fixed after the test run and is now covered by the automated regression test TC11b; the CORS issue was fixed in `.env.example`. The manual checks listed under the summary are still pending.


## 5.12.4 Source code repository and running instructions
**Repository:** <https://github.com/busracode/ClubLink>

```
ClubLink/
├── backend/            FastAPI REST API, database models, business rules, tests, Postman collection
├── frontend/           React (Vite) web application
└── report/             this report
```

**Requirements:** Python 3.11+, Node.js 20.11+ and npm. Full setup and troubleshooting: repository [README](../README.md).

```powershell
# Terminal 1 — backend (first run)
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env          # set JWT_SECRET to a random value
.\.venv\Scripts\python.exe seed.py    # demo data (resets the database)
.\.venv\Scripts\python.exe run.py     # API http://127.0.0.1:8000, docs /docs

# Terminal 2 — frontend
cd frontend
npm ci
npm run dev -- --port 5173           # open http://127.0.0.1:5173

# Tests
cd backend;  .\.venv\Scripts\python.exe -m pytest -v
cd frontend; npm test; npm run build
```

Uploaded profile photos are written to `backend/uploads/avatars/` (ignored by Git).

**Demo accounts** (password `Campus123!`): `alex.morgan@campus.edu` (student), `emma.carter@campus.edu` (club manager), `admin@campus.edu` (administrator). On macOS/Linux use `python3 -m venv .venv` and `./.venv/bin/python`. `docker compose up --build` in `backend/` starts the API with PostgreSQL (development configuration).

### Current limitations

- Membership role changes and leaving a club, in-app notifications and account anonymisation have API support (Swagger `/docs`) without complete web screens.
- Camera scanning needs HTTPS or `localhost` (browser camera permission rule); on other origins managers type the ticket code or registration number.
- PostgreSQL concurrent reservation behavior and performance targets require separate evidence.
- Privacy controls are implementation features, not certification of legal compliance.
- Profile photos are stored on the API server's local disk; a multi-server or container deployment needs a shared volume or object storage, and the folder must be included in backups.

# 5.13 Team Roles and Contribution Matrix

Group 12 — 8 members. Structured in the mandatory SWE307 eight-column format. Every member is prepared to explain their own contributions during the in-class presentation.

| Student name | Student ID | Course section | Role(s) | Report sections written | Diagrams produced | Code / modules developed | Other contributions |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Bilgesu Karakurum** | 2309111044 | Section 2 | Project Manager | 5.1 Executive Summary; 5.5 Process Model & Project Management; 5.13 Contribution Matrix; 5.14 AI Statement consolidation | WBS, PERT network & critical path diagram, Gantt chart | — | Bilingual Project Charter (TR/EN), Scope Change Register (CR-01–04), FPA & COCOMO verification, team coordination |
| **Rumeysa Bal** | 220911785 | Section 2 | Business Analyst | 5.2 Problem Definition, Scope & Stakeholders; 5.4 Fact-Finding & Requirements; 5.6.1–5.6.3 & 5.6.5 Analysis Models | Stakeholder grid, use case diagram, DFDs (context, L0, L1), adapted analysis models | — | Document-based business analysis, use case descriptions, user stories, scope-deviation review |
| **Ali Abbara** | 220911236 | Section 1 | System Architect (Group Leader) | 5.7 Software Design; 5.8.1–5.8.2 Architecture & Tech Stack; 5.9 Alternative Approaches | UML Class, Sequence, State Machine, Component, Deployment & Architecture diagrams | — (architectural code review) | Design patterns, weighted decision matrix, execution & screenshot evidence of 34 backend tests, architecture slides, Group Leader technical coordination |
| **Ayşe Sude Şirin** | 2309011078 | Section 2 | UX/UI Designer | UX/UI subsections of 5.6 (Activity Diagram, Decision Tables) and 5.12 UI flows/states | Screen designs, wireframes, User Flows, Activity Diagram, UX Navigation, Screen States & Validation, Decision Tables | Separate UX/UI Handoff package (high-fidelity screen prototypes) | Interface usability and screen validation documentation |
| **Aleyna Öner** | 2309111078 | Section 1 | Backend Developer | 5.8.3–5.8.5 Data model, API design, security & KVKK | ER diagram (data model) | backend/ — database design, REST API, event management logic, membership approval workflow, ticket management & QR check-in (single-use token), security & KVKK features, Postman collection, frontend–backend integration | API documentation, backend test verification (35 BE / 15 FE = 50 passing), presentation slides & demonstration video preparation |
| **Büşra Ceylan** | 2309111011 | Section 1 | Frontend Developer | 5.4.1 Fact-finding survey/interview/observation results; 5.12.1 Screenshots & 5.12.4 Running instructions | — | frontend/ — UI screens, API integration, QR check-in UI, manager club switcher, members-only event form, registration deadline, admin club-creation restriction (TC26b), timezone & CORS fixes; 50 automated tests (35 BE / 15 FE) | GitHub repository setup & management, branch reviews/merges, README, report & presentation code alignment |
| **Zelal Bayram** | 2309111074 | Section 2 | QA / Test Engineer | 5.3 Literature & Reference check; 5.12.2–5.12.3 Test strategy, test cases & results; QA AI statement | — | QA test execution (33 BE + 14 FE = 47 automated tests; 23 manual tests \[22 pass / 1 fail\]); frontend prod build check | Verified 9 peer-reviewed academic sources, logged open defects (timezone/CORS), merged PR to main |
| **Arda Duman** | 2309111032 | Section 2 | Value / Finance Analyst | 5.9 Alternative Approaches (coordination); 5.10 Feasibility Analysis; 5.11 Value and Benefit Analysis | — | — | Word/Excel financial workbook (320-hr / TRY 138,000 baseline & TRY 10,000 non-labour setup breakdown), NPV/ROI/payback, finance slides & notes |

**Member approval and retrospective effort sign-off (320 estimated person-hours).** Hours below are retrospective planning estimates aligned with the financial model (320 × TRY 400 = TRY 128,000 labour, plus TRY 10,000 provisional non-labour setup), not recorded time sheets.

| Student name | Student ID | Role | Est. Hours | Approval Status | Date |
| --- | --- | --- | --- | --- | --- |
| **Bilgesu Karakurum** | 2309111044 | Project Manager | 32 | Confirmed / Approved | 8 December 2026 |
| **Rumeysa Bal** | 220911785 | Business Analyst | 48 | Confirmed / Approved | 8 December 2026 |
| **Ali Abbara** | 220911236 | System Architect & Group Leader | 40 | Confirmed / Approved | 8 December 2026 |
| **Ayşe Sude Şirin** | 2309011078 | UX/UI Designer | 32 | Confirmed / Approved | 8 December 2026 |
| **Aleyna Öner** | 2309111078 | Backend Developer | 56 | Confirmed / Approved | 8 December 2026 |
| **Büşra Ceylan** | 2309111011 | Frontend Developer | 56 | Confirmed / Approved | 8 December 2026 |
| **Zelal Bayram** | 2309111074 | QA / Test Engineer | 32 | Confirmed / Approved | 8 December 2026 |
| **Arda Duman** | 2309111032 | Value / Finance Analyst | 24 | Confirmed / Approved | 8 December 2026 |
| **Total Estimated Effort** | — | 8 Roles | 320 | 8 / 8 Confirmed | 8 December 2026 |


# 5.14 AI Usage Statement

In accordance with SWE307 Section 9 requirements, the table below declares AI tool usage across all mandatory report sections (5.1–5.13), software artefacts (source code, UI design, tests), and delivery materials (presentation and video). Each contributor remains responsible for verifying the accuracy and integrity of submitted outputs.

| Report section / part | AI used? (Yes/No) | Tool(s) | Purpose of use | Reviewed by (student) |
| --- | --- | --- | --- | --- |
| **5.1 Executive Summary** | Yes | ChatGPT; Antigravity AI | Drafting, cross-section consolidation, and arithmetic consistency checks | Bilgesu Karakurum |
| **5.2 Problem Definition, Scope and Stakeholders** | Yes | ChatGPT | Document review, drafting, and formatting problem, scope, and stakeholder analysis | Rumeysa Bal |
| **5.3 Academic Literature Review** | Yes | ChatGPT | Literature review structuring, citation formatting, and verification support across 9 peer-reviewed sources | Zelal Bayram |
| **5.4 Fact-Finding and Requirements Analysis** | Yes | ChatGPT; Claude Code | Drafting/organising requirements and models (Rumeysa); incorporating Section 5.4.1 survey/interview/observation results into repository report (Büşra) | Rumeysa Bal; Büşra Ceylan |
| **5.5 Software Process Model and Project Management** | Yes | ChatGPT; Antigravity AI | SDLC rationale, WBS, FPA/COCOMO verification, PERT/Gantt scheduling, Scope Change Register, and PERT diagram generation | Bilgesu Karakurum |
| **5.6 Analysis Models** | Yes | ChatGPT | Drafting/adapting use cases, user stories, and DFDs (Rumeysa); preparing and reviewing User Flows, Activity Diagram, and Decision Tables (Ayşe Sude) | Rumeysa Bal; Ayşe Sude Şirin |
| **5.7 Software Design** | Yes | ChatGPT | Preparing UML diagrams (Class, Sequence, State Machine, Component, Deployment), design pattern analysis, and documentation | Ali Abbara |
| **5.8 Technical Architecture** | Yes | ChatGPT; Claude Code | System architecture, technology selection justification, and source-code analysis (5.8.1–5.8.2 by Ali); data model, API design, and security/KVKK alignment with backend code (5.8.3–5.8.5 by Aleyna) | Ali Abbara (5.8.1–5.8.2); Aleyna Öner (5.8.3–5.8.5) |
| **5.9 Alternative Approaches** | Yes | ChatGPT | Evaluating alternative architectures, weighted decision matrix, and drafting support | Ali Abbara; Arda Duman |
| **5.10 Feasibility Analysis** | Yes | ChatGPT | Feasibility drafting and schedule/economic alignment support | Arda Duman |
| **5.11 Value and Benefit Analysis** | Yes | ChatGPT | Financial modelling, recalculation (320-hour / TRY 138,000 scenario), and drafting support | Arda Duman |
| **5.12 Implementation and Testing** | Yes | ChatGPT; Claude Code | Manual test scenarios, defect documentation, and test reporting (Zelal); README/report code alignment and screenshots (Büşra) | Zelal Bayram; Büşra Ceylan |
| **5.13 Team Roles and Contribution Matrix** | Yes | ChatGPT; Antigravity AI | Structuring eight-column matrix and consolidating all member approvals | Bilgesu Karakurum (all 8 members confirmed) |
| **Software – source code** | Yes | Anthropic Claude (Claude Code); OpenAI Codex | Backend API endpoints, business rules, QR token/check-in, KVKK/security, and debugging (Aleyna via Claude Code); frontend screens, local setup, QR check-in UI, club switcher, members-only form, registration deadline, admin club-creation restriction, timezone and CORS fixes (Büşra via Codex & Claude Code) | Aleyna Öner (backend); Büşra Ceylan (frontend & integration) |
| **Software – UI design** | Yes | Google Stitch; ChatGPT | Generating UI interface designs/wireframes (Google Stitch); preparing UX flows, navigation, screen states, and handoff documentation (ChatGPT) | Ayşe Sude Şirin |
| **Software – tests** | Yes | ChatGPT; Anthropic Claude (Claude Code) | Backend test guidance/analysis (Ali: 34 BE); automated/manual QA testing guidance (Zelal: 47 auto + 23 manual); writing/updating and verifying 50 automated tests including TC26b (Büşra & Aleyna) | Ali Abbara; Zelal Bayram; Büşra Ceylan; Aleyna Öner |
| **Presentation and video** | Yes | ChatGPT; Anthropic Claude (Claude Code) | Architecture slides/script (Ali), finance slides (Arda), presentation code-alignment updates (Büşra), and slides/demonstration video preparation (Aleyna via Claude Code) | Ali Abbara; Arda Duman; Büşra Ceylan; Aleyna Öner |


# 5.15 References

Citation style: **APA 7th edition**. Items 1–9 are peer-reviewed journal articles used in the literature review (Section 5.3). All links were checked on 6 December 2026.

## Peer-reviewed sources
1. Abu Sneineh, A., & Salah, W. A. (2025). Smart attendance system for university students based on QR code. *Journal of Electrical and Electronics Engineering, 18*(1), 5–10. https://doaj.org/article/ec02c8f32454498283a8fc54d5efe74f
2. Albrecht, A. J., & Gaffney, J. E., Jr. (1983). Software function, source lines of code, and development effort prediction: A software science validation. *IEEE Transactions on Software Engineering, SE-9*(6), 639–648. https://doi.org/10.1109/TSE.1983.235271
3. Buckley, P., & Lee, P. (2021). The impact of extra-curricular activity on the student experience. *Active Learning in Higher Education, 22*(1), 37–48. https://doi.org/10.1177/1469787418808988
4. Dunstone, K. (2021). Newcomer to expert practitioner: Identifying emerging communities of practice in extra-curricular student engagement activities in art and design. *Student Engagement in Higher Education Journal, 3*(2), 17–25. https://e-space.mmu.ac.uk/629864/
5. Foley, C., Darcy, S., Hergesell, A., Almond, B., McDonald, M., Nguyen, L. T., & Morgan-Brett, E. (2023). Extracurricular activities, graduate attributes and serious leisure: Competitive sport versus social-cultural clubs in campus life. *Leisure Studies, 42*(6), 971–988. https://doi.org/10.1080/02614367.2023.2168030
6. Li, S., Hu, Y., Wang, L., & Xia, E. (2023). Involvement, leadership and social practice to the development of postgraduate attributes: Evidence from extracurricular education with Chinese characteristics. *Frontiers in Psychology, 14*, 1161308. https://doi.org/10.3389/fpsyg.2023.1161308
7. Masalha, F., & Hirzallah, N. (2014). A students attendance system using QR code. *International Journal of Advanced Computer Science and Applications, 5*(3), 75–79. https://doi.org/10.14569/IJACSA.2014.050310
8. Shah, D. (2020). Quick response (QR) code based attendance marking system. *International Journal of Computer Applications, 177*(33), 43–47. https://doi.org/10.5120/ijca2020919816
9. Winstone, N., Balloo, K., Gravett, K., Jacobs, D., & Keen, H. (2022). Who stands to benefit? Wellbeing, belonging and challenges to equity in engagement in extra-curricular activities at university. *Active Learning in Higher Education, 23*(2), 81–96. https://doi.org/10.1177/1469787420908209

## Other sources (books, laws, products)
10. Boehm, B. W. (1981). *Software engineering economics*. Prentice Hall.
11. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design patterns: Elements of reusable object-oriented software*. Addison-Wesley.
12. Kişisel Verilerin Korunması Kanunu [Law on the Protection of Personal Data], Law No. 6698. (2016). *Resmî Gazete*, 29677. https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6698&MevzuatTur=1&MevzuatTertip=5
13. Ready Education. (2026). *CampusGroups vs. Anthology Engage* [Product comparison]. https://resources.readyeducation.com/campusgroups-vs-engage-comparison
14. Times Higher Education. (2024, September 10). *Mapúa University levels up student life with Anthology Engage* [Sponsored case study]. https://www.timeshighereducation.com/research/mapua-university/mapua-university-levels-student-life-anthology-engage
15. FastAPI. (2026). *FastAPI documentation*. https://fastapi.tiangolo.com/
16. React. (2026). *React documentation*. https://react.dev/
