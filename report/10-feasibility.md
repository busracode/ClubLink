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
- No special hardware: QR scanning works with any smartphone camera; the server needs only a small Linux VM (2 vCPU, 4 GB RAM is sufficient for a few thousand users).
- **Proof:** a complete working version was built and tested within the project (31 backend tests, 44 API requests, end-to-end browser tests — Section 5.12).
- Technical risks: concurrency on popular events (solved with row locks), lost phones at check-in (solved with manual attendance), scaling beyond one university (stateless API can be scaled horizontally).

**Conclusion:** technically feasible ✅

## 5.10.3 Legal feasibility
*Does the system comply with laws and regulations?*
- **KVKK (Law No. 6698):** explicit consent with timestamp, obligation to inform via the privacy notice, data minimisation, security measures, right to erasure (account anonymisation), no cross-border data transfer when hosted at the university. The university, as data controller, must list the processing activity in its data inventory and VERBİS registration.
- **Law No. 5651 (internet publications)**: if hosted publicly, access logs must be kept by the hosting provider — handled by the university IT infrastructure.
- **Licensing:** all libraries use permissive open-source licences (MIT, BSD, Apache-2.0, PSF); no licence fees or copyleft obligations for the backend. Images in the design package are used for demonstration only and must be replaced with university-owned images before production.
- **University regulations:** student club activities fall under the university's student clubs directive; ClubLink supports, not replaces, the official approval of clubs by Student Affairs.

**Conclusion:** legally feasible ✅, provided the privacy notice text is approved by the university's legal / data protection office before go-live.

## 5.10.4 Schedule feasibility
*Can it be delivered on time?*
- Project window: 16 November – 6 December 2026 (21 days).
- PERT expected duration: **17.83 days**, σ = 1.10 days → probability of finishing within 21 days ≈ **99.8 %** (Section 5.5.5).
- Critical path: initiation → fact-finding → requirements → analysis models → software design → backend → integration → testing → report → presentation. Non-critical tasks (literature review, value analysis, UX design) have slack and run in parallel.
- Scope was controlled with MoSCoW priorities; *could-have* features (e-mail notifications, waiting lists, payments) were moved out of scope.

**Conclusion:** schedule feasible ✅ — the working application was delivered before the deadline.

## 5.10.5 Economic feasibility
*Do the benefits outweigh the costs?* Detailed in Section 5.11.

| Indicator | Value |
| --- | --- |
| Initial investment | 122,000 TRY |
| Annual operating cost | 45,000 TRY |
| Annual benefit at full adoption | 261,500 TRY |
| NPV (5 years, 12 %) | 544,195 TRY |
| ROI (5 years) | 239.1 % |
| Payback period | 1.05 years |

**Conclusion:** economically feasible ✅ — NPV stays positive even if benefits are 50 % lower (129,990 TRY) or the discount rate is 25 % (359,813 TRY).
