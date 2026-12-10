# Phase 02 — Design Review Findings

| Item | Value |
|---|---|
| Reviewed | `prototype/index.html` and `design.md` v1.0 |
| Review date | 2026-12-10 |
| How | Real browser, desktop and 400 px mobile width, Arabic (RTL) and English (LTR) |
| Result | 10 findings fixed in the prototype and in `design.md` v1.1; 1 observation for the Business Owner |

Severity: **High** = blocks a task or hides information · **Medium** = clearly wrong but there is a workaround · **Low** = cosmetic or wording.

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

## Re-check after the fixes
- Prototype script: syntax check passed.
- Automated smoke checks of the prototype logic: see `WORKLOG.md` for the result of this round.
- Cross-reference check of `design.md`: every REQ is in the coverage table, and every MSG, SCR, DLG and FLOW reference is defined.
- Visual layout (wrapping, legend, toast position, drawer) must be checked again in a real browser by the reviewer. Automated checks cannot see the layout.
