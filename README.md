# 🎓 ClubLink — Event and Student Club Management Platform

ClubLink (Campus Hub) is a web platform where university students discover clubs, apply for membership and register for events, club managers approve members, create events and take attendance, and system administrators manage clubs and club managers.

## ✨ Main features

| Area | What the system does |
| --- | --- |
| 🤝 Membership approval | Students apply to clubs; the club manager approves or rejects; the student is notified |
| 📅 Event creation | Club managers create, edit, publish and cancel events with capacity, location and registration deadline |
| 🎟️ Tickets & attendance | Students reserve a seat (capacity-checked) and receive a ticket with a **QR code**; managers record attendance by QR check-in or manually; attendance reports show present / absent counts |
| 🛠️ Administration | System admins create clubs, list users and assign club managers |
| 🔒 Security & KVKK | bcrypt-hashed passwords, JWT authentication, role-based access control, mandatory KVKK consent at registration, account anonymisation |

## 📁 Repository structure

```
ClubLink/
├── backend/            FastAPI REST API, database, business rules, tests
├── frontend/           React (Vite) web application
└── design-reference/   UX/UI design package (screens, user flows, handoff PDFs)
```

## 🧰 Technology stack

- ⚛️ **Frontend:** React 19, React Router, Vite
- 🐍 **Backend:** Python, FastAPI, SQLAlchemy 2, Pydantic, JWT, bcrypt
- 🗄️ **Database:** SQLite for local development, PostgreSQL supported (Docker Compose)
- ✅ **Testing:** pytest (backend), Node test runner (frontend), Postman collection (API)

## 🏗️ Architecture

```
  🌐 Browser
     │
     ▼
  ⚛️ React frontend  (frontend/, Vite dev server :5173)
     │   REST API calls (JSON) + JWT token
     ▼
  🐍 FastAPI backend (backend/, :8000)
     │   routers → services (business rules) → SQLAlchemy ORM
     ▼
  🗄️ Database (SQLite / PostgreSQL)
```

The frontend never stores data itself: every page loads its data from the backend, and every action (apply, register, approve, take attendance…) is a request to the API. The backend checks permissions and business rules (capacity, duplicates, state transitions) before saving anything.

## 🚀 How to run

📋 Requirements: **Python 3.11+** and **Node.js 20.11+**.

**1️⃣ Backend** (http://127.0.0.1:8000)

```bash
cd backend
python -m venv venv
venv\Scripts\activate             # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python seed.py                    # creates the database with demo data
python run.py                     # starts the API server
```

📖 Interactive API documentation: http://127.0.0.1:8000/docs

**2️⃣ Frontend** (http://127.0.0.1:5173) — in a second terminal, while the backend is running:

```bash
cd frontend
npm install
npm run dev
```

🌐 Open http://127.0.0.1:5173 in the browser.

## 👤 Demo accounts

🔑 Password for all accounts below: `Campus123!`

| Role | E-mail |
| --- | --- |
| 🧑‍🎓 Student | alex.morgan@campus.edu |
| 🧑‍💼 Club Manager (Software and Technology Club) | emma.carter@campus.edu |
| 🛡️ System Administrator | admin@campus.edu |

New student accounts can be created from the registration page. Running `python seed.py` again resets all data.

## 🧪 Tests

```bash
cd backend && pytest -v           # 31 backend tests
cd frontend && npm test           # frontend domain-rule tests
```

📮 `backend/ClubHub.postman_collection.json` contains 44 API requests covering every endpoint and business rule (import it into Postman and send the requests in order).

## 📚 More documentation

- [backend/README.md](backend/README.md) — API endpoint list, data model, state machines, decision table, design patterns, security and KVKK
- [frontend/README.md](frontend/README.md) — pages, user flows and how the frontend calls the API
