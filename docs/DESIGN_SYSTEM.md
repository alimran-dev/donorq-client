# DonorQ — Design System

Minimalist, warm, and human. DonorQ deals with urgency and fear; the interface must feel calm, credible, and quick to read. One accent color, generous whitespace, restrained motion, and no decoration that competes with the two decisions that matter: **find blood** and **give blood**.

---

## 1. Brand

| Item | Specification |
|---|---|
| Name | DonorQ |
| Tagline | "Every drop connects." |
| Mark | Solid droplet, 24 × 24 viewBox, rounded tip, single crimson fill. Optional 2 px pulse line cutting horizontally through the droplet. |
| Wordmark | "Donor" in Inter 600, "Q" in Instrument Serif italic crimson. |
| Clear space | ≥ 0.5 × droplet height on all sides. |
| Don't | No gradients in the mark, no shadows, no multiple colors, no heart-and-droplet clichés. |

---

## 2. Color

All color is defined once in `src/styles/tokens.css` and consumed through Tailwind utilities (`bg-background`, `text-ink`, `border-line`, …). **Never hard-code a hex in a component.**

```css
@import "tailwindcss";

@theme {
  /* Surfaces */
  --color-background: #FAF6F3;   /* warm ivory — page background */
  --color-surface: #FFFFFF;      /* cards, sheets */
  --color-surface-2: #F6EEE9;    /* muted panels, table headers, skeletons */

  /* Text */
  --color-ink: #1C1917;          /* primary text */
  --color-muted: #78716C;        /* secondary text, meta */
  --color-faint: #A8A29E;        /* placeholders, disabled */

  /* Lines */
  --color-line: #E9DFD9;         /* 1px borders */
  --color-line-strong: #DCCFC7;  /* hover borders, dividers on emphasis */

  /* Accent */
  --color-primary: #B01E28;      /* CTAs, active nav, key numbers */
  --color-primary-strong: #8F151E;
  --color-primary-soft: #FCEBEC; /* tints, selected chips */
  --color-primary-border: #F3CDD0;

  /* Feedback */
  --color-success: #17795E;
  --color-success-soft: #E8F5F0;
  --color-warning: #B45309;
  --color-warning-soft: #FEF3E2;
  --color-danger: #B42318;
  --color-danger-soft: #FDECEA;
  --color-teal: #0F766E;
  --color-teal-soft: #E6F4F1;
  --color-indigo: #4338CA;
  --color-indigo-soft: #EEF0FF;

  /* Type */
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-display: "Instrument Serif", Georgia, "Times New Roman", serif;

  /* Radii */
  --radius-input: 0.75rem;   /* 12px */
  --radius-card: 1.25rem;    /* 20px */
  --radius-sheet: 1.5rem;    /* 24px */
  --radius-pill: 9999px;

  /* Shadows — overlays only */
  --shadow-overlay: 0 24px 48px -12px rgb(28 25 23 / 0.18);
  --shadow-pop: 0 8px 24px -8px rgb(28 25 23 / 0.14);
}
```

### Usage quota
- Crimson occupies roughly **10%** of any screen: primary buttons, active nav, key figures, one hero accent.
- Never use crimson as a full-page or full-card background.
- Backgrounds are ivory/white; sections alternate with `surface-2`, not with color.
- Pure black and pure red are forbidden.

### Contrast (verified on white / ivory)
| Pair | Ratio | Result |
|---|---|---|
| `ink` on `surface` | 16.9:1 | AAA |
| `muted` on `surface` | 4.8:1 | AA |
| `primary` on `surface` | 6.9:1 | AA / AAA large |
| White on `primary` | 6.9:1 | AA |
| `warning` on `warning-soft` | 5.1:1 | AA |
| `success` on `success-soft` | 4.9:1 | AA |

---

## 3. Typography

Load via `<link>` in `index.html` with `display=swap` and preconnect:

- Inter — 400, 500, 600, 700
- Instrument Serif — 400, 400 italic

Fallbacks: `ui-sans-serif, system-ui, -apple-system` and `Georgia, serif`.

| Token | Size / line | Weight | Font | Use |
|---|---|---|---|---|
| `display-xl` | 56 / 1.05 | 400 | Serif | Landing hero only |
| `display-lg` | 40 / 1.1 | 400 | Serif | Section openers, auth titles |
| `h1` | 32 / 1.15 | 600 | Sans | Page title |
| `h2` | 24 / 1.25 | 600 | Sans | Card group titles |
| `h3` | 18 / 1.35 | 600 | Sans | Card titles, modal titles |
| `body` | 15 / 1.6 | 400 | Sans | Default text |
| `body-strong` | 15 / 1.6 | 500 | Sans | Emphasized inline |
| `small` | 13 / 1.5 | 400 | Sans | Meta, table secondary |
| `caption` | 12 / 1.4 | 500 | Sans | Labels, badges, uppercase with 0.04em tracking |
| `number` | 36 / 1 | 600 | Sans tabular | Stat card values |

Rules:
- Headings use `-0.01em` tracking; serif headings `-0.015em`.
- Body copy max 68ch.
- Never center long paragraphs; center only hero/auth copy.
- Numbers in tables and stats: `font-variant-numeric: tabular-nums`.

---

## 4. Spacing, radius, elevation

| Token | Value | Use |
|---|---|---|
| space-1 … space-12 | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 px | Layout rhythm |
| `radius-input` | 12 px | Inputs, selects, buttons |
| `radius-card` | 20 px | Cards, panels, stat blocks |
| `radius-sheet` | 24 px | Modals, drawers |
| `radius-pill` | full | Badges, chips, avatars |

- Page gutter: 16 px mobile, 24 px tablet, 32 px desktop.
- Section spacing: 64 px mobile, 96 px desktop.
- Card padding: 20 px mobile, 24 px desktop.
- Borders: 1 px `line`. Shadows only on overlays and dropdowns; cards are flat.
- Hover elevation: border darkens to `line-strong`; no lift animation on cards.

---

## 5. Components

### Button
| Variant | Background | Text | Border | Hover |
|---|---|---|---|---|
| primary | `primary` | white | none | `primary-strong` |
| secondary | `surface` | `ink` | `line` | `surface-2` + `line-strong` |
| ghost | transparent | `ink` | none | `surface-2` |
| danger | `danger` | white | none | darken 8% |
| danger-ghost | transparent | `danger` | none | `danger-soft` |

- Sizes: `sm` 36 px, `md` 44 px, `lg` 52 px; horizontal padding 16 / 20 / 24 px.
- Radius `radius-input`; font 15 px / 600.
- States: default, hover, focus-visible ring, active (`scale .99` for 120 ms), disabled (40% opacity, `cursor-not-allowed`), loading (spinner + label, width preserved).
- Icon buttons: square 44 px, `aria-label` mandatory.
- Destructive actions are never primary crimson; use `danger` only inside the confirm dialog.

### Input / Select / Textarea
- Height 44 px (textarea auto).
- 1 px `line`, `radius-input`, white background, 15 px text.
- Label above, 13 px / 500, always visible. Optional hint below in `muted`.
- Focus: border `primary`, ring `0 0 0 3px rgb(176 30 40 / .15)`.
- Error: border `danger`, message 13 px `danger` with `role="alert"`, `aria-invalid`, `aria-describedby`.
- Disabled: `surface-2`, `faint` text.
- Select: native `<select>` styled with a Lucide chevron; no custom listbox in v1.
- Placeholder text is `faint` and never replaces a label.

### Checkbox / Switch
- Checkbox 18 px, 2 px radius, crimson when checked, 44 px hit area.
- Switch 44 × 24 px, crimson track when on, 20 px white thumb, 150 ms; label to the right; `role="switch"`.

### Card
- White, 1 px `line`, `radius-card`, padding 24.
- Optional header: title `h3` + description `small muted`; optional footer separated by 1 px line.
- Interactive cards: whole card is a link with a focus ring; hover only darkens the border.
- No drop shadows on cards.

### Badge
- Height 24 px, padding 0 10 px, pill radius, 12 px / 500.
- Variants: `neutral`, `primary`, `success`, `warning`, `danger`, `teal`, `indigo`, plus the fixed status/urgency maps below.
- Optional 6 px leading dot (used for emergency and unread).

### Status badges (fixed)
| Status | Background | Text | Dot |
|---|---|---|---|
| `pending` | `#FEF3E2` | `#B45309` | amber |
| `donor_found` | `#E6F4F1` | `#0F766E` | teal |
| `donor_accepted` | `#EEF0FF` | `#4338CA` | indigo |
| `donation_completed` | `#E8F5F0` | `#17795E` | green |
| `request_closed` | `#F5F5F4` | `#57534E` | none |
| `cancelled` | `#FDF2F4` | `#9F1239` | none |

Labels: Pending · Donor found · Donor accepted · Completed · Closed · Cancelled.

### Urgency badges
- **Emergency:** `#FCEBEC` bg, `#B01E28` text, 6 px pulsing dot (2 s ease-in-out, opacity/scale; static under reduced motion). Label "Emergency".
- **Normal:** `#F5F5F4` bg, `#57534E` text, no dot. Label "Normal".
- Emergency also gets a 3 px crimson left border on request cards — the only place a colored border is used.

### Blood group badge
- `#F5EFEB` background, `#B01E28` text, 1 px `#EAD9D2` border, pill, 12 px / 600, width fits.
- Always announce as "Blood group B positive" via `aria-label` (screen readers read "B+" poorly).

### Modal / ConfirmDialog
- Centered on desktop, bottom sheet mobile; max width 480 px (confirm 420 px).
- `radius-sheet`, `shadow-overlay`, backdrop `rgb(28 25 23 / .4)` with 4 px blur.
- Title `h3`, body `body`, footer right-aligned: secondary "Cancel" + primary/danger action.
- Focus trap, Escape closes, focus restored, `aria-modal`, labelled by title.
- Destructive confirm requires the action name verbatim (e.g. "Delete profile"), not "OK".

### Drawer
- Mobile navigation only; slides from left, 280 px, `surface`, backdrop as modal.
- Focus trap and Escape close; closes on route change.

### Tabs
- Underline style: 1 px bottom border; active tab 2 px `primary` underline, `ink` text; inactive `muted`; 44 px height.
- Used for donor dashboard sections and admin filters where a segmented control reads better than selects.

### Pagination
- Prev / next buttons + numbered pages with ellipsis; current page pill in `primary-soft` with `primary` text.
- Always show "Showing 1–10 of 42".
- Disabled ends are visually muted and `aria-disabled`.
- Donor search uses `has_prev` / `has_next` to disable ends.

### Skeleton
- `surface-2` blocks with a 1.5 s shimmer (opacity only). Shapes mirror final content: text lines, card blocks, table rows.
- Never show a bare spinner for page-level loads; spinners are for button submissions only.

### EmptyState
- Centered, max 420 px: 64 px line illustration (ECG pulse or droplet outline) in `line-strong`, title `h3`, one sentence `muted`, optional primary action.
- Examples: "No donors match these filters — try widening the location."

### Toast
- Bottom-right desktop, top-center mobile; white, 1 px line, `shadow-pop`, 360 px max.
- Icon + message + optional action; success green, error red, neutral ink.
- Auto-dismiss 5 s (8 s errors); pause on hover; `aria-live="polite"` (assertive for errors).

### StatCard
- Label `caption muted` uppercase, value `number`, delta or sublabel `small`.
- Optional 32 px icon in a `primary-soft` circle.
- Clickable stat cards link to their section and show a focus ring.

### DataTable
- Header: `surface-2`, 12 px uppercase `muted`, 500.
- Rows 56 px, 1 px `line` separators, hover `#FCF9F7`.
- Actions right-aligned; max 3 inline actions, rest in a `…` menu.
- Below 768 px: each row becomes a card with labeled fields; never horizontal scroll for primary admin data.

### Charts (custom)
- Bar chart: 8 px radius top, `primary` bars, `surface-2` track, value labels above on hover/focus only.
- Donut: 12 px stroke, `primary` for the highlighted segment, `surface-2` remainder; center number in `h2`.
- Horizontal location bars: `primary` at 100% → 60% opacity; labels left, counts right.
- Grid lines 1 px `line`; no axis boxes; no 3D; no legends when a single series.
- Every chart has a text summary for screen readers (`aria-label` or visually hidden table).

---

## 6. Page patterns

### Public
- Sticky header, translucent ivory (`backdrop-blur`, 1 px bottom line), logo left, nav center/right, "Sign in" ghost + "Request blood" primary.
- Content max width 1120 px; hero uses `display-xl` + one paragraph + two actions. No stock photos; use the pulse motif and real numbers.
- Footer: three columns (brand, product links, demo/contact note), 1 px top line.

### App shell
- Desktop: 248 px left sidebar (`surface`, 1 px right line), logo at top, primary nav, donor section, admin section (role-gated), user menu pinned bottom.
- Top bar: page context, global search (donors) shortcut, notification bell with unread count, avatar menu.
- Mobile: top bar with menu button + logo + bell; drawer navigation; primary page action sticky at the bottom above safe area.
- Active nav: `primary-soft` background, `primary` text, 3 px left indicator.

### Admin
- Same shell, badge "Admin" beside the wordmark, admin nav group.
- Tables and charts share card styling; filters sit in a single row above the table, collapsing into a "Filters" sheet on mobile.

### Auth
- Split layout desktop: form left (max 420 px), atmospheric right panel with a large serif quote and pulse line on `surface-2`. Single column mobile.
- Demo-account helper is a subdued card under the login form, collapsible.

---

## 7. Responsive contract

**Minimum supported width: 360 px.** No horizontal page scroll at any width. Every milestone is checked at **360 / 768 / 1024 / 1440 px** before it is considered done — responsiveness is not deferred to the polish milestone.

| Breakpoint | Width | Layout |
|---|---|---|
| base | < 640 | Single column; drawer nav; sticky bottom action; bottom-sheet modals; filters in a sheet |
| `sm` | ≥ 640 | Two-column card grids; paired form fields side by side; inline filter rows begin |
| `md` | ≥ 768 | Two-column page layouts; tables replace card lists; filters inline above the table |
| `lg` | ≥ 1024 | 248 px sidebar visible; three-column grids; split auth layout |
| `xl` | ≥ 1280 | Content capped at 1120 px; extra space becomes margin |

Rules:
- **Grids:** 1 column base, 2 columns `sm`, 3 columns `lg` for card collections (donors, requests, stats).
- **Tables:** stacked cards below `md`; every card labels its values; primary actions stay visible without horizontal scroll.
- **Filters:** collapsible "Filters" sheet below `md` with an active-filter count on the trigger; inline row from `md`.
- **Forms:** one column base; short paired fields (blood group + bags) side by side from `sm`; submit full width base, auto from `sm`.
- **Header/nav:** hamburger drawer below `lg`; mobile top bar = menu + logo + notification bell; primary page action sticks to the bottom above the safe area.
- **Modals:** full-width bottom sheet base, centered card from `sm`.
- **Typography:** `display-xl` 40/1.05 base → 56/1.05 `lg`; `h1` 28 base → 32 `lg`; body remains 15 px.
- **Charts:** stack vertically base; donut max 220 px; horizontal bars wrap labels and never clip; legends below.
- **Pagination:** Prev/Next + "Page 2 of 5" base; numbered pages from `sm`.
- **Interaction:** no hover-only affordances; focus states mirror hover; all hit areas ≥ 44 px.
- **Containers:** never fixed pixel widths — use `max-w-*`, `min-w-0`, `flex-wrap`, and `overflow-x-auto` only for code/table fallbacks.
- **Stress tests:** 320 px viewport and 200% text zoom must reflow without overlap or clipped actions.

---

## 8. Forms

- Group fields logically; two columns only for short paired fields (blood group + bags, city + area).
- Required fields marked with `*` in the label plus `aria-required`.
- Validate on submit and on blur after first submit; never validate on every keystroke.
- Submit button full width on mobile, auto width desktop; label states the outcome ("Create request", "Save changes").
- Destructive secondary actions separated by a divider and styled `danger-ghost`.
- Server 422 field errors map to inputs; a summary toast appears for non-field errors.
- `required_date` helper text: "Free text — e.g. 25 Nov 2026 or Immediately."

---

## 9. Motion

- Duration 150 ms micro, 200 ms overlays; easing `cubic-bezier(.2,.7,.3,1)`.
- Animate only opacity and transform; never width/height except skeleton shimmer.
- Emergency dot pulse: 2 s, opacity 1 → .45 and scale 1 → 1.15.
- Page transitions: none (route changes are instant).
- `prefers-reduced-motion: reduce` disables shimmer, pulse, and transforms; content remains complete.

---

## 10. Accessibility checklist

- [ ] One `<h1>` per page; heading order never skips.
- [ ] Skip link to `#main` as the first focusable element.
- [ ] Focus ring: 2 px `primary`, 2 px offset, never removed.
- [ ] Touch targets ≥ 44 × 44 px, including table icon buttons.
- [ ] Icon-only buttons have `aria-label`; decorative icons `aria-hidden`.
- [ ] Form labels visible and programmatically associated; errors `role="alert"`.
- [ ] Modals/drawers trap focus, close on Escape, restore focus.
- [ ] Color is never the only signal: status badges include text, emergency includes the word.
- [ ] Notification messages preserve line breaks and are not raw HTML.
- [ ] Charts expose a text summary.
- [ ] Empty/loading/error states are announced and actionable.
- [ ] Contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text and UI boundaries.

---

## 11. Voice and microcopy

Calm, direct, human. No exclamation marks except genuine success. No urgency-shaming.

| Context | Copy |
|---|---|
| Primary CTA (requester) | "Request blood" |
| Primary CTA (donor) | "I can donate" |
| Accept request | "Accept request" |
| Accept confirmation | "You'll share your name and phone with the requester." |
| Complete | "Mark as completed" |
| Cancel request | "Cancel request" |
| Cancel explanation | "The request stays in your history as cancelled." |
| Empty donor search | "No donors match these filters. Try a nearby location or any blood group." |
| Become donor | "Become a donor" · "You can pause availability any time." |
| Forgot password | "No email service — your reset token appears here. It expires in 15 minutes." |
| Cold start | "Waking the server… Free hosting can take up to a minute." |
| Emergency badge | "Emergency" (never "URGENT!!!") |

---

## 12. Do / Don't

**Do**
- Let whitespace and type hierarchy carry the page.
- Use crimson for exactly one primary action per view.
- Show real numbers (bags needed, donors found, minutes since request).
- Keep cards flat with 1 px borders.
- Use the pulse line as the only decorative flourish.

**Don't**
- Use pure red, pure black, or saturated full-bleed backgrounds.
- Stack multiple badge colors in one row; choose the two most important.
- Use emoji as icons or status indicators.
- Add motion to entrances or route changes.
- Use color alone to distinguish emergency requests.
- Introduce a new status color outside this document.
