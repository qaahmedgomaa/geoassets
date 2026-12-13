# GeoAssets — Edge-case Matrix per Feature (Phase 02, Step 3)

| Item | Value |
|---|---|
| Version | 1.0 |
| Date | 2026-12-13 |
| Inputs | `features.md` v1.0, `requirements.md` v1.4 (ACs), `design.md` v1.6, `design-system.md` v1.0, `technical-spec.md` (R-07, P-08, P-10), `test-strategy.md` (TC IDs) |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). |

How to read: every row is one unusual situation and the behaviour the design gives it. **Covered by** names the
screen/component that shows the behaviour and the planned test case (TC, `test-strategy.md`) or the prototype check
(PC = `tools/check-prototype.js`). No row adds a business rule; a missing rule is a design question (**DQ-11**, at the end).

Case types used: empty data · long text · invalid input · boundary · no permission · session ended · network/service
error · concurrent change · double action · language/direction · small screen · keyboard / screen reader.

## F-01 Sign-in and session
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| Empty username or password | MSG-01 under each empty field; focus on the first; nothing sent | SCR-01, C-05/C-06, C-23 | **gap → DR-50** (PC K5 checks the same pattern on SCR-06) |
| Wrong password / unknown user | MSG-03 (does not say which); username kept, password cleared | SCR-01, C-22 | TC-23 |
| Username in another letter case ("ADMIN") | Logs in as "admin" (BR-22); password stays case-sensitive | SCR-01 | TC-22, TC-23 |
| Inactive account | MSG-04; no session | SCR-01, C-22 | TC-24 |
| Session ended (log out, idle timeout, deactivated meanwhile) | Next request refused, no data; SCR-01 with MSG-05 (info) | FLOW-01, C-22 info | TC-25, TC-26, TC-27 |
| Browser Back after log out | Login page, no data | SCR-01 | TC-25 |
| Double click on "Log in" | Button busy, one request (DR-22) | C-01 loading | **gap → DR-50** (prototype shows it) |
| Server unreachable | MSG-28 in a banner; fields kept | C-28 | TC-54 (API side); UI **gap → DR-50** |
| Long password typed / shown | Field scrolls inside; show/hide works; masked after submit | C-06 | TC-73 |
| Language switch on login | Whole page switches, choice remembered on the device (DQ-01) | C-03 | TC-14, TC-60 |

## F-02 User management
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| Viewer opens `#/users` | SCR-09 "Access denied" (MSG-17); server 403 | C-29 | TC-20, TC-64 |
| Duplicate username, other letter case | MSG-21 under Username (BR-22) | DLG-05, C-23 | TC-30 |
| Only the letter case of own username changed | Allowed (BR-22) | DLG-05 | TC-31 |
| Password 7 / 8 characters; full name 101 / 100 | 7 → MSG-22; 8 accepted; 101 → MSG-02; 100 accepted (REQ-USR-03 AC6) | DLG-05 | TC-87 |
| Admin edits own account | Role read-only (C-10) + note MSG-23; no Deactivate on own row (BR-17) | SCR-08, DLG-05 | TC-31, TC-33, TC-76 |
| Last active Admin would be lost (role change or deactivation) | Refused, MSG-24 in the dialog banner (BR-18) | C-22 in C-32 | TC-32 |
| Two Admins deactivate each other at the same time | Second request refused with MSG-24 (REQ-USR-05 AC4) | DLG-06 | TC-32 |
| Deactivated user is logged in elsewhere | Their next request ends the session (DQ-06) | FLOW-01 | TC-27 |
| Long full name / username | Wraps in table and cards; never widens the page | C-17, C-18 | PC A5, TC-87 |
| Network error on Save | MSG-28 banner in the dialog; values kept | C-32 + C-22 | TC-54 (API); UI **gap → DR-50** |
| Close dialog with Esc | No change; focus back on the opening button (DR-41) | C-32 | PC K4 |

## F-03 Asset categories
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| No categories yet | "No categories yet." (+ "Add category" for Admin) | SCR-07, C-27 | TC-77 |
| One name missing | MSG-01 under that name; both are required (BR-15) | DLG-03 | TC-35 |
| Name used in the same language | MSG-18 under that name (BR-15) | DLG-03 | TC-35, TC-36 |
| Name 50 / 51 characters | 50 accepted; 51 → MSG-02 (REQ-CAT-02 AC4) | DLG-03 | TC-87 |
| Delete a category used by an asset, also an archived one | Refused, MSG-19 banner (BR-11) | DLG-04 → C-22 | TC-37 |
| Viewer | List only, no actions (REQ-CAT-01 AC2) | SCR-07 | TC-64 |
| Mixed-direction names | Arabic name RTL, English name LTR, each in its own field | C-05 | TC-77 |
| Category deleted while another Admin has it selected in the asset form | **Open → DQ-11 (c)** | SCR-06 | after DQ-11 |

## F-04 Asset records (add, edit, archive)
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| No categories exist when adding | MSG-27 + "Go to Categories" instead of the form (DQ-09) | SCR-06, C-27 | TC-61 |
| Required fields empty | All errors at once, focus on first wrong field, data kept | SCR-06, P-FORM | PC K5, TC-39, TC-78 |
| Name 100 / 101, notes 1,000 / 1,001 | 100 / 1,000 accepted; 101 / 1,001 → MSG-02; counters show "n / max" | C-05, C-09 | TC-87 |
| Long name / note without spaces | Wraps everywhere (DR-02) | all asset screens | PC A5, TC-87 |
| No location chosen | MSG-07 under the map | C-37 | TC-41 |
| Location outside Saudi Arabia (incl. a point inside the old rectangle, e.g. Amman) | MSG-06; not saved (BR-16, real boundary in Phase 04, DR-13) | C-37 | TC-05, TC-06, TC-41 |
| Map service down on the form | MSG-29 + Try again; cannot save without location | C-33 error | **gap → DR-50** |
| Duplicate asset name | Allowed, no error (BR-20) | SCR-06 | TC-38 |
| Double click on Save | Busy, one request (DR-22) | C-01 loading | **gap → DR-50** |
| Leave the form or switch language with changes | DLG-07 "Discard unsaved changes?" (DQ-05) | C-32 | TC-78 |
| Viewer opens `#/new` or `#/edit/1` | MSG-17 page; server 403 | C-29 | TC-20 |
| Delete (archive) | DLG-02 names number + name; after confirm → list + MSG-12; gone from list, map, dashboard (BR-04) | DLG-02 | TC-45, TC-63 |
| Old URL of an archived asset | MSG-16 page (REQ-AST-04 AC3) | C-29 | TC-46 |
| Two Admins edit the same asset | **Open → DQ-11 (a)** (technical proposal: last save wins, R-07) | SCR-06 | after DQ-11 |
| Asset archived while another Admin edits it | **Open → DQ-11 (b)** | SCR-06 | after DQ-11 |
| Phone width 360 px | One column, map ~300 px high, buttons at the bottom | SCR-06 screenshots | PC A5 |

## F-05 Asset photo
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| No photo | "No image" placeholder (MSG-31) on details and popup | C-11, C-36 | TC-46 |
| Wrong type (e.g. GIF, PDF renamed .jpg) | MSG-08; file not kept (checked by content on the server) | C-11 | TC-13, TC-47 |
| Exactly 5 MB / 5 MB + 1 byte | Accepted / MSG-08 (REQ-AST-07 AC6) | C-11 | TC-87 |
| New photo chosen | Replaces the old one (BR-03) | C-11 | TC-47 |
| Remove photo, then Save | Asset has no photo | C-11 | TC-47 |
| Upload interrupted / server error | Busy ends, MSG-28, other fields kept | C-11, C-28 | **gap → DR-50** |
| Very tall or wide photo | Shown cropped to the frame (object-fit), never distorts the layout | C-11, `.photo` | TC-78 |
| Screen reader | Photo announced as "Photo of {name}" (DR-36) | C-11 | PC A3 |

## F-06 Nearby-asset warning
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| Same category at 10.0 m / 10.1 m | 10.0 → DLG-01; 10.1 → saved without warning (REQ-MAP-06 AC9) | DLG-01 | TC-07 |
| Same place, other category | No warning (BR-08) | — | TC-08 |
| Nearby asset is archived | No warning (BR-21) | — | TC-08 |
| Edit without changing location or category | No check (BR-21) | — | TC-43 |
| Edit: only the edited asset is near | No warning (edited asset excluded) | — | TC-09 |
| Several nearby assets | All listed (number, name, distance, nearest first) | DLG-01, C-17 | TC-42 |
| "Cancel" in the warning | Back to the form, data kept (REQ-MAP-06 AC2) | DLG-01 | TC-61 |
| "Save anyway" | Saved; one asset created (no double save) | DLG-01, C-01 loading | TC-42, TC-61 |
| Long names in the list | Wrap inside the dialog | C-32, C-17 | PC A5 |

## F-07 Asset list, details, search and filters
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| No active assets | MSG-13 (+ "Add asset" for Admin only) | C-27 | TC-48 |
| Search / filters find nothing | MSG-14 + "Clear filters" | C-27 | TC-62 |
| Exactly 20 / 21 assets | 1 page / 2 pages (REQ-AST-03 AC5) | C-19 | TC-48 |
| Date not real (31/02/2026) or not DD/MM/YYYY | MSG-39; only that field marked; filter not applied (DR-25) | C-07, C-20 | TC-50 |
| "From" after "To" | MSG-15; both fields marked; not applied | C-20 | TC-50 |
| First and last day of the range | Both included (REQ-AST-09 AC5); Riyadh dates (F-10 AC5) | — | TC-11, TC-50 |
| Arabic letter variants and diacritics in search | Found (BR-23); stored names unchanged | C-05 search | TC-89 |
| Tatweel in names | **Open Q-23 (BO)**; proposed: ignored in search | — | TC-89 after Q-23 |
| Hostile text in search (`' OR 1=1 --`, `<img …>`) | Treated as plain text; no error, no script | C-05 | TC-88, TC-65 |
| Filters active on a phone with the panel closed | Button shows "Filters (n)" (DR-35) | C-20 | PC (visual) |
| Keyboard user opens a row | Tab to the row link, Enter (DR-23) | C-17, C-18 | PC K1 |
| Archived asset by URL | MSG-16 page | C-29 | TC-46 |
| Unknown page URL | MSG-40 "Page not found" (P-10, DR-51) | C-29 | TC-83 |
| 10,000 assets | List ≤ 3 s, search/filter ≤ 2 s targets (NFR-06, D-24) | C-26 while loading | TC-74 |

## F-08 Interactive map view
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| No active assets | Map of Saudi Arabia + MSG-13 overlay | C-33 empty | TC-75 |
| Filters find nothing | No markers + MSG-14 overlay + Clear filters | C-33 | TC-62 |
| Map service down | MSG-29 + Try again + "Use the list"; filters still work in the list | C-33 error | **gap → DR-50** |
| 10,000 markers | Clusters with counts; ≤ 3 s target (NFR-06) | C-34 cluster | TC-74, TC-75 |
| Asset with no photo | Popup shows "No image" | C-36 | TC-75 |
| Viewer | Popup has no Edit/Delete (REQ-MAP-04 AC2; same for Admin) | C-36 | TC-64 |
| Colour-blind user | Shape + text in legend and markers (REQ-MAP-03 AC2) | C-34, C-35 | TC-75 |
| Keyboard / screen-reader user | Markers focusable with name "number + status"; the List view is the full alternative | C-34, C-04 | DR-45 → T-22, TC-75 |
| Phone width | Legend wraps above the map; popup as bottom sheet | C-35, C-36 | screenshots |
| Switch List ↔ Map | Same result set (REQ-MAP-05 AC1) | C-04 | TC-62 |

## F-09 Dashboard
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| No assets | Total 0; three status rows with 0; categories listed with 0 (REQ-DSH-01 AC2, -02 AC2) | C-15, C-16 | TC-52 |
| No categories | "By category" shows "—" | C-16 | TC-79 |
| Long category name / "Needs maintenance" in English on 360 px | Label wraps; never covers the count (DR-01) | C-16 | PC A5 |
| Archived assets | Not counted (BR-04) | — | TC-52 |
| Server error | MSG-28 + Try again | C-28 | TC-54 (API); UI **gap → DR-50** |
| Click on a count | Nothing happens; counts are not links (DQ-03) | C-15, C-16 | TC-79 |

## F-10 Bilingual interface and Saudi context
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| First visit on a device | Arabic, RTL (AC1) | all | TC-14, TC-60 |
| Switch to English, come back | English kept on the same device; a new device starts in Arabic (AC3) | C-03 | TC-60 |
| Mixed Arabic/English user text | Shown as entered, isolated for direction (Q-17) | `<bdi>` in all components | TC-60 |
| Untranslated text on any screen | None: every text from the catalog; catalog parity test (AC4) | all | TC-14, PC (screenshots both languages) |
| Registered 00:30 Riyadh on 02/11/2026 | Shown 02/11/2026 (AC5) | C-17, C-10 | TC-11 |
| Screen reader language | `<html lang dir>` follows the language; language switch labelled in its own language (DR-44) | C-03 | PC A2 |

## F-11 Field-capture helpers — **Could**
| Case | Expected behaviour | Screen / component | Covered by |
|---|---|---|---|
| Location permission refused / GPS unavailable / timeout | MSG-32 (warning); the map can still be used (F-11 negative AC) | C-37, C-22 warning | TC-85 |
| GPS point outside Saudi Arabia | MSG-06 like any point (BR-16) | C-37 | TC-85 |
| Camera photo larger than 5 MB | MSG-08 like any file (BR-03) | C-11 | TC-85 |
| Desktop without camera | "Take photo" opens the normal file chooser | C-11 | TC-85 |
| F-11 not built (time box) | The two controls are absent; F-04 / F-05 complete without them | C-11, C-37 | release notes |

## Coverage check (Step 3)
| Check | Result |
|---|---|
| Every Feature has an edge-case table | ✅ F-01 … F-11 |
| Every case has a behaviour and a covering screen/component | ✅ |
| Every case has a planned test or prototype check | ⚠️ Not all: the three DQ-11 rows wait for the BO answer, the tatweel row waits for Q-23, and **9 rows marked "gap → DR-50"** (UI error states, busy state, empty login fields) have no planned test yet. DR-50 links them to Phase 05 test design (T-27). |

## Design question raised here
| ID | Screens | Question | Why it matters | Proposed default | Answer (BO) | Status |
|---|---|---|---|---|---|---|
| DQ-11 | SCR-06, SCR-07 | What happens when two Admins change the same data at the same time? (a) Both edit the same asset and save. (b) One archives an asset while the other is editing it. (c) One deletes a category that the other has just chosen in the asset form. | No business rule covers it. Engineering assumed "last save wins" for (a) (technical-spec R-07, P-08), but that is a business choice (an earlier change can be lost silently). | (a) Last save wins, no warning (simple; 50 accounts). (b) Save refused with MSG-16 "Asset not found" and the user goes to SCR-09; typed changes are lost. (c) Save refused with MSG-01 under Category; the category list is refreshed. | | **Sent — default applied until answered** (user decision 2026-12-13, D-53) |
