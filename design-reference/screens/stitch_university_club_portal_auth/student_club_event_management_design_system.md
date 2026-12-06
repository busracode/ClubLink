---
name: "Campus Hub — Student Club & Event Management"
description: "A modern, clean, and trustworthy university design system built on navy blue, royal blue, and crisp white surfaces."
---

## Overview

**Campus Hub** (Student Club & Event Management) is a university platform designed for students, Club Managers, and System Administrators. The visual language balances institutional credibility with approachable modern clarity: deep navy blue anchors authority and trust, vibrant royal blue drives primary actions and focus states, and generous white surfaces keep forms and navigation effortless to scan.

The aesthetic is **Corporate / Modern Minimalism** tailored for higher education—structured, distraction-free, and accessible across desktop and mobile viewports.

## Colors

The palette pairs a deep **Navy Blue** primary (`#00142F` / `#0F294A`) for institutional headers, brand panels, and high-contrast typography with a **Royal Blue** secondary (`#1D4ED8`) for primary interactive calls-to-action, active selections, and focus rings. Surfaces remain crisp white (`#FFFFFF`) and cool alabaster (`#FAF9FC`) for maximum legibility.

- **Primary (Navy Blue):** Establishes university authority, brand panels, and primary text hierarchy.
- **Secondary (Royal Blue):** Highlights primary buttons, active tabs, links, and focused input states.
- **Surfaces & Neutrals:** Crisp white cards over subtle cool-tinted backgrounds create clean separation without heavy borders.

```yaml
colors:
  light:
    primary: "#00142F"
    on-primary: "#FFFFFF"
    primary-container: "#0F294A"
    on-primary-container: "#D5E3FF"
    secondary: "#1D4ED8"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCE1FF"
    on-secondary-container: "#001551"
    tertiary: "#230F00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#402100"
    on-tertiary-container: "#FFDCC0"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF9FC"
    on-background: "#1B1B1E"
    surface: "#FAF9FC"
    surface-dim: "#DBD9DD"
    surface-bright: "#FAF9FC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F6"
    surface-container: "#EFEDF1"
    surface-container-high: "#E9E7EB"
    surface-container-highest: "#E3E2E5"
    on-surface: "#1B1B1E"
    surface-variant: "#E0E2EB"
    on-surface-variant: "#44474E"
    outline: "#74777F"
    outline-variant: "#C4C6CF"
    inverse-surface: "#2F3033"
    inverse-on-surface: "#F2F0F3"
    inverse-primary: "#B0C8F1"
  dark:
    primary: "#B0C8F1"
    on-primary: "#183152"
    primary-container: "#0F294A"
    on-primary-container: "#D5E3FF"
    secondary: "#B7C4FF"
    on-secondary: "#002682"
    secondary-container: "#0040CB"
    on-secondary-container: "#EFEFFF"
    tertiary: "#F2BC8B"
    on-tertiary: "#492904"
    tertiary-container: "#402100"
    on-tertiary-container: "#FFDCC0"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121316"
    on-background: "#E3E2E5"
    surface: "#121316"
    surface-dim: "#121316"
    surface-bright: "#38393C"
    surface-container-lowest: "#0D0E11"
    surface-container-low: "#1B1B1E"
    surface-container: "#1F2022"
    surface-container-high: "#292A2D"
    surface-container-highest: "#343537"
    on-surface: "#E3E2E5"
    surface-variant: "#44474E"
    on-surface-variant: "#C4C6CF"
    outline: "#8E9199"
    outline-variant: "#44474E"
    inverse-surface: "#E3E2E5"
    inverse-on-surface: "#2F3033"
    inverse-primary: "#485F83"
```

## Typography

A dual-sans pairing delivers geometric clarity for headings and effortless legibility for form labels and body copy. **Red Hat Text** anchors display and headline levels with crisp academic poise, while **Instrument Sans** handles all form controls, helper text, and navigation links.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
```

## Layout & Spacing

Desktop authentication and portal views use a balanced **split-screen grid** (12-column foundation with a 5-column institutional brand panel and 7-column form workspace, or centered card layout) capped at a comfortable reading width. On mobile viewports (`< 768px`), the layout collapses into a single-column vertical flow with a compact brand header and full-width form controls. All spacing follows a strict `4px` / `8px` rhythmic scale.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast** and **low-contrast ghost borders** (`outline-variant` at subtle opacity) paired with soft, diffused ambient shadows on primary elevated cards. Interactive inputs use clean 1px borders that transition to a crisp 2px royal blue focus ring without heavy drop shadows.

## Shapes

Rounded corners soften the institutional navy palette and create a welcoming campus feel. Input fields and buttons use generous `12px` (`md`) rounding, while primary authentication cards use `24px` (`xl`) outer corners. Pills and status badges use `full` (`9999px`) rounding.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, responsive, and understated. Button hover states, input focus rings, and account-type card selections settle in `150ms` with `ease-out` timing. Nothing loops or animates purely for decoration, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Language:** The current screen designs use clear, consistent **English** interface text.
- **Tone:** Professional, welcoming, and student-friendly.
- **Action Labels:** Direct, verb-driven labels (e.g., *"Sign In"*, *"Register"*, *"Forgot Password"*).
- **Application Roles:** Student, Club Manager, and System Administrator. The available project materials do not define an Academic Advisor as an application role.
- **Scope:** University club and event management, including club discovery, membership applications, event creation, event registration, registration cancellation before an event starts, and manual attendance recording. Payment, QR code, chat, and automated messaging are not included.

## Components

Reusable component patterns (buttons, cards, checkboxes, input fields, and typography) are demonstrated within the individual HTML screen files in this export. The export does not include a separate component library or `components/` directory; implementation should reuse the patterns from the supplied screens and establish shared components in the frontend codebase as needed.


## Event Attendance Screen (Added)
- `event_attendance/code.html` is the Club Manager attendance screen.
- The authorized club manager selects an event, reviews its registered participant list and registration numbers, marks each participant Present or Absent, and saves the attendance record.
- Attendance is manual. QR code generation/scanning and automated check-in are out of scope.
- The save interaction in the static HTML is a UI preview only; persistent storage requires backend integration.


Event editing is represented by the Edit Event screen. Club Managers may create and edit events for their own club. Club Manager accounts are assigned by the System Administrator; public registration is for Students.


## UX Handoff: Navigation, Screen States, and Validation

### Role-based navigation
- **Student:** Dashboard, Explore Clubs, Events, My Applications, My Profile.
- **Club Manager:** Dashboard, Applications, Club Events, Attendance, My Profile. The Club Manager can manage membership requests and events for their assigned club; club administration and manager assignment belong to the System Administrator.
- **System Administrator:** Dashboard, Club Management, Users, Role Assignments.

### Screen states to hand off
- **Authentication:** default form, required-field validation, invalid credentials feedback, successful sign-in destination based on assigned role.
- **Membership application:** ready to submit, required-field validation for the selected interest area, submitted/pending feedback, approved and rejected status in My Applications.
- **Event forms:** create/edit default state, required-field validation, invalid date/time or capacity feedback, saved confirmation. The exact business constraints for date ordering and capacity boundaries must follow the Business Analyst's approved rules; do not invent additional limits in the UI.
- **Event registration:** available, full-capacity/registration-closed, successful confirmation with unique registration number, and cancelled-before-start state.
- **Attendance:** registered participant list, Present/Absent selection, unsaved changes, saved confirmation. Manual marking only; no QR check-in.
- **Permission states:** actions are shown only to the assigned role; a Club Manager's event actions are limited to their own club.

### Validation and handoff notes
- Use required-field validation for fields visibly marked as required. Email fields use email input validation; numeric capacity uses a number input.
- Password confirmation must match the password at registration; authentication and account rules are implemented by the backend and confirmed with the Business Analyst.
- Keep field-level error text adjacent to the field and preserve entered values after validation errors. Provide a clear success or status message after submit actions.
- The HTML exports are visual prototypes. Frontend must implement the states and connect them to approved backend responses; these static files do not persist data.
