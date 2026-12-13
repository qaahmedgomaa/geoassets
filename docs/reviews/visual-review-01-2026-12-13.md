# Visual review 1 — prototype (closing point 2 of manager review 3)

| Item | Value |
|---|---|
| Date | 2026-12-13 |
| Reviewer | User (human visual review; REVIEW-GUIDE §7, checklist V-01 … V-11) |
| Object | Prototype `docs/02-product-design/prototype/index.html`, gallery `#/gallery`, baselines `docs/02-product-design/screens/` |
| Findings | VR-01 … VR-04 (below), in the user's words and classification |
| **Result** | **Closed — all four findings closed by the user on 2026-12-13 after the re-checks (D-76)** |
| Rule | Fixes reference the item with `Refs #N`; each item is set to **Retest**; **only the user closes it**, after the re-check passes |

## Findings

| ID | User's classification | Finding (user) | Tracker | Status |
|---|---|---|---|---|
| VR-01 | Bug | The date-range filter (from/to) does not open the calendar. Clicking anywhere on the field must open the picker, keyboard included, AR and EN | BUG-01 · [#55](https://github.com/qaahmedgomaa/geoassets/issues/55) (+ DC-02 for the C-07 spec) | **Closed** 14:39 (completed) |
| VR-02 | Design change | The success notification is a full-width green bar. Fix it in the component: compact toast sized to the message, top reading-start corner (RTL/LTR), ~5 s, close button, `role="status"` / `aria-live` | DC-01 · [#56](https://github.com/qaahmedgomaa/geoassets/issues/56) (+ DC-03) | **Closed** 14:58 (completed) |
| VR-03 | Needs decision (not a bug yet) | "Take photo with camera" opens the file picker; on desktop this is normal and DevTools cannot test a camera. Confirm `accept="image/*" capture="environment"`; give a way to test on a real phone. F-11 scope unchanged | [#57](https://github.com/qaahmedgomaa/geoassets/issues/57) (`needs-decision`) | **Closed** 14:35 (not planned) — not a bug: camera opened on a real Android phone (Chrome) |
| VR-04 | Bug (edge case) | Long text without spaces in Notes overflows horizontally in the edit form instead of wrapping. Check all text fields and detail views | BUG-02 · [#58](https://github.com/qaahmedgomaa/geoassets/issues/58) | **Closed** 14:49 (completed) |

## Analysis and fixes

**VR-01 — root cause:** DR-12 replaced the browser date field with a plain text input to force DD/MM/YYYY (design 5.6b),
and C-07 deferred any calendar to a later design change. So the field was a text box with no picker.
**Fix:** C-07 DateField = DD/MM/YYYY text field + the browser's calendar from an invisible native date input under it.
A click anywhere on the field, the calendar button (Tab → Enter / Space), Alt+↓ or F4 opens it; the chosen date is
written as DD/MM/YYYY; typing still works; the field is LTR in both languages. Spec: design-system C-07 (v1.1), design
5.6b, E-07, DC-02. **Evidence:** Playwright (Chromium 156) AR/EN × 360/1366 — every way of opening called the picker,
pick → `02/11/2026`, filter applied; real `showPicker()` without error.

**VR-02 — fix in the component (C-21), not per screen:** compact toast (max 420 px, ≤ screen − 32 px), top of the
content area below the sticky header at the reading-start corner (right AR / left EN), ~5 s, timer paused on hover or
focus, labelled ✕; one persistent host outside the re-rendered page with `role="status"`, `aria-live="polite"`,
`aria-atomic="true"` (before, the toast was re-created inside the page on every render). Applies to every success
message (MSG-10, -12, -30, -33 … -38). Spec: design-system C-21, design 4.x and 5.9, DC-01; gallery shows four states.
**Evidence:** AR/EN × 360/1366 — size, position (start corner per direction), ARIA, ✕ closes, shown at 4.7 s, gone
after 5 s.

**VR-03 — check:** the camera input was `accept="image/jpeg,image/png" capture="environment"`; it is now
`accept="image/*" capture="environment"` as asked. JPG/PNG ≤ 5 MB is still checked after selection (BR-03, MSG-08).
**Real phone:** run `node docs/02-product-design/tools/serve-prototype.js` and open the printed `http://<PC-IP>:8080/`
on the phone (same Wi-Fi; REVIEW-GUIDE §7). Over plain http, "My location" reports "not available" (geolocation needs
HTTPS) — expected. No change to F-11 scope; decision is the user's.

**VR-04 — root cause:** the Notes textarea kept the browser default `resize: both` without `max-width`; dragging its
corner widened it past the card (reproduced in Chromium, AR and EN: 907 px textarea in a 541 px card) and the text then
ran across the page. Typing a 400-character URL and 300 Arabic letters without spaces wrapped correctly in Chromium
156, Firefox 155 and WebKit 26.6 — if the overflow was seen without dragging, please note the browser at retest.
**Fix:** C-09 resize vertical only, `max-width: 100%`, `overflow-wrap: anywhere`; all inputs/selects `min-width: 0;
max-width: 100%`; cards and grid columns `min-width: 0`; wrapping added to labels, hints, errors, `dt`, headings, list
items. **Checked:** edit form, details, list, map popup, gallery — no horizontal overflow (AR/EN × 360/1366); the drag
now stays inside the card.

**Regression:** `tools/check-prototype.js` — 234 checks, 0 failed (after adding a label to the hidden date inputs,
which the check found).

## Changed baselines (re-captured only these 12)
Chosen by capturing the old and the new prototype on the same machine and comparing them:

| File | Why |
|---|---|
| `GALLERY-components_ar_360.png`, `_ar_1366`, `_en_360`, `_en_1366` | C-07 DateField (calendar button, note), C-21 Toast (new look, 4 states) |
| `SCR-03-asset-list_ar_1366.png`, `_en_1366` | date filters show the calendar button |
| `SCR-03-empty-state_ar_1366.png`, `_en_1366` | same filter bar |
| `SCR-04-asset-map_ar_1366.png`, `_en_1366` | same filter bar (shared filters) |
| `SCR-04-map-error_ar_1366.png`, `_en_1366` | same filter bar |

At 360 px the filters are collapsed in these views, and no baseline shows a toast, so nothing else changed.

## Next
User re-checks each item (VR-03 on a real phone) and closes it with evidence, or reopens it. DC-01 and DC-02 are
visible changes: BO approval in the joint review (D-72).

## Follow-up — DC-03 (user decision, 2026-12-13)
The user changed DC-01's position: the toast sits at the **top center of the content area**, the same in AR and EN,
floating, never over the page title or main actions; compact with a max width, long text wraps; ~5 s, ✕ and
`role="status"` kept. Fixed in the C-21 component (prototype), design-system C-21, design 4.x / 5.9 / 10.1, gallery.
**Evidence:** Playwright (Chromium 156), AR/EN × 360 / 768 / 1366 px, after toasts on categories, users, asset details
and list: centred on the content area (< 2 px), width ≤ 420 px, below the header, **no overlap** with the title text,
buttons, view switch or back link (at 360 px it moves below the title / Filters rows); long message wraps; ✕ closes;
shown at 4.7 s, gone after 5 s; `check-prototype.js` 234 checks, 0 failed.
**Changed baselines:** `GALLERY-components_ar_360`, `_ar_1366`, `_en_360`, `_en_1366`. Tracker: #56 → Retest.

## Closure (2026-12-13, D-76)
| Item | Closed by | When | Result |
|---|---|---|---|
| VR-01 BUG-01 #55 | User | 14:39 | Completed |
| VR-02 DC-01 / DC-03 #56 | User | 14:58 | Completed ("fixed") |
| VR-03 #57 | User | 14:35 | Not planned — retest on a real Android phone, Chrome: "Take photo" opens the camera, photo shown in the preview; not a bug (DevTools device mode cannot test a camera) |
| VR-04 BUG-02 #58 | User | 14:49 | Completed |

F-11 itself is now **Deferred — out of approved scope** (D-75); the VR-03 check stays as information for a later release.
