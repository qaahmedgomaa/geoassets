# Exploratory session — 2026-12-16 (T-38, #47)

Template: `exploratory-template.md`. One session across several Features; notes grouped per Feature below.

| Item | Value |
|---|---|
| Charter | Try to break saving, deleting, sessions and inputs |
| Time box | 14 min — 2026-12-16 14:00–14:14 (plan T-38: 20 min) |
| Tester | Ahmed (the user) |
| Build / environment | Latest build via `run-latest.ps1`, localhost:5000 |
| Browser, role | Chrome 138.0.7204.184, Admin |
| Result | **All passed, no bugs**; 2 observations (Low) → BO list (PRO-20, PRO-21) |

## Notes (in order) and results

| # | What was tried | Result | Feature |
|---|---|---|---|
| 1 | Save pressed 3× fast | One asset only | F-04 |
| 2 | Back after save | Empty form; no duplicate on save | F-04 |
| 3 | Same asset in two tabs: edit in tab 1, delete in tab 2 | Edit saved, then delete succeeded; messages clear | F-04 |
| 4 | Log out in tab 1, save in tab 2 | "Session ended, please log in again"; asset unchanged | F-01, F-04 |
| 5 | Name "😀🌴 عمود"; name `<script>alert(1)</script>`; spaces only | Emoji / Arabic saved and shown everywhere; script shown as text, no alert; spaces only → "This field is required" | F-04, F-10 |
| 6 | Language switch in the middle of the form | "Unsaved changes — discard?" dialog; data protected | F-10, F-04 |
| 7 | 6 MB JPG; a PDF renamed .jpg | Both refused with the size / type message | F-05 |
| 8 | Open an asset from a filtered list, then Back | Filter kept | F-07 |

## Per Feature (T-38 "Done when": session notes per Feature)

| Feature | Covered by notes | Result |
|---|---|---|
| F-04 Asset records | 1, 2, 3, 4, 5, 6 | Passed |
| F-01 Sign-in and session | 4 | Passed |
| F-05 Asset photo | 7 | Passed |
| F-07 List, search, filters | 8 | Passed |
| F-10 Bilingual | 5, 6 | Passed |
| F-02 User management, F-06 Nearby warning, F-08 Map | Not in this charter (planned in the T-38 title) | Not explored — covered by their manual and automated TCs (TC-76, TC-75, nearby API / E2E tests); T-38 marked Done by the user's decision |

## Observations (Low, no change now → BO list)

| # | Observation | Recorded as |
|---|---|---|
| a | Switching language could keep the form data instead of asking to discard | PRO-20 (`proposals.md`) |
| b | One message covers both wrong type and too large — separate messages would be clearer | PRO-21 (`proposals.md`) |

Bugs raised: none · Questions raised: none · Time used: 14 min
