# Feature acceptance — checklist (Phase 05, test-strategy 7.2)

| Item | Value |
|---|---|
| Created | 2026-12-15, T-35 (Refs #43), generated from `traceability-matrix.md` section 0 and `requirements.md` |
| Release candidate | RC-1 = `main` at the start of Phase 05 (see `results/automated.md`) |
| Evidence filled | 2026-12-16, T-40 (Refs #49), by the AI. Automated TCs: every TC id is named in a test; all passed in CI #119 on 0e3bbb6. Manual TCs: the run files in `results/`. **AC-level** = a TC whose catalogue row names that AC; **REQ-level** = the TCs of the REQ (traceability-matrix 1) — the user may spot-check these. |
| Rule | A Feature moves **In Test → Done** only when all 5 gate items hold; **the BO accepts it** (decisions-log). The AI never ticks item 5 |
| Result values | ✓ verified (with evidence link) · ✗ failed (bug id) · — not run |

How to use: tick an AC only when a **Passed** test (automated in CI, or a manual TC run) covers it; write the evidence
(TC id + run / CI link). Mandatory tests are those in the Feature's row of the traceability matrix.

## F-01 Sign-in and session

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-01 U, TC-03 U, TC-17 U, TC-20 A, TC-22 A, TC-23 A, TC-24 A, TC-25 A, TC-27 A, TC-30 A, TC-31 A, TC-33 A, TC-60 E | ✓ | 13 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6) |
| 3 Every AC verified (list below) | ✓ | 9 of 9 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-USR-01 — Log in**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an active user with valid credentials, When they log in, Then they see the home page allowed for their role. | ✓ | AC-level: TC-22, TC-60; REQ-level: TC-01, TC-23, TC-24, TC-20 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given a user opens the login page for the first time, Then the page is shown in Arabic (right-to-left), with an option to switch to English. (Q-21, NFR-02) | ✓ | REQ-level: TC-01, TC-22, TC-23, TC-24, TC-20, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given a wrong username or password, When the user logs in, Then the system shows "Invalid username or password" and does not say which one is wrong. | ✓ | AC-level: TC-23; REQ-level: TC-01, TC-22, TC-24, TC-20, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given a deactivated user, When they log in with correct credentials, Then login is refused. (BR-19) | ✓ | AC-level: TC-24; REQ-level: TC-01, TC-22, TC-23, TC-20, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given a user who is not logged in, When they open any page URL directly, Then they are sent to the login page. | ✓ | REQ-level: TC-01, TC-22, TC-23, TC-24, TC-20, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 | Given an active user with username "admin", When they log in as "ADMIN" or "Admin" with the correct password, Then login succeeds as the same user. (BR-22) | ✓ | AC-level: TC-22; REQ-level: TC-01, TC-23, TC-24, TC-20, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC7 (negative) | Given a user whose password is "Riyadh2026", When they log in with "riyadh2026" (different letter case), Then login is refused with "Invalid username or password". (BR-22) | ✓ | AC-level: TC-23; REQ-level: TC-01, TC-22, TC-24, TC-20, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-USR-02 — Log out**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a logged-in user, When they click Log out, Then the session ends and the login page is shown. | ✓ | AC-level: TC-25; REQ-level: TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given a user who logged out, When they press the browser Back button, Then no protected data is shown and they must log in again. | ✓ | REQ-level: TC-25, TC-60 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-02 User management

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-01 U, TC-03 U, TC-15 U, TC-17 U, TC-20 A, TC-21 A, TC-22 A, TC-23 A, TC-24 A, TC-27 A, TC-30 A, TC-31 A, TC-32 A, TC-33 A, TC-34 A, TC-60 E, TC-64 E, TC-76 M, TC-87 A | ✓ | 18 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-76 (`results/`) |
| 3 Every AC verified (list below) | ✓ | 18 of 18 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-USR-03 — Create user account**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an Admin on the Users page, When they enter full name, unique username, password (≥ 8 characters) and role (Admin or Viewer), and save, Then the user is created as Active and appears in the user list. | ✓ | AC-level: TC-30; REQ-level: TC-20, TC-64, [TC-76](results/TC-76.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given a username that already exists, including in a different letter case (e.g. "Admin" when "admin" exists), When the Admin saves, Then the system shows an error and does not create the user. (BR-22) | ✓ | REQ-level: TC-30, TC-20, TC-64, [TC-76](results/TC-76.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given a missing required field or a password shorter than 8 characters, When the Admin saves, Then the system shows a field error and does not save. | ✓ | AC-level: TC-87; REQ-level: TC-30, TC-20, TC-64, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given a Viewer, When they try to open the Users page or call its action directly, Then access is denied. | ✓ | AC-level: TC-64; REQ-level: TC-30, TC-20, [TC-76](results/TC-76.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given the login page, When any visitor looks for a "Sign up" option, Then none exists. (BR-10) | ✓ | REQ-level: TC-30, TC-20, TC-64, [TC-76](results/TC-76.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 (boundary) | Given a password of exactly 8 characters, Then the user is created; with 7 characters, Then a field error is shown. Given a full name of exactly 100 characters, Then it is saved; with 101, Then a field error is shown. (data model 4.3) | ✓ | REQ-level: TC-30, TC-20, TC-64, [TC-76](results/TC-76.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-USR-04 — Edit user account**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given another user who is a Viewer, When the Admin changes the role to Admin and saves, Then the user gets Admin permissions at their next login. | ✓ | AC-level: TC-31, TC-34; REQ-level: TC-32, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given two active Admins A and B, When A changes B's role to Viewer, Then the change is saved (A is still an active Admin). | ✓ | AC-level: TC-32; REQ-level: TC-31, TC-34, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 | Given an existing user, When the Admin sets a new password, Then the user can log in only with the new password. | ✓ | AC-level: TC-31; REQ-level: TC-32, TC-34, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given an Admin edits their own account, Then the role field is read-only, and a direct request to change their own role is refused. (BR-17) | ✓ | REQ-level: TC-31, TC-32, TC-34, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given the Admin edits a username to one that already exists for another user, including in a different letter case (e.g. "VIEWER" when "viewer" exists), When they save, Then an error is shown and nothing changes. (BR-22) | ✓ | REQ-level: TC-31, TC-32, TC-34, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 (negative) | Given any role change that would leave no active Admin, When it is saved, Then it is refused with a message. (BR-18) | ✓ | AC-level: TC-32; REQ-level: TC-31, TC-34, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC7 | Given user "fahad", When the Admin changes only the letter case of that user's own username to "Fahad", Then it is saved (it is the same username, not a duplicate). (BR-22) | ✓ | REQ-level: TC-31, TC-32, TC-34, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-USR-05 — Deactivate / reactivate user**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given another active user, When the Admin deactivates them, Then the user cannot log in and is marked Inactive in the list. | ✓ | AC-level: TC-27; REQ-level: TC-32, TC-33, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given an inactive user, When the Admin reactivates them, Then the user can log in again. | ✓ | AC-level: TC-33; REQ-level: TC-27, TC-32, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given an Admin, When they try to deactivate their own account (from the screen or by a direct request), Then the action is refused with a message. (BR-17) | ✓ | AC-level: TC-33; REQ-level: TC-27, TC-32, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given exactly two active Admins A and B, When A deactivates B and B deactivates A at the same time, Then only the first saved change succeeds and the second is refused, so one active Admin remains. (BR-18) | ✓ | AC-level: TC-32; REQ-level: TC-27, TC-33, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 | There is no hard delete of user accounts. (Q-18) | ✓ | AC-level: TC-33; REQ-level: TC-27, TC-32, [TC-76](results/TC-76.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-03 Asset categories

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-17 U, TC-20 A, TC-21 A, TC-35 A, TC-36 A, TC-37 A, TC-64 E, TC-77 M, TC-87 A | ✓ | 8 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-77 (`results/`) |
| 3 Every AC verified (list below) | ✓ | 10 of 10 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-CAT-01 — View categories**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given categories exist, When a user opens the Categories page (or a filter list), Then each category shows its name in the current interface language. | ✓ | REQ-level: TC-35, TC-64, [TC-77](results/TC-77.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given a Viewer on the Categories page, Then no Add / Edit / Delete actions are shown, and direct requests are denied. | ✓ | AC-level: TC-64; REQ-level: TC-35, [TC-77](results/TC-77.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-CAT-02 — Add category**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an Admin enters an Arabic name and an English name that are not used by another category in the same language, and saves, Then the category is created and is available in the asset form and filters. | ✓ | REQ-level: TC-35, [TC-77](results/TC-77.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given an Arabic name that already exists as an Arabic category name, When the Admin saves, Then an error is shown and nothing is saved. Same for an English name that already exists as an English name. (BR-15) | ✓ | REQ-level: TC-35, [TC-77](results/TC-77.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given a missing Arabic or English name, Then a field error is shown. | ✓ | REQ-level: TC-35, [TC-77](results/TC-77.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (boundary) | Given an Arabic or English name of exactly 50 characters, Then it is saved; with 51 characters, Then a field error is shown. (data model 4.2) | ✓ | REQ-level: TC-35, [TC-77](results/TC-77.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-CAT-03 — Edit category**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a category, When the Admin changes its names and saves, Then the new names are shown everywhere, including on existing assets. | ✓ | REQ-level: TC-36, [TC-77](results/TC-77.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given a new name that is already used by another category in the same language, Then an error is shown and nothing changes. (BR-15) | ✓ | REQ-level: TC-36, [TC-77](results/TC-77.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-CAT-04 — Delete category**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a category with no assets (active or archived), When the Admin confirms Delete, Then the category is removed. | ✓ | REQ-level: TC-37, [TC-77](results/TC-77.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given a category linked to at least one asset, including an archived one, When the Admin tries to delete it, Then the system refuses and shows a message that the category is in use. (BR-11) | ✓ | REQ-level: TC-37, [TC-77](results/TC-77.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-04 Asset records

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-02 U, TC-05 U, TC-06 U, TC-08 U, TC-09 U, TC-10 U, TC-12 U, TC-16 U, TC-17 U, TC-20 A, TC-21 A, TC-38 A, TC-39 A, TC-40 A, TC-41 A, TC-43 A, TC-44 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-61 E, TC-63 E, TC-64 E, TC-73 M, TC-78 M, TC-87 A | ✓ | 26 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-73, TC-78 (`results/`) |
| 3 Every AC verified (list below) | ✓ 22 of 23 | 22 of 23 ACs ticked with a Passed TC — the others are **Could** (F-11, deferred D-75) |
| 4 No open Critical / High bug linked | ✓ | No open Critical / High bug (GitHub, 2026-12-16). BUG-16 [#82](https://github.com/qaahmedgomaa/geoassets/issues/82) (Low) retested and closed by the user 2026-12-16; no open bug. |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-AST-01 — Add asset**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an Admin on the Add Asset form, When they enter name, category, status, pick a location on the map, optionally add an image and notes, and save, Then the asset is saved, gets a new asset number and today's registration date, and appears in the list, on the map and in the dashboard counts. | ✓ | AC-level: TC-38; REQ-level: TC-39, TC-20, TC-61, TC-64, [TC-78](results/TC-78.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given an active asset named "Light Pole", When the Admin saves another asset with the same name, Then it is saved (names may repeat). (BR-20) | ✓ | REQ-level: TC-38, TC-39, TC-20, TC-61, TC-64, [TC-78](results/TC-78.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given a missing name, category, status or location, When the Admin saves, Then the system shows a field error and does not save. (Q-13) | ✓ | AC-level: TC-39; REQ-level: TC-38, TC-20, TC-61, TC-64, [TC-78](results/TC-78.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given a name longer than 100 characters or notes longer than 1,000 characters, When the Admin saves, Then the system shows a field error and does not save. (Q-13) | ✓ | AC-level: TC-87; REQ-level: TC-38, TC-39, TC-20, TC-61, TC-64, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given a Viewer, When they look for an Add Asset button or call the add action directly, Then it is not shown and the action is denied. | ✓ | AC-level: TC-64; REQ-level: TC-38, TC-39, TC-20, TC-61, [TC-78](results/TC-78.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 (boundary) | Given a name of exactly 100 characters and notes of exactly 1,000 characters, When the Admin saves, Then the asset is saved; Given a name of 101 or notes of 1,001 characters, Then a field error is shown. (BR-13) | ✓ | REQ-level: TC-38, TC-39, TC-20, TC-61, TC-64, [TC-78](results/TC-78.md), TC-87 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-AST-02 — Automatic asset number**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a new asset is saved, Then it receives an asset number that no other asset (active or archived) has. | ✓ | AC-level: TC-38; REQ-level: TC-16, TC-40 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given the Add form, Then the asset number is not shown and cannot be entered (it is assigned when the asset is saved). Given the Edit form, Then the asset number is shown read-only and cannot be changed. (DR-10) | ✓ | AC-level: TC-40; REQ-level: TC-16, TC-38 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-AST-05 — Edit asset**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an active asset, When the Admin changes name, category, status, location, image or notes and saves, Then the new values are shown in the list, details, map and dashboard. | ✓ | AC-level: TC-44; REQ-level: TC-40, TC-43, TC-64, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given the Admin changes the status, Then only the new status is kept; no history is stored. (Q-04, BR-06) | ✓ | REQ-level: TC-40, TC-43, TC-44, TC-64, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 | Given the Admin changes location or category, Then the nearby check of REQ-MAP-06 runs before saving. (Q-20, BR-21) | ✓ | AC-level: TC-43; REQ-level: TC-40, TC-44, TC-64, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given the Admin clears a required field or breaks a length limit, When they save, Then a field error is shown and nothing changes. | ✓ | REQ-level: TC-40, TC-43, TC-44, TC-64, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given the Edit form, Then asset number and registration date are read-only. (BR-01, BR-14) | ✓ | AC-level: TC-40; REQ-level: TC-43, TC-44, TC-64, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 (negative) | Given a Viewer, Then no Edit option is shown and the edit action is denied. | ✓ | AC-level: TC-64; REQ-level: TC-40, TC-43, TC-44, [TC-78](results/TC-78.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-AST-06 — Delete (archive) asset**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an active asset, When the Admin clicks Delete, Then the system asks for confirmation. | ✓ | REQ-level: TC-45, TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given the Admin confirms, Then the asset is archived and no longer appears in the list, search results, map, dashboard counts or nearby check. (BR-04) | ✓ | AC-level: TC-45; REQ-level: TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 | Given the Admin cancels the confirmation, Then nothing changes. | ✓ | REQ-level: TC-45, TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given a Viewer, Then no Delete option is shown and the action is denied. | ✓ | AC-level: TC-45; REQ-level: TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 | There is no screen to view or restore archived assets. (BR-05) | ✓ | AC-level: TC-45; REQ-level: TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-MAP-01 — Pick location when registering**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given the Add or Edit Asset form, When the Admin clicks/taps a point on the map, Then a marker is placed and its latitude/longitude are filled in. | ✓ | REQ-level: TC-05, TC-06, TC-41, TC-61, [TC-73](results/TC-73.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |
| AC2 | Given the Admin moves the marker, Then the coordinates update. | ✓ | REQ-level: TC-05, TC-06, TC-41, TC-61, [TC-73](results/TC-73.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |
| AC3 (optional — priority Could) | On a mobile browser, the form may offer a "My location" button that places the marker at the device's GPS position (if the user allows location access). This is an optional enhancement, not mandatory (Feature F-11). The location is always picked on the map; coordinates cannot be typed by hand. (DQ-04) | — Not run | TC-85 — F-11 **Could**, deferred (D-75, CR-04) |
| AC4 (negative) | Given a point outside the borders of Saudi Arabia, When the Admin saves, Then an error is shown and the asset is not saved. (Q-15, BR-16) | ✓ | AC-level: TC-41; REQ-level: TC-05, TC-06, TC-61, [TC-73](results/TC-73.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |

## F-05 Asset photo

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-13 U, TC-20 A, TC-21 A, TC-47 A, TC-64 E, TC-78 M, TC-87 A, TC-88 A | ✓ | 7 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-78 (`results/`) |
| 3 Every AC verified (list below) | ✓ 5 of 6 | 5 of 6 ACs ticked with a Passed TC — the others are **Could** (F-11, deferred D-75) |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-AST-07 — Asset image**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a JPG or PNG file of 5 MB or less, When the Admin uploads it, Then it is saved and shown on the asset details. | ✓ | AC-level: TC-47; REQ-level: TC-13, [TC-78](results/TC-78.md), TC-87, TC-88 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |
| AC2 | Given an asset with an image, When the Admin uploads a new one, Then it replaces the old one (still max 1 image). (BR-03) | ✓ | REQ-level: TC-13, TC-47, [TC-78](results/TC-78.md), TC-87, TC-88 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |
| AC3 | Given an asset with an image, When the Admin removes it, Then the asset has no image. | ✓ | REQ-level: TC-13, TC-47, [TC-78](results/TC-78.md), TC-87, TC-88 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |
| AC4 (negative) | Given a file larger than 5 MB or of another type (e.g. PDF, GIF), When the Admin uploads it, Then an error is shown and the file is not saved. | ✓ | AC-level: TC-87; REQ-level: TC-13, TC-47, [TC-78](results/TC-78.md), TC-88 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |
| AC5 (optional — priority Could, F-11, CR-02) | On a mobile browser, the form may let the Admin take the photo directly with the phone camera. This is an optional enhancement. Choosing an existing JPG/PNG file (AC1) is always available. | — Not run | TC-85 — F-11 **Could**, deferred (D-75, CR-04) |
| AC6 (boundary) | Given a JPG of exactly 5 MB, When the Admin uploads it, Then it is accepted; Given a file just over 5 MB, Then it is refused as in AC4. (BR-03) | ✓ | REQ-level: TC-13, TC-47, [TC-78](results/TC-78.md), TC-87, TC-88 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (not run: TC-85) |

## F-06 Nearby-asset warning

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-07 U, TC-08 U, TC-09 U, TC-12 U, TC-42 A, TC-43 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-61 E, TC-63 E | ✓ | 13 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6) |
| 3 Every AC verified (list below) | ✓ | 9 of 9 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-MAP-06 — Warn about nearby assets**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an active asset of category "Trees" at point P, When the Admin saves a new "Trees" asset 10 m or less from P, Then a warning lists the nearby asset(s) (number, name, distance) and offers "Save anyway" and "Cancel". | ✓ | AC-level: TC-42; REQ-level: TC-07, TC-08, TC-09, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given the warning, When the Admin chooses "Save anyway", Then the asset is saved. When they choose "Cancel", Then they return to the form with the data kept. (BR-09) | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given the nearby asset is 11 m away, Then no warning is shown. (BR-07) | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given the nearby asset is in a different category, Then no warning is shown. (BR-08) | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given the nearby asset is archived, Then no warning is shown. (BR-21) | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 | Given the Admin edits an asset and changes its location or category, Then the same check runs against other active assets. (BR-21) | ✓ | AC-level: TC-43; REQ-level: TC-07, TC-08, TC-09, TC-42, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC7 (negative) | Given the Admin edits an asset and moves it 3 m from its old position, with no other asset of the same category within 10 m, Then no warning is shown (the asset being edited is not compared with itself). (BR-21) | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC8 (negative) | Given the Admin edits only the name, status, image or notes, Then the check does not run. | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC9 (boundary) | Given a same-category active asset exactly 10.0 m away, Then the warning is shown; at 10.1 m, Then no warning is shown. (BR-07) | ✓ | REQ-level: TC-07, TC-08, TC-09, TC-42, TC-43, TC-61 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-07 List, details, search, filters

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-08 U, TC-10 U, TC-11 U, TC-12 U, TC-17 U, TC-38 A, TC-39 A, TC-40 A, TC-45 A, TC-46 A, TC-48 A, TC-49 A, TC-50 A, TC-51 A, TC-52 A, TC-62 E, TC-63 E, TC-74 M, TC-88 A, TC-89 U | ✓ | 19 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-74 (`results/`) |
| 3 Every AC verified (list below) | ✓ | 21 of 21 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-AST-03 — Asset list**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given active assets exist, When a user opens the asset list, Then each row shows asset number, name, category, status and registration date (DD/MM/YYYY). | ✓ | AC-level: TC-48; REQ-level: [TC-74](results/TC-74-performance.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given 10,000 active assets, When the list opens, Then it is paged and the first page meets the target in NFR-06. | ✓ | AC-level: [TC-74](results/TC-74-performance.md); REQ-level: TC-48 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given an archived asset, Then it does not appear in the list. (BR-04) | ✓ | REQ-level: TC-48, [TC-74](results/TC-74-performance.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 | Given no active assets, Then the list shows an empty-state message. | ✓ | REQ-level: TC-48, [TC-74](results/TC-74-performance.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (boundary) | Given exactly 20 active assets, Then the list has one page; given 21, Then it has two pages and the newest registered asset is first. (DQ-02) | ✓ | REQ-level: TC-48, [TC-74](results/TC-74-performance.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-AST-04 — Asset details**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an active asset, When a user opens it from the list or map, Then they see asset number, name, category, status, location (on a small map), image (if any), notes and registration date. | ✓ | AC-level: TC-46; REQ-level: TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given an asset without an image, Then a placeholder is shown instead of a broken image. | ✓ | REQ-level: TC-46, TC-63 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given the URL of an archived asset, When any user opens it, Then the system shows "Asset not found". | ✓ | AC-level: TC-63; REQ-level: TC-46 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-AST-08 — Search assets**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given an asset named "Light Pole 12", When a user searches "pole", Then the asset is in the results (partial, case-insensitive match). | ✓ | AC-level: TC-49; REQ-level: TC-12, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given several active assets with the same name, When a user searches that name, Then all of them are in the results. (BR-20) | ✓ | REQ-level: TC-12, TC-49, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 | Given an asset number, When a user searches the exact number, Then that asset is in the results. | ✓ | REQ-level: TC-12, TC-49, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 | Search results are shown both in the list and on the map. (REQ-MAP-05) | ✓ | AC-level: TC-51; REQ-level: TC-12, TC-49, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (negative) | Given a text that matches nothing, Then a "No results" message is shown. | ✓ | REQ-level: TC-12, TC-49, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC6 (negative) | Given an archived asset whose name matches, Then it is not in the results. (BR-04) | ✓ | REQ-level: TC-12, TC-49, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC7 | Given an asset named "أشجار الحديقة", When a user searches "اشجار" or "حديقه", Then the asset is in the results; given "مبنى", a search for "مبني" finds it; given "شَجَرَة" (with diacritics), a search for "شجرة" finds it. (BR-23) | ✓ | REQ-level: TC-12, TC-49, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC8 | Given such a search, Then the asset name is shown exactly as it was entered (letters and diacritics unchanged). (BR-23) | ✓ | REQ-level: TC-12, TC-49, TC-51, TC-62, TC-88, TC-89 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-AST-09 — Filter assets**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given filters Category = Trees and Status = Needs maintenance, When applied, Then only active assets matching both are shown, in the list and on the map. | ✓ | AC-level: TC-50; REQ-level: TC-11, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given a date range 01/11/2026–30/11/2026, Then only assets registered on those dates (inclusive, Riyadh time) are shown. (Q-19) | ✓ | REQ-level: TC-11, TC-50, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 | Search and filters can be combined. A "Clear filters" action returns to all active assets. | ✓ | REQ-level: TC-11, TC-50, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC4 (negative) | Given a "from" date later than the "to" date, Then the system shows a validation message and does not apply the filter. | ✓ | REQ-level: TC-11, TC-50, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC5 (boundary) | Given the range 01/11/2026–30/11/2026, Then assets registered on 01/11/2026 and on 30/11/2026 are shown, and an asset registered on 01/12/2026 is not; given "from" = "to", Then the assets of that one day are shown. (Q-19) | ✓ | REQ-level: TC-11, TC-50, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-08 Interactive map

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-08 U, TC-12 U, TC-17 U, TC-20 A, TC-21 A, TC-39 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-62 E, TC-63 E, TC-64 E, TC-74 M, TC-75 M, TC-89 U | ✓ | 15 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-74, TC-75 (`results/`) |
| 3 Every AC verified (list below) | ✓ | 9 of 9 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-MAP-02 — Show all assets on map**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given active assets, When a user opens the Map page, Then each active asset is shown as a marker at its location, with the initial view covering Saudi Arabia. (NFR-04) | ✓ | REQ-level: TC-51, [TC-74](results/TC-74-performance.md), [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given 10,000 active assets, Then the map meets the target in NFR-06 and stays usable (e.g. nearby markers grouped when zoomed out). | ✓ | AC-level: [TC-74](results/TC-74-performance.md); REQ-level: TC-51, [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Given an archived asset, Then it is not shown on the map. (BR-04) | ✓ | REQ-level: TC-51, [TC-74](results/TC-74-performance.md), [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-MAP-03 — Distinguish assets by status**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given assets with the three statuses, Then each status has its own marker color and a legend explains the colors. | ✓ | REQ-level: TC-51, [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | The distinction does not rely on color only (e.g. icon shape or label), for color-blind users. | ✓ | REQ-level: TC-51, [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-MAP-04 — Show asset data on selection**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a marker, When a user clicks/taps it, Then a popup shows asset number, name, category, status, thumbnail (if any) and a link to the full details. | ✓ | REQ-level: TC-64, [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given a Viewer, Then the popup shows no Edit or Delete actions. | ✓ | AC-level: TC-64; REQ-level: [TC-75](results/TC-75.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-MAP-05 — Search and filter on map**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given a search text or filters (REQ-AST-08, REQ-AST-09), When applied, Then the map shows only the matching assets, the same set as the list. | ✓ | REQ-level: TC-51, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Given no matches, Then the map shows no markers and a "No results" message. | ✓ | REQ-level: TC-51, TC-62 — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-09 Dashboard

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-08 U, TC-12 U, TC-17 U, TC-39 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-63 E, TC-79 M | ✓ | 10 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-79 (`results/`) |
| 3 Every AC verified (list below) | ✓ | 7 of 7 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

**REQ-DSH-01 — Total assets**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given 120 active and 5 archived assets, When a user opens the dashboard, Then the total shows 120. | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given no assets, Then the total shows 0 (no error). | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-DSH-02 — Assets by category**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given active assets in several categories, Then the dashboard shows each category (name in the current language) with its count of active assets; the counts add up to the total. | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 | Given a category with no active assets, Then it is shown with 0. | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC3 (negative) | Archived assets are not counted. (BR-04) | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

**REQ-DSH-03 — Assets by status**

| AC | Criterion | ✓ | Evidence |
|---|---|---|---|
| AC1 | Given active assets, Then the dashboard shows the count for Good, Needs maintenance and Out of service; the counts add up to the total. | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |
| AC2 (negative) | Archived assets are not counted. (BR-04) | ✓ | REQ-level: TC-52, [TC-79](results/TC-79.md) — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) |

## F-10 Bilingual, Saudi context

| Gate item (7.2) | Status | Evidence |
|---|---|---|
| 1 All tasks pass the task gate (Done) | ✓ | All tasks of the Feature (traceability-matrix 0) closed, reviewed per D-95 (2026-12-15 / 16) |
| 2 Mandatory tests Passed with evidence: TC-10 U, TC-11 U, TC-14 U, TC-60 E, TC-64 E, TC-71 M, TC-72 M, TC-73 M, TC-75 M, TC-80 M | ✓ | 5 automated Passed — [CI #119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) (0e3bbb6); manual Passed: TC-71, TC-72, TC-73, TC-75 (`results/`), [TC-80](results/TC-80.md) (2026-12-16) |
| 3 Every AC verified (list below) | ✓ | 0 of 0 ACs ticked with a Passed TC |
| 4 No open Critical / High bug linked | ✓ | No open bug at all (GitHub, 2026-12-16, after BUG-16 closed). |
| 5 Business Owner accepts | ✓ | **D-98**, Manager (= BO), 2026-12-17 (`docs/reviews/review-04-2026-12-17.md`) |

No own REQ: the Feature delivers NFR-02, NFR-03, NFR-04, NFR-09 (checked by its tests above).

## F-11 Field-capture helpers (**Could**)

**Deferred — out of approved scope (D-75, CR-04).** Not built; TC-85 Not run; does not block system acceptance.
