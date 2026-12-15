# Pending browser checks — one page (user, 2026-12-15)

Open `http://localhost:5000`. Do each row in **AR and EN** (language button at the top right). For phone width, use
DevTools at **360 px**. Record each result in the "Runs" table of the source file named in the row. A ☐ row stays
Not run until it is checked.

| # | Source | URL | Check in AR and EN | ✓ |
|---|---|---|---|---|
| 1 | C2 · T-08 | any page | All texts in the chosen language; AR right to left, EN left to right; 360 px: menu is a ☰ drawer, no sideways scroll; first Tab = "Skip to content"; the language survives a reload | ✓ Passed after retest of BUG-10 #72 |
| 2 | C2 · T-09 | `/login` (logged out) | Wrong password → MSG-03; the eye button never covers text; username in capitals works; Log out then Back shows no data; back end stopped → "Something went wrong" | ✓ 2026-12-15 |
| 3 | C2 · T-24 (TC-79) | `/` | Total counts active assets only; statuses show shape and text (● ▲ ■); every category is listed, including 0; bars start at the right in AR, at the left in EN; nothing is clickable | ✓ 2026-12-15 |
| 4 | C2 · T-10 (TC-76) | `/users` | Empty Save → MSG-01 ×3; 7-character password → MSG-22; "ADMIN" → MSG-21; your own row has no Deactivate; Deactivate → MSG-25, then MSG-37; last Admin → MSG-24 | ✓ 2026-12-15 |
| 5 | C2 · T-12 (TC-77) | `/categories` | Empty Save → MSG-01 ×2; 51 characters → MSG-02; "TREES" duplicate → MSG-18; add / rename / delete → MSG-33 / 34 / 35; category in use → MSG-19 | ✓ Passed after retest of BUG-11 #73 |
| 6 | C2 · T-18 | `/assets` | 20 rows per page, newest first; نخله finds نخلة; number search works in lower case; filters stay in the URL; From after To → MSG-15; count line reads "عدد الأصول: n" / "Assets: n" (DC-05) | ✓ Passed after retest of BUG-09 #71 |
| 7 | C2 · T-19 | `/assets/<id>` | All data; date DD/MM/YYYY; photo or "No image"; the small map shows streets; Delete → MSG-11 with focus on Cancel; confirming returns to the list | ✓ 2026-12-15 |
| 8 | TC-78 form | `/assets/new`, `/assets/<id>/edit` | No number or date when adding (read-only when editing); empty Save shows all errors and focuses the first; counters n/100 and n/1000; bad image → MSG-08; preview and Remove work; same category within 10 m → DLG-01; changing a field then leaving → DLG-07 (Stay / Discard); Save → MSG-10 / MSG-30; Viewer gets no permission | ✓ Passed after retest of BUG-08 #70 |
| 9 | TC-73 keyboard | `/assets/new` (no mouse) | Tab to the map shows a focus ring; arrow keys pan; + / − zoom; Enter or "Set location here" puts the pin at the crosshair; Save without a location → MSG-07; a point in Amman → MSG-06; the password eye works with Tab and Enter | ✓ 2026-12-15 |
| 10 | TC-75 map | `/assets/map` | Saudi Arabia in view; ● ▲ ■ markers with a white outline; legend above the map; clusters show counts, and click or Enter zooms in; Tab reaches the markers; the popup shows photo, number, name, category, status and "View details" with no Edit or Delete; beside the marker at 1366 px, a bottom sheet at 360 px; Esc closes it and focus returns; the map is not mirrored in AR | ✓ Passed after retest of BUG-07 #69 |
| 11 | TC-71 widths | every screen at 360 / 768 / 1366 / 1920 | No sideways scroll; a 100-character name and a 1,000-character note wrap everywhere; GA-numbers and dates never break inside; buttons are at least 44 px high on a phone | ✓ 2026-12-15 |
| 12 | TC-72 languages | every screen | No untranslated text, including tab titles; statuses and categories are in the chosen language everywhere; Western digits; DD/MM/YYYY; switching language keeps the page and filters; "Back" arrows point the right way | ✓ 2026-12-15 |

**All dialogs:** Esc and Cancel close without changes, Tab stays inside, focus returns to the opener, and on a phone
the dialog opens from the bottom. Toasts appear at the top centre and close after about 5 s.

**Retest (same session):** MSG-02 (#68): typing over the limit in asset name (101), notes (1,001), user full name (101),
username (51) and category names (51) shows "الحد الأقصى لعدد الأحرف: {n}" / "Maximum characters: {n}". (BUG-02 … BUG-06
and DC-05 were retested and closed by the user, 2026-12-15.)

## Run of 2026-12-15 (user)

All 12 rows were run in AR and EN (user). **Passed:** 2, 3, 4, 7, 9, 11, 12. **Failed** (a check that found a bug stays
Failed until the bug's retest passes — user's rule): 1 (BUG-10), 5 (BUG-11), 6 (BUG-09), 8 (BUG-08; no separate preview
button, none required), 10 (BUG-07); the rest of those rows passed.
Environment: Chrome 138.0.7204.184 (64-bit), Windows 11, localhost:5000, Admin (Viewer for the Viewer checks); build
c884f3c (main at the time of the run, 18:00–18:45; app code as of 9fbb073). Rows without their own TC file (1 T-08,
2 T-09, 6 T-18, 7 T-19) are recorded here and in `C2-ui-checklist.md`.

| Finding | Decision | Record |
|---|---|---|
| Map clusters lose their circle after a language switch | Bug, Medium | BUG-07 #69 |
| Photo preview and details photo cropped | Bug, Low–Medium | BUG-08 #70 |
| Calendar "Clear" does nothing in the filters | Bug, Low | BUG-09 #71 |
| App name only "GeoAssets" in English | Bug, Low | BUG-10 #72 |
| Categories table: Arabic name always first on desktop | Bug, Low | BUG-11 #73 |
| The date picker follows the browser language, not the page language | **Known limitation** (user): native browser control; the typed field is DD/MM/YYYY in both languages (DC-02) | here; release notes (Phase 06) |
| The file dialog lists jfif / pjpeg / pjp | **As designed** (user): all are JPEG extensions; the server checks the file content (ADR-06, BR-03) | here |
| Dialogs do not close on a click outside (edit user, deactivate) | **As designed:** design-system C-32 closes a dialog only with Esc, Cancel / Stay or its actions; only the drawer closes on a tap outside (C-31, DR-04) | here |
| Language button in the header on mobile from 768 px | **Suggestion** after feature freeze → BO list, no change | PRO-19 (`proposals.md`) |

**Retest 2026-12-15 (user):** BUG-07 … BUG-11 retested and closed with evidence → rows 1, 5, 6, 8 and 10 **Passed**. All 12 rows Passed.
