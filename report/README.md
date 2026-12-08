# 📘 ClubLink — Project Report

**Event and Student Club Management Platform**

| | |
| --- | --- |
| Course | SWE307 – Software Systems Analysis and Design (Fall 2026) |
| Instructor | Dr. Alper ÖNER |
| Group | Group 12 — ClubLink (leader: Ali Abbara) |
| Topic | Event and student club management platform — event creation, tickets/attendance, membership approval *(example topic 7)* |
| Repository | <https://github.com/busracode/ClubLink> |
| Submission date | 6 December 2026 |

> **Version note (6 December 2026):** `REPORT.md` is the updated technical source. It now covers the registration-deadline rule (decision table 64 → 7 rules, TC16b), the QR check-in page with Complete/Cancel Event, the club switcher, profile photo upload (TC28), the student dashboard sections and refreshed screenshots of the current build. `ClubLink_Report.pdf` and `ClubLink_Report.docx` were regenerated from this `REPORT.md` on 6 December 2026 (diagrams rendered as images). **Update (7 December 2026):** manual QA results (MT-01…MT-23) added, MT-22 time-zone bug fixed (regression test TC11b, 34 backend tests), PDF, DOCX and presentation regenerated. **Update (8 December 2026):** club creation restricted to the system administrator (TC26b) and members-only option added to the event form (FE-15); 35 backend + 15 frontend tests; PDF, DOCX and presentation regenerated; QA section updated (current test totals, CORS fix in `.env.example`, pending manual checks). **Update (8 December 2026, team size):** Section 5.11 now uses the correct team size of 8 (8 × 40 h = 320 h, development 128,000 TRY, initial investment 138,000 TRY); NPV 528,195 TRY, ROI 224.2 %, payback 1.14 years (discounted 1.25) updated in 5.1, 5.10.5, 5.11 and the presentation. Usability test removed from the test strategy (5.12.2), the WBS (5.2) and the stakeholder strategy (5.2.4). If you edit `REPORT.md` or the DOCX again (e.g. AI usage table, signatures), export the PDF again.

## 📄 Files
| File | What it is |
| --- | --- |
| [REPORT.md](REPORT.md) | The whole report in one file (sections 5.1–5.15, diagrams render on GitHub) |
| ClubLink_Report.pdf | Print version (A4, diagrams as images, page numbers) |
| ClubLink_Report.docx | Editable Word version |
| images/ | Application screenshots used in Section 5.12 |



## ✅ Requirement checklist (Section 5 of the project announcement)

| Required item | Section in REPORT.md | Status |
| --- | --- | --- |
| **5.1** Problem, solution, expected value, main results on one page | 5.1 | ✅ |
| **5.2** Problem statement and objectives | 5.2.1–5.2.2 | ✅ |
| Project scope (in / out) | 5.2.3 | ✅ |
| Stakeholder list and analysis | 5.2.4 (table + power–interest grid) | ✅ |
| **5.3** ≥ 8 peer-reviewed sources | 5.3, references 1–9 | ✅ 9 sources |
| Existing solutions on the market | 5.3.4 | ✅ |
| What our solution does differently | 5.3.5 | ✅ |
| **5.4** Fact-finding techniques **with evidence** | 5.4.1 | ✅ survey (9 responses), 1 interview and 1 observation (Nov–Dec 2026) · optional: more interviews / observations |
| Fishbone diagram | 5.4.2 | ✅ |
| Functional requirements | 5.4.3 (23 FRs) | ✅ |
| Non-functional requirements | 5.4.4 (12 NFRs) | ✅ |
| **5.5** SDLC model and reason | 5.5.1 | ✅ |
| WBS | 5.5.2 | ✅ |
| Function Point Analysis, every step | 5.5.3 | ✅ |
| COCOMO, every step | 5.5.4 (basic + intermediate) | ✅ |
| PERT chart, Gantt chart, critical path | 5.5.5–5.5.6 | ✅ |
| **5.6** Use case diagram + detailed descriptions | 5.6.1–5.6.2 | ✅ |
| User stories | 5.6.3 (17 stories) | ✅ |
| UML activity diagram(s) | 5.6.4 (3 diagrams) | ✅ |
| DFD context, Level 0, Level 1 | 5.6.5 | ✅ |
| Decision table(s) with rule reduction | 5.6.6 (64 → 7 rules), 5.6.7 (32 → 6 rules) | ✅ |
| **5.7** Class diagram | 5.7.1 | ✅ |
| Sequence diagram(s) | 5.7.2 (3 diagrams) | ✅ |
| State machine diagram(s) | 5.7.3 (3 diagrams) | ✅ |
| Component diagram | 5.7.4 | ✅ |
| Deployment diagram | 5.7.5 | ✅ |
| ≥ 2 design patterns with reasons | 5.7.6 (5 patterns) | ✅ |
| **5.8** Architecture diagram | 5.8.1 | ✅ |
| Technology stack and reasons | 5.8.2 | ✅ |
| Data model / database design | 5.8.3 (ER diagram) | ✅ |
| API / interface design | 5.8.4 | ✅ |
| Security and privacy incl. KVKK | 5.8.5 | ✅ |
| **5.9** ≥ 3 alternatives, pros and cons | 5.9.1–5.9.3 (4 alternatives) | ✅ |
| Weighted decision matrix and final choice | 5.9.4–5.9.5 | ✅ |
| **5.10** Operational, technical, legal, schedule, economic feasibility | 5.10.1–5.10.5 | ✅ |
| **5.11** Development and operating costs | 5.11.2 | ✅ |
| Tangible and intangible benefits | 5.11.3 | ✅ |
| Cost–benefit table | 5.11.4 | ✅ |
| NPV, ROI, payback with every step and assumption | 5.11.1, 5.11.5 | ✅ |
| Value created and for whom | 5.11.7 | ✅ |
| **5.12** Screenshots | 5.12.1 | ✅ 19 screenshots from the current build (6 December 2026) + 2 UX/UI design figures for members-only events (Fig. 20–21, 8 December 2026) |
| Test cases and results | 5.12.2–5.12.3 | 35 backend + 15 frontend tests, Newman run (53/53 assertions) and 8/8 browser E2E scenarios verified ✅ |
| Repository link and run instructions | 5.12.4 | ✅ |
| **5.13** Role and contribution matrix, signed by all | 5.13 | ✅ filled and approved by all members (8 Dec 2026) |
| **5.14** AI usage statement for 5.1–5.13 and software | 5.14 | ⚠️ partly filled — rows for 5.1, 5.5, 5.7, 5.8 and 5.13 still needed |
| **5.15** References in one consistent style | 5.15 (APA 7) | ✅ |

## 📦 Other deliverables (not in this folder)
- [ ] Report exported as **PDF**
- [ ] Presentation slides
- [ ] Video, **max. 2 minutes**: problem, architecture, value, demo of the working app
- [ ] Repository link
- [ ] **Every student submits individually**
