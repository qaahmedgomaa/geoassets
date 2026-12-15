# C2 UI checks — one page (user, 2026-12-15)

Open `http://localhost:5000` (your back end). Language: the button at the top right (العربية / English). Check each page
in **AR and EN**; phone width = browser DevTools at **360 px**. Full checklists: `TC-76.md`, `TC-77.md`, `TC-79.md`.
Record a run in that file's "Runs" table; then move the task to Done. **Not here:** T-33 (TC-73) needs the asset form
(T-21, in progress).

| Task | URL | Check in AR and EN | ✓ |
|---|---|---|---|
| **T-08** frame, catalogs | any page | Header, menu, texts all in the chosen language; AR right-to-left, EN left-to-right; at 360 px the menu is a drawer (☰), no sideways scroll; Tab: "Skip to content" first; the language survives a reload | ✗ 2026-12-15 Failed: BUG-10 (#72) app name; the rest passed |
| **T-09** login | `/login` (log out first) | Wrong password → MSG-03; eye button never covers the text (BUG-04); username in capitals works; Log out → Back shows no data; server stopped → "Something went wrong. Try again." (D-85) | ✓ 2026-12-15 (user, AR + EN) |
| **T-24** dashboard — TC-79 | `/` | Total = active assets only; by status: shape **and** text (● ▲ ■); by category: every category, incl. 0; bars grow from the right in AR, from the left in EN; long names wrap; nothing clickable; add / delete an asset → total ±1 | ✓ 2026-12-15 (user, AR + EN) |
| **T-10** users — TC-76 | `/users` | Empty Save → MSG-01 ×3, focus on the first; 7-char password → MSG-22; "ADMIN" → MSG-21; own row: role read-only, no Deactivate; Deactivate → MSG-25, focus Cancel, then MSG-37; last Admin → MSG-24; Reactivate → no confirmation, MSG-38; no Delete anywhere; usernames always left-to-right; as a Viewer `/users` → MSG-17 | ✓ 2026-12-15 (user, AR + EN) |
| **T-12** categories — TC-77 | `/categories` | Empty Save → MSG-01 ×2; 51 chars → MSG-02; "TREES" when "Trees" exists → MSG-18; add / rename / delete → toasts MSG-33 / 34 / 35; category in use (also by an archived asset) → MSG-19; Viewer sees no Add / Rename / Delete | ✗ 2026-12-15 Failed: BUG-11 (#73); the rest passed |
| **T-18** asset list | `/assets` | 20 per page, newest first; search by name ignores Arabic letter forms (نخله = نخلة) and by number in lower case; filters (category, status, dates DD/MM/YYYY) stay in the URL; From after To → MSG-15; 31/02/2026 → MSG-39; no results → MSG-14 + "Clear filters"; dropdowns as high as the fields (BUG-03); at 360 px: cards, "Filters (n)" panel | ✗ 2026-12-15 Failed: BUG-09 (#71) calendar Clear; the rest passed |
| **T-19** details + delete | open a row (or the demo asset the C2 script printed) | All data, date DD/MM/YYYY, photo or "No image"; the small map shows streets, not "Access blocked" (BUG-02); Delete → MSG-11, focus on Cancel; Delete → back to the list with its filters + MSG-12; the old URL → "Asset not found." (MSG-16) | ✓ 2026-12-15 (user, AR + EN) |

Common to all dialogs: Esc / Cancel close without change; Tab stays inside; focus returns to the opener; on a phone,
the dialog opens from the bottom. Toasts appear at the top centre in both languages and close after ~5 s.
