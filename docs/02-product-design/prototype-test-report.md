# Phase 02 — Prototype Test Report (automated run)

| Item | Value |
|---|---|
| Object under test | `docs/02-product-design/prototype/index.html` (version before review fixes) |
| Date | 2026-12-10 |
| Tool | Playwright, headless Chromium |
| Viewports | 360, 400, 768, 1366 px |
| Languages / roles | Arabic (RTL) and English (LTR) · Admin and Viewer |
| Result | 31 checks: **18 passed**, **13 failed or noted** |

This run complements the manual review in `review-findings.md` (DR-01 … DR-11).

## Results

| ID | Check | Result | Notes |
|---|---|---|---|
| T01 | No horizontal scroll on any screen, normal data (4 widths × 2 languages × 2 roles × 7 screens) | PASS | |
| T02 | Long name (100 chars) and note (1,000 chars, no spaces) do not break the layout | **FAIL** | Page becomes ~8,000 px wide on desktop and mobile. Same as DR-02. |
| T03 | Viewer: no admin buttons; direct URLs `#/new`, `#/edit/1`, `#/users` show "Access denied" | PASS (UI) | Admin actions can still be called from the browser console. Expected in a prototype with no server; Phase 03/05 must enforce roles on the server (NFR-07). |
| T04 | Inactive user is refused; wrong password gives a generic message | PASS | |
| T05 | Username letter case at login ("ADMIN") | NOTE | Refused. The rule is not defined; see T17. |
| T06 | Search is partial and case-insensitive ("pole" → 4 results) | PASS | |
| T07 | "From" date after "To" date shows a validation message | PASS | |
| T08 | Filters are kept when switching List → Map (6 markers = 6 results) | PASS | |
| T09 | Date filter shows DD/MM/YYYY (NFR-04) | **FAIL** | Native date input: the browser shows its own format (often MM/DD/YYYY). |
| T10 | Dashboard total = 45, statuses sum to the total, archived asset not counted | PASS | |
| T11 | Nearby warning for the same category within 10 m; no warning for another category | PASS | |
| T12 | Location outside Saudi Arabia is refused | PASS | |
| T13 | Location in Amman, Jordan (31.9, 35.9) is refused | **FAIL** | Accepted: the prototype uses a rectangle around Saudi Arabia. Phase 03 must use the real boundary. |
| T14 | Leaving the form with unsaved data asks "Discard changes?" | PASS | |
| T15 | A category linked only to an archived asset cannot be deleted (BR-11) | PASS | |
| T16 | Duplicate category names are refused per language (English case-insensitive) | PASS | |
| T17 | Username uniqueness ignores letter case | **FAIL** | "Admin" is created although "admin" exists. Rule needed. |
| T18 | Admin cannot change own role; own row has no Deactivate | PASS | |
| T19 | Mobile drawer closes when tapping outside it | **FAIL** | Same as DR-04. |
| T20 | Mobile drawer closes with Esc or a close button | **FAIL** | Same as DR-04. |
| T21 | Deactivated user is logged out at the next action | PASS | |
| T22 | Demo "account deactivated" banner disappears after logging in as another user | **FAIL** | Same as DR-08. |
| T23 | Demo users can log in again after "Simulate: my account deactivated" | **FAIL** | The simulated user stays deactivated until "Reset demo data". |
| T24 | "Simulate map error" shows the error on every map | **FAIL** | Shown on the Map view only. Not on the asset details map or the asset form map, and nothing changes on other screens. Related to DR-07. |
| T25 | Toast does not cover the app header or the demo bar | **FAIL** | Toast at 56 px; the header ends at 103 px. Same as DR-03. |
| T26 | Paging: 20 per page, newest first | PASS | |
| T27 | Old URL of an archived asset shows "Asset not found" | PASS | |
| T28 | Language choice is remembered after reload (DQ-01) | PASS | |
| T29 | Location can be picked with the keyboard | NOTE | Mouse or touch only. Accessibility point for the map choice in Phase 03. |
| T30 | No categories → "Add a category first" with a link (DQ-09) | PASS | |
| T31 | No JavaScript errors in the console | PASS | |

## New findings (not in the manual review)

| ID | Finding | Action |
|---|---|---|
| DR-12 | Date filter does not show DD/MM/YYYY (T09) | Prototype + UI guideline: show dates as DD/MM/YYYY in date inputs too |
| DR-13 | The Saudi Arabia check uses a rectangle; Amman is accepted (T13) | Note for Phase 03: validate against the real boundary polygon (ADR) |
| DR-14 | Usernames are case-sensitive; "Admin" and "admin" can both exist (T17) | Question for the Business Owner; proposed: unique ignoring case, login ignores case |
| DR-15 | Map error is simulated on the Map view only (T24) | Show the map error state on all three maps; define it in design.md for each map |
| DR-16 | Simulated deactivation keeps the demo user inactive (T23) | Demo only: restore demo users on each quick login |
| DR-17 | Roles are enforced only in the UI in the prototype (T03) | Note for Phase 03/05: server-side role checks + API tests |
| DR-18 | No keyboard way to pick a location (T29) | Note for Phase 03 map choice (accessibility) |
