# 📘 ClubLink — Project Report

**Event and Student Club Management Platform**

| | |
| --- | --- |
| Course | SWE307 – Software Systems Analysis and Design (Fall 2026) |
| Instructor | Dr. Alper ÖNER |
| Group | *[Group No. and group name]* |
| Topic | Event and student club management platform — event creation, tickets/attendance, membership approval *(example topic 7)* |
| Repository | <https://github.com/busracode/ClubLink> |
| Submission date | 6 December 2026 |

> 📝 **[REPORT.md](REPORT.md)** contains the whole report in one file (all sections, in order). The same content is also split into one file per section below for easier editing.
> 📄 **ClubLink_Report.pdf** is the print version (A4, diagrams as images, page numbers) and **ClubLink_Report.docx** is an editable Word version — fill in the ⚠️ TEAM TODO parts there and export to PDF again.
> Items marked **⚠️ TEAM TODO** or *[…]* need input from the team before submission.

## 📑 Table of contents

| Section | File |
| --- | --- |
| 5.1 Executive Summary | [01-executive-summary.md](01-executive-summary.md) |
| 5.2 Problem Definition, Scope and Stakeholders | [02-problem-scope-stakeholders.md](02-problem-scope-stakeholders.md) |
| 5.3 Academic Literature Review | [03-literature-review.md](03-literature-review.md) |
| 5.4 Fact-Finding and Requirements Analysis | [04-fact-finding-requirements.md](04-fact-finding-requirements.md) |
| 5.5 Software Process Model and Project Management | [05-process-model-project-management.md](05-process-model-project-management.md) |
| 5.6 Analysis Models | [06-analysis-models.md](06-analysis-models.md) |
| 5.7 Software Design | [07-software-design.md](07-software-design.md) |
| 5.8 Technical Architecture | [08-technical-architecture.md](08-technical-architecture.md) |
| 5.9 Alternative Approaches | [09-alternative-approaches.md](09-alternative-approaches.md) |
| 5.10 Feasibility Analysis | [10-feasibility.md](10-feasibility.md) |
| 5.11 Value and Benefit Analysis | [11-value-benefit-analysis.md](11-value-benefit-analysis.md) |
| 5.12 Implementation and Testing | [12-implementation-testing.md](12-implementation-testing.md) |
| 5.13 Team Roles and Contribution Matrix | [13-team-roles-contribution.md](13-team-roles-contribution.md) |
| 5.14 AI Usage Statement | [14-ai-usage-statement.md](14-ai-usage-statement.md) |
| 5.15 References | [15-references.md](15-references.md) |

## ✅ Requirement checklist (Section 5 of the project announcement)

| Required item | Where | Status |
| --- | --- | --- |
| **5.1** Problem, solution, expected value, main results on one page | 5.1 | ✅ |
| **5.2** Problem statement and objectives | 5.2.1–5.2.2 | ✅ |
| Project scope (in / out) | 5.2.3 | ✅ |
| Stakeholder list and analysis | 5.2.4 (table + power–interest grid) | ✅ |
| **5.3** ≥ 8 peer-reviewed sources | 5.3, references 1–9 | ✅ 9 sources |
| Existing solutions on the market | 5.3.4 | ✅ |
| What our solution does differently | 5.3.5 | ✅ |
| **5.4** Fact-finding techniques **with evidence** | 5.4.1 | ⚠️ TEAM TODO: add real survey / interview / observation results |
| Fishbone diagram | 5.4.2 | ✅ |
| Functional requirements | 5.4.3 (21 FRs) | ✅ |
| Non-functional requirements | 5.4.4 (12 NFRs) | ✅ |
| **5.5** SDLC model and reason | 5.5.1 | ✅ |
| WBS | 5.5.2 | ✅ |
| Function Point Analysis, every step | 5.5.3 | ✅ |
| COCOMO, every step | 5.5.4 (basic + intermediate) | ✅ |
| PERT chart, Gantt chart, critical path | 5.5.5–5.5.6 | ✅ |
| **5.6** Use case diagram + detailed descriptions | 5.6.1–5.6.2 | ✅ |
| User stories | 5.6.3 | ✅ |
| UML activity diagram(s) | 5.6.4 (3 diagrams) | ✅ |
| DFD context, Level 0, Level 1 | 5.6.5 | ✅ |
| Decision table(s) with rule reduction | 5.6.6–5.6.7 | ✅ |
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
| **5.12** Screenshots | 5.12.1 | ✅ (optional: add Swagger screenshot) |
| Test cases and results | 5.12.2–5.12.3 | ✅ (optional: usability test) |
| Repository link and run instructions | 5.12.4 | ✅ |
| **5.13** Role and contribution matrix, signed by all | 5.13 | ⚠️ TEAM TODO: names, IDs, contributions, signatures |
| **5.14** AI usage statement for 5.1–5.13 and software | 5.14 | ⚠️ TEAM TODO: fill in the table |
| **5.15** References in one consistent style | 5.15 (APA 7) | ✅ |

## 📦 Other deliverables (not in this folder)
- [ ] Report exported as **PDF**
- [ ] Presentation slides
- [ ] Video, **max. 2 minutes**: problem, architecture, value, demo of the working app
- [ ] Repository link
- [ ] **Every student submits individually**
