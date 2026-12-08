# AGENTS.md — DonorQ Operating Manual

This file is the contract for any AI agent or developer working in this repository. Read it fully before changing code. If a change contradicts this document, update the document in the same change — never let docs and code drift.

---

## 1. What this project is

DonorQ is a React SPA for the **Blood Donation Platform API v2.0.0** at `https://blood-donation-api-o5sp.onrender.com`. It connects people who need blood with donors, and includes an admin area.

**Status:** implemented. `src/` contains the full SPA; every usable endpoint is wired. Use this document and the linked docs to extend it without regressions.

**Backend data is ephemeral.** The free Render instance keeps the admin account but can lose other users/requests on restart. Run `npm run seed:qa` to recreate the QA donor and disposable requests.

**Read before working:**

1. `README.md` — orientation
2. `docs/ARCHITECTURE.md` — structure, routing, data flow
3. `docs/API_CONTRACT.md` — every endpoint and exact type
4. `docs/DESIGN_SYSTEM.md` — visual rules
5. `docs/IMPLEMENTATION_PLAN.md` — build order, acceptance criteria, current status

---

## 2. Non-negotiable rules

1. **Never invent API behavior.** Only the 36 endpoints in `docs/API_CONTRACT.md` exist. If a needed capability is missing, surface the limitation in the UI and document it — do not fake an endpoint.
2. **Types are the single source of truth.** All request/response shapes live in `src/types/api.ts`, copied from `docs/API_CONTRACT.md`. No `any`, no `as unknown as`, no duplicated inline shapes.
3. **Components never call Axios.** Every request goes through a typed hook in `src/hooks/`. Fetching inside a component is a review blocker.
4. **All styling uses design tokens.** Never hard-code a hex value in a component. Colors, radii, and shadows come from `src/styles/tokens.css` (Tailwind `@theme`). See §8.
5. **Update docs with code.** New endpoint usage, new route, new component pattern, or changed behavior → update the relevant doc in the same change.
6. **No dead code.** Do not scaffold unused abstractions, backwards-compatibility shims, or endpoints the UI does not use (`POST /donor/register` is deliberately unused).
7. **Keep the build green.** `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test` must pass for any change.
8. **Responsive is mandatory.** Minimum width 360 px, no horizontal page scroll, drawer nav below `lg`, filters sheet and tables→cards below `md`, bottom-sheet modals below `sm`. A screen is not done until it works at 360 / 768 / 1024 / 1440 px — responsiveness is never deferred to polish.

---

## 3. Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (run once) |
| `npm run test:watch` | Vitest watch mode |
| `npm run seed:qa` | Recreate the QA donor + disposable requests (idempotent) |
| `npm run format` | Prettier write |

**Definition of done for any code change:** `npm run typecheck` + `npm run lint` + `npm run build` + `npm run test` all pass, and the affected screen was exercised against the live API.

---

## 4. Project map

```
src/
  main.tsx                  Providers only: QueryClient, Router, AuthProvider, Toaster
  app.tsx                   Route table only — no business logic
  styles/
    tokens.css              Palette, type, radii, shadows as @theme variables
    globals.css             Base reset, focus-visible ring, scrollbars, motion
  lib/
    api.ts                  Axios instance, interceptors, wake detection
    queryClient.ts          Retry/stale defaults
    queryKeys.ts            Every query key in one place
    errors.ts               ApiError normalization (string detail vs 422 array)
    format.ts               Date/time, "Never", phone, pluralization
    cn.ts                   clsx + tailwind-merge helper
  types/api.ts              Every API interface and enum
  config/
    env.ts                  VITE_API_BASE_URL, timeout
    constants.ts            Blood groups, statuses, urgency, labels, sort options
  hooks/
    useAuth.tsx             AuthProvider + session
    useAuthMutations.ts     Login/register/forgot/verify/reset mutations
    useUser.ts              fetchUser() helper
    useServerWake.ts        Cold-start banner state
    useNotifications.ts     Polling, unread count, read mutations
    useDonors.ts            Donor + donor-search hooks
    useRequests.ts          Blood-request + matching hooks
    useAdmin.ts             Admin hooks
  components/
    ui/                     Generic primitives (Button, Input, Card, Badge, Modal, …)
    layout/                 Shells, headers, guards, navigation, notification bell
    domain/                 DonorQ-specific components (RequestCard, StatusBadge, charts)
  pages/
    public/ auth/ dashboard/ requests/ donor/ notifications/ admin/
```

Full responsibilities and the route table: `docs/ARCHITECTURE.md`.

---

## 5. Coding conventions

- **TypeScript strict.** Prefer `interface` for API shapes, `type` for unions/aliases. Use `satisfies` for constant maps.
- **Imports** use the `@/` alias for `src/` (configure in `vite.config.ts` and `tsconfig.json`).
- **Naming:** components `PascalCase.tsx`; hooks `useThing.ts`; everything else `kebab-case.ts`. Query hooks are named `use<Resource><Action>`.
- **One hook per file** when the file is non-trivial; related query hooks may share a feature file (e.g. `useDonors.ts`), and a folder is fine once a feature outgrows one file.
- **Props:** explicit exported `interface XProps`; children typed `ReactNode`.
- **Async UI:** TanStack Query `isPending` / `isError` / `error`; never duplicate `loading`/`error` state that Query already owns. Form submissions use mutation `isPending`.
- **Errors:** catch `ApiError` only. Map `fieldErrors` into React Hook Form via `setError`. Show a toast for non-field errors with the server's `detail`.
- **Forms:** React Hook Form + a Zod schema per form. Schemas mirror the request types; do not validate against inferred shapes by hand.
- **Dates:** store ISO strings from the API as-is; format at render via `lib/format.ts` (`Intl.DateTimeFormat`). Do not add a date library.
- **Nullability:** `last_donation_date` may be the literal string `"Never"`; `required_date` is free text ("Immediately"); `accepted_donor` is `null` until accepted. Handle all three explicitly.
- **No comments that restate code.** Comment only non-obvious API constraints (e.g. why login is form-encoded).

---

## 6. API rules that must be encoded

1. **Login is form-encoded** (`application/x-www-form-urlencoded`, field `username`). Every other write is JSON.
2. **Blood-group `+` must be URL-encoded.** Always pass params through Axios `params` or `URLSearchParams`; never build query strings by concatenation.
3. **Error bodies differ:** `detail` is a **string** for 4xx/5xx, but an **array** of `{ loc, msg, type }` for 422. Normalize both in `lib/errors.ts`.
4. **Some endpoints return plain arrays:** `GET /donor/matching-requests`, `GET /admin/requests/all`. Everything else is wrapped.
5. **Auth failures:** 401 → clear token, emit `auth:unauthorized`, redirect to `/login` via router state (no `window.location` reload). 403 → permission toast.
6. **Cold start:** Axios timeout 75 s. If a request exceeds ~3 s or returns `503`/network error, show the global "Waking the server…" banner with a retry. Retry `GET`s on 503/network; never retry `POST` automatically.
7. **Pagination limits:** donors 100, my/open requests 50, admin users 100 per page. Admin requests are not paginated.
8. **Status actions are conditional:** edit only while `pending`; edit cannot change `blood_group`; accept rejects own/finalized requests; final states hide edit/complete/cancel.
9. **No `PUT /user` exists.** Name/phone/location are only editable through `PUT /donor/me`. Non-donors see read-only account info.
10. **Admin guardrails:** cannot deactivate/delete an admin, promote an existing admin, or demote self. Disable those controls proactively and still handle server `400`.
11. **No email/SMS service.** Forgot-password returns the reset token in the response; display it inline with a copy button and 15-minute notice.
12. **No push/websockets.** Poll `GET /notifications` every 45 s while authenticated and the tab is visible.

Canonical details: `docs/API_CONTRACT.md`.

---

## 7. Adding things (recipes)

### Add a new endpoint integration

1. Add/adjust interfaces in `src/types/api.ts` (copy from `docs/API_CONTRACT.md`).
2. Add the query key to `src/lib/queryKeys.ts`.
3. Write the hook under `src/hooks/` (a feature file such as `useDonors.ts`, or a feature folder if it grows).
4. Consume the hook in the page/component; render loading, empty, and error states.
5. Add the endpoint to the matrix in `docs/API_CONTRACT.md` (hook + screen).
6. Verify with `npm run typecheck && npm run lint && npm run build`.

### Add a page

1. Create `src/pages/<area>/<name>.tsx`.
2. Add a lazy route in `src/app.tsx` with the right guard (`RequireAuth` / `RequireAdmin`) and layout.
3. Add navigation entry if it is a primary destination.
4. Update the route table in `docs/ARCHITECTURE.md`.
5. Include: page header, loading skeleton, empty state, error state, and verified layouts at 360 / 768 / 1024 / 1440 px (no horizontal scroll, mobile nav/drawer, sticky primary action where relevant).

### Add a UI primitive

1. Only add to `components/ui/` if it is reused in **two or more** places; otherwise keep it local.
2. Style exclusively with tokens and `cn()`.
3. Cover states: default, hover, focus-visible, active, disabled, loading, error (where relevant).
4. Add it to the component inventory in `docs/DESIGN_SYSTEM.md`.

### Add a mutation

1. Hook owns the request, cache invalidation, and success/error messaging contract.
2. Invalidate the minimal correct keys (see the invalidation map in `docs/ARCHITECTURE.md`).
3. Disable the trigger while pending; confirm destructive actions with `ConfirmDialog`.

---

## 8. Design rules (short version)

- Palette: warm ivory background, white surfaces, charcoal ink, **one** deep-crimson accent. No pure black, no pure red, no large saturated blocks.
- Typography: **Instrument Serif** for display, **Inter** for UI. 15 px body, 1.6 line-height.
- Radii: inputs 12 px, cards 20 px, pills full. Borders 1 px `--line`; shadows only on overlays.
- Status colors and badges are fixed by `docs/DESIGN_SYSTEM.md`; never improvise a new status color.
- Every interactive element: visible `focus-visible` ring, ≥44 px touch target, accessible name.
- Support `prefers-reduced-motion`; animate opacity/transform only, 150–200 ms.
- Layout: max-w 1120 px public content, 248 px sidebar in the app shell, tables collapse to cards under 768 px.
- Responsive is mandatory: 360 px minimum, no horizontal page scroll, every primary action reachable on mobile, tap targets ≥44 px. Test 360 / 768 / 1024 / 1440 px per screen. See `docs/DESIGN_SYSTEM.md` §7.

Full specification: `docs/DESIGN_SYSTEM.md`.

---

## 9. Do not

- Do not add a chart library, date library, or state manager — the chosen stack is sufficient.
- Do not use `window.location.href` for auth redirects inside the SPA.
- Do not store anything except the access token in `localStorage`.
- Do not render raw HTML from notification messages; render newlines as `<br />` / `whitespace-pre-line`.
- Do not expose bulk donor contact data in a copyable table export.
- Do not add dark mode in v1 (tokens are structured for a later swap).
- Do not use placeholder-only inputs or icon-only buttons without `aria-label`.
- Do not silently swallow API errors.

---

## 10. Demo and verification

| Role | Login | Password |
|---|---|---|
| Admin | `admin@bloodbridge.com` (or `admin`) | `admin123` |
| QA donor | `qa.donor@donorq.dev` | `Passw0rd123` |

The PDF's donor demo accounts are stale (401); the QA donor is the working donor account. If it is missing after a backend restart, run `npm run seed:qa`. See `docs/API_CONTRACT.md` §14.

Smoke-test checklist per milestone lives in `docs/IMPLEMENTATION_PLAN.md`. The backend may take 30–60 s to wake; wait for the banner to clear before treating a failure as a bug.
