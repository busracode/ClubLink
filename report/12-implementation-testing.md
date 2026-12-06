# 5.12 Implementation and Testing

## 5.12.1 Screenshots of the working application
> Screenshots were taken from the running application (React frontend connected to the FastAPI backend with the demo data from `seed.py`). In the test environment external images could not be loaded, so cards show the image placeholder; on a normal internet connection the cover photos appear. *[TEAM: optionally replace with screenshots from your own machine and add a screenshot of the Swagger API documentation at http://127.0.0.1:8000/docs.]*

| | |
| --- | --- |
| ![Registration with KVKK consent](images/01_register_kvkk.png) **Fig. 1** Registration with mandatory KVKK consent | ![Login](images/02_login.png) **Fig. 2** Login with demo accounts |
| ![Student dashboard](images/03_student_dashboard.png) **Fig. 3** Student dashboard | ![Explore clubs](images/04_explore_clubs.png) **Fig. 4** Club catalogue with search and categories |
| ![Events](images/05_events.png) **Fig. 5** Event list with date and category filters | ![Event details](images/06_event_details.png) **Fig. 6** Event details with live seat count |
| ![Ticket confirmation with QR](images/07_ticket_confirmation_qr.png) **Fig. 7** Ticket confirmation with registration number and QR code | ![My applications](images/08_my_applications.png) **Fig. 8** Student's membership applications |
| ![My registrations](images/09_my_registrations.png) **Fig. 9** Student's registrations with cancel option | ![Manager dashboard](images/10_manager_dashboard.png) **Fig. 10** Club manager dashboard |
| ![Review applications](images/11_review_applications.png) **Fig. 11** Reviewing membership applications | ![Create event](images/12_create_event.png) **Fig. 12** Creating an event |
| ![Attendance](images/13_attendance.png) **Fig. 13** Recording attendance | ![Admin dashboard](images/14_admin_dashboard.png) **Fig. 14** System administrator dashboard |
| ![Admin role assignment](images/15_admin_roles.png) **Fig. 15** Assigning a club manager | |

## 5.12.2 Test strategy

| Level | Tool | Scope | Result |
| --- | --- | --- | --- |
| Unit tests | pytest | State machine transitions (4 tests) | 4 / 4 passed |
| API / integration tests | pytest + FastAPI TestClient, fresh database per test | All endpoints and business rules (27 tests, TC01–TC27) | 27 / 27 passed |
| Manual / scripted API tests | Postman collection run with Newman (`backend/ClubHub.postman_collection.json`) | 44 requests, 53 assertions, every endpoint and decision-table rule | 44 / 44 passed, 0 failed assertions |
| Frontend unit tests | Node test runner (`npm test`) | Client-side rules: capacity, cancellation, ownership, form validation | 9 / 9 passed |
| End-to-end tests | Playwright in Chrome against the running system | Register, student, manager and admin flows (8 scenarios) | 8 / 8 passed |
| Usability test | *[TEAM: insert — e.g. 3–5 students completing "find an event and reserve a seat"; time and comments]* | | |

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
| TC12 | FR-12 (R6) | Reserve ticket | Reserve published event | 201 RESERVED; seats left 2 → 1 | As expected | ✅ Pass |
| TC13 | FR-12 (R4) | Duplicate ticket | Reserve twice | 409 ALREADY_HAS_TICKET | As expected | ✅ Pass |
| TC14 | FR-12 (R5), NFR-05 | Capacity full | Capacity 2, two other students reserve, third tries | 409 SOLD_OUT | As expected | ✅ Pass |
| TC15 | FR-12 (R3) | Members-only event | Non-member reserves → approve membership → reserve | First 409 MEMBERS_ONLY, then 201 | As expected | ✅ Pass |
| TC16 | FR-12 (R1) | Unpublished event | Reserve a DRAFT event | 409 EVENT_NOT_PUBLISHED | As expected | ✅ Pass |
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
| TC27 | FR-16 | Manual attendance | Mark PRESENT → try ABSENT → student tries | 200 checked_in = 1; correction 409; student 403 | As expected | ✅ Pass |
| SM-1…4 | State machines | Valid and invalid transitions | PENDING→APPROVED→LEFT; approve twice; publish cancelled event; cancel checked-in ticket | Valid passes, invalid raises InvalidTransition | As expected | ✅ Pass |
| E2E-1…8 | End-to-end | Browser scenarios | Register with KVKK; student reserves ticket and sees QR; applies to club; updates profile; manager approves, creates event, saves attendance; admin creates club and assigns manager; new manager sees their club | All pages respond correctly with success messages | As expected | ✅ Pass |

## 5.12.4 Source code repository and running instructions
**Repository:** <https://github.com/busracode/ClubLink>

```
ClubLink/
├── backend/            FastAPI REST API, database models, business rules, tests, Postman collection
├── frontend/           React (Vite) web application
├── design-reference/   UX/UI design package
└── report/             this report
```

**Requirements:** Python 3.11+ and Node.js 20.11+.

**1 — Start the backend** (http://127.0.0.1:8000, API docs at `/docs`)
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python seed.py                 # creates the database with demo data
python run.py
```

**2 — Start the frontend** (http://127.0.0.1:5173), in a second terminal
```bash
cd frontend
npm install
npm run dev
```

**3 — Demo accounts** (password `Campus123!`): student `alex.morgan@campus.edu`, club manager `emma.carter@campus.edu`, administrator `admin@campus.edu`.

**4 — Run the tests**
```bash
cd backend && pytest -v        # 31 tests
cd frontend && npm test        # 9 tests
```
Optional: import `backend/ClubHub.postman_collection.json` into Postman and run the 44 requests in order.

**Production option:** `docker compose up --build` in `backend/` starts the API with PostgreSQL.
