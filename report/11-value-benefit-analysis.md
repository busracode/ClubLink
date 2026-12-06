# 5.11 Value and Benefit Analysis

All amounts are in **Turkish lira (TRY) at constant 2026 prices**. The horizon is **5 years** of operation after a one-time development (year 0). Every assumption is listed so that the numbers can be checked and changed.

## 5.11.1 Assumptions

| # | Assumption | Value | Basis |
| --- | --- | --- | --- |
| 1 | Development effort | 7 students × 40 h = **280 h** | Planned team effort over the project window |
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
| Development: 280 h × 400 TRY/h | 112,000 |
| Deployment, server setup and onboarding training | 10,000 |
| **Total initial investment** | **122,000** |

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
| 0 | 0 | 122,000 | -122,000 | 1.0000 | -122,000 | -122,000 | -122,000 |
| 1 | 156,900 | 45,000 | 111,900 | 0.8929 | 99,911 | -10,100 | -22,089 |
| 2 | 235,350 | 45,000 | 190,350 | 0.7972 | 151,746 | 180,250 | 129,657 |
| 3 | 261,500 | 45,000 | 216,500 | 0.7118 | 154,100 | 396,750 | 283,757 |
| 4 | 261,500 | 45,000 | 216,500 | 0.6355 | 137,590 | 613,250 | 421,347 |
| 5 | 261,500 | 45,000 | 216,500 | 0.5674 | 122,848 | 829,750 | 544,195 |
| **Total** | **1,176,750** | **347,000** | **829,750** | | **NPV = 544,195** | | |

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

NPV = −122,000 + 99,911 + 151,746 + 154,100 + 137,590 + 122,848 = **544,195 TRY** > 0 ✅

**Return on Investment (5 years, undiscounted)**

ROI = (total benefits − total costs) / total costs × 100
= (1,176,750 − 347,000) / 347,000 × 100 = **239.1 %**

(Total costs = initial investment 122,000 + 5 × 45,000 operating = 347,000.)

**Payback period (undiscounted)**

Cumulative net cash flow: year 0 = −122,000; year 1 = −122,000 + 111,900 = -10,100; year 2 = -10,100 + 190,350 = 180,250.
The cumulative value turns positive during year 2:
payback = 1 + 10,100 / 190,350 = **1.05 years** (≈ 12.6 months).

**Discounted payback period**

Cumulative PV: year 1 = -22,089; year 2 = 129,657.
discounted payback = 1 + 22,089 / 151,746 = **1.15 years**.

## 5.11.6 Sensitivity analysis

| Scenario | NPV (5 years) | Decision |
| --- | --- | --- |
| Base case (r = 12 %) | 544,195 TRY | Invest ✅ |
| Higher discount rate (r = 25 %) | 359,813 TRY | Invest ✅ |
| Benefits 50 % lower (r = 12 %) | 129,990 TRY | Invest ✅ |
| Development at COCOMO effort (9.89 person-months × 160 h × 400 TRY ≈ 632,960 TRY) | ≈ 23,235 TRY | Invest ✅ (marginal) |

The project remains worthwhile under all scenarios.

## 5.11.7 What value the system creates, and for whom

| Stakeholder | Value created |
| --- | --- |
| 🧑‍🎓 Students | One place to discover clubs and events; guaranteed seat with a QR ticket; transparent application status; control over their personal data |
| 🧑‍💼 Club officers | ≈ 1 hour per week saved; fast entry with QR; accurate attendance lists; no paperwork |
| 🏛️ Student Affairs | Reliable participation data; less manual reporting (≈ 240 h/year); oversight of clubs and managers |
| 🖥️ University IT / legal | Self-hosted, KVKK-compliant system with documented API and no licence fees |
| 🏫 University as a whole | Stronger campus community and student belonging, which supports retention and the student experience |
