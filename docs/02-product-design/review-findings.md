# Phase 02 — Design Review Findings

| Item | Value |
|---|---|
| Reviewed | `prototype/index.html` and `design.md` v1.0 (manual review); prototype before fixes (automated run, `prototype-test-report.md`) |
| Review date | 2026-12-10 (DR-01 … DR-19) · **2026-12-13 (DR-20 … DR-51, Batch 2 quality evaluation, section "Batch 2" below)** |
| How | DR-01 … DR-11: manual review in a real browser, desktop and 400 px mobile, Arabic (RTL) and English (LTR). DR-12 … DR-18: automated Playwright run, 31 checks, 360 / 400 / 768 / 1366 px, AR + EN, Admin + Viewer |
| Result | DR-01 … DR-10, DR-12, DR-15, DR-16 fixed (prototype + `design.md` v1.2) · DR-11 observation for the Business Owner · DR-13, DR-17, DR-18 recorded as inputs for Phase 03 · DR-14 resolved by design question DQ-10 (Business Owner decision, BR-22) · DR-19 enhancement added (design decision) · **2026-12-13:** DR-20 … DR-44 and DR-51 fixed in the prototype and documents; DR-45 … DR-50 deferred, each linked to a task; DR-13, DR-17, DR-18 now linked to tasks (table B5) |

Severity: **High** = blocks a task or hides information · **Medium** = clearly wrong but there is a workaround · **Low** = cosmetic or wording. · **Enhancement** = not a defect; an improvement not required by any REQ.

| ID | Screen | Finding | Severity | Fix | Status |
|---|---|---|---|---|---|
| DR-01 | SCR-02 Dashboard (mobile, EN) | A long status label ("Needs maintenance") overlaps the count. The status badge could not wrap, and the label column had a fixed minimum width. | Medium | Bar rows use flexible columns. Labels wrap and can never cover the count, which has its own column. Guideline added (5.6a). | Fixed |
| DR-02 | All screens | A 1,000-character note or a long name with no spaces pushes the page wider than the screen, and other elements go off-screen. | High | Every piece of user-entered text (asset name, notes, category names, user names, usernames, search terms) wraps with `overflow-wrap: anywhere`. Grid and flex columns may shrink (`minmax(0, 1fr)`, `min-width: 0`). New rule in UI guidelines 5.6a. | Fixed |
| DR-03 | All screens with success messages | The toast appears in the middle of the top third and covers the demo bar. | Medium | One position for every success message: top of the content area, just below the app header, which stays at the top when the page scrolls. New rule in UI guidelines 5.9. | Fixed |
| DR-04 | App frame, mobile drawer | Tapping the dark area outside the menu does not close it, and there is no close button. | Medium | The drawer closes on a tap outside it, with a close button (✕) in the drawer, with `Esc`, and when a menu item is chosen. Section 1.2 updated. | Fixed |
| DR-05 | SCR-03 / SCR-04, "Filters" button | The button text is not vertically centered. | Low | All buttons center their content vertically and horizontally (UI guidelines 5.5). | Fixed |
| DR-06 | SCR-04 Map (mobile) | The legend is cut off and "Out of service" is hidden. | High | The legend is no longer drawn over the map. It is a row directly above the map, wraps on small screens, and is always fully visible (SCR-04, 5.2). | Fixed |
| DR-07 | Prototype demo control | "Simulate map error" seemed to do nothing on desktop. The simulated error only affected the Map view, so on any other screen nothing visible changed. | Low | The simulated error now affects every map (Map view, details map, location picker), and turning it on opens the Map view. The design now defines the map-error state for SCR-05 and SCR-06 too. | Fixed |
| DR-08 | Prototype demo control | After "Simulate: my account deactivated", the state and its banner stayed after switching to another user. | Low | Every demo login (Admin / Viewer buttons, and the login form) resets the simulated deactivation and clears the banner. | Fixed |
| DR-09 | SCR-05, SCR-06, SCR-07, SCR-08 | Success messages do not say what happened (one generic "saved" message). | Medium | A specific message for each action: asset added / changes saved / asset deleted; category added / renamed / deleted. The same rule is applied to user actions (created / changes saved / deactivated / reactivated). Message catalog 4.10 updated (MSG-10 changed, MSG-33 … MSG-38 added). | Fixed |
| DR-10 | SCR-06 Add asset | The asset number and registration date are shown on the Add form as "Set automatically", which means nothing before saving. | Low | Hidden on the Add form; shown read-only on the Edit form only. REQ-AST-02 AC2 wording updated in `requirements.md` v1.2 (design change, no business rule changed). | Fixed |
| DR-11 | SCR-06 Asset name | There is no minimum length for the asset name; a single character is accepted. | — (observation) | No change. The approved rule (Q-13, BR-13) sets only "required" and "max 100". Listed for the Business Owner to confirm during the Phase 02 review. | Observation — for Business Owner |
| DR-12 | SCR-03 / SCR-04 date filter | Date inputs do not show DD/MM/YYYY (NFR-04): the native browser date field shows its own format, often MM/DD/YYYY. (T09) | Medium | Date fields are typed and shown as DD/MM/YYYY in both languages (placeholder "DD/MM/YYYY", left-to-right). An impossible or wrongly formatted date (e.g. 31/02/2026, 2026-11-01) shows the new message MSG-39 and the filter is not applied. Rule added to UI guidelines 5.6b; SCR-03 updated. | Fixed |
| DR-13 | SCR-06 location | The Saudi Arabia check uses a rectangle, so a point in Amman, Jordan (31.9, 35.9) is accepted. (T13) | Medium (product) / prototype limit | Not fixed in the prototype (rough stand-in by design). Phase 03 must validate against the real boundary of Saudi Arabia (BR-16) and record the boundary source in an ADR. Recorded in design.md section 8. | Input for Phase 03 |
| DR-14 | SCR-01, SCR-08 usernames | Usernames are case-sensitive: "Admin" can be created although "admin" exists, and "ADMIN" cannot log in. (T05, T17) | Medium | Raised as design question DQ-10. The Business Owner decided (2026-12-10): usernames are case-insensitive on create, edit and login; passwords stay case-sensitive. New business rule BR-22 (requirements.md v1.3); applied in design.md v1.3 and the prototype. | Resolved by DQ-10 |
| DR-15 | SCR-04, SCR-05, SCR-06 maps | The map error is simulated on the Map view only, not on the details map or the location picker. (T24) | Low | Same fix as DR-07: the map error state (MSG-29, "Try again") is defined in design.md for all three maps and shown on all three in the prototype. | Fixed |
| DR-16 | Prototype demo control | After "Simulate: my account deactivated", the demo user stays inactive until "Reset demo data". (T23) | Low | Each quick login (Admin / Viewer buttons) restores that demo user: active, with its original role. This also covers a demo user deactivated or changed on the Users screen. | Fixed |
| DR-17 | All Admin actions | Roles are enforced only in the user interface in the prototype; Admin actions can be called from the browser console. (T03) | High (product) / prototype limit | Not fixed (the prototype has no server). Phase 03 must enforce every role check and BR-17/BR-18 on the server (NFR-07); Phase 05 must include API tests that call Admin actions as Viewer and without login. Recorded in design.md section 8. | Input for Phase 03 / 05 |
| DR-18 | SCR-06 location picker | There is no keyboard way to pick a location; mouse or touch only. (T29) | Medium (accessibility) | Not fixed now. The Phase 03 map choice must support keyboard use (move the marker with arrow keys, confirm with Enter) or offer another accessible way that still does not allow typing coordinates (DQ-04). Recorded in design.md section 8. | Input for Phase 03 |
| DR-19 | SCR-01 Login, DLG-05 User form | **Enhancement, not a defect.** There is no way to show the password while typing, which makes typing errors likely on mobile. Not required by any REQ; added for usability on mobile (NFR-09). **Design decision, no business rule change** (passwords stay case-sensitive, BR-22; min 8 characters). | Enhancement | Show/hide toggle (eye icon button) on every password field: login (SCR-01) and user form (DLG-05). Masked by default; accessible label in both languages ("إظهار كلمة المرور" / "إخفاء كلمة المرور", "Show password" / "Hide password") that changes with the state; the field is masked again after submit and when the dialog closes; the button sits at the end of the field and mirrors in RTL / LTR. Rule added to UI guidelines 5.6c and to SCR-01 / DLG-05. | Done |

## Re-check after the fixes
- Prototype script: syntax check passed.
- Automated smoke checks of the prototype logic (Node, no browser): 88 of 88 pass after the DR-12 / DR-15 / DR-16 fixes, BR-22 (DQ-10) and DR-19.
- The Playwright run in `prototype-test-report.md` was made on the version **before** the fixes; it should be re-run on the current prototype.
- Cross-reference check of `design.md`: every REQ is in the coverage table, and every MSG, SCR, DLG and FLOW reference is defined.
- Visual layout (wrapping, legend, toast position, drawer) must be checked again in a real browser by the reviewer. Automated checks cannot see the layout.

---

# Batch 2 — Quality evaluation (product-design Step 5), 2026-12-13

| Item | Value |
|---|---|
| Object | `prototype/index.html` as committed in 79af177 (before) and after the Batch 2 fixes; `design.md` v1.6; `design-system.md` v1.0 |
| Methods | (1) Heuristic evaluation against **Nielsen's 10 usability heuristics** (one evaluator: the AI, by walking every flow in AR and EN at 360 and 1366 px; a second human evaluator is recommended in the joint review). (2) **WCAG 2.1 level AA basics** checklist. (3) Contrast computed from the tokens (`design-system.md` 2.4). (4) Automated checks `tools/check-prototype.js` (Playwright + Chromium 156; 234 checks: labels, accessible names, alt text, text contrast of every visible element, no horizontal scroll at 320 / 360 / 1366 px, touch targets at 360 px, page titles, keyboard row access, dialog focus, error linking, Could tags, gallery). (5) Look at the 92 screenshots in `screens/`. |
| Automated result | **Before** (prototype of 79af177): 42 of 214 checks failed — text contrast (24), page titles (6), keyboard row access, dialog focus trap and return, error linking, Could tags, gallery (2 each). **After:** 234 of 234 pass (`tools/check-report.json`; the after-run has 20 more checks because the "Page not found" route was added). |
| Not covered by tools | Real screen readers (NVDA, VoiceOver, TalkBack), real map, real fonts, real devices → DR-47, DR-49, T-25 / Phase 05 |

Type: **Defect** = breaks a requirement, an approved design rule or a WCAG 2.1 AA criterion · **Enhancement** = not
required, improves use. Severity as above (High / Medium / Low). Status: **Fixed** (in this batch) · **Deferred**
(linked to a task) · **Open** (needs a decision).

## B1. Findings DR-20 … DR-51

| ID | Source | Screen / component | Finding | Type | Severity | Fix | Status |
|---|---|---|---|---|---|---|---|
| DR-20 | WCAG 1.4.3 | C-12 StatusBadge (all screens) | "Needs maintenance" text `#B26A00` on white is **4.24:1** (needs 4.5:1); 3.92:1 on the page background. | Defect | Medium | New token `color-status-maint-text` `#8A5300` (6.33:1) for the text; the triangle keeps `#B26A00` (shape needs 3:1). | Fixed |
| DR-21 | WCAG 1.4.11 | C-05 … C-09 inputs | Input borders `#D0D4DA` are **1.49:1** against white (needs 3:1): fields are hard to see. | Defect | Medium | New token `color-border-control` `#80868B` (3.68:1) for controls; `color-border` stays for decorative dividers only. | Fixed |
| DR-22 | H1 visibility; design 4.0 | C-01 Button (Log in, Save) | The design says submit buttons show a busy state and cannot be pressed twice; the prototype had no busy state. | Defect | Low | Busy variant (spinner, `aria-busy`, disabled) in C-01; used on Log in and asset Save; shown in the gallery. | Fixed |
| DR-23 | WCAG 2.1.1 keyboard | C-17 / C-18 asset list (SCR-03) | Rows and cards open only with a mouse click: a keyboard user **cannot open an asset**. | Defect | **High** | Each row has a real link (asset number in the table, name in the card); the row click stays for mouse users. | Fixed (PC K1) |
| DR-24 | WCAG 2.4.7 | all | Focus indicator was the browser default, thin and inconsistent (invisible on some links). | Defect | Low | One focus ring token (3 px `color-focus`, 2 px offset) on every focusable element. | Fixed |
| DR-25 | H9 errors | C-20 FilterBar | A wrong "From" date marked both date fields red. | Defect | Low | Only the wrong field(s) are marked and linked to the message; MSG-15 marks both (both are involved). | Fixed |
| DR-26 | H5 error prevention | SCR-06 Asset name | Notes have a counter but the 100-character name has none; the limit is discovered only on Save. | Enhancement | Low | CharCounter "n / 100" under the name (design-system C-09). | Fixed — enhancement approved by the user (D-55) |
| DR-27 | H4 consistency | SCR-08 Users | Active / Inactive shown as coloured text, unlike every other status in the app. | Enhancement | Low | New component C-13 UserStatusBadge (symbol + text). | Fixed — enhancement approved by the user (D-55) |
| DR-28 | WCAG 2.4.1 | App frame | No way to skip the menu. | Defect | Low | C-25 SkipLink "Skip to content". | Fixed |
| DR-29 | WCAG 2.4.3 | C-31 Drawer (phone) | Opening the drawer left focus behind it; closing did not return focus. | Defect | Low | Focus moves to ✕ on open; returns to ☰ on close; ☰ has `aria-expanded`. | Fixed |
| DR-30 | NFR-09, design 5.4 (44 px) | C-36 MapPopup | "View details" link was about 20 px high. | Defect | Low | 44 px target. | Fixed |
| DR-31 | Good practice (WCAG 2.3.3, AAA) | Drawer, spinner | Motion ignores the "reduce motion" setting. | Enhancement | Low | `prefers-reduced-motion` turns transitions off (token 2.9). | Fixed — enhancement approved by the user (D-55) |
| DR-32 | WCAG 2.4.2 | all | Every screen had the same page title. | Defect | Low | Title "<screen> — GeoAssets" per screen (asset name on details). | Fixed (PC A7) |
| DR-33 | WCAG 4.1.2 | C-31 menu, C-04 view switch | Current page / view only shown visually. | Defect | Low | `aria-current="page"`. | Fixed |
| DR-34 | WCAG 4.1.3 | C-26 Loading, result count | "Loading…" and "N assets" not announced after filtering. | Defect | Low | `role="status"` / `aria-live="polite"`. | Fixed |
| DR-35 | H1 visibility | C-20 FilterBar on phones | With the filter panel closed, nothing shows that filters are active; the user may think assets are missing. | Enhancement | Medium | Button reads "Filters (n)" when n filters are active; `aria-expanded`. | Fixed — enhancement approved by the user (D-55) |
| DR-36 | WCAG 1.1.1 | C-11, C-36 photos | Photo had an empty `alt`. | Defect | Low | `alt` = "Photo of {name}" (catalog key). | Fixed |
| DR-37 | H4 consistency (spec SCR-05) | SCR-05 on phones | Spec puts Edit / Delete at the bottom on phones; prototype kept them in the title row. | Defect | Low | Title row on ≥ 600 px; bottom row on phones. | Fixed |
| DR-38 | H8 minimalist | C-30 TopBar ≥ 1024 px | The ☰ menu button was visible on desktop next to the always-visible side menu (CSS order bug). | Defect | Low | ☰ only below 1024 px. | Fixed |
| DR-39 | Visual check (gallery) | C-12, C-17 narrow cells | In narrow table cells the status label and the asset number broke inside a word (e.g. "بحال/ة", "GA-00000/1"), side effect of the DR-02 wrap rule. | Defect | Low | Badges wrap only between words; asset numbers and dates never wrap (`num`). Rule added to design-system section 3. | Fixed |
| DR-40 | H2 real-world language; CR-02 | SCR-06 "My location (optional)", "Take or choose photo" | (a) "optional" is a priority word from the requirements, not user language. (b) The Must file choice and the Could camera capture were one control, so the Could item could not be left out. | Defect | Medium | "My location" without "(optional)"; image control split into **Choose photo** (Must, F-05) and **Take photo with camera** (Could, F-11). F-11 controls carry the prototype-only C-24 CouldTag. | Fixed (PC K6) — enhancement approved by the user (D-55) |
| DR-41 | WCAG 2.4.3 | C-32 Dialog | Focus was not kept inside open dialogs and did not return to the opening button. | Defect | Medium | Focus trap; Esc closes; focus returns to the opener. | Fixed (PC K2–K4) |
| DR-42 | WCAG 3.3.1, 1.3.1 | all forms | Field errors were visible but not linked to the field (`aria-invalid`, `aria-describedby` missing; required not exposed). | Defect | Medium | C-23 FieldError linked; `aria-required` on required fields. | Fixed (PC K5) |
| DR-43 | F-10 AC4, design 5.7 | C-11 image hint | "JPG / PNG ≤ 5 MB" was hard-coded, not from the catalog. | Defect | Low | Catalog key `imgHint` in AR and EN. | Fixed |
| DR-44 | WCAG 3.1.2 | C-03 LanguageSwitch | "English" inside the Arabic page (and «العربية» in English) had no language mark, so a screen reader reads it with the wrong voice. | Defect | Low | `lang` attribute on the switch. | Fixed |
| DR-45 | WCAG 2.1.1; REQ-MAP-02 AC2 | C-33 / C-34 real map | With up to 10,000 markers in clusters, keyboard and screen-reader access to markers depends on the map library. The List view is a full text alternative (same filters), but markers must still be focusable with a name. | Defect (risk) | Medium | Phase 04: markers and clusters focusable, name "number + status", Enter opens the popup; check with keyboard. | **Deferred → T-22** (test TC-75) |
| DR-46 | WCAG 1.4.11 | C-34 / C-35 on real tiles | Marker shape contrast is checked on the placeholder only (≥ 3.48:1); real base-map tiles are unknown. | Defect (risk) | Medium | Check on the chosen base map; white outline already in the design. | **Deferred → T-22** (TC-75) |
| DR-47 | Design system 2.5; E-06 | Typography | Final Arabic + Latin font not chosen; prototype and baselines use system fonts (Segoe UI / Tahoma on Windows). Licence of candidate fonts `UNVERIFIED`. | Open item | Low | Choose and verify the font (licence at the official source) in T-08; then regenerate baselines through DC-NN (section 10 of design.md). | **Deferred → T-08** |
| DR-48 | NFR-03 | All screens at 600–1023 px | Baselines and automated checks use 320 / 360 / 1366 px; the tablet range was last checked on 2026-12-10 (768 px). | Enhancement | Low | Include 768 px in the T-25 pass. | **Deferred → T-25** |
| DR-49 | WCAG 4.1.2, 1.3.1 | All | No test with a real screen reader yet (tools check names and roles only). | Open item | Medium | One pass with NVDA (Windows) and VoiceOver or TalkBack (phone) on the built app. | **Deferred → T-25** (TC-73) |
| DR-50 | Edge-case matrix | UI error and busy states | 9 edge cases have no planned test: empty login fields, double submit (login, asset save), server error in the UI (login, dialog, dashboard, image upload), map error (SCR-04, SCR-06). | Defect (test plan) | Medium | Add them to the E2E smoke / manual set (e.g. by stubbing the API with Playwright route interception). | **Deferred → T-27 → covered (2026-12-15):** empty login fields (login.test), double submit login / asset save, server error at login / in the category dialog / at image upload (login, form, categories tests, T-27), dashboard error (dashboard.test), map error SCR-04 / SCR-06 (map.test, form.test) (Phase 05 test design) |
| DR-51 | Consistency with Phase 03 (P-10, D-40) | SCR-09 | MSG-40 "Page not found" was accepted in Phase 03 but missing from the design and the prototype (an unknown URL showed the dashboard). | Defect | Low | MSG-40 added to the catalog (design 4.10), SCR-09 and C-29; prototype shows it for unknown routes. | Fixed (PC A3, screenshot SCR-09-page-not-found) |

## B2. Heuristic evaluation — Nielsen's 10 usability heuristics

| # | Heuristic | Assessment of the design | Findings |
|---|---|---|---|
| H1 | Visibility of system status | Good: loading states, toasts that say what happened, result count, active menu item, map/legend. Gaps were busy buttons and hidden active filters on phones. | DR-22, DR-34, DR-35 (fixed) |
| H2 | Match between system and the real world | Arabic-first texts, field words (asset, category, status), DD/MM/YYYY, Saudi map. "optional" was requirement language. | DR-40 (fixed) |
| H3 | User control and freedom | Cancel everywhere, Esc closes dialogs and drawer, "Back to assets" keeps filters, discard warning (DQ-05). No undo after archiving, by business rule (BR-05), mitigated by DLG-02. | — (accepted: BR-05) |
| H4 | Consistency and standards | One badge for asset status everywhere; one toast position; one button system. User status and mobile Edit/Delete placement were inconsistent. | DR-27, DR-37 (fixed) |
| H5 | Error prevention | Required marks, counters, confirmations for destructive actions, nearby warning, map-only location (no typing errors). | DR-26 (fixed) |
| H6 | Recognition rather than recall | Labels above fields, legend always visible, coordinates shown read-only, filters visible on desktop. | DR-35 (fixed) |
| H7 | Flexibility and efficiency of use | One click to every main screen; Enter submits; List/Map keep filters. Keyboard method for the location picker still missing. | DR-18 (→ T-20) |
| H8 | Aesthetic and minimalist design | Few components, one primary action per area, no decoration. Extra ☰ on desktop. | DR-38 (fixed) |
| H9 | Help users recognize, diagnose and recover from errors | Messages say how to fix (MSG catalog); errors under the field; data kept. Date error marked the wrong field; errors not linked for screen readers. | DR-25, DR-42 (fixed) |
| H10 | Help and documentation | Hints where needed (map hint, image formats, date format). No help pages needed for an internal tool (NFR-09). Hint text was hard-coded. | DR-43 (fixed) |

## B3. Accessibility — WCAG 2.1 level AA basics checklist

| Criterion | What was checked | Result |
|---|---|---|
| 1.1.1 Non-text content | Photos, markers, icon buttons have names | Pass after DR-36 |
| 1.3.1 Info and relationships | Labels linked; table headers; required and error state exposed | Pass after DR-42 |
| 1.3.2 Meaningful sequence / 1.3.4 Orientation | DOM order = reading order in RTL and LTR; portrait and landscape | Pass |
| 1.4.1 Use of colour | Status = colour + shape + text; errors = colour + icon + text; user status symbol | Pass (DR-27) |
| 1.4.3 Contrast (minimum) | All token pairs (design-system 2.4) + every visible text element (PC A4) | Pass after DR-20 |
| 1.4.4 Resize text / 1.4.10 Reflow | No horizontal scroll at 320 px (= 400 % zoom of 1280 px) on every screen, AR and EN (PC A5) | Pass |
| 1.4.11 Non-text contrast | Control borders, focus ring, status shapes ≥ 3:1 | Pass after DR-21; real map → DR-46 |
| 1.4.12 Text spacing | Line height 1.5, no fixed-height text boxes | Pass |
| 1.4.13 Content on hover or focus | Popup opens on click/tap, closes by user | Pass |
| 2.1.1 Keyboard | Every control reachable; list rows; dialogs; drawer | Pass after DR-23; location picker → DR-18 / T-20; real map markers → DR-45 / T-22 |
| 2.1.2 No keyboard trap | Dialog trap is intentional and Esc leaves it | Pass |
| 2.4.1 Bypass blocks | SkipLink | Pass after DR-28 |
| 2.4.2 Page titled | One title per screen | Pass after DR-32 |
| 2.4.3 Focus order | Dialogs, drawer, first error field | Pass after DR-29, DR-41 |
| 2.4.4 Link purpose | "View details", "Back to assets", "Go to Categories" | Pass |
| 2.4.6 Headings and labels | One h1 per screen; descriptive labels | Pass |
| 2.4.7 Focus visible | Focus ring token | Pass after DR-24 |
| 2.5.3 Label in name | Accessible names contain the visible text | Pass |
| Target size (design 5.4: 44 px; WCAG 2.5.5 is AAA) | All buttons/links that are not inline text at 360 px (PC A6) | Pass after DR-30 |
| 3.1.1 Language of page / 3.1.2 Language of parts | `<html lang dir>` per language; language switch marked | Pass after DR-44 |
| 3.2.1 On focus / 3.2.2 On input | No change of context on focus or typing; filters apply on "Apply" | Pass |
| 3.3.1 Error identification / 3.3.3 Error suggestion | Text under the field, saying how to fix | Pass after DR-42 |
| 3.3.2 Labels or instructions | Labels, required marks, formats (DD/MM/YYYY, JPG/PNG ≤ 5 MB) | Pass |
| 3.3.4 Error prevention (legal, financial, data) | Confirmation before archive, delete, deactivate, discard | Pass |
| 4.1.2 Name, role, value | Buttons, toggles (`aria-pressed`, `aria-expanded`), current page | Pass after DR-33; real screen reader → DR-49 |
| 4.1.3 Status messages | Toast, loading, result count, alerts | Pass after DR-34 |

## B4. Consistency, responsive widths, RTL/LTR, functional checks
- Every screen is composed of catalog components only (design.md section 4 lists them per screen). One component was
  missing from the old design (user status → C-13, DR-27).
- 92 screenshots (23 views × AR/EN × 360/1366 px) have no horizontal overflow and no script errors
  (`screens/capture-report.json`). RTL/LTR mirror correctly (menu side, drawer side, password toggle, pager, dialog actions).
- Functional checks: all earlier prototype checks still apply (`prototype-test-report.md`); Batch 2 adds the keyboard
  and focus checks K1–K6 and the gallery check G1.

## B5. Deferred and open items → tasks (none unlinked)
Each task below is a GitHub issue (sub-issue of its Feature) and its body names the DR items it handles
(`scripts/tracking/create-issues.ps1`, 2026-12-13). DR-18 moved from T-20 to T-33 (location picker, plan.md).

| Finding | What remains | Task | Test |
|---|---|---|---|
| DR-11 | BO to confirm "no minimum length" for asset names | Joint review (BO) | — |
| DR-13 | Real Saudi Arabia boundary on the server | T-13 | TC-05, TC-06, TC-41 |
| DR-17 | Every Admin action refused by the server for Viewer / anonymous / deactivated | T-05, T-07, T-26 | TC-20 |
| DR-18 | Keyboard method for the location picker | T-33 | TC-73 |
| DR-45 | Keyboard / screen-reader access to markers and clusters | T-22 | TC-75 |
| DR-46 | Marker and legend contrast on real tiles | T-22 | TC-75 |
| DR-47 | Final font (licence verified), baselines regenerated by DC | T-08 | visual review — **T-08 (2026-12-14): Noto Sans Arabic + Noto Sans self-hosted, OFL 1.1 verified (ADR-07); baseline regeneration through a DC still open** |
| DR-48 | 768 px tablet check | T-25 | T-25 checklist |
| DR-49 | Real screen-reader pass | T-25 | TC-73 |
| DR-50 | Tests for UI error / busy states from the edge-case matrix | T-27 | new TCs in Phase 05 |
| DQ-11 | Concurrent changes (edge-cases.md) | Joint review (BO) | after the answer |
