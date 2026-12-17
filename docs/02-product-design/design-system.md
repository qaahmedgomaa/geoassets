# GeoAssets — Design System (Phase 02, Step 2)

| Item | Value |
|---|---|
| Version | 1.2 |
| Date | 2026-12-16 |
| Inputs | `features.md` v1.0 · `requirements.md` v1.4 · `design.md` v1.6 (screens, flows, message catalog MSG-01 … MSG-40) · `decisions-log.md` (DQ-01 … DQ-10) |
| Prototype | `prototype/index.html` — the CSS variables are these tokens (same names); each component has one prototype class. Component gallery: open the prototype and press **Component gallery** (or `#/gallery`). |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). Includes the visual approval. |
| Changes | **1.1 (2026-12-13, user's visual review, D-72):** C-07 DateField gets a calendar picker (DC-02, BUG-01 / VR-01); C-09 TextArea never grows wider than its column (BUG-02 / VR-04); C-21 Toast is compact, ~5 s, with a close button (DC-01 / VR-02); **position changed to top center by DC-03** (user decision, D-73). **1.2 (2026-12-16, user's decisions on the visual review TC-81a, D-96; BO approved D-100, 2026-12-17):** C-01 rule "single action = primary; equal alternatives = secondary" (DC-09); C-17 / C-18 row link shown as a link (DC-06); C-05 / C-09 counter at the end of the line (DC-07); C-29 single action primary (DC-09). |

**Rules of use.** Every screen is built **only** from the components and patterns below (design.md section 4 lists
them per screen). A new component, variant or state is a **design change** (`DC-NN`, design.md section 10): it is
added here first, approved, then built. No technology is chosen here (that is Phase 03); names are design names.
This document adds no business rule; every rule cited comes from `requirements.md` / `decisions-log.md`.

Contents: 1 Principles · 2 Tokens · 3 Components catalog (C-01 … C-37) · 4 Patterns (P-FORM … P-MAP) · 5 Coverage

---

## 1. Principles

| # | Principle | Source |
|---|---|---|
| 1 | Arabic first: every component is designed RTL and mirrored for LTR; layout uses start/end, never left/right. | NFR-02, Q-21, F-10 |
| 2 | Phone first: every component works at 360 px; nothing needs horizontal scrolling (checked also at 320 px). | NFR-03 |
| 3 | Never colour alone: status = colour + shape + text; errors = colour + icon + text. | REQ-MAP-03 AC2, NFR-09 |
| 4 | The Viewer never sees an action they cannot perform: Admin-only controls are **hidden**, not disabled. | BR-12, design 1.4 |
| 5 | Messages say what happened or how to fix it; they come from the catalog (design.md 4.10), never hard-coded. | NFR-09, DR-09, F-10 AC4 |
| 6 | User text (names, notes) is shown as entered, isolated for direction, and always wraps. | Q-17, DR-01, DR-02 |
| 7 | Keep it simple: few components, one way to do each thing. | CLAUDE.md, NFR-09 |

---

## 2. Tokens

Token names are the CSS custom properties of the prototype (`--name`). Phase 04 keeps the names and values.

### 2.1 Colour — brand and neutral
| Token | Value | Use |
|---|---|---|
| `color-primary` | `#1F5F8B` | Primary buttons, links, active menu item, focus ring |
| `color-primary-hover` | `#174A6D` | Primary button hover |
| `color-primary-subtle` | `#E3EEF6` | Active menu background, secondary button hover, bar track |
| `color-on-primary` | `#FFFFFF` | Text on primary / danger / success fills |
| `color-text` | `#1C1C1C` | Body text |
| `color-text-secondary` | `#5F6368` | Hints, labels in data lists, counters |
| `color-bg` | `#F5F6F8` | Page background |
| `color-surface` | `#FFFFFF` | Cards, dialogs, inputs, top bar |
| `color-surface-muted` | `#EEF0F3` | Read-only fields, table header, disabled inputs |
| `color-border` | `#D0D4DA` | **Decorative** dividers and card borders only (not for controls) |
| `color-border-control` | `#80868B` | Borders of inputs, selects, text areas (WCAG 1.4.11, DR-21) |
| `color-focus` | `#1F5F8B` | Keyboard focus ring |
| `color-row-hover` | `#F0F6FB` | Table row / list card hover |
| `color-placeholder-bg` / `-text` | `#E6E9ED` / `#3C4043` | "No image" placeholder, thumbnails |
| `color-scrim` | `rgba(0,0,0,.45)` | Behind dialogs and the drawer |

### 2.2 Colour — semantic
| Token | Value | Use |
|---|---|---|
| `color-success` | `#1E7B34` | Success toast background; Active user badge |
| `color-danger` | `#B3261E` | Destructive buttons, field errors, error banner text |
| `color-danger-hover` | `#8E1F18` | Danger button hover |
| `color-danger-subtle` / `-border` | `#FCE8E6` / `#F4B4AE` | Error banner background / border |
| `color-info` | `#174EA6` | Info banner text (e.g. MSG-05 session ended) |
| `color-info-subtle` / `-border` | `#E8F0FE` / `#AECBFA` | Info banner background / border |
| `color-warning` | `#6E4300` | Warning banner text (e.g. MSG-32) |
| `color-warning-subtle` | `#FFF4E0` | Warning banner background |

### 2.3 Colour — asset status (REQ-MAP-03, BR-02)
| Status | AR | Fill (shape, marker) | Text | Shape |
|---|---|---|---|---|
| Good | بحالة جيدة | `color-status-good` `#2E7D32` | `#2E7D32` | ● circle |
| Needs maintenance | يحتاج إلى صيانة | `color-status-maint` `#B26A00` | **`color-status-maint-text` `#8A5300`** (DR-20) | ▲ triangle |
| Out of service | خارج الخدمة | `color-status-out` `#C62828` | `#C62828` | ■ square |

### 2.4 Contrast ratios (computed 2026-12-13 with the WCAG 2.1 relative-luminance formula)
Required: text 4.5:1 (large text 3:1) — WCAG 1.4.3; control borders, focus ring, status shapes 3:1 — WCAG 1.4.11.

| Foreground | Background | Ratio | Need | Result |
|---|---|---|---|---|
| `color-text` | `color-surface` / `color-bg` | 17.04 / 15.76 | 4.5 | Pass |
| `color-text-secondary` | `color-surface` / `color-bg` / `color-surface-muted` | 6.05 / 5.59 / 5.30 | 4.5 | Pass |
| `color-on-primary` | `color-primary` / `color-primary-hover` | 6.84 / 9.39 | 4.5 | Pass |
| `color-primary` (links) | `color-surface` / `color-bg` / `color-primary-subtle` | 6.84 / 6.33 / 5.81 | 4.5 | Pass |
| `color-on-primary` | `color-danger` / `color-danger-hover` | 6.54 / 8.90 | 4.5 | Pass |
| `color-danger` | `color-surface` / `color-danger-subtle` | 6.54 / 5.55 | 4.5 | Pass |
| `color-on-primary` | `color-success` (toast) | 5.33 | 4.5 | Pass |
| `color-info` | `color-info-subtle` | 6.85 | 4.5 | Pass |
| `color-warning` | `color-warning-subtle` | 7.81 | 4.5 | Pass |
| status good / out text | `color-surface` | 5.13 / 5.62 | 4.5 | Pass |
| status maint **old** `#B26A00` as text | `color-surface` | **4.24** | 4.5 | **Fail → DR-20, fixed** |
| status maint text `#8A5300` | `color-surface` / `color-bg` | 6.33 / 5.85 | 4.5 | Pass |
| status shapes good / maint / out | map placeholder `#E6E9ED` | 4.21 / 3.48 / 4.62 | 3 | Pass |
| `color-border` **old** as control border | `color-surface` | **1.49** | 3 | **Fail → DR-21, fixed** (now decorative only) |
| `color-border-control` | `color-surface` / `color-bg` | 3.68 / 3.41 | 3 | Pass |
| `color-placeholder-text` | `color-placeholder-bg` | 8.59 | 4.5 | Pass |
| `color-focus` ring | `color-surface` / `color-bg` | 6.84 / 6.33 | 3 | Pass |

**On the real base map (OSM, DR-46 checked in T-22, accepted by the user — D-89):**

| Marker fill | OSM land `#F2EFE9` | water `#AAD3DF` | forest `#ADD19E` | road `#FFFFFF` | motorway `#E892A2` | Result |
|---|---|---|---|---|---|---|
| good ● `#2E7D32` | 4.47 | 3.20 | 3.03 | 5.13 | 2.21 | Pass except motorway |
| maint ▲ `#B26A00` | 3.69 | **2.64** | **2.50** | 4.24 | 1.83 | Accepted: white outline (4.24:1 against the fill) |
| out ■ `#C62828` | 4.90 | 3.51 | 3.32 | 5.62 | 2.43 | Pass except motorway |
| cluster `#1F5F8B` (white count 6.84) | 5.96 | 4.27 | 4.04 | 6.84 | 2.95 | Pass except motorway |

Water measured from an OSM tile; the other OSM colours are OSM-Carto values not checked at the source (UNVERIFIED).

### 2.5 Typography
| Token | Value | Use |
|---|---|---|
| `font-family-base` | `"Noto Sans Arabic", "Noto Sans", "Segoe UI", Tahoma, Arial, sans-serif` | One family for Arabic and Latin. **Chosen in T-08 (DR-47, 2026-12-14):** Noto Sans Arabic + Noto Sans, SIL OFL 1.1, self-hosted (ADR-07); the others are fallbacks only. |
| `font-size-xs` | 12 px | Prototype notes, Could tag only — never for content users must read |
| `font-size-sm` | 14 px | Hints, table header, counters, badges, field errors |
| `font-size-md` | 16 px | Body text, inputs, buttons (mobile and desktop) |
| `font-size-lg` | 18 px | Card titles (h2), dialog titles |
| `font-size-xl` | 22 px | Page titles (h1) |
| `font-size-xxl` | 32 px | Dashboard number (StatCard) |
| `font-weight-regular / semibold / bold` | 400 / 600 / 700 | Body / labels / titles, active menu |
| `line-height-body` | 1.5 | All text; Arabic needs the height for marks above and below |
| `line-height-tight` | 1.25 | Large numbers only |

Arabic rules: no letter-spacing, no italics, no upper-case transforms, no text smaller than 14 px for content.
English rules: sentence case for labels and buttons. **Digits:** Western digits 0–9 in both languages for asset
numbers, counts, dates and coordinates (design 5.3). Dates DD/MM/YYYY (NFR-04).

### 2.6 Spacing, radius, elevation, size
| Token | Value | | Token | Value | Use |
|---|---|---|---|---|---|
| `space-1` | 4 px | | `radius-sm` | 4 px | Thumbnails, Could tag |
| `space-2` | 8 px | | `radius-md` | 6 px | Buttons, inputs, banners |
| `space-3` | 12 px | | `radius-lg` | 8 px | Cards, map, photo |
| `space-4` | 16 px | | `radius-xl` | 12 px | Dialogs, bottom sheets |
| `space-5` | 24 px | | `elevation-1` | `0 2px 8px rgba(0,0,0,.2)` | Map popup |
| `space-6` | 32 px | | `elevation-2` | `0 0 16px rgba(0,0,0,.3)` | Open drawer |
| `space-7` | 48 px | | `size-touch` | 44 px | Minimum height of every control (touch target) |
| | | | `size-focus-ring` | 3 px | Focus outline width, 2 px offset |

Page padding: `space-5` desktop, `space-4` phone. Gap between fields `space-3`; between cards `space-4`.

### 2.7 Breakpoints
| Token | Range | Layout |
|---|---|---|
| `bp-phone` | 360 – 599 px | One column; ListCards instead of tables; dialogs and map popup as bottom sheets; Edit/Delete at the bottom of SCR-05 |
| `bp-tablet` | 600 – 1023 px | Tables; drawer menu (☰); filters behind "Filters (n)" |
| `bp-desktop` | 1024 – 1920 px | Side menu always visible; filters in one row; two-column details and form |
Minimum 360 px (NFR-03); reflow also checked at 320 px (WCAG 1.4.10).

### 2.8 Z-index
| Token | Value | Layer |
|---|---|---|
| `z-map-popup` | 5 | Popup over the map |
| `z-toast` | 15 | Toast under the top bar |
| `z-topbar` | 20 | Sticky top bar |
| `z-backdrop` | 25 | Drawer backdrop |
| `z-drawer` | 30 | Drawer |
| `z-dialog` | 40 | Dialogs (always on top) |

### 2.9 Motion
| Token | Value | Use |
|---|---|---|
| `motion-fast` | 120 ms | Hover colour changes |
| `motion-base` | 200 ms, `ease-out` | Drawer slide |
| toast duration | ≈ 4 s | Toast closes by itself (design 5.9) |
With `prefers-reduced-motion: reduce` all transitions and animations are off (DR-31). No motion carries meaning.

---

## 3. Components catalog

Common to **every** component (not repeated below): built from tokens only; focus ring `color-focus` 3 px on
keyboard focus (`:focus-visible`); minimum height `size-touch`; text from the catalog; mirrors with `dir`; user text
inside an isolated, wrapping box (`<bdi>`, `overflow-wrap: anywhere`; badges and asset numbers wrap only between
words — DR-39). **States** use these names: default · hover · focus · disabled · loading (busy) · error · empty.
"n/a" = the state cannot happen for this component (the gallery says so too).

Index: **Actions** C-01 Button · C-02 IconButton · C-03 LanguageSwitch · C-04 SegmentedControl —
**Inputs** C-05 FormField + TextField · C-06 PasswordField · C-07 DateField · C-08 SelectField · C-09 TextArea +
CharCounter · C-10 ReadOnlyField · C-11 ImageField — **Display** C-12 StatusBadge · C-13 UserStatusBadge · C-14 Card ·
C-15 StatCard · C-16 BarRow · C-17 DataTable · C-18 ListCard · C-19 Pager · C-20 FilterBar — **Feedback** C-21 Toast ·
C-22 Banner · C-23 FieldError · C-24 CouldTag (prototype only) · C-25 SkipLink · C-26 LoadingState · C-27 EmptyState ·
C-28 ErrorState · C-29 MessagePage — **Navigation and overlays** C-30 TopBar · C-31 SideNav / Drawer · C-32 Dialog —
**Map** C-33 MapView · C-34 MapMarker · C-35 MapLegend · C-36 MapPopup · C-37 LocationPicker.

### C-01 Button
- **Purpose:** start an action. **Prototype class:** `.btn` (+ `.primary`, `.danger`, `.link`).
- **Anatomy:** container · label (text, optional leading icon) · busy spinner (loading only).
- **Variants:** *primary* (filled blue — one per area: Save, Log in, Add asset, Apply) · *secondary* (outlined: Cancel,
  Edit, Clear filters, Try again) · *danger* (filled red: Delete, Deactivate, Discard — always behind a confirmation) ·
  *link* (text: View details, Back to assets).
- **States:** default · hover (primary → `primary-hover`; secondary → `primary-subtle`; danger → `danger-hover`) ·
  focus (ring) · disabled (50 % opacity, `not-allowed`; only for Pager ends and busy) · loading (spinner, `aria-busy`,
  disabled → no double submit, DR-22) · error n/a · empty n/a.
- **Keyboard / SR:** native `<button>`; Enter and Space; name = visible label. Submit buttons are `type=submit` so
  Enter in a field submits.
- **RTL/LTR:** content centred (DR-05); in a button row the primary action comes first in reading order.
- **Content:** verb first, 1–3 words ("Save", "Save anyway"); never "OK"/"Yes".
- **Do:** one primary per area; danger only for destructive actions. **A page or card with a single action uses a primary button; equal alternative actions (e.g. the map error card, C-33: Try again · Use the list) use secondary buttons** (D-96, DC-09). **Don't:** disable a button to show a permission
  (hide it, BR-12); use a link for an action that changes data.
- **Features:** all (F-01 … F-11).

### C-02 IconButton
- **Purpose:** compact action with a symbol: menu ☰, close ✕, show/hide password 👁. **Class:** `.btn` + `aria-label`, `.pw-toggle`.
- **Anatomy:** 44 × 44 container · icon (`aria-hidden`).
- **Variants:** menu (phone/tablet top bar), close (drawer), password toggle (inside C-06).
- **States:** default · hover · focus · disabled (n/a in use) · loading n/a · error n/a · empty n/a.
- **Keyboard / SR:** accessible name always set ("Menu", "Close menu", "Show password" ↔ "Hide password" with
  `aria-pressed`); menu button has `aria-expanded`.
- **RTL/LTR:** icons without direction are not mirrored; the password toggle sits at the field's end.
- **Do:** always a tooltip/title equal to the name. **Don't:** use an icon without a name.
- **Features:** F-01, F-02 (password toggle, DR-19), F-10 (menu).

### C-03 LanguageSwitch
- **Purpose:** switch Arabic ↔ English. **Class:** `.btn.lang-top`, drawer link, login button.
- **Anatomy:** button labelled with the **other** language in its own script ("English" / "العربية"), `lang` set to that language (DR-44).
- **Variants:** top bar (desktop), drawer bottom (phone), login card.
- **States:** default · hover · focus · disabled n/a · loading n/a · error n/a · empty n/a. With unsaved changes on
  SCR-06 it opens DLG-07 first (DQ-05).
- **Behaviour:** the same screen re-renders in the other language and direction; choice remembered on the device (DQ-01).
- **Do:** keep it visible on every screen incl. login. **Don't:** use flags.
- **Features:** F-10 (all screens).

### C-04 SegmentedControl
- **Purpose:** switch Assets view List | Map with shared filters. **Class:** `.seg`.
- **Anatomy:** two joined links; selected one filled.
- **States:** default (selected / not selected) · hover · focus · disabled n/a · loading n/a · error n/a · empty n/a.
- **Keyboard / SR:** two links in tab order; selected has `aria-current="page"` (DR-33).
- **RTL/LTR:** order follows reading direction (List first).
- **Features:** F-07, F-08 (REQ-MAP-05 AC1).

### C-05 FormField + TextField
- **Purpose:** label + one-line text input; wrapper used by C-05 … C-09. **Class:** `label` + `input[type=text]` + `.err`.
- **Anatomy:** label (with `*` when required) · control · hint or counter (optional; the **counter sits at the end of the line**, hints and errors at the start, DC-07) · FieldError (C-23).
- **Variants:** text (name, username, full name, category names) · search (SCR-03/04, label "Search by asset name or number").
- **States:** empty · filled · hover (border `color-text`) · focus (ring) · disabled (muted background) · error (red
  border + C-23 text, `aria-invalid`, `aria-describedby`, DR-42) · loading n/a.
- **Keyboard / SR:** label linked with `for`/`id`; `aria-required="true"` on required fields.
- **RTL/LTR:** text direction follows the language, except username (always LTR) and category names in their own
  language (Arabic name RTL, English name LTR).
- **Content:** label is a noun ("Asset name"); hint only when needed; limits shown in the message (MSG-02).
- **Do:** validate on Save, then on leaving the field (design 5.6). **Don't:** use placeholder as the only label.
- **Features:** F-01, F-02, F-03, F-04, F-07, F-08.

### C-06 PasswordField
- **Purpose:** masked password with show/hide. **Class:** `.pw` + `.pw-toggle`. Rules: design 5.6c (DR-19).
- **States:** default (masked) · shown · focus · error (MSG-01, MSG-22) · disabled · loading n/a · empty = default.
- **Behaviour:** masked again after submit and when the dialog closes. **Keyboard / SR:** toggle reachable by Tab, `aria-pressed`.
- **RTL/LTR:** toggle at the end of the field (left in Arabic, right in English); the value is always LTR.
- **Features:** F-01 (SCR-01), F-02 (DLG-05).

### C-07 DateField
- **Purpose:** enter a date as DD/MM/YYYY in both languages (design 5.6b, DR-12). **Class:** `.datefield` =
  `input[type=text][dir=ltr][inputmode=numeric]` + calendar button `.date-btn` + the browser's date input `.date-native`
  under the field (invisible, not focusable) that supplies the calendar (**DC-02**, VR-01).
- **Anatomy:** text field (typed DD/MM/YYYY) · calendar button at the field's end (the field is LTR in both languages,
  so the button is on the right). The field itself always shows DD/MM/YYYY, whatever the device settings.
- **States:** empty (placeholder "DD/MM/YYYY") · filled · focus · error (MSG-39 not a real date; MSG-15 "from" after
  "to" — only the wrong field(s) are marked, DR-25) · disabled (button disabled too) · loading n/a.
- **Behaviour:** a click **anywhere on the field** or on the calendar button opens the calendar (pre-set to the typed
  date if valid); the chosen date is written into the field as DD/MM/YYYY. Typing still works.
- **Keyboard / SR:** Tab reaches the field and then the button (Enter / Space opens); in the field **Alt+↓** or **F4**
  opens the calendar (`aria-keyshortcuts`); numeric keyboard on phones; button labelled "Open calendar" / «فتح التقويم»;
  error linked to the field. The calendar pop-up is the browser's own (Gregorian); its language follows the browser.
  Phase 04 may replace it with a component library calendar only through a new DC.
- **RTL/LTR:** always LTR inside, aligned to the start of the form.
- **Features:** F-07, F-08 (filters).

### C-08 SelectField
- **Purpose:** choose one value from a short list. **Class:** `select`.
- **Variants:** category (names in the current language), status (three values), role (Admin/Viewer), filter
  ("All" first, not required).
- **States:** empty ("Choose…") · filled · hover · focus · error (MSG-01) · disabled (never for permissions; own role
  is C-10 instead) · loading n/a.
- **Features:** F-02, F-03 (names), F-04, F-07, F-08.

### C-09 TextArea + CharCounter
- **Purpose:** multi-line notes; the counter shows "n / max". **Class:** `textarea` + `.hint.counter#ncount`, aligned to the **end** of the line (right in English, left in Arabic) so it stays apart from the error text at the start (DC-07, D-96).
- **Variants:** notes (max 1,000); the CharCounter alone is also used under Asset name (max 100, DR-26).
- **States:** empty ("0 / 1000") · long text (wraps) · focus · error (MSG-02 with limit) · disabled · loading n/a.
- **Long text without spaces** (URL, codes, Arabic without spaces) wraps inside the field; the field is never wider
  than its column: resize **vertical only**, `max-width: 100%` (BUG-02 / VR-04). Same rule for every input and select.
- **Content:** counter counts characters as the user sees them (Phase 03: code points).
- **Features:** F-04.

### C-10 ReadOnlyField
- **Purpose:** show a value that cannot be changed in a form. **Class:** `.ro`.
- **Use:** asset number and registration date (Edit only, DR-10), coordinates, own role in DLG-05 (BR-17).
- **States:** read-only (muted background, no border change) · empty ("—") · long text (wraps). Hover, focus,
  disabled, error, loading: n/a (not interactive).
- **Features:** F-02, F-04.

### C-11 ImageField
- **Purpose:** add, preview, replace or remove the one asset photo. **Class:** file input behind `label.btn`, `.photo`.
- **Anatomy:** label "Image" · **Choose photo** button (Must, F-05) · **Take photo with camera** button (**Could**,
  F-11, marked with C-24 in the prototype) · hint "JPG or PNG, max 5 MB" (catalog key, DR-43) · preview · Remove ·
  FieldError.
- **States:** empty · filled (preview + Remove) · focus · error (MSG-08: type or size; file not kept) · loading (busy
  while the file is checked / uploaded) · disabled (busy only).
- **Keyboard / SR:** button labels reachable with Tab, Enter/Space opens the file chooser; preview `alt` = "Photo of {name}" (DR-36).
- **Do:** replace the old image on a new choice (BR-03). **Don't:** allow more than one image.
- **Features:** F-05 (REQ-AST-07 AC1–AC4, AC6); F-11 (AC5, Could).

### C-12 StatusBadge
- **Purpose:** show an asset status. **Class:** `.badge.s-good|s-maint|s-out`.
- **Anatomy:** shape (circle / triangle / square, `aria-hidden`) + text label.
- **Variants:** good, maint, out (2.3).
- **States:** the three values; long label wraps between words (DR-01, DR-39). Hover, focus, disabled, error,
  loading, empty: n/a (status is required, BR-02; not interactive).
- **Do:** use the same badge in list, details, dashboard, popup, legend. **Don't:** show a status by colour alone.
- **Features:** F-04, F-07, F-08, F-09.

### C-13 UserStatusBadge
- **Purpose:** Active / Inactive account (DR-27). **Class:** `.ustat.on|off`.
- **Anatomy:** pill with symbol (✓ / –) + text. **States:** active, inactive; others n/a.
- **Features:** F-02 (SCR-08).

### C-14 Card
- **Purpose:** group content on a surface. **Class:** `.card`. **States:** default, long text (wraps). Not interactive (hover/focus n/a).
- **Features:** all.

### C-15 StatCard
- **Purpose:** one big number with a label (dashboard total). **Class:** `.card` + `.big`.
- **States:** default · empty (0, REQ-DSH-01 AC2) · loading (C-26) · error (C-28). Not clickable (DQ-03): hover/focus n/a.
- **Features:** F-09.

### C-16 BarRow
- **Purpose:** label · count · proportional bar (bar = count ÷ total). **Class:** `.bar-row`.
- **States:** default · empty (count 0, empty bar) · long label (wraps, never covers the count, DR-01). Not clickable (DQ-03).
- **SR:** the count is text; the bar is decoration.
- **RTL/LTR:** bar grows from the start side.
- **Features:** F-09 (REQ-DSH-02, REQ-DSH-03).

### C-17 DataTable
- **Purpose:** rows of records on screens ≥ 600 px. **Class:** `table`, `tr.click`, `.rowlink`.
- **Anatomy:** header row (`th`) · body rows · in the asset list each row has a **link on the asset number** (keyboard
  access, DR-23), shown as a link: primary colour, underlined (DC-06, D-96; colour alone would fail WCAG 1.4.1 — 2.49 : 1 to body text); the whole row is also clickable with a mouse.
- **Variants:** asset list (SCR-03), categories (SCR-07, actions column for Admin), users (SCR-08), nearby list (DLG-01, not clickable).
- **States:** default · hover (`color-row-hover`) · focus (on the row link) · long text (wraps) · empty → C-27 ·
  loading → C-26 · error → C-28 · disabled n/a.
- **Keyboard / SR:** Tab to the row link, Enter opens details; headers are `th`.
- **RTL/LTR:** column order follows reading direction; numbers and dates LTR, never broken (DR-39).
- **Features:** F-02, F-03, F-06, F-07.

### C-18 ListCard
- **Purpose:** the phone (< 600 px) form of one table row. **Class:** `.item`, `.rowlink`.
- **Anatomy:** title (name, linked — shown as a link: primary colour, underlined, DC-06) + badge · secondary line (number · category · date) · actions row (Admin, categories / users).
- **States:** default · hover · focus (title link) · long text · empty/loading/error as C-17 · disabled n/a.
- **Features:** F-02, F-03, F-07.

### C-19 Pager
- **Purpose:** move between pages of 20 (DQ-02). **Class:** row of two C-01 + "Page x of y".
- **States:** first page (Previous disabled) · middle · last page (Next disabled) · focus · hidden when there are no results.
- **RTL/LTR:** Previous at the start side; arrows (if any) mirror.
- **Features:** F-07.

### C-20 FilterBar
- **Purpose:** search + category + status + date range, shared by List and Map (REQ-MAP-05). **Class:** `.filters`, `.filters-toggle`.
- **Anatomy:** search (C-05) · category (C-08) · status (C-08) · from / to (C-07) · Apply (primary) · Clear filters (secondary).
- **Variants:** desktop one row; phone/tablet a panel opened by **"Filters"**, which shows the number of active
  filters "Filters (n)" when closed (DR-35) and has `aria-expanded`.
- **States:** default · filled (n active) · open · error (MSG-39 / MSG-15 in a banner, wrong field(s) marked; filter
  not applied) · loading (list/map shows C-26) · disabled n/a.
- **Features:** F-07, F-08.

### C-21 Toast
- **Purpose:** confirm a success. Rules design 5.9 (DR-03, DR-09, **DC-01** / VR-02, **DC-03**). **Class:** `.toast` inside one
  persistent host `#toast-host` (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) outside the re-rendered
  page, so each message is announced once.
- **Anatomy:** message text · close button ✕ (labelled "Close message" / «إغلاق الرسالة», 32 px target inside the toast).
- **Size:** compact, **sized to the message** (max 420 px, never wider than the content area minus its padding);
  long messages wrap.
- **Place (DC-03):** **top center of the content area**, the same in Arabic and English, 8 px below the sticky header.
  It floats above the content (does not push the page down) and **never covers the page title or the main actions**:
  if it would overlap the title text or a button / view switch / back link of the title area, it moves down just
  below that row (repeated row by row). It may briefly cover ordinary content (e.g. a table header or a card).
- **States:** shown · long text (wraps) · close button hover / focus. Closes by itself after **~5 s**; the timer pauses
  while the pointer is over it or focus is inside it; ✕ closes at once. Disabled n/a. Errors are **never** toasts.
- **Used by:** add / edit / delete asset (MSG-10, -30, -12), categories (MSG-33 … -35), users (MSG-36 … -38, MSG-30).
- **Features:** all with saves (F-02, F-03, F-04, F-05).

### C-22 Banner
- **Purpose:** a message not tied to one field. **Class:** `.banner.error|info|warning`.
- **Variants:** error (`role="alert"`: MSG-15, MSG-19, MSG-23, MSG-24, MSG-28, MSG-03/04 on login) · info (MSG-05
  session ended) · warning (MSG-32 location not available, F-11).
- **States:** shown · long text. Interactive states n/a.
- **Features:** all.

### C-23 FieldError
- **Purpose:** the error under one field. **Class:** `.err` (⚠ icon + text, `id="<field>-err"`).
- **States:** shown only in the error state; long text wraps.
- **SR:** linked from the field by `aria-describedby`; the field gets `aria-invalid="true"` (DR-42).
- **Features:** all forms.

### C-24 CouldTag (prototype only — not a product component)
- **Purpose:** mark controls of Feature **F-11 (Could)** in the prototype and gallery: "Optional enhancement (Could) · F-11".
- **Rule:** never shipped. If F-11 is built (T-29), its controls appear **without** this tag; if not built, they are absent.
- **Used on:** "My location" (REQ-MAP-01 AC3), "Take photo with camera" (REQ-AST-07 AC5).

### C-25 SkipLink
- **Purpose:** jump over the top bar and menu to the main content (WCAG 2.4.1, DR-28). **Class:** `.skip`.
- **States:** hidden until keyboard focus; then visible at the top start corner. **Features:** all (app frame).

### C-26 LoadingState
- **Purpose:** show that data is coming. **Class:** `.hint[role=status]` "Loading…" / «جارٍ التحميل…» (DR-34).
- **Rule:** content area only; the frame stays usable. **Features:** all data screens.

### C-27 EmptyState
- **Purpose:** explain why there is no data and what to do. **Class:** `.card` + text + optional action.
- **Variants:** no assets (MSG-13; Admin also sees "Add asset") · no results (MSG-14 + "Clear filters") · no
  categories (SCR-07 text; Admin sees "Add category") · Add asset with no categories (MSG-27 + "Go to Categories", DQ-09) ·
  map empty / no results as an overlay on C-33.
- **Features:** F-03, F-04, F-07, F-08, F-09.

### C-28 ErrorState
- **Purpose:** the server could not be reached or failed. MSG-28 in a C-22 error banner + "Try again"; typed data is kept.
- **Features:** all data screens.

### C-29 MessagePage
- **Purpose:** a whole page for a stop: "Asset not found" (MSG-16 → "Back to assets"), "Access denied" (MSG-17 →
  "Back to dashboard"), **"Page not found" (MSG-40 → "Back to dashboard", DR-51, P-10)**. **Class:** `.card` + h1 + C-01 — the single action is a **primary** button (DC-09, D-96).
- **Features:** F-01 (BR-12), F-07 (REQ-AST-04 AC3).

### C-30 TopBar
- **Purpose:** app name, user, language, log out; ☰ below 1024 px only (DR-38). **Class:** `.topbar` (sticky, `z-topbar`).
- **Variants:** desktop (name · user · role · C-03 · Log out) · phone/tablet (☰ · name; language and log out move into the drawer).
- **Features:** F-01 (log out), F-10.

### C-31 SideNav / Drawer
- **Purpose:** the main menu (design 1.2). **Class:** `nav.side` (+ `.open`, `.backdrop`).
- **Anatomy:** menu links · (drawer) close ✕, user name, C-03, Log out.
- **Variants:** side menu ≥ 1024 px; drawer < 1024 px from the start side (right in Arabic).
- **States:** default · selected (`aria-current="page"`, bold, `primary-subtle`) · hover · focus · open/closed
  (drawer) · disabled n/a (Admin-only items are hidden for the Viewer, BR-12).
- **Keyboard / SR:** opening moves focus to ✕ (DR-29); Esc, ✕, backdrop tap or a menu choice closes it and focus
  returns to ☰.
- **Features:** all; F-02 / F-04 items Admin only.

### C-32 Dialog
- **Purpose:** a focused task or confirmation on top of a screen: DLG-01 … DLG-07 (design 4.9). **Class:** `.dim` + `.dialog`.
- **Anatomy:** scrim · title (`aria-labelledby`) · body (text, fields, list) · actions row.
- **Variants:** *confirm* (danger action + safe default: DLG-02, DLG-04, DLG-06, DLG-07) · *form* (DLG-03, DLG-05,
  with C-22 banner for MSG-23/24) · *warning* (DLG-01: "Save anyway" / "Cancel").
- **States:** open · form error · loading (busy action button) · closed. Hover/focus on its buttons as C-01.
- **Keyboard / SR:** `role="dialog"`, `aria-modal`; focus starts on the safe button (or first field); Tab stays inside;
  Esc = Cancel/Stay; focus returns to the opener on close (DR-41).
- **RTL/LTR:** actions aligned to the end. Phone: full-width bottom sheet; desktop: centred, max 480 px.
- **Do:** title names the action, text names the object (number + name). **Don't:** use a dialog for success.
- **Features:** F-02 (DLG-05, DLG-06), F-03 (DLG-03, DLG-04), F-04 (DLG-02, DLG-07), F-06 (DLG-01).

### C-33 MapView
- **Purpose:** the map area. **Class:** `.map` (+ `.small`, `.pick`). Placeholder in the prototype; technology in ADR-02.
- **Variants:** full (SCR-04, initial view Saudi Arabia, NFR-04) · small (SCR-05, one pin) · picker (SCR-06 → C-37).
- **States:** default · loading · empty (MSG-13 overlay) · no results (MSG-14 overlay + Clear filters) · error (MSG-29
  + Try again; on SCR-04 also "Use the list", DR-07, DR-15) · disabled n/a.
- **Keyboard / SR:** the List view is the text alternative of the map; markers reachable by keyboard (DR-45, T-22).
- **RTL/LTR:** the map itself is not mirrored (design 5.7).
- **Features:** F-04, F-05, F-07, F-08, F-10 (AC6).

### C-34 MapMarker
- **Purpose:** one active asset on the map. **Class:** `button.mk.s-*`.
- **Variants:** good ● / maint ▲ / out ■ (2.3), white outline; **cluster** with a count when zoomed out (REQ-MAP-02 AC2 — Phase 04).
- **States:** default · hover · focus (ring) · selected (popup open). Disabled, error n/a.
- **SR:** name = "asset number + status"; cluster name = "N assets".
- **Implementation (T-22, D-88):** the shapes are drawn on the map canvas; each visible cluster and single marker has
  a real `<button>` over it (Tab stop, focus ring, Enter / click), placed by the map module (`map/map-buttons.css`).
- **Features:** F-08.

### C-35 MapLegend
- **Purpose:** explain marker colour + shape. **Class:** `.legend` — a row **above** the map, wraps, never cut (DR-06).
- **States:** static. **Features:** F-08 (REQ-MAP-03 AC1).

### C-36 MapPopup
- **Purpose:** data of the selected asset (REQ-MAP-04). **Class:** `.popup`.
- **Anatomy:** thumbnail or "No image" (MSG-31) · number · name · category · C-12 · link "View details" (44 px target, DR-30).
- **Variants:** next to the marker (≥ 600 px); bottom sheet (phone).
- **States:** open · no image · long name. **No Edit/Delete for any role** (REQ-MAP-04 AC2).
- **Features:** F-08.

### C-37 LocationPicker
- **Purpose:** set the asset location by map only — no typed coordinates (DQ-04). **Class:** `.map.pick` + `.pin` + C-10 coordinates.
- **Anatomy:** map (tap/click to place, again to move) · pin · hint · read-only coordinates · FieldError ·
  **"My location"** button (**Could, F-11**, C-24 in the prototype).
- **States:** empty · filled (pin + coordinates) · focus · error (MSG-07 no location, MSG-06 outside Saudi Arabia) ·
  map error (MSG-29; cannot save without a location) · My location unavailable (MSG-32, Could).
- **Keyboard / SR:** **keyboard method required** (move a centre crosshair with arrow keys, "Set location here") —
  DR-18, planned in T-20.
- **Features:** F-04 (REQ-MAP-01 AC1, AC2, AC4), F-11 (AC3, Could).

---

## 4. Patterns

### P-FORM — Forms and validation (design 5.6)
1. Label above each field; required marked `*` + `aria-required`. Limits stated in the message, counter where useful (name, notes).
2. Validate on **Save** (all errors at once), then on leaving a field. Focus moves to the **first** wrong field.
3. Field error = C-23 under the field (red border + icon + text, linked). Errors not about one field → C-22 at the top of the form/dialog.
4. Save sequence of SCR-06: fields → inside Saudi Arabia → nearby check → DLG-01 if needed → save (design 4, SCR-06).
5. Submit button shows busy and cannot be pressed twice (C-01 loading).
6. Typed data is never cleared after an error (except the password on SCR-01).
7. Leaving with unsaved changes (or switching language) → DLG-07 (DQ-05).

### P-MSG — Messages and toasts
- Success → C-21 toast, specific text (MSG-10, -12, -30, -33 … -38). Errors → C-23 or C-22, never toasts.
- Session ended → SCR-01 with C-22 info (MSG-05). Every text from the catalog (design 4.10) in both languages.

### P-CONFIRM — Confirmation
- Before destructive or irreversible-for-the-user actions: delete asset (DLG-02), delete category (DLG-04),
  deactivate user (DLG-06), discard changes (DLG-07); and the nearby warning (DLG-01).
- Title = action; text = object (number + name); safe button has default focus; destructive button is danger.
- **No** confirmation for reactivate (DQ-08) or for non-destructive saves.

### P-STATE — Empty, loading, error
| Situation | Component | Text |
|---|---|---|
| Data loading | C-26 (or busy button) | "Loading…" |
| No data at all | C-27 | MSG-13 (+ Add asset for Admin) / "No categories yet." / MSG-27 |
| Search/filter finds nothing | C-27 | MSG-14 + Clear filters |
| Server error | C-28 | MSG-28 + Try again (data kept) |
| Map service error | C-33 error | MSG-29 + Try again (+ Use the list) |
| Not found / no permission / unknown page | C-29 | MSG-16 / MSG-17 / MSG-40 |

### P-NAV — Navigation
- One menu (C-31), one click to every main screen (NFR-09). Landing page after login: Dashboard.
- Admin-only destinations hidden for the Viewer; a direct URL shows C-29 MSG-17 (BR-12).
- List ↔ Map with C-04 keeps search and filters. "Back to assets" keeps them too.
- Each screen has its own page title "<screen> — GeoAssets" (DR-32) and a SkipLink (C-25).

### P-LIST — Lists and tables
- ≥ 600 px: C-17 DataTable; < 600 px: C-18 ListCard. Same data and order.
- Asset list: newest registration first, 20 per page, C-19 Pager, no sort control (DQ-02); count "N assets" announced politely.
- Each row has a keyboard link (asset number in the table, name in the card).

### P-DIALOG — Dialogs
- C-32 only; at most one open; it never opens another dialog. Esc closes without changes. Focus trapped and returned.

### P-MAP — Map
- Initial view = Saudi Arabia (NFR-04). Markers = colour + shape (C-34) with C-35 legend above the map.
- Many markers → clusters with a count (REQ-MAP-02 AC2). Tap a marker → C-36 popup → "View details".
- Location is picked on the map only (C-37), never typed (DQ-04). Inside Saudi Arabia (BR-16, MSG-06).
- Map failure never blocks the rest of the page (C-33 error); the List view is always the fallback.
- The base map attribution required by the map provider is always visible (ADR-02, Phase 04).

---

## 5. Coverage

### 5.1 Components → Features
| Feature | Components |
|---|---|
| F-01 Sign-in and session | C-01, C-02, C-03, C-05, C-06, C-14, C-22, C-23, C-29, C-30 |
| F-02 User management | C-01, C-02, C-05, C-06, C-08, C-10, C-13, C-17, C-18, C-21, C-22, C-23, C-32 |
| F-03 Asset categories | C-01, C-05, C-17, C-18, C-21, C-22, C-27, C-32 |
| F-04 Asset records | C-01, C-05, C-08, C-09, C-10, C-12, C-21, C-23, C-27, C-32, C-33, C-37 |
| F-05 Asset photo | C-11, C-36 (thumbnail), MSG-31 placeholder |
| F-06 Nearby-asset warning | C-32 (warning variant), C-17 (nearby list) |
| F-07 List, details, search, filters | C-04, C-07, C-08, C-12, C-17, C-18, C-19, C-20, C-26, C-27, C-28, C-29 |
| F-08 Map view | C-04, C-20, C-33, C-34, C-35, C-36 |
| F-09 Dashboard | C-12, C-15, C-16, C-26, C-28 |
| F-10 Bilingual, Saudi context | C-03, C-07 (DD/MM/YYYY), all components (RTL/LTR), C-33 (initial view) |
| F-11 Field-capture helpers (**Could**) | C-11 camera variant, C-37 "My location", C-22 warning (MSG-32); C-24 in the prototype |
| All | C-14, C-21 … C-26, C-28, C-30, C-31 |

### 5.2 Checklist (product-design skill, Step 2)
| Check | Result |
|---|---|
| Tokens: colours (brand, semantic, status), typography AR/EN, spacing, radius, elevation, breakpoints, z-index, motion | ✅ section 2 |
| Contrast ratios for text/background pairs | ✅ 2.4 (two failures found and fixed: DR-20, DR-21) |
| Every component: purpose, anatomy, variants, all states, keyboard/SR, RTL/LTR, content, do/don't, Features | ✅ section 3 (common rules at its top; "n/a" states named) |
| Patterns: forms, messages, confirmation, empty/loading/error, navigation, lists, dialogs, map | ✅ section 4 |
| Component gallery with every component in every state | ✅ prototype `#/gallery`; screenshots `screens/GALLERY-components_*` |
| F-11 controls marked Could | ✅ C-11, C-37, C-24 |
