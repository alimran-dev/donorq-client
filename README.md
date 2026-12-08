# DonorQ

**Every drop connects.**

DonorQ is the React frontend for the **Blood Donation Platform API v2.0.0** — a single place to request blood, find verified donors, accept donation requests, and administer the platform. One account can both request and donate.

> **Status: implemented (M0–M8).** The React SPA is complete and covers every usable endpoint. Typecheck, lint, build, and unit tests pass; screens were exercised against the live API at 360 / 768 / 1024 / 1440 px.

---

## Documentation map

Read in this order — each document assumes the previous one.

| Document | Purpose |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Operating manual for AI agents and new contributors: rules, commands, recipes, definition of done |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Stack, folder structure, layering, routing, auth lifecycle, query keys, error model |
| [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) | All 36 endpoints, exact TypeScript types, pagination limits, endpoint→hook→page matrix, API gotchas |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Palette, typography, component specs, status colors, layout, accessibility |
| [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) | Milestones M0–M8 with file-level checklists and acceptance criteria |
| [`docs/API_Documentation.pdf`](docs/API_Documentation.pdf) | Original backend API documentation (v2.0.0) |

---

## Backend

| Item | Value |
|---|---|
| Live base URL | `https://blood-donation-api-o5sp.onrender.com` |
| Local base URL | `http://localhost:8000` |
| Swagger UI | `{BASE_URL}/docs` |
| ReDoc | `{BASE_URL}/redoc` |
| OpenAPI JSON | `{BASE_URL}/openapi.json` |
| Auth | `Authorization: Bearer <access_token>`, 24 h lifetime |
| Docs version | 2.0.0 — last updated November 23, 2026 |

**Cold start:** the backend runs on Render's free tier. The first request after inactivity can take **30–60 seconds** and may return `503`. DonorQ must show a "waking the server" state with retry — never a blank screen or a permanent spinner without explanation.

---

## Stack

| Concern | Choice |
|---|---|
| Build | Vite + React 19 + TypeScript (strict) |
| Styling | Tailwind CSS v4 with CSS-variable design tokens |
| Routing | React Router v7 |
| Server state | TanStack Query v5 |
| HTTP | Axios with auth, 401, and cold-start interceptors |
| Forms | React Hook Form + Zod |
| Toasts | Sonner |
| Icons | Lucide |
| Charts | Hand-built SVG/CSS (no chart dependency) |
| Tests | Vitest + React Testing Library |

---

## Getting started

Requirements: Node 20+ (tested on Node 24) and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

### Scripts

| Script | Action |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest |
| `npm run test:watch` | Vitest watch mode |
| `npm run seed:qa` | Recreate the QA donor and disposable requests (idempotent) |
| `npm run format` | Prettier |

### Environment

```dotenv
VITE_API_BASE_URL=https://blood-donation-api-o5sp.onrender.com
```

Use `http://localhost:8000` for a locally running backend.

---

## Demo accounts (live backend, testing only)

| Role | Login | Password |
|---|---|---|
| Admin | `admin@bloodbridge.com` or `admin` | `admin123` |
| QA donor | `qa.donor@donorq.dev` | `Passw0rd123` |

The PDF lists 24 demo donors (`rakib@gmail.com`, etc.), but they are **not present** on the live instance as of 2026-12-08 — those logins return 401. Use the QA donor above, or recreate it with:

```bash
npm run seed:qa
```

**Backend data is ephemeral.** The free Render instance reseeds only the admin account after a restart; other users and requests can disappear. Re-run `npm run seed:qa` whenever donor data is needed. See [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) §14.

---

## Feature coverage

All 36 documented endpoints are accounted for — 35 are wired to screens; `POST /donor/register` is intentionally unused because `POST /auth/register` with a blood group covers it:

- **Auth** — register (with optional donor profile), login, forgot/verify/reset password (token returned inline; the backend has no email service)
- **Public** — donor search, donor profiles, open blood-request feed, request detail
- **Requester** — create, track, edit, complete, and cancel blood requests
- **Donor** — become a donor, dashboard with stats/history, availability, matching requests, accept/decline
- **Notifications** — unread badge, polling every 45 s, mark one/all read, deep links
- **Admin** — dashboard with charts, user management, donor verification, full request management

See [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) for the complete endpoint matrix.

---

## Verification

```bash
npm run typecheck
npm run lint
npm run build
npm run test
```

Unit tests cover error normalization, date/`"Never"` formatting, query-param cleaning, boolean filters, and URL param updates. A production build hides the dev-only demo-credentials panel.

---

## Design direction

Warm, calm, and human: ivory surfaces, charcoal ink, and a single deep-crimson accent used sparingly. Serif display type for warmth, Inter for clarity. Status is communicated with restrained tinted pills, not saturated color blocks.

Responsive from **360 px** up with no horizontal page scroll: drawer navigation below 1024 px, filter sheets and table→card fallbacks below 768 px, bottom-sheet modals below 640 px, and a sticky primary action on mobile. Every screen is verified at 360 / 768 / 1024 / 1440 px. Full specification in [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) §7.
