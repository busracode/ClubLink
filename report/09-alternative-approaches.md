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
