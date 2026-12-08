# ⚛️ Campus Hub — Frontend (ClubLink)

React JavaScript web application based on the supplied Stitch HTML exports. The original UX/UI reference package was supplied separately and is not required to run the application. All data comes from the ClubLink backend (`../backend`, FastAPI) through its REST API.

## 🚀 Run

1. Start the backend first (see `../backend/README.md`): run `python seed.py` once, then `python run.py`. The API listens on http://127.0.0.1:8000.
2. Start the frontend with Node.js 20.11 or newer:

```sh
cd frontend
npm install
npm run dev
```

The API address can be changed with the `VITE_API_URL` environment variable (default `http://127.0.0.1:8000`).

Open the URL printed by Vite, normally http://127.0.0.1:5173.

```sh
npm run build
npm test
```

The build output is `dist/`. A production web server must serve `index.html` for application routes. Vite 6 was selected to support the installed Node 20.11 runtime; upgrading Vite may require upgrading Node.

## 👤 Demo accounts

These accounts are created by `backend/seed.py` and use the password `Campus123!`.

| Role                 | Email                  |
| -------------------- | ---------------------- |
| Student              | alex.morgan@campus.edu |
| Club Manager         | emma.carter@campus.edu |
| System Administrator | admin@campus.edu       |

Registration creates a real account in the backend (password of at least 8 characters, KVKK consent required). Passwords are hashed with bcrypt on the server. The browser keeps only the JWT access token in sessionStorage. Running `python seed.py` again resets the demo data.

## 🗂️ Implementation

- `src/App.jsx`: routes and role-specific page access.
- `src/components.jsx`: navigation (collapsible sidebar toggled by the logo, club switcher), cards, per-club icons, user avatar, fields, notices and layout.
- `src/pages/`: authentication, student, manager (incl. `CheckIn.jsx`, camera QR scanning with BarcodeDetector or jsQR) and administrator screens.
- `src/api.js`: fetch client for the backend REST API (adds the JWT, turns API errors into readable messages).
- `src/store.jsx`: loads all data from the backend and exposes the actions the pages call (sign in, apply, register, review, attendance, admin).
- `src/domain.js`: capacity, deadline, cancellation, ownership and form checks; club-switcher choice, check-in code resolution and dashboard lists, members-only registration (tested by `npm test`, 15 tests).
- `src/data.js`: consistent seed records based on the supplied examples.
- `src/styles.css`: supplied navy/royal-blue visual language and responsive layouts.
- `src/assets.json`: image references from the supplied design; the photos are stored in `public/assets`.

## 🧭 Working flows

Student: sign in, create a demo student profile, see popular clubs and own upcoming events on the dashboard, search/filter clubs and events, submit membership applications, view application decisions, register for public events without club membership (members-only events need an approved membership), receive a unique registration number with a QR code for check-in, cancel before event start, and edit profile details including a profile photo.

Club Manager: view the club dashboard, switch between managed clubs, review membership requests, create/edit the club's events and choose who can register (all students or approved members only), upload a demo cover image, check participants in by QR (camera or typed code), complete or cancel events, and save manual Present/Absent attendance.

System Administrator: create/edit clubs, inspect users, and assign a Club Manager to a club. Broad assignment of administrator privileges and club deletion were intentionally not implemented because the charter does not specify them.

## 🔌 Backend integration

`src/api.js` is a small fetch client that adds the JWT and turns API errors into readable messages. `src/store.jsx` keeps the same `data` shape and actions the pages already used, but loads and changes everything through the API:

| Frontend action | Backend endpoint |
| --- | --- |
| Sign in / create account / profile | `POST /auth/login`, `POST /auth/register`, `GET` + `PATCH /auth/me` |
| Clubs, events | `GET /clubs`, `GET /events`, `GET /clubs/{id}/events` |
| Membership application / review | `POST /clubs/{id}/join`, `GET /clubs/{id}/memberships`, `POST /memberships/{id}/decision` |
| Event registration / cancellation | `POST /events/{id}/tickets`, `GET /me/tickets`, `POST /tickets/{id}/cancel` |
| Ticket QR code (confirmation page) | `GET /tickets/{id}/qr` |
| Create / edit event | `POST /clubs/{id}/events` + `POST /events/{id}/publish`, `PATCH /events/{id}` |
| Attendance | `GET` + `POST /events/{id}/attendance` |
| QR check-in, complete / cancel event | `POST /events/{id}/check-in`, `POST /events/{id}/complete`, `POST /events/{id}/cancel` |
| Profile photo | `PUT` + `GET /me/avatar` |
| Admin: clubs, users, managers | `POST /clubs`, `PATCH /clubs/{id}`, `GET /users`, `POST /clubs/{id}/manager` |

A user is shown the Club Manager portal when they are an approved PRESIDENT or OFFICER of a club, and the System Administrator portal when their role is SYSTEM_ADMIN. Permission checks, capacity, duplicate registrations and state transitions are enforced by the backend; the checks in `src/domain.js` only give instant feedback in the UI.

## 📝 Provisional rules to confirm with Business Analyst

These are documented demo safeguards, not approved final requirements:

- Block duplicate active event registrations and pending/approved membership applications; allow reapplication after rejection.
- Require positive integer capacity, end time after start time, and registration deadline no later than start; prevent reducing capacity below active registrations.
- Close registration at the deadline or event start; interpret event dates in the browser's local timezone until the backend timezone contract is agreed.
- Allow edits to events with registrations subject to the above capacity check; detailed editing limits remain unresolved.
- Require every participant to be marked before attendance save; allow corrections in the demo pending an agreed correction policy.
- A manager of several clubs chooses the active club in the sidebar (remembered for the browser session).
- Profile fields, account validation and club-edit permissions need confirmation.
- Browser-storage cover uploads are limited to 2 MB; the supplied visual prototype suggests 5 MB, which should be handled by a real upload service.

The reference design includes Forgot Password, Remember Me, broad role administration and club deletion affordances without approved backend behavior. These are omitted rather than presented as working features. Ticket QR codes are shown on the registration confirmation page. Payment, chat and waiting lists are not included.

Google Fonts require internet access; all design photos are served from `public/assets`. Image failures have an accessible fallback. Some original HTML screens show inconsistent counts and simultaneous state examples; the React application derives these from the same state instead.

## 🎨 UX package assessment

The package contains 15 standalone HTML screens, one Markdown design system, and eight PDF flow/handoff documents. The HTML uses Tailwind CDN classes, external fonts and images, embedded base64 assets, sample data and some preview interactions. It is not a React application and does not provide a component library, API contract, real authentication or persistence. The precise process used to produce or edit the files cannot be established from the export alone.

The React version retains the color palette, typography, sidebar layout, cards and major page structure. Repeated patterns are shared components. It adds an explicit My Registrations route and separate manager application/event views to make the described flows usable. It is a functional interpretation of the supplied screens, not a pixel-for-pixel conversion of every static export.
