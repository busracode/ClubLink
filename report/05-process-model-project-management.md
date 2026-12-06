# 5.5 Software Process Model and Project Management

## 5.5.1 Chosen SDLC / process model
We used an **incremental, iterative model (Scrum-inspired, two short iterations)** on top of an upfront analysis phase.

| Candidate model | Why (not) chosen |
| --- | --- |
| Waterfall | Requirements of a course project are fairly stable, but a strict sequence would leave no time to react to feedback and testing problems discovered late. Rejected. |
| Spiral | Strong risk management, but the overhead of formal risk cycles is too high for a 3-week student project. Rejected. |
| **Incremental / iterative (Scrum-inspired)** ✅ | The analysis and design deliverables required by the course are produced first, then the system is built in **two increments**: (1) backend API with tests, (2) frontend and integration. Short daily check-ins over WhatsApp and a shared task board replace formal Scrum ceremonies. Each increment ends with a working, testable product, which reduces the risk of having no running application at the deadline. |
| Prototyping | Used *inside* the chosen model: the UX/UI team produced high-fidelity screen prototypes (`design-reference/`) before the frontend was built. |

```mermaid
flowchart LR
    A[Analysis<br/>fact-finding, requirements,<br/>use cases] --> D[Design<br/>architecture, UML,<br/>UX prototypes]
    D --> I1[Increment 1<br/>Backend API + tests]
    I1 --> R1{Review & test}
    R1 --> I2[Increment 2<br/>Frontend + integration]
    I2 --> R2{Review & test}
    R2 --> DEL[Delivery<br/>report, slides, video, demo]
    R1 -. feedback .-> D
    R2 -. feedback .-> I1
```

## 5.5.2 Work Breakdown Structure (WBS)
```mermaid
flowchart TD
    P[ClubLink project]
    P --> W1[1 Project management]
    P --> W2[2 Analysis]
    P --> W3[3 Design]
    P --> W4[4 Implementation]
    P --> W5[5 Testing]
    P --> W6[6 Documentation and delivery]
    W1 --> W11[1.1 Group formation and roles]
    W1 --> W12[1.2 Planning: WBS, PERT, Gantt]
    W1 --> W13[1.3 Effort estimation: FPA, COCOMO]
    W2 --> W21[2.1 Fact-finding: survey, interviews, observation]
    W2 --> W22[2.2 Requirements: functional, non-functional]
    W2 --> W23[2.3 Use cases and user stories]
    W2 --> W24[2.4 Activity diagrams, DFDs, decision tables]
    W2 --> W25[2.5 Literature and market review]
    W3 --> W31[3.1 Architecture and technology stack]
    W3 --> W32[3.2 UML: class, sequence, state, component, deployment]
    W3 --> W33[3.3 Database and API design]
    W3 --> W34[3.4 UX/UI screens and flows]
    W4 --> W41[4.1 Backend: models, API, business rules]
    W4 --> W42[4.2 Frontend: pages and components]
    W4 --> W43[4.3 Frontend-backend integration]
    W5 --> W51[5.1 Unit and API tests]
    W5 --> W52[5.2 End-to-end and usability tests]
    W6 --> W61[6.1 Feasibility and value analysis]
    W6 --> W62[6.2 Report and AI usage statement]
    W6 --> W63[6.3 Slides, video and live demo]
```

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
| 16 | Reserve ticket (5 business rules) | High | 6 |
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

## 5.5.4 Effort estimation — COCOMO
### Basic COCOMO (organic mode)
The system is a small, in-house application built by a team familiar with the domain, so the **organic** mode is used: a = 2.4, b = 1.05, c = 2.5, d = 0.38.

**Size.** The delivered source code was counted (non-blank, non-comment lines, excluding tests and CSS): backend application 1,049 + seed/run scripts 153 + frontend JavaScript/JSX 2,650 = **3,852 LOC = 3.852 KLOC**. This corresponds to 3,852 / 190.75 ≈ **20.2 LOC per function point**.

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
COCOMO predicts about **10 person-months**, whereas the team delivered the system in about 3 weeks. The gap is expected: COCOMO was calibrated on traditional industrial projects that include full documentation, formal reviews, and maintenance-quality code written without modern frameworks. Our team relied heavily on productive frameworks (FastAPI, React, SQLAlchemy), generated API documentation, AI coding assistants (declared in Section 5.14) and a reduced scope. The estimate therefore represents the effort a professional team would budget for the same functionality, and it is used as the development-cost basis in the sensitivity discussion of Section 5.11.

## 5.5.5 PERT chart and critical path analysis
Durations are in working days. Expected time tₑ = (a + 4m + b) / 6 and variance σ² = ((b − a) / 6)². ES/EF come from the forward pass, LS/LF from the backward pass; slack = LS − ES. **Bold** activities are critical (slack = 0).

| Activity | Description | Predecessors | a (opt.) | m (most likely) | b (pess.) | tₑ = (a+4m+b)/6 | σ² = ((b−a)/6)² | ES | EF | LS | LF | Slack |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | Project initiation and group formation | - | 1 | 2 | 3 | 2.00 | 0.111 | 0.00 | 2.00 | 0.00 | 2.00 | 0.00 |
| **B** | Fact-finding (survey, interviews, document review) | A | 1 | 2 | 4 | 2.17 | 0.250 | 2.00 | 4.17 | 2.00 | 4.17 | 0.00 |
| **C** | Requirements analysis and use cases | B | 1 | 2 | 3 | 2.00 | 0.111 | 4.17 | 6.17 | 4.17 | 6.17 | 0.00 |
| D | Literature and market review | A | 1 | 2 | 4 | 2.17 | 0.250 | 2.00 | 4.17 | 13.00 | 15.17 | 11.00 |
| E | Process model, WBS and effort estimation | C | 0.5 | 1 | 2 | 1.08 | 0.062 | 6.17 | 7.25 | 12.92 | 14.00 | 6.75 |
| **F** | Analysis models (DFD, activity, decision tables) | C | 1 | 2 | 3 | 2.00 | 0.111 | 6.17 | 8.17 | 6.17 | 8.17 | 0.00 |
| G | UX/UI design | C | 1 | 2 | 4 | 2.17 | 0.250 | 6.17 | 8.33 | 8.17 | 10.33 | 2.00 |
| **H** | Software design and architecture | F | 1 | 1.5 | 3 | 1.67 | 0.111 | 8.17 | 9.83 | 8.17 | 9.83 | 0.00 |
| **I** | Backend implementation | H | 2 | 3 | 5 | 3.17 | 0.250 | 9.83 | 13.00 | 9.83 | 13.00 | 0.00 |
| J | Frontend implementation | G,H | 2 | 2.5 | 4 | 2.67 | 0.111 | 9.83 | 12.50 | 10.33 | 13.00 | 0.50 |
| **K** | Frontend-backend integration | I,J | 0.5 | 1 | 2 | 1.08 | 0.062 | 13.00 | 14.08 | 13.00 | 14.08 | 0.00 |
| **L** | Testing | K | 0.5 | 1 | 2 | 1.08 | 0.062 | 14.08 | 15.17 | 14.08 | 15.17 | 0.00 |
| M | Feasibility and value analysis | E | 1 | 1 | 2 | 1.17 | 0.028 | 7.25 | 8.42 | 14.00 | 15.17 | 6.75 |
| **N** | Report writing and AI usage statement | D,L,M | 1 | 1.5 | 3 | 1.67 | 0.111 | 15.17 | 16.83 | 15.17 | 16.83 | 0.00 |
| **O** | Presentation and video | N | 0.5 | 1 | 1.5 | 1.00 | 0.028 | 16.83 | 17.83 | 16.83 | 17.83 | 0.00 |

```mermaid
flowchart LR
    S((Start)) --> A
    A["A Initiation<br/>tₑ=2.00 · slack 0"] --> B["B Fact-finding<br/>tₑ=2.17 · slack 0"]
    A --> D["D Literature<br/>tₑ=2.17 · slack 11.00"]
    B --> C["C Requirements<br/>tₑ=2.00 · slack 0"]
    C --> E["E WBS & estimation<br/>tₑ=1.08 · slack 6.75"]
    C --> F["F Analysis models<br/>tₑ=2.00 · slack 0"]
    C --> G["G UX/UI design<br/>tₑ=2.17 · slack 2.00"]
    F --> H["H Software design<br/>tₑ=1.67 · slack 0"]
    H --> I["I Backend<br/>tₑ=3.17 · slack 0"]
    H --> J["J Frontend<br/>tₑ=2.67 · slack 0.50"]
    G --> J
    I --> K["K Integration<br/>tₑ=1.08 · slack 0"]
    J --> K
    K --> L["L Testing<br/>tₑ=1.08 · slack 0"]
    E --> M["M Feasibility & value<br/>tₑ=1.17 · slack 6.75"]
    D --> N["N Report<br/>tₑ=1.67 · slack 0"]
    L --> N
    M --> N
    N --> O["O Slides & video<br/>tₑ=1.00 · slack 0"]
    O --> Z((End))
    classDef crit fill:#ffe1e1,stroke:#d33,stroke-width:2px
    class A,B,C,F,H,I,K,L,N,O crit
```

**Critical path:** A → B → C → F → H → I → K → L → N → O

- Expected project duration T = sum of tₑ on the critical path = **17.83 days**
- Variance of the critical path σ²ₚ = Σσ² = **1.208**, standard deviation σₚ = √1.208 = **1.099 days**
- The project window runs from 16 November to 6 December 2026 = **21 days**.
  Z = (21 − 17.83) / 1.099 = **2.88** → P(T ≤ 21) ≈ **99.8 %**

Activities with slack (D literature review: 11 days, E/M planning and value analysis: 6.75 days, G UX/UI design: 2 days, J frontend: 0.5 days) were used to balance the workload of team members who were not on the critical path.

## 5.5.6 Gantt chart
Critical activities are shown in red.

```mermaid
gantt
    title ClubLink project schedule (16 Nov – 6 Dec 2026)
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Initiation & analysis
    A Project initiation and group formation :crit, a, 2026-11-16, 2d
    B Fact-finding (survey, interviews, document review) :crit, b, 2026-11-18, 3d
    C Requirements analysis and use cases :crit, c, 2026-11-20, 2d
    D Literature and market review :d, 2026-11-18, 3d
    section Planning & modelling
    E Process model, WBS and effort estimation :e, 2026-11-22, 2d
    F Analysis models (DFD, activity, decision tables) :crit, f, 2026-11-22, 2d
    G UX/UI design :g, 2026-11-22, 3d
    M Feasibility and value analysis :m, 2026-11-23, 2d
    section Design & build
    H Software design and architecture :crit, h, 2026-11-24, 2d
    I Backend implementation :crit, i, 2026-11-25, 4d
    J Frontend implementation :j, 2026-11-25, 3d
    K Frontend-backend integration :crit, k, 2026-11-29, 2d
    section Verification & delivery
    L Testing :crit, l, 2026-11-30, 2d
    N Report writing and AI usage statement :crit, n, 2026-12-01, 2d
    O Presentation and video :crit, o, 2026-12-02, 1d
```
