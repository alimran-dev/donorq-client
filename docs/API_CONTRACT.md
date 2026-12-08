# DonorQ — API Contract

**Backend:** Blood Donation Platform API **v2.0.0** · Last updated November 23, 2026
**Source:** `docs/API_Documentation.pdf`
**Live:** `https://blood-donation-api-o5sp.onrender.com` · **Local:** `http://localhost:8000`

This document is the single source of truth for every network shape in DonorQ. `src/types/api.ts` must be a verbatim copy of §11. If the backend changes, update this file first, then the types, then the hooks — in that order.

---

## 1. Base configuration

| Item | Value |
|---|---|
| Protocol | HTTPS |
| Content type | JSON — **except `POST /auth/login`, which is form-encoded** |
| Auth header | `Authorization: Bearer <access_token>` |
| Token lifetime | 24 hours (1440 minutes) |
| CORS | Enabled for all origins |
| Swagger UI | `/docs` |
| ReDoc | `/redoc` |
| OpenAPI JSON | `/openapi.json` |
| Cold start | Free Render tier; first request after idle may take 30–60 s or return `503` |

---

## 2. Global conventions

### 2.1 Errors

Every error body has a `detail` field.

```json
{ "detail": "Blood request not found" }
```

Validation errors (`422`) use an array:

```json
{
  "detail": [
    { "loc": ["body", "email"], "msg": "Field required", "type": "missing" }
  ]
}
```

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad request or business rule violated |
| 401 | Missing/invalid/expired token, or wrong login |
| 403 | Not the owner, or admin-only |
| 404 | Resource not found |
| 422 | Body/query validation failed |
| 500 | Internal error |

`lib/errors.ts` normalizes both shapes into one `ApiError`. See `docs/ARCHITECTURE.md` §9.

### 2.2 Enums

| Name | Values |
|---|---|
| Blood group | `A+` `A-` `B+` `B-` `AB+` `AB-` `O+` `O-` |
| Urgency | `normal` `emergency` |
| Request status | `pending` `donor_found` `donor_accepted` `donation_completed` `request_closed` `cancelled` |
| Notification type | `new_request` `request_accepted` `request_completed` `admin_alert` |
| Role | `user` `admin` |
| Gender | `Male` `Female` `Other` |

### 2.3 Request status flow

```
pending ──► donor_found ──► donor_accepted ──► donation_completed ──► request_closed
   │
   └──► cancelled
```

- Edit is allowed **only** while `pending`.
- Accept is rejected for own requests and for `donor_accepted` / `donation_completed` / `request_closed`.
- Cancel is a soft state change; the record is not deleted.
- Final states: `donation_completed`, `request_closed`, `cancelled`.

### 2.4 Pagination

List endpoints accept `page` (default `1`) and `page_size` (default `10`) and return:

```json
{
  "pagination": { "page": 1, "page_size": 10, "total_items": 42, "total_pages": 5 }
}
```

Donor search adds `has_next` and `has_prev` inside `pagination`.

| Endpoint | Max `page_size` |
|---|---|
| `GET /donors/search` | 100 |
| `GET /blood-request/my` | 50 |
| `GET /blood-request/open` | 50 |
| `GET /admin/users` | 100 |
| `GET /admin/requests/all` | not paginated (plain array) |
| `GET /notifications` | not paginated (latest 50) |

### 2.5 Dates and nullability

- Timestamps are ISO 8601 (`2026-11-23T10:15:00`); some fields are `YYYY-MM-DD`.
- `required_date` is **free text** (`"2026-11-25"` or `"Immediately"`).
- `last_donation_date` is the literal string **`"Never"`** in donor search/profile when empty; `GET /donor/me` may return `null`.
- `accepted_donor` is `null` until a donor accepts.

---

## 3. Endpoint index (36)

| # | Method | Path | Access | Purpose |
|---|---|---|---|---|
| 1 | POST | `/auth/register` | Public | Register and get token |
| 2 | POST | `/auth/login` | Public | Login (form data) |
| 3 | POST | `/auth/forgot-password` | Public | Generate reset token |
| 4 | POST | `/auth/verify-reset-token` | Public | Validate reset token |
| 5 | POST | `/auth/reset-password` | Public | Set a new password |
| 6 | GET | `/user` | Auth | Current user profile |
| 7 | GET | `/donor/me` | Auth | Donor dashboard |
| 8 | PUT | `/donor/me` | Auth | Update or create donor profile |
| 9 | DELETE | `/donor/delete-profile` | Auth | Delete donor profile |
| 10 | POST | `/donor/become-donor` | Auth | Activate donor profile (hidden) |
| 11 | POST | `/donor/register` | Public | Register as donor (hidden, unused) |
| 12 | GET | `/donor/matching-requests` | Auth | Requests matching my blood group |
| 13 | PUT | `/donor/requests/{id}/accept` | Auth | Accept a request |
| 14 | PUT | `/donor/requests/{id}/reject` | Auth | Decline a request |
| 15 | GET | `/donors/search` | Public | Search donors |
| 16 | GET | `/donors/{donor_id}` | Public | Donor public profile |
| 17 | POST | `/blood-request` | Auth | Create blood request |
| 18 | GET | `/blood-request/my` | Auth | My blood requests |
| 19 | GET | `/blood-request/open` | Public | Open requests feed |
| 20 | GET | `/blood-request/{id}` | Public | Single request |
| 21 | PUT | `/blood-request/{id}` | Auth | Edit request (pending only) |
| 22 | PUT | `/blood-request/{id}/complete` | Auth | Mark as completed |
| 23 | DELETE | `/blood-request/{id}` | Auth | Cancel request |
| 24 | GET | `/notifications` | Auth | My notifications |
| 25 | PUT | `/notifications/{id}/read` | Auth | Mark one as read |
| 26 | PUT | `/notifications/read-all` | Auth | Mark all as read |
| 27 | GET | `/admin/dashboard` | Admin | Platform statistics |
| 28 | GET | `/admin/users` | Admin | List users |
| 29 | PUT | `/admin/users/{id}/toggle-active` | Admin | Activate / deactivate user |
| 30 | DELETE | `/admin/users/{id}` | Admin | Delete user |
| 31 | PUT | `/admin/users/{id}/promote-admin` | Admin | Promote to admin |
| 32 | PUT | `/admin/users/{id}/demote-admin` | Admin | Demote to user |
| 33 | PUT | `/admin/donors/{id}/verify` | Admin | Toggle verified badge |
| 34 | GET | `/admin/requests/all` | Admin | All requests |
| 35 | PUT | `/admin/requests/{id}/status` | Admin | Change request status |
| 36 | DELETE | `/admin/requests/{id}` | Admin | Delete request |

---

## 4. Authentication module

### 4.1 `POST /auth/register` — Register
**Access:** public · **Hook:** `useRegister` · **Screen:** `/register`

Creates a user. If `blood_group` is present, a donor profile is created automatically. The response contains a token, so the user is logged in immediately.

| Body field | Type | Req | Notes |
|---|---|---|---|
| `email` | string | yes | Lowercased server-side; login ID |
| `password` | string | yes | Minimum 4 characters |
| `name` | string | no | Defaults to the username |
| `phone` | string | no | Defaults to `01700000000` |
| `blood_group` | `BloodGroup` | no | Present → donor profile created |
| `location` | string | no | Default `Dhaka` |
| `username` | string | no | Defaults to the email |
| `age` | integer | no | Used for the donor profile |
| `gender` | `Gender` | no | |

**Response `201`:** `RegisterResponse` — includes `access_token`, `user_id`, `donor_id`, `role`, `can_donate`, `can_request`.
**Errors:** `400` email or username already registered · `422` validation.
Note: without `blood_group`, `donor_id` is `null` and `can_donate` is `false`.

### 4.2 `POST /auth/login` — Login
**Access:** public · **Hook:** `useLogin` · **Screen:** `/login`

**Form-encoded only** (`application/x-www-form-urlencoded`):

| Field | Type | Req | Notes |
|---|---|---|---|
| `username` | string | yes | Email **or** username |
| `password` | string | yes | |

**Response `200`:** `{ access_token, token_type: "bearer" }`.
**Errors:** `401` `{ "detail": "Failed Authentication" }`.
After login, call `GET /user` to load profile and role.

### 4.3 `POST /auth/forgot-password` — Request reset token
**Access:** public · **Hook:** `useForgotPassword` · **Screen:** `/forgot-password`

There is no email service. The token is returned directly, valid 15 minutes.

| Body field | Type | Req |
|---|---|---|
| `email` | string | yes |

**Response `200`:** `{ message, token, expires_in_minutes: 15, email }` when registered; `{ message, token: null }` when unknown. **Status is 200 either way — check `token === null`.**

### 4.4 `POST /auth/verify-reset-token` — Verify token
**Access:** public · **Hook:** `useVerifyResetToken` · **Screen:** `/reset-password` (optional step)

| Body field | Type | Req |
|---|---|---|
| `token` | string | yes |

**Response `200`:** `{ valid: true, message }`.
**Errors:** `400` invalid, used, or expired token.

### 4.5 `POST /auth/reset-password` — Reset password
**Access:** public · **Hook:** `useResetPassword` · **Screen:** `/reset-password`

| Body field | Type | Req | Notes |
|---|---|---|---|
| `token` | string | yes | From forgot-password |
| `new_password` | string | yes | Minimum 4 characters |

**Response `200`:** `{ message }`.
**Errors:** `400` invalid/used/expired token · `404` user not found.

---

## 5. User module

### 5.1 `GET /user` — Current profile
**Access:** auth · **Hook:** `fetchUser` via `AuthProvider` · **Screens:** all authenticated

**Response `200`:** `User` — includes `role`, `donor_id`, `blood_group`, `availability`, `can_donate`, `can_request`.
**Errors:** `401` · `404` user not found (treat as invalid session).
For users without a donor profile: `donor_id: null`, `blood_group: null`, `availability: false`, `can_donate: false`.

---

## 6. Donor module

### 6.1 `GET /donor/me` — Donor dashboard
**Access:** auth · **Hook:** `useDonorMe` · **Screen:** `/donor`

**Response `200`:** `DonorMe` — profile, totals, `recent_history`.
**Errors:** `404` no donor profile → render the "Become a donor" onboarding state.

### 6.2 `PUT /donor/me` — Update or create profile
**Access:** auth · **Hook:** `useUpdateDonor` · **Screen:** `/donor/profile`

Partial update. If no donor profile exists, this creates one and `blood_group` becomes required.

| Body field | Type | Req | Notes |
|---|---|---|---|
| `name` | string | no | Also updates the user's name |
| `phone` | string | no | Also updates the user's phone |
| `location` | string | no | Also updates the user's location |
| `blood_group` | `BloodGroup` | no* | *Required when creating |
| `age` | integer | no | |
| `gender` | `Gender` | no | |
| `availability` | boolean | no | |

**Response `200`:** `{ message }` — "updated" or "created and activated".
**Errors:** `400` blood group missing when creating · `404` user not found.

### 6.3 `DELETE /donor/delete-profile` — Delete donor profile
**Access:** auth · **Hook:** `useDeleteDonorProfile` · **Screen:** `/donor/profile`

Deletes only the donor profile; the user account stays active.
**Response `200`:** `{ message }`. **Errors:** `404` donor profile not found.

### 6.4 `POST /donor/become-donor` — Activate donor profile (hidden)
**Access:** auth · **Hook:** `useBecomeDonor` · **Screen:** `/donor` onboarding

Only `blood_group` is required. `PUT /donor/me` does the same job; DonorQ uses this endpoint for the dedicated onboarding action.

| Body field | Type | Req |
|---|---|---|
| `blood_group` | `BloodGroup` | yes |
| `location` | string | no |
| `phone` | string | no |
| `age` | integer | no |
| `gender` | `Gender` | no |
| `availability` | boolean | no |

**Response `200`:** `{ message, donor_id, blood_group, availability }`.

### 6.5 `POST /donor/register` — Register as donor (hidden, unused)
**Access:** public · **Intentionally not implemented in the UI.**

`POST /auth/register` with `blood_group` covers this. Documented here only for completeness: body requires `name`, `email`, `phone`, `password`, `blood_group`; optional `location`, `age`, `gender`, `last_donation_date`; returns `201` with token + donor fields; `400` if email already registered.

### 6.6 `GET /donor/matching-requests` — Matching requests
**Access:** auth · **Hook:** `useMatchingRequests` · **Screen:** `/donor/matching`

Open requests (`pending` or `donor_found`) matching the donor's blood group; the donor's own requests are excluded. **Response is a plain array.**

| Query param | Type | Notes |
|---|---|---|
| `filter_by_location` | boolean | Default `false`; matches the donor's location inside the hospital location |

**Response `200`:** `MatchingRequest[]`.
**Errors:** `404` donor profile not found.
The server sorts alphabetically by urgency, so `normal` may precede `emergency` — sort client-side (emergency first) for display.

### 6.7 `PUT /donor/requests/{request_id}/accept`
**Access:** auth · **Hook:** `useAcceptRequest` · **Screen:** `/donor/matching`

Sets status to `donor_accepted`; the requester is notified.
**Response `200`:** `{ message, request_id, status: "donor_accepted", donor_info: { name, phone, blood_group } }`.
**Errors:** `404` donor profile or request not found · `400` own request, or already `donor_accepted` / `donation_completed` / `request_closed`.

### 6.8 `PUT /donor/requests/{request_id}/reject`
**Access:** auth · **Hook:** `useRejectRequest` · **Screen:** `/donor/matching`

If this donor had accepted, the request is reopened (`pending`); otherwise no state change.
**Response `200`:** `{ message }` — either "declined … now open again" or "Request declined."
**Errors:** `404` donor profile or request not found.

---

## 7. Donors (public)

### 7.1 `GET /donors/search` — Search donors
**Access:** public · **Hook:** `useDonorsSearch` · **Screen:** `/donors`

| Query param | Type | Default | Notes |
|---|---|---|---|
| `blood_group` | `BloodGroup` | — | Exact match; **URL-encode `+`** |
| `location` | string | — | Partial, case-insensitive |
| `name` | string | — | Partial, case-insensitive |
| `donor_id` | integer | — | |
| `available_only` | boolean | `true` | |
| `verified_only` | boolean | `false` | |
| `start_date` / `end_date` | `YYYY-MM-DD` | — | Filter by last donation date; invalid dates ignored |
| `sort_by` | enum | `availability` | `availability`, `name`, `location`, `blood_group`, `recent_donation`, `newest`, `id` |
| `sort_order` | `asc` \| `desc` | `desc` | |
| `page` / `page_size` | integer | `1` / `10` | `page_size` max 100 |

**Response `200`:** `{ search_query, pagination: DonorSearchPagination, total_found, donors: DonorPublic[] }`.
`last_donation_date` is `"Never"` when empty.
**Never build this query by string concatenation** — `A+` must become `A%2B`.

### 7.2 `GET /donors/{donor_id}` — Donor public profile
**Access:** public · **Hook:** `useDonor` · **Screen:** `/donors/:donorId`

**Response `200`:** `DonorDetail` — same data as a search result plus `donation_history` (newest first). The documented example shows a subset of search fields; treat unshown fields as optional at runtime.
**Errors:** `404` donor not found.

---

## 8. Blood requests

### 8.1 `POST /blood-request` — Create
**Access:** auth · **Hook:** `useCreateRequest` · **Screen:** `/requests/new`

| Body field | Type | Req | Notes |
|---|---|---|---|
| `patient_name` | string | yes | |
| `blood_group` | `BloodGroup` | yes | |
| `hospital_name` | string | yes | |
| `hospital_location` | string | yes | |
| `required_date` | string | yes | Free text, e.g. `"2026-11-25"` or `"Immediately"` |
| `contact_number` | string | yes | |
| `title` | string | no | Default `"Blood Request"` |
| `required_bags` | integer | no | Default 1, minimum 1 |
| `urgency` | `Urgency` | no | Default `normal` |
| `additional_info` | string | no | |

**Response `201`:** `{ message, request_id, title, status: "pending", urgency, notified_donors_count }`.
**Errors:** `401` · `422` missing required field.

### 8.2 `GET /blood-request/my` — My requests
**Access:** auth · **Hook:** `useMyRequests` · **Screen:** `/my-requests`, `/dashboard`

| Query param | Type | Default | Notes |
|---|---|---|---|
| `search` | string | — | Patient name, title, hospital, or numeric ID |
| `req_status` | `RequestStatus` | — | **Parameter is `req_status`, not `status`** |
| `start_date` / `end_date` | `YYYY-MM-DD` | — | Created date range |
| `sort_by` | enum | `newest` | `newest`, `patient_name`, `required_bags`, `id` |
| `sort_order` | `asc` \| `desc` | `desc` | |
| `page` / `page_size` | integer | `1` / `10` | max 50 |

**Response `200`:** `{ pagination, requests: BloodRequest[] }`.
`accepted_donor` is `null` until accepted.

### 8.3 `GET /blood-request/open` — Open feed
**Access:** public · **Hook:** `useOpenRequests` · **Screens:** `/requests`, `/` (preview), `/dashboard`

Requests with status `pending` or `donor_found`. Items are **raw request rows**: the core fields of `BloodRequest` but **without** `accepted_donor`; instead they expose `requester_id` and `accepted_donor_id`.

| Query param | Type | Default | Notes |
|---|---|---|---|
| `search` | string | — | Patient name, title, hospital, or ID |
| `blood_group` | `BloodGroup` | — | Exact match |
| `location` | string | — | Partial match on hospital location |
| `urgency` | `Urgency` | — | |
| `start_date` / `end_date` | `YYYY-MM-DD` | — | Created date range |
| `sort_by` | enum | `urgency` | `urgency`, `newest`, `id`, `blood_group`, `patient_name` |
| `sort_order` | `asc` \| `desc` | `desc` | |
| `page` / `page_size` | integer | `1` / `10` | max 50 |

**Response `200`:** `{ pagination, requests: OpenBloodRequest[] }`.
Verified live (2026-12-08): the default `sort_by=urgency&sort_order=desc` returns **normal before emergency** (alphabetical). Use `sort_by=urgency&sort_order=asc` for an emergency-first feed. For newest-first use `sort_by=newest&sort_order=desc`.

### 8.4 `GET /blood-request/{request_id}` — Single request
**Access:** public · **Hook:** `useBloodRequest` · **Screens:** `/requests/:requestId`, `/my-requests/:id/edit`

**Response `200`:** `BloodRequest`; `accepted_donor` contains `id`, `name`, `phone`, `blood_group` (plus `location` in some responses).
**Errors:** `404` not found.

### 8.5 `PUT /blood-request/{request_id}` — Edit
**Access:** auth (owner or admin) · **Hook:** `useUpdateRequest` · **Screen:** `/my-requests/:id/edit`

Only while status is `pending`. Send only changed fields. **`blood_group` cannot be changed.**

Editable: `title`, `patient_name`, `required_bags`, `hospital_name`, `hospital_location`, `required_date`, `contact_number`, `urgency`, `additional_info`.

**Response `200`:** `{ message }`.
**Errors:** `404` · `403` not the owner · `400` status is not pending (e.g. `"Cannot edit request in 'donor_accepted' state."`).

### 8.6 `PUT /blood-request/{request_id}/complete` — Complete
**Access:** auth (owner or admin) · **Hook:** `useCompleteRequest` · **Screen:** `/my-requests`

Sets status to `donation_completed`; if a donor had accepted, a donation-history record is added and both sides are notified.
**Response `200`:** `{ message }`. **Errors:** `404` · `403` not the owner.

### 8.7 `DELETE /blood-request/{request_id}` — Cancel
**Access:** auth (owner or admin) · **Hook:** `useCancelRequest` · **Screen:** `/my-requests`

Soft cancel: sets status to `cancelled`; the record remains.
**Response `200`:** `{ message }`. **Errors:** `404` · `403` not the owner.

---

## 9. Notifications

### 9.1 `GET /notifications`
**Access:** auth · **Hook:** `useNotifications` · **Screens:** `/notifications`, bell in every app header

Latest 50 notifications, newest first, with unread count. **No pagination.**

**Response `200`:** `{ unread_count, notifications: Notification[] }`.
Messages contain `\n` line breaks — render with `whitespace-pre-line`, never raw HTML. Use `request_id` for deep links and `unread_count` for the badge. Poll every 30–60 s (DonorQ uses 45 s).

### 9.2 `PUT /notifications/{notif_id}/read`
**Access:** auth · **Hook:** `useMarkNotificationRead` · **Screen:** `/notifications`, bell

**Response `200`:** `{ message: "Marked as read" }`. **Errors:** `404` not found or belongs to another user.

### 9.3 `PUT /notifications/read-all`
**Access:** auth · **Hook:** `useMarkAllRead` · **Screen:** `/notifications`

**Response `200`:** `{ message: "All notifications marked as read" }`.

---

## 10. Admin module

All admin endpoints require `role = admin`; others receive `403 { "detail": "Admin privileges required" }`.

### 10.1 `GET /admin/dashboard`
**Access:** admin · **Hook:** `useAdminDashboard` · **Screen:** `/admin`

**Response `200`:**
```json
{
  "overview": {
    "total_users": 40, "total_donors": 30, "active_donors": 28,
    "blood_requests": 15, "emergency_requests": 4,
    "completed_requests": 6, "pending_requests": 5
  },
  "charts": {
    "blood_group_distribution": {
      "donors": { "A+": 4, "B+": 5, "O-": 3 },
      "requests": { "A+": 2, "B+": 6 }
    },
    "emergency_vs_normal": { "emergency": 4, "normal": 11 },
    "requests_by_location": { "Dhaka": 8, "Chittagong": 3 }
  }
}
```
`requests_by_location` contains the top 10 hospital locations. Blood-group maps omit groups with zero counts — always render all eight with `?? 0`.

### 10.2 `GET /admin/users`
**Access:** admin · **Hook:** `useAdminUsers` · **Screen:** `/admin/users`

| Query param | Type | Default | Notes |
|---|---|---|---|
| `role` | `Role` | — | Stored values are `user` and `admin` |
| `name` | string | — | Partial search |
| `is_active` | boolean | — | |
| `sort_by` | enum | `id` | `id`, `name`, `role`, `created_at` |
| `sort_order` | `asc` \| `desc` | `asc` | |
| `page` / `page_size` | integer | `1` / `20` | max 100 |

**Response `200`:** `{ pagination, users: AdminUser[] }` where `AdminUser` = `id, name, username, email, phone, role, location, is_active, created_at`.

### 10.3 `PUT /admin/users/{user_id}/toggle-active`
**Access:** admin · **Hook:** `useToggleUserActive` · **Screen:** `/admin/users`

Activates/deactivates. **Errors:** `404` not found · `400` cannot deactivate an admin.
Response is a `{ message }`; invalidate `admin.users` rather than trusting local state.

### 10.4 `DELETE /admin/users/{user_id}`
**Access:** admin · **Hook:** `useDeleteUser` · **Screen:** `/admin/users`

**Errors:** `404` not found · `400` cannot delete an admin. Response `{ message }`.

### 10.5 `PUT /admin/users/{user_id}/promote-admin`
**Access:** admin · **Hook:** `usePromoteAdmin` · **Screen:** `/admin/users`

Sets role to `admin`. **Errors:** `400` if already admin.

### 10.6 `PUT /admin/users/{user_id}/demote-admin`
**Access:** admin · **Hook:** `useDemoteAdmin` · **Screen:** `/admin/users`

Sets role to `user`. **Errors:** `400` if demoting yourself, or if the user is not an admin.

### 10.7 `PUT /admin/donors/{donor_id}/verify`
**Access:** admin · **Hook:** `useVerifyDonor` · **Screen:** `/admin/donors`

Toggles the verified badge. **Response `200`:** `{ message, verified: boolean }`.

Because no admin donor-list endpoint exists, `/admin/donors` loads `GET /donors/search?available_only=false&page_size=100` and applies this action per row.

### 10.8 `GET /admin/requests/all`
**Access:** admin · **Hook:** `useAdminRequests` · **Screen:** `/admin/requests`

**Plain array**, newest first, raw database fields including `requester_id` and `accepted_donor_id`. **Not paginated.**

| Query param | Type |
|---|---|
| `status` | `RequestStatus` |
| `urgency` | `Urgency` |

The live response (verified 2026-12-08) contains exactly: `id`, `title`, `patient_name`, `blood_group`, `required_bags`, `hospital_name`, `hospital_location`, `required_date`, `contact_number`, `urgency`, `additional_info`, `status`, `created_at`, `requester_id`, `accepted_donor_id`. There is **no** `accepted_donor` object. The type in §11 matches this exactly.

### 10.9 `PUT /admin/requests/{request_id}/status`
**Access:** admin · **Hook:** `useAdminSetStatus` · **Screen:** `/admin/requests`

| Body field | Type | Req |
|---|---|---|
| `status` | `RequestStatus` | yes |

**Response `200`:** `{ message: "Request status updated to '<status>'" }`.
**Errors:** `400` invalid status · `404` not found.

### 10.10 `DELETE /admin/requests/{request_id}`
**Access:** admin · **Hook:** `useAdminDeleteRequest` · **Screen:** `/admin/requests`

Permanently removes a request. **Response `200`:** `{ message: "Blood request deleted (fake/spam removed)" }`. **Errors:** `404`.

---

## 11. TypeScript definitions

Copy this block verbatim into `src/types/api.ts` during M1.

```ts
/* ───────────────────────── Enums ───────────────────────── */

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type Urgency = 'normal' | 'emergency';
export type RequestStatus =
  | 'pending'
  | 'donor_found'
  | 'donor_accepted'
  | 'donation_completed'
  | 'request_closed'
  | 'cancelled';
export type NotificationType =
  | 'new_request'
  | 'request_accepted'
  | 'request_completed'
  | 'admin_alert';
export type Role = 'user' | 'admin';
export type Gender = 'Male' | 'Female' | 'Other';

/* ───────────────────────── Shared ──────────────────────── */

export interface MessageResponse {
  message: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

export interface DonorSearchPagination extends Pagination {
  has_next: boolean;
  has_prev: boolean;
}

export interface ValidationErrorItem {
  loc: (string | number)[];
  msg: string;
  type: string;
}

export interface ErrorResponseBody {
  detail: string | ValidationErrorItem[];
}

/* ───────────────────────── Auth ────────────────────────── */

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  blood_group?: BloodGroup;
  location?: string;
  username?: string;
  age?: number;
  gender?: Gender;
}

export interface RegisterResponse {
  message: string;
  access_token: string;
  token_type: 'bearer';
  user_id: number;
  donor_id: number | null;
  name: string;
  email: string;
  username: string;
  phone: string;
  blood_group: BloodGroup | null;
  location: string;
  role: Role;
  can_donate: boolean;
  can_request: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'bearer';
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  token: string | null;
  expires_in_minutes?: number;
  email?: string;
}

export interface VerifyResetTokenRequest {
  token: string;
}

export interface VerifyResetTokenResponse {
  valid: true;
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

/* ───────────────────────── User ────────────────────────── */

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  location: string;
  is_active: boolean;
  donor_id: number | null;
  blood_group: BloodGroup | null;
  availability: boolean;
  can_donate: boolean;
  can_request: boolean;
}

/* ───────────────────────── Donor ───────────────────────── */

export interface DonationHistoryItem {
  id: number;
  donated_date: string;
  blood_group: BloodGroup;
  bags: number;
  hospital_location: string;
  note: string | null;
}

export interface DonorMe {
  id: number;
  name: string;
  blood_group: BloodGroup;
  phone: string;
  location: string;
  age: number | null;
  gender: Gender | null;
  availability: boolean;
  verified: boolean;
  last_donation_date: string | null;
  total_donations: number;
  total_bags_donated: number;
  recent_history: DonationHistoryItem[];
}

export interface UpdateDonorRequest {
  name?: string;
  phone?: string;
  location?: string;
  blood_group?: BloodGroup;
  age?: number;
  gender?: Gender;
  availability?: boolean;
}

export interface BecomeDonorRequest {
  blood_group: BloodGroup;
  location?: string;
  phone?: string;
  age?: number;
  gender?: Gender;
  availability?: boolean;
}

export interface BecomeDonorResponse {
  message: string;
  donor_id: number;
  blood_group: BloodGroup;
  availability: boolean;
}

export interface DonorRegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  blood_group: BloodGroup;
  location?: string;
  age?: number;
  gender?: Gender;
  last_donation_date?: string;
}

export interface DonorRegisterResponse {
  message: string;
  access_token: string;
  token_type: 'bearer';
  user_id: number;
  donor_id: number;
  name: string;
  email: string;
  blood_group: BloodGroup;
  phone: string;
  location: string;
  availability: boolean;
  status_label: string;
}

export interface MatchingRequest {
  id: number;
  patient_name: string;
  blood_group: BloodGroup;
  required_bags: number;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  urgency: Urgency;
  additional_info: string | null;
  status: RequestStatus;
  created_at: string;
}

export interface AcceptRequestResponse {
  message: string;
  request_id: number;
  status: 'donor_accepted';
  donor_info: {
    name: string;
    phone: string;
    blood_group: BloodGroup;
  };
}

/* ───────────────────── Donors (public) ─────────────────── */

export interface DonorPublic {
  id: number;
  name: string;
  email: string;
  blood_group: BloodGroup;
  location: string;
  phone: string;
  availability: boolean;
  status_label: string;
  verified: boolean;
  age: number | null;
  gender: Gender | null;
  last_donation_date: string;
  total_donations: number;
  total_bags_donated: number;
}

export interface DonorSearchParams {
  blood_group?: BloodGroup;
  location?: string;
  name?: string;
  donor_id?: number;
  available_only?: boolean;
  verified_only?: boolean;
  start_date?: string;
  end_date?: string;
  sort_by?:
    | 'availability'
    | 'name'
    | 'location'
    | 'blood_group'
    | 'recent_donation'
    | 'newest'
    | 'id';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface DonorSearchResponse {
  search_query: DonorSearchParams;
  pagination: DonorSearchPagination;
  total_found: number;
  donors: DonorPublic[];
}

export interface DonorDetail extends Partial<DonorPublic> {
  id: number;
  name: string;
  blood_group: BloodGroup;
  last_donation_date: string;
  total_donations: number;
  total_bags_donated: number;
  donation_history: DonationHistoryItem[];
}

/* ───────────────────── Blood requests ──────────────────── */

export interface AcceptedDonor {
  id: number;
  name: string;
  phone: string;
  blood_group: BloodGroup;
  location?: string;
}

export interface BloodRequest {
  id: number;
  title: string;
  patient_name: string;
  blood_group: BloodGroup;
  required_bags: number;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  urgency: Urgency;
  additional_info: string | null;
  status: RequestStatus;
  created_at: string;
  accepted_donor: AcceptedDonor | null;
}

export interface OpenBloodRequest {
  id: number;
  title: string;
  patient_name: string;
  blood_group: BloodGroup;
  required_bags: number;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  urgency: Urgency;
  additional_info: string | null;
  status: RequestStatus;
  created_at: string;
  requester_id: number;
  accepted_donor_id: number | null;
}

/** Verified live: `/admin/requests/all` returns the same raw row shape as the open feed. */
export type AdminRequest = OpenBloodRequest;

export interface CreateBloodRequestRequest {
  patient_name: string;
  blood_group: BloodGroup;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  title?: string;
  required_bags?: number;
  urgency?: Urgency;
  additional_info?: string;
}

export interface CreateBloodRequestResponse {
  message: string;
  request_id: number;
  title: string;
  status: 'pending';
  urgency: Urgency;
  notified_donors_count: number;
}

export interface UpdateBloodRequestRequest {
  title?: string;
  patient_name?: string;
  required_bags?: number;
  hospital_name?: string;
  hospital_location?: string;
  required_date?: string;
  contact_number?: string;
  urgency?: Urgency;
  additional_info?: string;
}

export interface MyRequestsParams {
  search?: string;
  req_status?: RequestStatus;
  start_date?: string;
  end_date?: string;
  sort_by?: 'newest' | 'patient_name' | 'required_bags' | 'id';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface OpenRequestsParams {
  search?: string;
  blood_group?: BloodGroup;
  location?: string;
  urgency?: Urgency;
  start_date?: string;
  end_date?: string;
  sort_by?: 'urgency' | 'newest' | 'id' | 'blood_group' | 'patient_name';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface RequestsPage<T = BloodRequest> {
  pagination: Pagination;
  requests: T[];
}

/* ───────────────────── Notifications ───────────────────── */

export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
  request_id: number | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  unread_count: number;
  notifications: Notification[];
}

/* ───────────────────────── Admin ───────────────────────── */

export interface AdminUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  location: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminUsersParams {
  role?: Role;
  name?: string;
  is_active?: boolean;
  sort_by?: 'id' | 'name' | 'role' | 'created_at';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface AdminUsersResponse {
  pagination: Pagination;
  users: AdminUser[];
}

export interface AdminOverview {
  total_users: number;
  total_donors: number;
  active_donors: number;
  blood_requests: number;
  emergency_requests: number;
  completed_requests: number;
  pending_requests: number;
}

export interface AdminDashboardResponse {
  overview: AdminOverview;
  charts: {
    blood_group_distribution: {
      donors: Partial<Record<BloodGroup, number>>;
      requests: Partial<Record<BloodGroup, number>>;
    };
    emergency_vs_normal: {
      emergency: number;
      normal: number;
    };
    requests_by_location: Record<string, number>;
  };
}

export interface VerifyDonorResponse {
  message: string;
  verified: boolean;
}

export interface AdminRequestFilters {
  status?: RequestStatus;
  urgency?: Urgency;
}

export interface AdminSetStatusRequest {
  status: RequestStatus;
}
```

---

## 12. Endpoint → hook → screen matrix

| Endpoint | Hook | Screen(s) |
|---|---|---|
| `POST /auth/register` | `useRegister` | `/register` |
| `POST /auth/login` | `useLogin` | `/login` |
| `POST /auth/forgot-password` | `useForgotPassword` | `/forgot-password` |
| `POST /auth/verify-reset-token` | `useVerifyResetToken` | `/reset-password` |
| `POST /auth/reset-password` | `useResetPassword` | `/reset-password` |
| `GET /user` | `fetchUser` (AuthProvider) | all authenticated |
| `GET /donor/me` | `useDonorMe` | `/donor`, `/dashboard` |
| `PUT /donor/me` | `useUpdateDonor` | `/donor/profile`, `/donor` (availability) |
| `DELETE /donor/delete-profile` | `useDeleteDonorProfile` | `/donor/profile` |
| `POST /donor/become-donor` | `useBecomeDonor` | `/donor` |
| `POST /donor/register` | — (unused) | — |
| `GET /donor/matching-requests` | `useMatchingRequests` | `/donor/matching` |
| `PUT /donor/requests/{id}/accept` | `useAcceptRequest` | `/donor/matching`, `/requests/:id` |
| `PUT /donor/requests/{id}/reject` | `useRejectRequest` | `/donor/matching` |
| `GET /donors/search` | `useDonorsSearch` | `/donors`, `/admin/donors` |
| `GET /donors/{id}` | `useDonor` | `/donors/:donorId` |
| `POST /blood-request` | `useCreateRequest` | `/requests/new` |
| `GET /blood-request/my` | `useMyRequests` | `/my-requests`, `/dashboard` |
| `GET /blood-request/open` | `useOpenRequests` | `/`, `/requests` |
| `GET /blood-request/{id}` | `useBloodRequest` | `/requests/:id`, `/my-requests/:id/edit` |
| `PUT /blood-request/{id}` | `useUpdateRequest` | `/my-requests/:id/edit` |
| `PUT /blood-request/{id}/complete` | `useCompleteRequest` | `/my-requests`, `/requests/:id` |
| `DELETE /blood-request/{id}` | `useCancelRequest` | `/my-requests` |
| `GET /notifications` | `useNotifications` | `/notifications`, bell |
| `PUT /notifications/{id}/read` | `useMarkNotificationRead` | `/notifications`, bell |
| `PUT /notifications/read-all` | `useMarkAllRead` | `/notifications` |
| `GET /admin/dashboard` | `useAdminDashboard` | `/admin` |
| `GET /admin/users` | `useAdminUsers` | `/admin/users` |
| `PUT /admin/users/{id}/toggle-active` | `useToggleUserActive` | `/admin/users` |
| `DELETE /admin/users/{id}` | `useDeleteUser` | `/admin/users` |
| `PUT /admin/users/{id}/promote-admin` | `usePromoteAdmin` | `/admin/users` |
| `PUT /admin/users/{id}/demote-admin` | `useDemoteAdmin` | `/admin/users` |
| `PUT /admin/donors/{id}/verify` | `useVerifyDonor` | `/admin/donors` |
| `GET /admin/requests/all` | `useAdminRequests` | `/admin/requests` |
| `PUT /admin/requests/{id}/status` | `useAdminSetStatus` | `/admin/requests` |
| `DELETE /admin/requests/{id}` | `useAdminDeleteRequest` | `/admin/requests` |

---

## 13. Behaviours to keep in mind

1. Login is form-encoded; every other write is JSON.
2. `required_date` is free text — validate on the frontend, don't parse as ISO.
3. `last_donation_date` can be `"Never"`.
4. Plain arrays: `/donor/matching-requests`, `/admin/requests/all`.
5. Cancelling sets `cancelled`; it does not delete.
6. No email/SMS — reset tokens arrive in the API response.
7. Cold starts may return `503` or hang; show a waking state and allow retry.
8. `+` in blood groups must be URL-encoded.
9. `req_status` is the query param for filtering my requests.
10. Notifications are capped at 50 and must be polled.

---

## 14. Live verification — 2026-12-08

Checked against `https://blood-donation-api-o5sp.onrender.com`:

- OpenAPI exposes **34** paths; the two hidden endpoints (`POST /donor/become-donor`, `POST /donor/register`) are not listed but do exist (401/422 probes). Total remains 36.
- `GET /user`, `GET /admin/dashboard`, `GET /donors/search`, `GET /notifications`, `GET /blood-request/open`, `GET /blood-request/my`, `GET /donor/me`, and `GET /donor/matching-requests` match the shapes in this document.
- `GET /donor/me` returns `last_donation_date: null` for a donor who has never donated; donor search returns `"Never"`.
- `GET /donor/matching-requests` excludes the donor's own requests and is a plain array.
- Open feed and admin request rows expose `requester_id` and `accepted_donor_id`, **not** `accepted_donor`. Types in §11 reflect this.
- Open feed default ordering is **normal before emergency** (alphabetical). Use `sort_by=urgency&sort_order=asc` for emergency-first.
- The PDF's 24 demo donor accounts (`rakib@gmail.com` etc.) are **not present** on the live instance; only the admin account is persisted by the backend.

**Disposable QA data**

The free Render instance can lose non-admin data on restart. Recreate the QA donor and requests with:

```bash
npm run seed:qa
```

| Item | Value |
|---|---|
| Donor login | `qa.donor@donorq.dev` / `Passw0rd123` |
| Donor | O+, Dhanmondi, 30, Male, available |
| Requests | emergency O+ (Square), normal O+ (Dhaka Medical), donor's own normal O+ (Ibn Sina) |

The script is idempotent: it registers the donor only if login fails and creates a request only if its title is missing. Request IDs are assigned by the backend, so do not hard-code them. Deleting QA records during testing is fine; re-seed when needed.
