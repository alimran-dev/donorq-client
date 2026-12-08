# DonorQ — Implementation Plan

**Status: implemented (2026-12-08).** M0–M8 are built. Typecheck, lint, build, and 16 unit tests pass. Live smoke tests covered the flows listed in §13. Unchecked acceptance boxes below are regression checks for edge cases that were not explicitly replayed; they are not open implementation work.

Order matters: foundations → auth → public → requester → donor → notifications → admin → polish. Each milestone ends with the verification gate (§10) and a live smoke test.

---

## Milestone map

| # | Milestone | Outcome |
|---|---|---|
| M0 | Scaffold | Vite + TS + Tailwind + router + query client + lint/test config |
| M1 | Foundations | API types, Axios client, error model, UI kit, layouts |
| M2 | Auth | Register, login, reset, session, guards |
| M3 | Public | Landing, donor search/profile, open requests/detail |
| M4 | Requester | Create, track, edit, complete, cancel requests |
| M5 | Donor | Onboarding, dashboard, profile, matching, accept/reject |
| M6 | Notifications | Bell, polling, inbox, mark read |
| M7 | Admin | Dashboard/charts, users, verification, request management |
| M8 | Polish | Responsive/a11y pass, skeletons, error states, final QA |

---

## M0 — Scaffold

**Files**
- `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`
- `src/main.tsx`, `src/app.tsx` (empty route shell)
- `src/styles/tokens.css`, `src/styles/globals.css`
- `eslint.config.js`, `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `src/test/setup.ts`
- `src/lib/cn.ts`, `src/config/env.ts` (constants added in M1)
- `.env` (local copy of `.env.example`)

**Work**
- Scaffold in a temporary directory to avoid overwriting the existing docs: `npm create vite@latest ../donorq-scaffold -- --template react-ts`, then copy `package.json`, `index.html`, `vite.config.ts`, `tsconfig*.json`, and `src/` into the repo root, preserving `README.md`, `AGENTS.md`, and `docs/`.
- Install runtime: `axios react-router-dom @tanstack/react-query react-hook-form zod @hookform/resolvers sonner lucide-react clsx tailwind-merge`
- Install dev: `tailwindcss @tailwindcss/vite eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh prettier vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`
- Tailwind v4 via `@tailwindcss/vite`; tokens copied from `DESIGN_SYSTEM.md` §2.
- `@/*` path alias in `vite.config.ts` + `tsconfig.json`.
- Scripts: `dev`, `build` (`tsc -b && vite build`), `preview`, `lint`, `typecheck`, `test`, `test:watch`, `format`.
- Google Fonts links + `<html lang="en">`, title "DonorQ — Every drop connects.", meta description, theme-color `#FAF6F3`.
- Route shell with `/` placeholder and 404.

**Acceptance**
- [ ] `npm run dev` renders a token-styled placeholder.
- [ ] `npm run typecheck`, `npm run lint`, `npm run build` pass.
- [ ] Tailwind token utilities work (`bg-background`, `text-ink`, `rounded-[--radius-card]` pattern verified).

---

## M1 — Foundations

**Types**
- `src/types/api.ts` — copy the full §11 block from `docs/API_CONTRACT.md` verbatim.
- `src/config/constants.ts` — `BLOOD_GROUPS`, `GENDERS`, `URGENCIES`, `REQUEST_STATUSES`, `NOTIFICATION_TYPES`, `LABELS`, sort options, page sizes, `PAGE_SIZE_LIMITS`, `TOKEN_KEY`.

**HTTP**
- `src/lib/env.ts` — base URL + timeout.
- `src/lib/errors.ts` — `ApiError`, `toApiError`, 422 flattening, network/timeout handling.
- `src/lib/api.ts` — Axios instance; Bearer request interceptor; response interceptor (401 event, 403 toast hook, 503/timeout wake events); 3 s slow-request timer; exports typed `get/post/put/del` helpers.
- `src/lib/queryClient.ts`, `src/lib/queryKeys.ts`, `src/lib/format.ts`.
- `src/hooks/useServerWake.ts` + global `ServerWakeBanner`.
- `src/hooks/useAuth.tsx` skeleton (token read only; full session in M2).

**UI kit** (`src/components/ui/`)
`button.tsx`, `input.tsx`, `select.tsx`, `textarea.tsx`, `checkbox.tsx`, `switch.tsx`, `field.tsx`, `card.tsx`, `badge.tsx`, `modal.tsx`, `confirm-dialog.tsx`, `drawer.tsx`, `tabs.tsx`, `pagination.tsx`, `skeleton.tsx`, `empty-state.tsx`, `spinner.tsx`, `stat-card.tsx`, `toast.tsx` (Sonner wrapper).
Every component matches its `DESIGN_SYSTEM.md` spec, accepts `className`, and forwards refs where relevant.

**Domain primitives**
`blood-group-badge.tsx`, `status-badge.tsx`, `urgency-badge.tsx`, `page-header.tsx`, `filter-bar.tsx`.

**Layout**
`public-layout.tsx` (header/footer), `app-layout.tsx` (sidebar + top bar + mobile drawer), `page-header`, `require-auth`, `require-admin` placeholders, `notification-bell` placeholder, `user-menu`.

**Acceptance**
- [ ] `npx tsc --noEmit` clean with no `any` in `src/types`.
- [ ] Every badge renders all enum values without fallback color.
- [ ] Unit tests: error normalizer (string, 422 array, network), `format.ts`, `A+` param encoding.
- [ ] Story-like smoke route renders the full UI kit (temporary page, removed by M8).

---

## M2 — Auth

**Hooks / pages**
- `hooks/useAuth.tsx` — provider state machine `loading | guest | authed`; `login`, `registerSession`, `logout`; boot `GET /user`; subscribe to `auth:unauthorized`; query-cache seeding.
- `hooks/auth/useLogin.ts`, `useRegister.ts`, `useForgotPassword.ts`, `useVerifyResetToken.ts`, `useResetPassword.ts`.
- `pages/auth/login.tsx` — form-encoded login, demo-account helper card, `from` redirect, inline errors.
- `pages/auth/register.tsx` — account fields + optional donor section (blood group, age, gender, location); Zod schema; success → dashboard.
- `pages/auth/forgot-password.tsx` — email → token panel with copy button, 15-minute notice, link to reset.
- `pages/auth/reset-password.tsx` — token (prefilled from query/state), verify, set new password, success → login.
- `lib/auth.ts` — token get/set/clear.
- Guards wired in `app.tsx`; role redirect; admin nav gating.

**Acceptance**
- [ ] Login works with `admin@bloodbridge.com / admin123` and `qa.donor@donorq.dev / Passw0rd123`.
- [ ] Wrong password shows "Failed Authentication" without console errors.
- [ ] Register with blood group lands on dashboard with donor features visible.
- [ ] Register without blood group hides donor features and shows "Become a donor".
- [ ] Forgot-password shows the token inline; unknown email shows the neutral message and no token.
- [ ] Reset-password with a used/expired token shows the 400 message.
- [ ] Manually corrupting the token redirects to `/login` without a page reload.
- [ ] Logout clears session and cache.

---

## M3 — Public surfaces

**Hooks**
`hooks/useDonors.ts` (`useDonorsSearch`, `useDonor`); `hooks/useRequests.ts` (`useOpenRequests`, `useBloodRequest`).

**Pages / components**
- `pages/public/landing.tsx` — hero, pulse motif, live open-request count (degrade gracefully on cold start), how-it-works (3 steps), latest 3 open requests, donor-search CTA, demo note.
- `pages/public/donors.tsx` — filter bar (blood group, location, name, available, verified, date range, sort), URL-synced state, result grid, pagination with `has_next`/`has_prev`, loading/empty/error.
- `pages/public/donor-detail.tsx` — profile, availability, verified badge, stats, donation history, contact actions.
- `pages/public/requests.tsx` — open feed with filters (search, blood group, location, urgency, sort) and pagination; defaults to `sort_by=urgency&sort_order=asc` so emergencies lead; marks the viewer's own requests via `requester_id`.
- `pages/public/request-detail.tsx` — full request, urgency, hospital, contact, accepted donor contact when present, status; donor accept/reject inline when eligible; auth-aware CTA.
- `components/domain/request-card.tsx`, `donor-card.tsx`, `donation-history-list.tsx`, `request-filters.tsx`, `donor-filters.tsx`.

**Acceptance**
- [ ] Searching `A+` returns A+ donors and the network tab shows `blood_group=A%2B`.
- [ ] `available_only` defaults to true; toggling it refetches.
- [ ] Donor with `last_donation_date: "Never"` renders "Never donated" without an invalid date.
- [ ] Open feed shows emergencies first (`sort_by=urgency&sort_order=asc`) and marks own requests using `requester_id`.
- [ ] Open feed shows no `accepted_donor` object; it renders fine with `requester_id`/`accepted_donor_id` rows.
- [ ] Request detail for a missing ID shows a friendly 404 state.
- [ ] All pages usable at 360 px width.

---

## M4 — Requester flows

**Hooks**
`hooks/useRequests.ts` (`useCreateRequest`, `useMyRequests`, `useUpdateRequest`, `useCompleteRequest`, `useCancelRequest`).

**Pages**
- `pages/requests/new.tsx` — create form (patient, blood group, bags, hospital, location, required date with free-text help, contact, urgency switch, notes); success panel shows `notified_donors_count` and links to my requests.
- `pages/requests/my.tsx` — filter bar (`search`, `req_status`, dates, sort), pagination, request cards with status; actions: Edit (pending), Complete, Cancel (both with confirm); accepted donor contact when present; empty state.
- `pages/requests/edit.tsx` — loads request, blocks non-pending with an explanatory panel, blood group shown read-only, partial update; 403 state.
- `pages/dashboard/dashboard.tsx` — greeting, role-aware quick actions, my-request summary counts, donor status card, recent notifications.
- `components/domain/request-actions.tsx`, `request-status-timeline.tsx`.

**Acceptance**
- [ ] Creating an emergency request returns `notified_donors_count` and appears in `/my-requests` first.
- [ ] Edit button is absent unless status is `pending`; direct URL to edit a `donor_accepted` request shows the blocked state.
- [ ] Blood group cannot be edited; request payload omits it.
- [ ] Complete works and updates status to `donation_completed`.
- [ ] Cancel sets `cancelled` and keeps the row.
- [ ] 403 surfaces a toast when editing someone else's request via URL.
- [ ] `req_status` filter (not `status`) is sent.

---

## M5 — Donor flows

**Hooks**
`hooks/useDonors.ts` (`useDonorMe`, `useUpdateDonor`, `useDeleteDonorProfile`, `useBecomeDonor`); `hooks/useRequests.ts` (`useMatchingRequests`, `useAcceptRequest`, `useRejectRequest`).

**Pages**
- `pages/donor/donor-home.tsx` — `GET /donor/me`; on 404 show onboarding hero with "Become a donor"; otherwise stat cards (total donations, bags, last donation), verified badge, availability switch (invalidates `user` + `donor.me`), recent history list, link to matching.
- `pages/donor/donor-profile.tsx` — create/edit form (name, phone, location, blood group required only on create, age, gender, availability), save, delete profile with destructive confirm, post-delete redirect to onboarding.
- `pages/donor/matching.tsx` — list, "near me" location filter switch, emergency-first client sort, accept (confirm explains contact sharing) and decline actions, accepted state, empty state, 404 onboarding prompt.

**Acceptance**
- [ ] A non-donor sees onboarding, not an error.
- [ ] Becoming a donor via `POST /donor/become-donor` unlocks the dashboard immediately (`user` + `donor.me` invalidated).
- [ ] Availability toggle persists and reverts on failure.
- [ ] Matching list excludes own requests and sorts emergency first.
- [ ] Accept shows the success toast and moves the card to accepted; decline restores/keeps it appropriately.
- [ ] Delete profile asks for confirmation, then returns the user to onboarding.
- [ ] `last_donation_date: null` and `"Never"` both render safely.

---

## M6 — Notifications

**Hooks / components**
- `hooks/useNotifications.ts` — query with `refetchInterval: 45_000`, optimistic mark-one and mark-all, unread count selector.
- `components/layout/notification-bell.tsx` — badge, dropdown preview (latest 5), "View all", polling only while authed.
- `pages/notifications/notifications.tsx` — full list, unread styling, type icon, relative time, deep link to `/requests/:id`, mark read on click, "Mark all as read".

**Acceptance**
- [ ] Unread count appears in the bell within one polling interval after a new event.
- [ ] Mark-one updates the badge immediately and survives refetch.
- [ ] Mark-all clears the badge; button disabled while pending.
- [ ] Message newlines render without raw HTML.
- [ ] Deep link opens the correct request.
- [ ] Polling stops when logged out and when the tab is hidden.

---

## M7 — Admin

**Hooks**
`hooks/useAdmin.ts` (`useAdminDashboard`, `useAdminUsers`, user actions, `useVerifyDonor`, `useAdminRequests`, `useAdminSetStatus`, `useAdminDeleteRequest`).

**Charts** (`components/domain/charts.tsx`)
`BloodGroupChart` (grouped bars), `EmergencyDonut`, `LocationBars`, all with text summaries for screen readers.

**Pages**
- `pages/admin/admin-dashboard.tsx` — 8 overview stat cards (including emergency share), three charts, refresh button, skeleton grid.
- `pages/admin/admin-users.tsx` — filters (role, name, active), sort, pagination, table, row actions with confirmations; guardrails: disable deactivate/delete/promote for admins, disable demote for self; 400 toasts.
- `pages/admin/admin-donors.tsx` — public donor search (`available_only=false`, `page_size=100`), verify toggle per row, verified chip, empty/error states.
- `pages/admin/admin-requests.tsx` — plain-array load, status/urgency filters, client search, local pagination 20/page, status dropdown action, delete with confirm.

**Acceptance**
- [ ] Admin routes blocked for `qa.donor@donorq.dev` (redirect + toast).
- [ ] All 8 blood groups appear in the distribution chart with `0` where absent.
- [ ] User actions update the row and preserve filters.
- [ ] Cannot deactivate/delete an admin or demote self; the control is disabled and a forced request shows the server message.
- [ ] Verify donor flips the chip and persists after refetch.
- [ ] Admin request status change reflects everywhere (open feed/detail) after invalidation.
- [ ] Admin request delete confirms and removes the row.

---

## M8 — Polish and verification

- Responsive pass at 360 / 390 / 768 / 1024 / 1440 px on every page: no horizontal scroll, drawer nav, filters sheet, tables→cards, bottom-sheet modals, sticky primary actions.
- Loading skeletons for every async surface; no layout shift when data arrives.
- Empty states for every list; error states with retry for every query.
- Cold-start banner exercised by forcing a long delay/503 (throttle or offline).
- Accessibility: keyboard-only pass, focus order, modal traps, contrast, labels, chart summaries.
- Copy review against `DESIGN_SYSTEM.md` §11.
- Confirm no temporary showcase route or unused primitives remain.
- Final `npm run typecheck && npm run lint && npm run build && npm run test`.
- Update docs if any behavior changed during implementation.

---

## 9. Endpoint coverage checklist

- [x] 1 `POST /auth/register`
- [x] 2 `POST /auth/login`
- [x] 3 `POST /auth/forgot-password`
- [x] 4 `POST /auth/verify-reset-token`
- [x] 5 `POST /auth/reset-password`
- [x] 6 `GET /user`
- [x] 7 `GET /donor/me`
- [x] 8 `PUT /donor/me`
- [x] 9 `DELETE /donor/delete-profile`
- [x] 10 `POST /donor/become-donor`
- [ ] 11 `POST /donor/register` — intentionally unused
- [x] 12 `GET /donor/matching-requests`
- [x] 13 `PUT /donor/requests/{id}/accept`
- [x] 14 `PUT /donor/requests/{id}/reject`
- [x] 15 `GET /donors/search`
- [x] 16 `GET /donors/{id}`
- [x] 17 `POST /blood-request`
- [x] 18 `GET /blood-request/my`
- [x] 19 `GET /blood-request/open`
- [x] 20 `GET /blood-request/{id}`
- [x] 21 `PUT /blood-request/{id}`
- [x] 22 `PUT /blood-request/{id}/complete`
- [x] 23 `DELETE /blood-request/{id}`
- [x] 24 `GET /notifications`
- [x] 25 `PUT /notifications/{id}/read`
- [x] 26 `PUT /notifications/read-all`
- [x] 27 `GET /admin/dashboard`
- [x] 28 `GET /admin/users`
- [x] 29 `PUT /admin/users/{id}/toggle-active`
- [x] 30 `DELETE /admin/users/{id}`
- [x] 31 `PUT /admin/users/{id}/promote-admin`
- [x] 32 `PUT /admin/users/{id}/demote-admin`
- [x] 33 `PUT /admin/donors/{id}/verify`
- [x] 34 `GET /admin/requests/all`
- [x] 35 `PUT /admin/requests/{id}/status`
- [x] 36 `DELETE /admin/requests/{id}`

---

## 10. Verification gate (every milestone)

```bash
npm run typecheck
npm run lint
npm run build
npm run test
```

Plus a live smoke test of the milestone's screens with the demo accounts below. The backend may take 30–60 s to wake; wait for the wake banner to clear before filing a bug.

**Responsive gate (every milestone).** Before a milestone is accepted, open every new or changed screen at **360 / 768 / 1024 / 1440 px** and confirm:

- [ ] No horizontal page scroll at any width.
- [ ] Navigation collapses to a drawer below 1024 px and every primary action is reachable.
- [ ] Filters collapse to a sheet and tables become labelled cards below 768 px.
- [ ] Modals become bottom sheets below 640 px.
- [ ] Tap targets ≥ 44 px; no hover-only affordances.
- [ ] No overlapping or clipped text at 320 px and 200% zoom.

| Role | Login | Password |
|---|---|---|
| Admin | `admin@bloodbridge.com` or `admin` | `admin123` |
| QA donor | `qa.donor@donorq.dev` | `Passw0rd123` |

The PDF's demo donors return 401; run `npm run seed:qa` to create the QA donor and disposable requests. Request IDs are assigned by the backend, so use the UI rather than hard-coded IDs.

---

## 11. Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| Render cold start / 503 | Blank pages, false bugs | 75 s timeout, wake banner, GET retry, skeletons, local backend option |
| Login form-encoding mistake | Auth never works | Dedicated `login` request path + unit test |
| `+` not encoded | Blood-group filters fail silently | Axios params only; unit test asserts `A%2B` |
| 422 vs string errors | Broken form feedback | Single normalizer; test both shapes |
| Open feed default order is normal-first | Emergencies buried | Request `sort_order=asc` (verified live); matching list sorted client-side |
| Request rows have two shapes | Table/card rendering breaks | Separate `BloodRequest` (with `accepted_donor`) and `OpenBloodRequest`/`AdminRequest` (raw ids) types |
| Status actions offered when invalid | 400s and confusion | UI gating by status + server error toast |
| Public PII exposure | Privacy concern | Contact actions only, no bulk export, no scraping aids |
| Token in localStorage | XSS risk | No raw HTML, no third-party scripts, documented trade-off |
| Polling duplicates | Rate-limit noise | One notifications query, 45 s, query dedupe, background disabled |
| Scope creep (dark mode, charts lib, state manager) | Delay | Explicitly out of scope in v1 |

---

## 12. Definition of done (whole project)

- All 35 usable endpoints exercised from the UI; `POST /donor/register` documented as unused.
- Every screen has loading, empty, error, and unauthenticated states.
- Responsive at 360 / 768 / 1024 / 1440 px on every screen: no horizontal page scroll, mobile nav/drawer, filters sheet, table→card fallbacks, bottom-sheet modals, sticky primary actions; keyboard navigable; contrast and labels verified.
- Typecheck, lint, build, and tests green.
- Docs (`AGENTS.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `DESIGN_SYSTEM.md`) match the shipped code.

---

## 13. Verification log — 2026-12-08

Browser smoke tests against the live API with the admin and QA donor accounts:

- Auth: admin + QA donor login, logout, role redirect, wrong password ("Failed Authentication"), register with a donor profile, forgot → verify → reset, token shown inline.
- Public: landing live counts and emergency-first preview; donor search filtered by `O+` with URL `blood_group=O%2B`; donor profile with history; open feed with own-request marker; request detail.
- Requester: create request with success/notified count, edit with locked blood group, cancel to `cancelled`, complete to `donation_completed`.
- Donor: onboarding after profile deletion, availability on/off, matching accept, withdraw acceptance, profile create/update/delete.
- Notifications: unread badge, mark one read, mark all read, deep link to the request, completion notification.
- Admin: dashboard charts, user activate/deactivate, promote/demote, delete user, verify/unverify donor, status change, delete request.
- Responsive: `scrollWidth === innerWidth` at 360, 768, 1024, and 1440 px; mobile filter sheet and drawer navigation opened.
- Dev-only demo panel appears under `NODE_ENV=development` and is absent from the production bundle.

Not replayed (kept as regression checks): direct-URL 403 on edit, used/expired reset token in the UI, 320 px / 200% zoom, and polling behavior while the tab is hidden.
