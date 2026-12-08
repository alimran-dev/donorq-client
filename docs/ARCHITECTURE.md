# DonorQ — Architecture

Companion documents: [`API_CONTRACT.md`](API_CONTRACT.md) · [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) · [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) · [`../AGENTS.md`](../AGENTS.md)

---

## 1. Principles

1. **Server state is not app state.** TanStack Query owns everything fetched from the API. No `useEffect` fetching, no duplicated loading flags.
2. **One direction of data flow.** `types → api client → query hooks → pages/components`. Components never reach past hooks.
3. **The API contract is law.** Every field name, enum, and limit comes from `API_CONTRACT.md`. Missing capability → visible limitation, not invention.
4. **Design tokens are law.** No raw hex, arbitrary radius, or one-off shadow in component files.
5. **Progressive disclosure.** Lists show the decision-critical facts; detail pages hold the rest. Mobile is a first-class layout, not a shrink.
6. **Graceful degradation.** Every screen has explicit loading, empty, error, and unauthenticated states — including a cold-start state.

---

## 2. Stack and rationale

| Layer | Choice | Why |
|---|---|---|
| Build | Vite + React 19 + TypeScript strict | Fast dev loop, typed API surface |
| Styling | Tailwind v4 + CSS variables (`@theme`) | Utility speed with a real design-token layer |
| Routing | React Router v7 (`BrowserRouter`) | Layout routes, guards, deep links for notifications |
| Server state | TanStack Query v5 | Caching, polling, invalidation, retry policy in one place |
| HTTP | Axios | Interceptors for auth, error normalization, wake detection |
| Forms | React Hook Form + Zod | Schema-per-form mirrors the API request types |
| Feedback | Sonner | Accessible toasts with minimal API |
| Icons | Lucide | Consistent 1.5 px stroke icon set |
| Charts | Custom SVG/CSS | Exact palette control, zero chart-library weight |
| Tests | Vitest + RTL | Pure logic and critical flows, not snapshot noise |

No Redux/Zustand: the only global client state is auth (`AuthProvider`) and the wake banner, both small contexts.

---

## 3. Runtime topology

```
Browser (SPA)
  │
  ├─ AuthProvider ── token (localStorage) ── GET /user
  ├─ QueryClient ── hooks ── Axios instance ── HTTPS ── Blood Donation API v2.0.0
  │                                │
  │                                └─ interceptors: Bearer, 401 event, wake detection, ApiError
  └─ Router ── layouts + guards ── pages
```

Backend is stateless JWT (24 h). There is no refresh token, no websocket, no server-side session. Notifications are polled.

---

## 4. Folder responsibilities

```
src/
  main.tsx            Mount React; wrap in QueryClientProvider, BrowserRouter,
                      AuthProvider, Toaster. Nothing else.
  app.tsx             <Routes> only. Lazy page imports, layout nesting, guards.
  styles/
    tokens.css        @theme variables: color, font, radius, shadow, spacing.
    globals.css       Reset, body, focus-visible, selection, scrollbar, reduced motion.
  lib/
    env.ts            Read/validate VITE_API_BASE_URL, VITE_API_TIMEOUT_MS.
    api.ts            axios.create(baseURL, timeout). Request interceptor adds Bearer.
                      Response interceptor normalizes errors and emits:
                        auth:unauthorized (401)
                        server:waking / server:awake (503, timeout, slow request)
    errors.ts         ApiError { status, message, fieldErrors, raw }.
                      toApiError(unknown) handles detail:string | detail:array.
    queryClient.ts    QueryClient with retry/stale defaults (§7).
    queryKeys.ts      Typed key factories (§8).
    format.ts         formatDate, formatDateTime, formatRelative, formatLastDonation,
                      pluralize, initials.
    cn.ts             clsx + tailwind-merge.
  types/api.ts        Every enum, request body, response envelope, param object.
  config/
    constants.ts      BLOOD_GROUPS, REQUEST_STATUSES, URGENCIES, LABELS, SORT_OPTIONS,
                      PAGE_SIZE limits — all `satisfies` typed.
  hooks/
    useAuth.tsx       Context: user, token, status, startSession, logout.
    useAuthMutations.ts  login, register, forgot/verify/reset password.
    useUser.ts        fetchUser() used by AuthProvider and the login flow.
    useServerWake.ts  Subscribe to server:waking / server:awake events.
    useNotifications.ts  Query + polling + mark-read mutations + unread count.
    useDonors.ts      useDonorsSearch, useDonor, useDonorMe, useUpdateDonor,
                      useDeleteDonorProfile, useBecomeDonor
    useRequests.ts    useOpenRequests, useMyRequests, useBloodRequest, useCreateRequest,
                      useUpdateRequest, useCompleteRequest, useCancelRequest,
                      useMatchingRequests, useAcceptRequest, useRejectRequest
    useAdmin.ts       useAdminDashboard, useAdminUsers, user actions, useVerifyDonor,
                      useAdminRequests, useAdminSetStatus, useAdminDeleteRequest
  components/
    ui/               Presentational primitives only; no API imports.
    layout/           public-header, public-footer, app-layout, page-header, logo,
                      notification-bell, require-auth, server-wake-banner.
    domain/           Components that know DonorQ concepts but not the network:
                      badges (blood group, status, urgency, verified), request-card,
                      donor-card, donation-history, request-form, filters, query-error,
                      charts (custom SVG/CSS).
  pages/              Route-level composition; the only place multiple hooks meet.
```

**Dependency rule:** `pages → hooks/domain → lib/types`. `ui` imports nothing from `hooks` or `pages`. A `domain` component may import hooks only for mutations triggered by that component (e.g. `AvailabilityToggle`); it must never fetch lists.

---

## 5. Routing

All routes are lazy-loaded. Two layouts: `PublicLayout` (public pages) and `AppLayout` (authenticated shell). The admin area reuses `AppLayout` behind `RequireAdmin`; the admin nav group appears only for `role === 'admin'`.

| Path | Page | Access | Layout |
|---|---|---|---|
| `/` | Landing | public | Public |
| `/login` | Login | public (redirect if authenticated) | Public |
| `/register` | Register | public (redirect if authenticated) | Public |
| `/forgot-password` | Request reset token | public | Public |
| `/reset-password` | Verify + reset | public | Public |
| `/donors` | Donor search | public | Public |
| `/donors/:donorId` | Donor profile | public | Public |
| `/requests` | Open requests | public | Public |
| `/requests/:requestId` | Request detail | public | Public |
| `/dashboard` | User dashboard | auth | App |
| `/requests/new` | Create request | auth | App |
| `/my-requests` | My requests | auth | App |
| `/my-requests/:id/edit` | Edit request | auth | App |
| `/profile` | Account profile | auth | App |
| `/notifications` | Notifications | auth | App |
| `/donor` | Donor dashboard / onboarding | auth | App |
| `/donor/profile` | Donor profile settings | auth | App |
| `/donor/matching` | Matching requests | auth | App |
| `/admin` | Admin dashboard | admin | App (admin nav) |
| `/admin/users` | User management | admin | App (admin nav) |
| `/admin/donors` | Donor verification | admin | App (admin nav) |
| `/admin/requests` | All requests | admin | App (admin nav) |
| `*` | Not found | public | Public |

### Guards

- `RequireAuth` — if `status === 'loading'` render full-page skeleton; if unauthenticated, `<Navigate to="/login" state={{ from: location }} replace />`.
- `RequireAdmin` — `RequireAuth` + `user.role === 'admin'`; otherwise `<Navigate to="/dashboard" replace />` plus a permission toast.
- `RedirectIfAuthed` — login/register redirect authenticated users by role.
- Post-login destination: `state.from?.pathname ?? (role === 'admin' ? '/admin' : '/dashboard')`.
- Notification `request_id` deep-links to `/requests/:id`.

---

## 6. Auth and session lifecycle

```
App boot
  ├─ token in localStorage?
  │    ├─ no  → status = guest
  │    └─ yes → GET /user
  │              ├─ 200 → user set, status = authed
  │              └─ 401/404 → clear token, status = guest
  └─ render routes
```

- **Login:** `POST /auth/login` with `URLSearchParams({ username, password })` and `Content-Type: application/x-www-form-urlencoded`. Store `access_token` under `donorq.token`. Then `GET /user`, seed cache `['user']`, navigate by role.
- **Register:** `POST /auth/register` (JSON). Response contains `access_token` and enough profile data to seed `['user']`; still revalidate `['user']` in the background. If `blood_group` was sent, donor features unlock (`can_donate: true`).
- **Logout:** remove token, `queryClient.clear()`, navigate `/`.
- **401 during a session:** the Axios interceptor clears the token and dispatches `auth:unauthorized`; `AuthProvider` sets guest state; guards redirect. No `window.location` reload.
- **403:** do not log out; toast "You don't have permission for that."
- **Token lifetime:** 24 h; no refresh. Expiry surfaces as 401 and follows the same path.
- **Storage:** only the token. Never store user profiles, donor data, or notifications in `localStorage`.

Security note: `localStorage` is what the backend's integration guide specifies; it is XSS-readable. Mitigations: no `dangerouslySetInnerHTML`, no third-party scripts, strict escaping, CSP-ready markup. Documented trade-off, not an oversight.

---

## 7. QueryClient policy

```ts
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => {
        const status = error instanceof ApiError ? error.status : 0;
        if (status >= 400 && status < 500) return false; // never retry client errors
        return failureCount < 2;                          // retry network / 5xx / 503
      },
    },
    mutations: { retry: false },
  },
});
```

| Data | staleTime | Polling |
|---|---|---|
| Notifications | 0 | `refetchInterval: 45_000`, `refetchIntervalInBackground: false` |
| Lists (donors, requests, users) | 30 s | on focus |
| Request/donor detail | 60 s | manual invalidate |
| `GET /user` | 5 min | revalidate on focus |
| Admin dashboard | 60 s | manual refresh button |
| Static config | Infinity | — |

---

## 8. Query keys and invalidation

`src/lib/queryKeys.ts` is the only place keys are constructed.

```ts
export const qk = {
  user: ['user'] as const,

  donors: {
    all: ['donors'] as const,
    search: (p: DonorSearchParams) => ['donors', 'search', p] as const,
    detail: (id: number) => ['donors', 'detail', id] as const,
  },

  donor: {
    me: ['donor', 'me'] as const,
    matching: (filterByLocation: boolean) =>
      ['donor', 'matching', { filterByLocation }] as const,
  },

  requests: {
    all: ['requests'] as const,
    openAll: ['requests', 'open'] as const,
    myAll: ['requests', 'my'] as const,
    open: (p: OpenRequestsParams) => ['requests', 'open', p] as const,
    my: (p: MyRequestsParams) => ['requests', 'my', p] as const,
    detail: (id: number) => ['requests', 'detail', id] as const,
  },

  notifications: ['notifications'] as const,

  admin: {
    dashboard: ['admin', 'dashboard'] as const,
    usersAll: ['admin', 'users'] as const,
    requestsAll: ['admin', 'requests'] as const,
    users: (p: AdminUsersParams) => ['admin', 'users', p] as const,
    requests: (p: AdminRequestFilters) => ['admin', 'requests', p] as const,
  },
};
```

| Mutation | Invalidate |
|---|---|
| register | `user` |
| update donor / become donor / delete profile | `user`, `donor.me`, `donors.all` |
| accept / reject request | `donor.matching`, `requests.detail(id)`, `requests.my`, `notifications` |
| create request | `requests.my`, `requests.open`, `notifications` |
| update request | `requests.detail(id)`, `requests.my`, `requests.open` |
| complete / cancel request | `requests.detail(id)`, `requests.my`, `requests.open`, `donor.me`, `donors.all`, `notifications` |
| mark read / read all | `notifications` (optimistic update) |
| admin user actions | `admin.users`, `admin.dashboard` |
| verify donor | `donors.all`, `donors.detail(id)` |
| admin status change / delete request | `admin.requests`, `admin.dashboard`, `requests.open`, `requests.detail(id)` |

Do not invalidate the whole cache. If a mutation affects something not listed, update this table first.

---

## 9. Error model

`lib/errors.ts` exports one class:

```ts
class ApiError extends Error {
  status: number;                       // 0 for network/timeout
  fieldErrors: Record<string, string>;  // flattened from 422 detail[].loc
  raw: unknown;
  get isNetworkError(): boolean;
  get isUnauthorized(): boolean;
  get isForbidden(): boolean;
  get isValidation(): boolean;
}
```

Normalization rules:

- `400/401/403/404/500` → `detail` is a string message.
- `422` → `detail` is `{ loc: (string|number)[], msg, type }[]`; map the first non-`body`/`query` segment to a field name, keep the first message per field, and join the rest into `message`.
- Network error / timeout → `status: 0`, message "Can't reach the server. It may be waking up."
- `503` → status 503, triggers the wake banner.

UI contract: every mutation hook surfaces `ApiError`; forms call `setError(field, { message })` for known fields, everything else becomes a toast. Never render a raw Axios error object.

---

## 10. Cold start strategy

- Axios `timeout: 75_000` (env-overridable).
- A request that hasn't resolved after **3 s** emits `server:waking`.
- `server:awake` fires on any success, or after a terminal failure, clearing the banner.
- The banner is global, sticky under the header: "Waking the server… free tier can take up to a minute." with an indeterminate progress bar and a **Retry** button that refetches active queries.
- `GET` requests retry twice on network/503; `POST`/`PUT`/`DELETE` never auto-retry.
- Pages still render skeletons while the banner shows. No empty white screens.

---

## 11. Pagination, filtering, sorting

- All list pages hold filter state in the URL (`useSearchParams`) so views are shareable and back/forward works.
- Response `pagination` drives the `<Pagination>` primitive. Donor search additionally uses `has_next`/`has_prev`.
- Changing any filter resets `page` to 1.
- Page sizes: donors 10/25/50/100; my requests 10/25/50; open requests 10/25/50; admin users 20/50/100.
- Filter values are passed as an object to the hook; Axios serializes them. Never concatenate query strings.
- Empty filter values are omitted from the params object, not sent as `""`.
- Admin requests are unpaginated: client-side search, filter, and local pagination (20/page) over the array.

---

## 12. Environment and configuration

```ts
// src/config/env.ts
const raw = import.meta.env.VITE_API_BASE_URL;
export const API_BASE_URL = (raw ?? 'https://blood-donation-api-o5sp.onrender.com')
  .replace(/\/+$/, '');
export const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 75_000);
```

`constants.ts` owns labels and option lists (blood groups, statuses, urgency, sort options, page sizes). Labels are display strings; values are the API's exact strings. No component defines its own enum copy.

---

## 13. Accessibility and responsiveness

- `<html lang="en">`, skip link to main content, one `<h1>` per page.
- Focus-visible ring: 2 px `--primary` offset 2 px, on every interactive element.
- Touch targets ≥ 44 × 44 px; icon-only buttons have `aria-label`.
- Forms: visible `<label>`, `aria-describedby` error text, `aria-invalid`, error announced via `role="alert"`.
- Modals: focus trap, Escape to close, `aria-modal`, labelled by title, restore focus on close.
- Live regions for toast and notification count changes.
- Respect `prefers-reduced-motion`; no motion required to understand state.
- **Responsive is a release requirement, not polish.** Minimum supported width is **360 px**; the page must never scroll horizontally. Every milestone is checked at **360 / 768 / 1024 / 1440 px** before it passes.
- Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280`. Sidebar becomes a drawer below `lg`; filters collapse into a sheet and tables become labelled cards below `md`; modals become bottom sheets below `sm`.
- Mobile keeps every primary action visible: sticky bottom action on detail/create pages, full-width submit buttons, icon buttons with 44 px hit areas. No affordance is hover-only.
- Containers use `max-w-*` and `min-w-0`; fixed pixel widths, clipped actions, and overlapping text are defects. Test 320 px and 200% zoom as stress cases.

---

## 14. Testing strategy

| Layer | Tests |
|---|---|
| `lib/errors.ts` | string detail, 422 array, flattening, network error |
| `lib/format.ts` | ISO formatting, `"Never"`, relative time, phone |
| `lib/api.ts` | form-encoded login body, `A+` param encoding, 401 event |
| `config/constants.ts` | every blood group has a label; status maps complete |
| Domain components | `StatusBadge` maps all 6 statuses; `UrgencyBadge` emergency state |
| Auth | guard renders redirect when guest; admin guard blocks non-admin |

Manual smoke per milestone (see `IMPLEMENTATION_PLAN.md`) is mandatory; tests do not replace exercising the live API.

---

## 15. Extension recipes

### New endpoint
`types/api.ts` → `queryKeys.ts` → hook → page → update `API_CONTRACT.md` matrix.

### New page
`pages/<area>/<name>.tsx` → lazy route in `app.tsx` with guard/layout → nav entry → route table in this document → loading/empty/error/mobile states.

### New mutation
Hook owns request + invalidation + toast contract; disable trigger while pending; destructive actions use `ConfirmDialog`; add the row to §8.

### New filter
Add to the relevant `*Params` type, hook param serialization, URL search-param parsing, filter UI, and the constants file if it introduces options. Reset page to 1.

---

## 16. Known constraints (documented, not bugs)

1. No user-update endpoint: non-donors cannot edit name/phone/location. UI shows read-only fields + a "Become a donor to edit" path.
2. No admin donor list: `/admin/donors` uses public donor search with `available_only=false`. Verification still uses the admin endpoint.
3. No email/SMS: password reset tokens are displayed inline with a copy button and 15-minute warning.
4. No push: 45 s polling only; unread badge may lag by one interval.
5. Public donor search returns phone/email: shown as individual contact actions, no bulk export.
6. Admin requests endpoint is unpaginated and returns raw DB fields: client-side paging only.
7. `POST /donor/register` intentionally unused; `/auth/register` covers the flow.
