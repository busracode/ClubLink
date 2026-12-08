# ClubLink — Campus Hub

ClubLink is an English-language web application for university clubs and events. The React frontend provides Student, Club Manager and System Administrator views, connected to a FastAPI REST API. It runs in desktop and mobile browsers; there is no separate native mobile application.

## Current functionality

| Role | Web application features |
| --- | --- |
| Student | Register/sign in, dashboard with popular clubs and own upcoming events, explore clubs and events, submit membership applications, view decisions, register for events, view registration details/QR, cancel registrations before event start |
| Club Manager | Review applications, create, publish and edit events, QR check-in with the device camera (or typed ticket code / registration number), complete or cancel events, record manual attendance, switch between clubs when managing several |
| System Administrator | Create/edit clubs, view users and assign club managers |
| All roles | Edit profile and upload a profile photo (JPG, PNG or WebP, max. 2 MB); collapse the sidebar to icons by clicking the logo |

The API additionally exposes membership role changes/leaving, notifications and account anonymisation without dedicated web screens. See the running API documentation for request schemas.

The backend distinguishes system roles (`STUDENT`, `SYSTEM_ADMIN`) from club roles (`MEMBER`, `OFFICER`, `PRESIDENT`). The frontend maps managed-club permissions into its Club Manager view. These are not three identical role values across both layers.

## Repository structure

```text
ClubLink/
├── backend/
│   ├── app/                 API routers, schemas, models and services
│   ├── tests/               API and state-machine tests
│   ├── .env.example         Example configuration
│   ├── requirements.txt     Python dependencies
│   ├── seed.py              Destructive demo database reset
│   ├── run.py               Local development server
│   └── uploads/avatars/     Uploaded profile photos (created at runtime, not in Git)
├── frontend/
│   ├── src/                 React pages, shared components, API client and state
│   ├── public/assets/       Design photos and emblems served locally
│   └── package-lock.json    Locked JavaScript dependency versions
├── report/                  Project report and supporting documentation
└── README.md
```

The original UX/UI handoff package was supplied separately. It is not required to build or run this repository.

## Architecture and data

```text
Browser → React/Vite (:5173) → FastAPI (:8000) → SQLite or PostgreSQL
```

The frontend calls the API through `frontend/src/api.js`. Its state provider maps backend responses into the page models. Persistent application records live in the database; profile photos are files under `backend/uploads/avatars/`; React holds fetched data in memory and the JWT is stored in browser `sessionStorage` under `campus-token`. Passwords are hashed with bcrypt on the backend. Backend permissions and business rules must authorize each operation; frontend route guards alone are not security controls.

## Prerequisites

- Python 3.11+ (local setup verified with Python 3.12).
- Node.js 20.11+ and npm for the included Vite 6 project.
- Internet access for the initial dependency installation and Google Fonts (all design photos are stored locally).
- Docker is optional; SQLite requires no separate database installation.

The instructions below use PowerShell. Open a terminal at the repository root. Check `py --version`, `node --version` and `npm --version`. If `py` is unavailable but `python` works, replace `py` with `python` in the environment-creation command. If neither works, install Python and reopen the terminal. An existing `.venv` can be used directly without either command being on PATH.

## First-time local setup (Windows / SQLite)

### 1. Install the backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `backend/.env` to contain:

```dotenv
DATABASE_URL=sqlite:///./clubhub.db
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET
JWT_EXPIRE_MINUTES=1440
CHECKIN_OPEN_MINUTES_BEFORE=60
CORS_ORIGINS=http://127.0.0.1:5173,http://localhost:5173
```

Generate the JWT secret and paste the result into `JWT_SECRET`:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
```

Do not commit `.env`. Run backend commands from `backend/` so the relative `.env` and SQLite database paths resolve consistently. Virtual-environment activation is not required with the commands in this guide.

### 2. Create demo data once

**`seed.py` drops and recreates the configured database tables. It deletes existing application data.** Only run it against a disposable local/demo database. For a new SQLite installation:

```powershell
if (-not (Test-Path clubhub.db)) {
    .\.venv\Scripts\python.exe seed.py
} else {
    Write-Output 'Existing database preserved; seeding skipped.'
}
```

Without seeding, API startup creates empty tables, but demo accounts will not exist. The existence guard above applies to the documented SQLite setup, not a remote database.

### 3. Start the backend

```powershell
.\.venv\Scripts\python.exe run.py
```

Keep this terminal open. The API runs at [http://127.0.0.1:8000](http://127.0.0.1:8000).

- [Health endpoint](http://127.0.0.1:8000/health): should return `{"status":"ok"}`.
- [Interactive API documentation](http://127.0.0.1:8000/docs).
- [OpenAPI schema](http://127.0.0.1:8000/openapi.json).

### 4. Install and start the frontend

Open a second terminal at the repository root:

```powershell
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The API address defaults to `http://127.0.0.1:8000`. To change it, create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

Restart Vite after changing its environment variables. If the frontend origin changes, also update backend `CORS_ORIGINS` and restart the API. `localhost` and `127.0.0.1` are different origins.

## Subsequent starts

Installation and seeding are not needed every time. From the repository root, use two terminals:

```powershell
# Terminal 1
cd backend
.\.venv\Scripts\python.exe run.py
```

```powershell
# Terminal 2
cd frontend
npm run dev -- --port 5173 --strictPort
```

Stop each service with `Ctrl+C`. Re-run dependency installation when the corresponding dependency files change. Do not reseed just to restart the application.

For macOS/Linux, create the environment with `python3 -m venv .venv` and replace `.\.venv\Scripts\python.exe` with `./.venv/bin/python`. Use `cp .env.example .env` only when `.env` does not already exist. The npm commands are unchanged.

## Demo accounts

These accounts are created by `seed.py`; all use `Campus123!`:

| Role | Email |
| --- | --- |
| Student | alex.morgan@campus.edu |
| Club Manager — Software and Technology Club | emma.carter@campus.edu |
| System Administrator | admin@campus.edu |
| Additional student | sam.wilson@campus.edu |

The seed also creates separate Backend/Postman accounts (`ayse@clubhub.edu`, `zeynep@clubhub.edu`, `can@clubhub.edu`, `mehmet@clubhub.edu`, `admin@clubhub.edu`) using `Demo1234`. Do not mix the two passwords. New registrations use the password chosen during sign-up and require the privacy-consent checkbox.

## Testing and build

Run backend tests from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

The test fixture uses `backend/test.db` and recreates its tables between tests. Never use this file for application data.

Run frontend checks from `frontend/`:

```powershell
npm test
npm run build
```

`npm test` runs domain-rule unit tests; it is not a browser end-to-end suite. `npm run build` creates `frontend/dist/`. To inspect that build locally:

```powershell
npm run preview -- --port 5173 --strictPort
```

Stop the frontend development server first to free port 5173. Keep the API running. For deployment, configure the frontend host to serve `index.html` for client-side routes and configure the API URL/CORS for the deployed origins. Vite dev/preview servers are for local development and inspection.

Local verification on 6 December 2026 (backend re-run on 7 December 2026 after the MT-22 fix): 35 backend tests and 15 frontend tests passed (re-run on 8 December 2026 after restricting club creation to the administrator and adding the members-only event option); the frontend build succeeded. API health, all three main demo-account logins, authenticated profile/event responses and CORS preflight were checked. This does not establish complete browser coverage or PostgreSQL concurrency correctness. The installed backend test stack emitted a Starlette/httpx deprecation warning without failing tests.

For manual API testing, import [the Postman collection](backend/ClubHub.postman_collection.json), inspect its variables and authenticate before protected requests.

### Manual web test checklist

1. Sign in as Student; search/filter clubs and events and submit a membership application.
2. Sign in as the manager of that same club; review the request and approve/reject it. Confirm the student sees the updated status.
3. Register for an available future event; inspect the registration details and QR. Confirm a second active registration is rejected.
4. Cancel before the event starts; confirm the registration status and available capacity update.
5. As Club Manager, create an event, verify it appears to students, edit it and save manual attendance for registered participants.
6. Open *QR Check-in* during the check-in window (60 min before start until the end), check in a ticket by camera or registration number, then complete the event.
7. Upload a profile photo on *My Profile*; confirm it appears in the sidebar and that a non-image file is rejected.
8. As System Administrator, create a club and assign its manager. Check the assigned user's permissions after signing in again.
9. Refresh pages to verify persistence. Check validation errors, empty results, narrow layouts and unauthorized routes.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `python` or `py` is not recognized | Use the existing `.venv\Scripts\python.exe`, or install Python to create a new environment. |
| PowerShell blocks activation | Use the full `.venv` Python commands above; activation and execution-policy changes are unnecessary. |
| Cannot reach the ClubLink server | Check `/health`, backend terminal output and `VITE_API_URL`. |
| CORS error | Add the exact frontend origin to `CORS_ORIGINS`; restart the backend. |
| Port 5173 or 8000 is occupied | Reuse or stop the existing service. If changing ports, update API/CORS settings together. |
| Demo login fails | Check the account/password pair and whether demo data was seeded into the configured database. Do not reset an existing database without preserving needed data. |
| Login expires | Sign in again; the default JWT lifetime is 1,440 minutes. |
| Tables/data seem missing | Start the API from `backend/`; a relative SQLite URL can otherwise select a different database file. |
| Images/fonts do not load | Google Fonts need network access; all design photos are served locally from `frontend/public/assets`. |
| Camera does not start on QR Check-in | Browsers allow the camera only on HTTPS or `localhost`/`127.0.0.1`, and after permission is granted; otherwise type the ticket code or registration number. |
| Profile photo is rejected | Only JPG, PNG or WebP up to 2 MB are accepted; the type is checked from the file content, not its name. |
| Dependency download fails | Restore package-registry connectivity and repeat the install command. |

## Optional PostgreSQL setup

From `backend/`, with Docker available:

```powershell
docker compose up --build
```

The supplied Compose configuration runs the API on port 8000 and PostgreSQL on port 5432. Stop the local SQLite API first. In another terminal, **only for a new/disposable database**, load demo data with `docker compose exec api python seed.py`. Run the frontend separately as above. `docker compose down` stops the stack; do not add `-v` unless you intend to delete the database volume.

The checked-in Compose file contains development credentials and permissive CORS. It is a demo configuration, not a production deployment configuration. This Docker path has not been verified in the local setup described above.

## Implementation boundaries and scope

- Current backend behavior includes QR operations, in-app notifications, `MEMBERS_ONLY` events and student-founded clubs. These differ from the initial charter's narrower scope and should be reconciled by the team before claiming charter compliance. This README describes current code rather than approving scope changes.
- The server enforces the registration deadline (409 `REGISTRATION_CLOSED`) together with publication, event start, membership restrictions, duplicates and capacity.
- Profile photos are stored on the API server's local disk; a multi-server deployment needs shared storage, and the folder should be included in backups. Anonymising an account deletes its photo.
- SQLite is convenient for local use. PostgreSQL row-lock behavior and concurrent capacity reservations require separate integration/load testing.
- Python dependencies use lower bounds rather than an exact lockfile. A fresh installation can resolve newer versions than the verified environment.
- Consent capture and anonymisation endpoints are implemented; their presence alone is not a legal compliance certification.

## Further documentation

- [Backend documentation](backend/README.md): API endpoints, backend roles and services.
- [Frontend documentation](frontend/README.md): page structure and API integration.
- [Report documentation](report/README.md): project report materials.
