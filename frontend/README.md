# Campus Hub frontend

React JavaScript web application based on the supplied Stitch HTML exports. The original reference package is preserved in `../design-reference/`. This is a local frontend prototype, not a connected production system.

## Run

Use Node.js 20.11 or newer with the included lockfile.

```sh
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally http://127.0.0.1:5173.

```sh
npm run build
npm test
```

The build output is `dist/`. A production web server must serve `index.html` for application routes. Vite 6 was selected to support the installed Node 20.11 runtime; upgrading Vite may require upgrading Node.

## Demo accounts

All accounts use the shared demo password `Campus123!`.

| Role                 | Email                  |
| -------------------- | ---------------------- |
| Student              | alex.morgan@campus.edu |
| Club Manager         | emma.carter@campus.edu |
| System Administrator | admin@campus.edu       |

Registration creates a local student profile only and deliberately uses the shared demo password. No user passwords are stored. Do not enter real personal information. The current user is stored in sessionStorage; domain records are saved in localStorage under `campus-hub-demo-v1`. Clearing that key restores the seeded demo on reload.

## Implementation

- `src/App.jsx`: routes and role-specific page access.
- `src/components.jsx`: navigation, cards, fields, notices and layout.
- `src/pages/`: authentication, student, manager and administrator screens.
- `src/store.jsx`: demo state and operation boundary for eventual API integration.
- `src/domain.js`: capacity, cancellation, ownership and form checks.
- `src/data.js`: consistent seed records based on the supplied examples.
- `src/styles.css`: supplied navy/royal-blue visual language and responsive layouts.
- `src/assets.json`: image references from the supplied HTML; embedded images were extracted to `public/assets`.

## Working flows

Student: sign in, create a demo student profile, search/filter clubs and events, submit membership applications, view application decisions, register without club membership, receive a unique registration number, cancel before event start, and edit profile details.

Club Manager: view the assigned club dashboard, review membership requests, create/edit the assigned club's events, upload a demo cover image, and save manual Present/Absent attendance for registered participants.

System Administrator: create/edit clubs, inspect users, and assign a Club Manager to a club. Broad assignment of administrator privileges and club deletion were intentionally not implemented because the charter does not specify them.

## Backend integration still required

Replace the operations exposed by `CampusProvider` with agreed API calls. Add loading/retry states around those calls and map server field errors to the existing form fields. No endpoint paths have been invented. Backend must provide authentication, session handling, permission checks, atomic capacity reservation/cancellation, registration number generation and durable storage. Frontend role guards are navigation aids, not security boundaries. Browser demo data is not synchronized across clients or tabs.

## Provisional rules to confirm with Business Analyst

These are documented demo safeguards, not approved final requirements:

- Block duplicate active event registrations and pending/approved membership applications; allow reapplication after rejection.
- Require positive integer capacity, end time after start time, and registration deadline no later than start; prevent reducing capacity below active registrations.
- Close registration at the deadline or event start; interpret event dates in the browser's local timezone until the backend timezone contract is agreed.
- Allow edits to events with registrations subject to the above capacity check; detailed editing limits remain unresolved.
- Require every participant to be marked before attendance save; allow corrections in the demo pending an agreed correction policy.
- A manager has one assigned club in this demo; reassignment transfers the previous assignment. Confirm multi-club rules.
- Profile fields, account validation and club-edit permissions need confirmation.
- Browser-storage cover uploads are limited to 2 MB; the supplied visual prototype suggests 5 MB, which should be handled by a real upload service.

The reference design includes Forgot Password, Remember Me, broad role administration and club deletion affordances without approved backend behavior. These are omitted rather than presented as working features. No QR, payment, chat, automated notifications, or waiting lists are included.

Remote images and Google Fonts retain the supplied references and require internet access. Image failures have an accessible fallback. Some original HTML screens show inconsistent counts and simultaneous state examples; the React application derives these from the same state instead.

## UX package assessment

The package contains 15 standalone HTML screens, one Markdown design system, and eight PDF flow/handoff documents. The HTML uses Tailwind CDN classes, external fonts and images, embedded base64 assets, sample data and some preview interactions. It is not a React application and does not provide a component library, API contract, real authentication or persistence. The precise process used to produce or edit the files cannot be established from the export alone.

The React version retains the color palette, typography, sidebar layout, cards and major page structure. Repeated patterns are shared components. It adds an explicit My Registrations route and separate manager application/event views to make the described flows usable. It is a functional interpretation of the supplied screens, not a pixel-for-pixel conversion of every static export.
