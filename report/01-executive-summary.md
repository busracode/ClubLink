# 5.1 Executive Summary

## The problem
Student clubs at our university are run with a patchwork of tools: Instagram and WhatsApp announcements, Google Forms for membership and event sign-ups, Excel lists for attendance and paper sign-in sheets at the door. Club officers re-type the same data several times, students cannot see in one place which events exist and whether seats are left, events are over- or under-booked, attendance numbers reported to Student Affairs are unreliable, and personal data (names, e-mails, student numbers) is scattered across personal accounts with no KVKK control.

## The proposed solution
**ClubLink** is a web platform with three role-based portals:

| Role | What ClubLink gives them |
| --- | --- |
| 🧑‍🎓 Student | Browse clubs and events, apply for membership, reserve a seat and receive a ticket with a **QR code**, cancel, track applications and registrations |
| 🧑‍💼 Club manager (president / officer) | Approve or reject membership applications, create and publish events with capacity and deadline, take attendance by QR check-in or manually, view attendance reports |
| 🛡️ System administrator | Create clubs, list users, assign club managers |

The system is a React single-page application talking to a FastAPI REST backend with a relational database (SQLite for development, PostgreSQL in production). Business rules — capacity, duplicate prevention, deadlines, valid state transitions and role permissions — are enforced on the server. Passwords are hashed with bcrypt, sessions use JWT, KVKK consent is mandatory at registration and users can anonymise their account.

## Expected value
Over a five-year horizon (constant 2026 prices, 12 % discount rate) the system needs an initial investment of **122,000 TRY** and **45,000 TRY/year** to operate, while saving staff and officer time, printing and no-show waste worth **261,500 TRY/year** at full adoption:

| Indicator | Result |
| --- | --- |
| Net Present Value (NPV) | **544,195 TRY** |
| Return on Investment (5 years) | **239.1 %** |
| Payback period | **1.05 years** (discounted: 1.15 years) |

Intangible benefits include a stronger sense of belonging for students, transparent and reliable participation data for Student Affairs and KVKK-compliant handling of personal data.

## Main results
- A **working application** covering all minimum functionality of the topic (event creation, tickets/attendance, membership approval) plus QR check-in, notifications and an administrator portal. Source code: <https://github.com/busracode/ClubLink>
- Full analysis and design models: use cases, user stories, activity diagrams, DFDs (context, level 0, level 1), decision table with rule reduction, class, sequence, state machine, component and deployment diagrams, and four design patterns (State, Strategy, Observer, Repository/Dependency Injection).
- Effort estimation: **190.75 function points**, basic COCOMO **9.89 person-months** over **5.97 months**; PERT expected duration **17.83 days** with a **99.8 %** probability of finishing within the 21-day project window.
- Weighted decision matrix: the custom web application scored **4.25 / 5**, ahead of a commercial SaaS (3.05), a no-code solution (3.10) and a native mobile app (3.05).
- **31 automated backend tests**, **44 Postman API requests** and **9 frontend tests** pass; end-to-end browser tests of the student, manager and administrator flows pass.
