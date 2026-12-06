# 5.2 Problem Definition, Scope and Stakeholders

## 5.2.1 Problem statement
Student clubs are a key part of campus life: they build skills, friendships and a sense of belonging. At our university, however, the processes around clubs are manual and fragmented:

1. **Membership** requests arrive through Google Forms, Instagram DMs or in person; officers track them in spreadsheets and students rarely learn the outcome.
2. **Events** are announced on several social media accounts; there is no single calendar and no reliable seat count, so popular events overflow and others are half empty.
3. **Attendance** is collected on paper sign-in sheets that are later re-typed; numbers reported to Student Affairs are incomplete and easy to manipulate.
4. **Personal data** (names, e-mails, phone and student numbers) is spread over personal drives and chat groups, without consent records or deletion — a KVKK (Law No. 6698) compliance risk.

> **Problem statement:** *Students, club officers and Student Affairs lack a single, reliable and privacy-compliant system to manage club memberships, event registrations and attendance, which wastes officers' time, lowers participation and produces unreliable activity data.*

## 5.2.2 Objectives

| # | Objective | Measure of success |
| --- | --- | --- |
| O1 | Centralise clubs, events and memberships in one platform | All clubs and events visible from one web application |
| O2 | Digitise membership applications and approvals | Application → decision → notification without e-mail or forms |
| O3 | Control event capacity and prevent duplicate registrations | No event is over-booked; one active ticket per student per event |
| O4 | Make attendance fast and reliable | QR check-in in under 5 seconds per attendee; attendance report generated automatically |
| O5 | Protect personal data in line with KVKK | Consent recorded, passwords hashed, role-based access, account anonymisation |
| O6 | Deliver a working application within the 3-week project window | Working demo by 6 December 2026 |

## 5.2.3 Project scope

| In scope ✅ | Out of scope ❌ |
| --- | --- |
| Student registration and login with KVKK consent | Single sign-on with the university's identity system |
| Club catalogue, club creation and editing (admin) | Club budgeting, finance and sponsorship management |
| Membership application, approval/rejection, member roles | Elections of club boards |
| Event creation, editing, publishing, cancellation, completion | Room booking integration with the facilities system |
| Capacity-controlled ticket reservation and cancellation | Paid tickets and payment gateway |
| QR code tickets, QR check-in and manual attendance | Native iOS/Android apps (the web app is responsive) |
| Attendance reports per event | Campus-wide analytics dashboards |
| In-app notifications | E-mail / SMS / push notifications |
| Administrator: users list, assign club managers | Waiting lists, chat, social feed |

## 5.2.4 Stakeholders

| Stakeholder | Type | Interest / needs | Influence | Interest level | Strategy |
| --- | --- | --- | --- | --- | --- |
| Students (members and non-members) | Primary user | Discover clubs and events easily, secure a seat, quick entry | Medium | High | Keep informed, involve in usability tests |
| Club presidents and officers | Primary user | Less paperwork, reliable attendance, simple approvals | Medium | High | Involve closely (interviews, testing) |
| Student Affairs office (SKS) | Sponsor / secondary user | Reliable activity reports, compliance, oversight of clubs | High | High | Manage closely |
| University IT department | Operator | Hosting, security, maintenance effort | High | Medium | Keep satisfied |
| Data protection officer / legal | Regulator (internal) | KVKK compliance, consent, retention | High | Medium | Keep satisfied |
| Course instructor | Evaluator | Complete analysis, design and a working application | High | High | Manage closely |
| Development team (6–8 students) | Builder | Feasible scope, clear roles | Medium | High | Coordinate weekly |
| Event guests / speakers | Indirect | Accurate attendee numbers | Low | Low | Monitor |

### Power–interest grid
```mermaid
quadrantChart
    title Stakeholder power-interest grid
    x-axis Low interest --> High interest
    y-axis Low power --> High power
    quadrant-1 Manage closely
    quadrant-2 Keep satisfied
    quadrant-3 Monitor
    quadrant-4 Keep informed
    Student Affairs: [0.85, 0.85]
    Instructor: [0.8, 0.9]
    IT department: [0.4, 0.75]
    Data protection officer: [0.45, 0.7]
    Club officers: [0.9, 0.45]
    Students: [0.8, 0.35]
    Development team: [0.75, 0.3]
    Event guests: [0.2, 0.15]
```
