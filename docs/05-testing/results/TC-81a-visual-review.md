# TC-81a — Visual review by a person (T-43 #45, T-27 #41)

| Item | Value |
|---|---|
| Date / reviewer | 2026-12-16, the user (final classification) |
| Tool | `docs/05-testing/visual-review/index.html` — approved prototype baseline vs built app, per screen, AR / EN × 360 / 1366, pixel differences highlighted (generated from app commit 3398c50 on the demo data set; Chromium, live tiles blocked) |
| By hand | GALLERY-components (prototype-only page: components checked on the real screens, browser checklist 2026-12-15); SCR-03-empty-state (on an empty instance, port 5058, own data folder); SCR-04-map-error (DevTools request blocking `*ArcGis*`) |
| Result | 92 pairs: **58 Accepted**, **28 DC** (4 design changes: DC-06 … DC-09), **6 Bug** (4 × SCR-04-map-error → BUG-12, BUG-13; 2 × SCR-07-categories 360 → BUG-15); BUG-14 (favicon) found in the same review |
| TC result | **Passed (2026-12-16)** — BUG-16 retest passed and closed by the user; BUG-12 … BUG-16 all closed (D-94: was Failed until then). The review page keeps the baselines that were reviewed; the 32 baselines re-captured for DC-06 / -07 / -09 are in `docs/02-product-design/screens/` |
| Done when (T-43) | Results with evidence; visual differences classified (bug / accepted / DC) — **met** |

## Outcome

| Item | Screens | Tracker | State (2026-12-16) |
|---|---|---|---|
| BUG-12 "Try again" does not recover the map (Medium) | SCR-04-map-error | [#74](https://github.com/qaahmedgomaa/geoassets/issues/74) | Fixed, retest passed, closed by the user |
| BUG-13 map error state ≠ prototype (Low) | SCR-04-map-error (+ SCR-05 / SCR-06 maps) | [#75](https://github.com/qaahmedgomaa/geoassets/issues/75) | Fixed, retested, closed by the user |
| BUG-14 /favicon.ico 404 (Low) | all | [#76](https://github.com/qaahmedgomaa/geoassets/issues/76) | Fixed, retested, closed by the user |
| BUG-15 categories phone cards: second name on the wrong side (Low) | SCR-07-categories AR / EN 360 | [#77](https://github.com/qaahmedgomaa/geoassets/issues/77) | Fixed, retested, closed by the user |
| DC-06 links styled as links in the asset list | SCR-03-asset-list | [#78](https://github.com/qaahmedgomaa/geoassets/issues/78) | Accepted by the user (D-96); design system, prototype, baselines updated (0e3bbb6); BO approval pending |
| DC-07 character counter at the end of the line | SCR-06-asset-form-add / -edit | [#79](https://github.com/qaahmedgomaa/geoassets/issues/79) | Accepted by the user (D-96); updated (0e3bbb6); BO approval pending |
| DC-08 location error under Coordinates | SCR-06-asset-form-errors (also add / edit notes) | [#80](https://github.com/qaahmedgomaa/geoassets/issues/80) | Rejected by the user (D-96) → **BUG-16** [#82](https://github.com/qaahmedgomaa/geoassets/issues/82) (Low), fixed test-first (0adb584), retested and closed by the user |
| DC-09 primary button on single-action message pages | SCR-09-access-denied, -asset-not-found, -page-not-found | [#81](https://github.com/qaahmedgomaa/geoassets/issues/81) | Accepted by the user with the C-01 rule "single action = primary; equal alternatives = secondary" (D-96); updated (0e3bbb6); BO approval pending |

Accepted differences named by the user (no change): offset from the prototype's tools bar; different data; full-page
capture of fixed backdrop / header / bottom sheet; real map instead of the placeholder (grey: live tiles blocked, D-90);
"My location", camera button and F-11 badge removed (F-11 deferred, D-75); prototype demo link removed; keyboard hint
and "Set location here" added (#34); app title (BUG-10 fix, D-94).

## Classification (the user's table, final, copied unchanged)

| Screen | Lang | Width | Pixels differ | Classification | Note |
|---|---|---|---|---|---|
| DLG-01-nearby-warning | AR | 360 | 60.4 % | Accepted | Offset from the prototype tools bar + different demo data; dialog same. |
| DLG-01-nearby-warning | EN | 360 | 54.1 % | Accepted | High % from offset (prototype tools bar) and bottom-sheet position; dialog content, buttons and order checked: same. |
| DLG-01-nearby-warning | AR | 1366 | 47.1 % | Accepted |  |
| DLG-01-nearby-warning | EN | 1366 | 51.2 % | Accepted | Capture artifact: full-page screenshot with fixed backdrop/header. Real app checked at 1366: OK. |
| DLG-02-delete-asset | AR | 360 | 79.4 % | Accepted | High % from offset (prototype tools bar) and bottom-sheet position; dialog content, buttons and order checked: same. |
| DLG-02-delete-asset | EN | 360 | 77.4 % | Accepted |  |
| DLG-02-delete-asset | AR | 1366 | 8.9 % | Accepted |  |
| DLG-02-delete-asset | EN | 1366 | 9.1 % | Accepted |  |
| DLG-03-category-form | AR | 360 | 29.9 % | Accepted |  |
| DLG-03-category-form | EN | 360 | 36.5 % | Accepted |  |
| DLG-03-category-form | AR | 1366 | 13.2 % | Accepted |  |
| DLG-03-category-form | EN | 1366 | 10.2 % | Accepted |  |
| DLG-04-delete-category | AR | 360 | 77.6 % | Accepted |  |
| DLG-04-delete-category | EN | 360 | 97.4 % | Accepted | High % from offset (prototype tools bar) and bottom-sheet position; dialog content, buttons and order checked: same. |
| DLG-04-delete-category | AR | 1366 | 12.6 % | Accepted |  |
| DLG-04-delete-category | EN | 1366 | 9.8 % | Accepted |  |
| DLG-05-user-form | AR | 360 | 30.4 % | Accepted |  |
| DLG-05-user-form | EN | 360 | 35.2 % | Accepted |  |
| DLG-05-user-form | AR | 1366 | 8.1 % | Accepted |  |
| DLG-05-user-form | EN | 1366 | 8.4 % | Accepted |  |
| DLG-06-deactivate-user | AR | 360 | 32.5 % | Accepted |  |
| DLG-06-deactivate-user | EN | 360 | 94.4 % | Accepted | High % from offset (prototype tools bar) and bottom-sheet position; dialog content, buttons and order checked: same. |
| DLG-06-deactivate-user | AR | 1366 | 7.5 % | Accepted |  |
| DLG-06-deactivate-user | EN | 1366 | 8.1 % | Accepted |  |
| DLG-07-unsaved-changes | AR | 360 | 59.3 % | Accepted |  |
| DLG-07-unsaved-changes | EN | 360 | 61.7 % | Accepted |  |
| DLG-07-unsaved-changes | AR | 1366 | 15.5 % | Accepted |  |
| DLG-07-unsaved-changes | EN | 1366 | 14.9 % | Accepted |  |
| GALLERY-components | AR | 360 | by hand | Accepted | Prototype-only page; components verified on the real screens during my browser checklist (2026-12-15). |
| GALLERY-components | EN | 360 | by hand | Accepted | Prototype-only page; components verified on the real screens during my browser checklist (2026-12-15). |
| GALLERY-components | AR | 1366 | by hand | Accepted | Prototype-only page; components verified on the real screens during my browser checklist (2026-12-15). |
| GALLERY-components | EN | 1366 | by hand | Accepted | Prototype-only page; components verified on the real screens during my browser checklist (2026-12-15). |
| SCR-01-login | AR | 360 | 3.3 % | Accepted |  |
| SCR-01-login | EN | 360 | 10.5 % | Accepted |  |
| SCR-01-login | AR | 1366 | 0.7 % | Accepted |  |
| SCR-01-login | EN | 1366 | 0.7 % | Accepted |  |
| SCR-02-dashboard | AR | 360 | 8.2 % | Accepted |  |
| SCR-02-dashboard | EN | 360 | 7.9 % | Accepted |  |
| SCR-02-dashboard | AR | 1366 | 3.7 % | Accepted |  |
| SCR-02-dashboard | EN | 1366 | 3.5 % | Accepted |  |
| SCR-03-asset-list | AR | 360 | 17.6 % | DC | Different data (test data, long category names wrap the date to a 2nd line — wraps correctly). Asset names are blue underlined links instead of bold black (approved prototype): better link affordance — accept and record as a DC. |
| SCR-03-asset-list | EN | 360 | 16.4 % | DC | Different data (test data, long category names wrap the date to a 2nd line — wraps correctly). Asset names are blue underlined links instead of bold black (approved prototype): better link affordance — accept and record as a DC. |
| SCR-03-asset-list | AR | 1366 | 9.4 % | DC | Offset from the prototype tools bar + different data (64 test assets). Layout, columns, filters and pagination match. Asset numbers are blue underlined links instead of plain text: same DC as the card view (links styled as links). |
| SCR-03-asset-list | EN | 1366 | 9.3 % | DC | Title change is the BUG-10 fix (approved). Same link-style DC as the other list views. |
| SCR-03-empty-state | AR | 360 | by hand | Accepted | Reproduced by hand on an empty instance (port 5058, own data folder): empty-state message and button match the baseline (AR/EN, 360/1366). |
| SCR-03-empty-state | EN | 360 | by hand | Accepted | Reproduced by hand on an empty instance (port 5058, own data folder): empty-state message and button match the baseline (AR/EN, 360/1366). |
| SCR-03-empty-state | AR | 1366 | by hand | Accepted | Reproduced by hand on an empty instance (port 5058, own data folder): empty-state message and button match the baseline (AR/EN, 360/1366). |
| SCR-03-empty-state | EN | 1366 | by hand | Accepted | Reproduced by hand on an empty instance (port 5058, own data folder): empty-state message and button match the baseline (AR/EN, 360/1366). |
| SCR-04-asset-map | AR | 360 | 10.9 % | Accepted |  |
| SCR-04-asset-map | EN | 360 | 8.7 % | Accepted |  |
| SCR-04-asset-map | AR | 1366 | 4.1 % | Accepted |  |
| SCR-04-asset-map | EN | 1366 | 4.3 % | Accepted |  |
| SCR-04-map-error | AR | 360 | by hand | Bug | Reproduced by hand (DevTools blocking *ArcGis*). Bugs: "Try again" does not recover the map (Medium); layout does not match the prototype — red alert without map frame, "Use the list" as a link (Low). |
| SCR-04-map-error | EN | 360 | by hand | Bug | Reproduced by hand (DevTools blocking *ArcGis*). Bugs: "Try again" does not recover the map (Medium); layout does not match the prototype — red alert without map frame, "Use the list" as a link (Low). |
| SCR-04-map-error | AR | 1366 | by hand | Bug | Reproduced by hand (DevTools blocking *ArcGis*). Bugs: "Try again" does not recover the map (Medium); layout does not match the prototype — red alert without map frame, "Use the list" as a link (Low). |
| SCR-04-map-error | EN | 1366 | by hand | Bug | Reproduced by hand (DevTools blocking *ArcGis*). Bugs: "Try again" does not recover the map (Medium); layout does not match the prototype — red alert without map frame, "Use the list" as a link (Low). |
| SCR-05-asset-details | AR | 360 | 5.8 % | Accepted |  |
| SCR-05-asset-details | EN | 360 | 6.5 % | Accepted |  |
| SCR-05-asset-details | AR | 1366 | 2.9 % | Accepted |  |
| SCR-05-asset-details | EN | 1366 | 3.0 % | Accepted |  |
| SCR-06-asset-form-add | AR | 360 | 7.2 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-add | EN | 360 | 8.6 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-add | AR | 1366 | 3.8 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-add | EN | 1366 | 4.1 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-edit | AR | 360 | 7.9 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-edit | EN | 360 | 9.4 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-edit | AR | 1366 | 4.5 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-edit | EN | 1366 | 4.7 % | DC | Accepted: real map instead of placeholder (grey: live tiles blocked, D-90); "My location", camera button and F-11 badge removed (F-11 deferred, my decision); prototype demo link removed; keyboard hint and "Set location here" added (approved, #34). DC: character counter moved from the start to the end of the line under the field (AR/EN). DC (errors view only): location error message moved from under the map to under Coordinates. |
| SCR-06-asset-form-errors | AR | 360 | 6.9 % | DC | Same accepted differences as the form (real map, F-11 removed, hint + "Set location here" added). New: the location error message moved from under the map to under the Coordinates field — still visible, map frame is red. Record as a DC. |
| SCR-06-asset-form-errors | EN | 360 | 9.1 % | DC | Same accepted differences as the form (real map, F-11 removed, hint + "Set location here" added). New: the location error message moved from under the map to under the Coordinates field — still visible, map frame is red. Record as a DC. |
| SCR-06-asset-form-errors | AR | 1366 | 4.3 % | DC | Same accepted differences as the form (real map, F-11 removed, hint + "Set location here" added). New: the location error message moved from under the map to under the Coordinates field — still visible, map frame is red. Record as a DC. |
| SCR-06-asset-form-errors | EN | 1366 | 4.5 % | DC | Same accepted differences as the form (real map, F-11 removed, hint + "Set location here" added). New: the location error message moved from under the map to under the Coordinates field — still visible, map frame is red. Record as a DC. |
| SCR-07-categories | AR | 360 | 8.5 % | Bug | English name is aligned to the left (detached) instead of under the Arabic name, right-aligned, as in the approved prototype. Possible regression from the BUG-11 / BUG-06 fix (LTR isolation changed the alignment). Check the EN view too. |
| SCR-07-categories | EN | 360 | 11.7 % | Bug | Same as AR: Arabic name detached to the right instead of under the English name. |
| SCR-07-categories | AR | 1366 | 8.0 % | Accepted |  |
| SCR-07-categories | EN | 1366 | 7.8 % | Accepted |  |
| SCR-08-users | AR | 360 | 12.8 % | Accepted |  |
| SCR-08-users | EN | 360 | 15.7 % | Accepted |  |
| SCR-08-users | AR | 1366 | 5.6 % | Accepted |  |
| SCR-08-users | EN | 1366 | 5.9 % | Accepted |  |
| SCR-09-access-denied | AR | 360 | 5.1 % | DC | Offset from the prototype tools bar. Only difference: the "Back to dashboard" button is primary (filled) instead of secondary (outlined) — it is the only action, so primary makes sense. Record as a DC. |
| SCR-09-access-denied | EN | 360 | 6.6 % | DC | Offset from the prototype tools bar. Only difference: the "Back to dashboard" button is primary (filled) instead of secondary (outlined) — it is the only action, so primary makes sense. Record as a DC. |
| SCR-09-access-denied | AR | 1366 | 1.7 % | DC | Offset from the prototype tools bar. Only difference: the "Back to dashboard" button is primary (filled) instead of secondary (outlined) — it is the only action, so primary makes sense. Record as a DC. |
| SCR-09-access-denied | EN | 1366 | 1.8 % | DC | Offset from the prototype tools bar. Only difference: the "Back to dashboard" button is primary (filled) instead of secondary (outlined) — it is the only action, so primary makes sense. Record as a DC. |
| SCR-09-asset-not-found | AR | 360 | 3.6 % | DC | Offset from the prototype tools bar. Only difference: "Back to assets" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-asset-not-found | EN | 360 | 4.4 % | DC | Offset from the prototype tools bar. Only difference: "Back to assets" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-asset-not-found | AR | 1366 | 1.4 % | DC | Offset from the prototype tools bar. Only difference: "Back to assets" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-asset-not-found | EN | 1366 | 1.4 % | DC | Offset from the prototype tools bar. Only difference: "Back to assets" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-page-not-found | AR | 360 | 4.5 % | DC | Offset from the prototype tools bar. Only difference: "Back to dashboard" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-page-not-found | EN | 360 | 4.9 % | DC | Offset from the prototype tools bar. Only difference: "Back to dashboard" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-page-not-found | AR | 1366 | 1.6 % | DC | Offset from the prototype tools bar. Only difference: "Back to dashboard" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |
| SCR-09-page-not-found | EN | 1366 | 1.5 % | DC | Offset from the prototype tools bar. Only difference: "Back to dashboard" button is primary instead of secondary — same DC as access-denied (single action on error pages is primary). |

AI note on the SCR-07 row: the cause is the `dir` attribute on the line with the second name, present since T-12
(6abb7d0) — not a regression of the BUG-11 / BUG-06 fixes (BUG-15, #77).
