# CR-05 Approach B2 — progress (paused)

| Item | Value |
|---|---|
| CR / issue | CR-05, #84 |
| Branch | `feature/cr05-dga-b2` (not merged, not tagged, not released) |
| Decisions | D-121 (B2 chosen), D-122 (spec source = `@platformscode/core` 0.0.52 component CSS, CSS only). D-123: see "Open point" below |
| Paused | 2026-12-29 21:40 (machine clock), on the user's instruction, between steps |

## Done

| Step | Result |
|---|---|
| DGA CSS port | Own static CSS in `web/src/styles/dga/` (16 files: tokens, fonts, layout, button, form (text input, select / dropdown, date field, checkbox, switch, file upload), table + pagination, tag, card + KPI metric + bars, header, drawer / side panel, breadcrumbs + page header, tabs, inline alert + toast, modal, loading + skeleton, footer). Each file names its source CSS file and its deviations. Not ported: the reset, `:focus { outline: 0 }`, `@import` / external `url()` |
| Deviations (our rules win) | Controls 44 px (DGA 40); control borders neutral 500 (DGA neutral 400 = 2.51:1); 3 px focus ring; breadcrumb current page neutral 600 (DGA neutral 400 fails 4.5:1); link hover primary 700 (DGA #54C08A = 2.1:1); disabled button text neutral 600; table cell text = text colour (DGA green) |
| Font | IBM Plex Sans Arabic 400 / 500 / 600 / 700 woff2 **copied unchanged** from the official `@ibm/plex-sans-arabic` 1.1.0 tarball (byte-compared) + its LICENSE.txt. **Not** an npm dependency: the package's post-install runs IBM telemetry in CI (`ibmtelemetry`, endpoint www-api.ibm.com). Noto packages removed |
| Licences | `THIRD-PARTY-NOTICES.txt` (MIT notice of `@platformscode/core` 0.0.52 + OFL of IBM Plex); `scripts/build.ps1 -Package` copies it into the package |
| Components | New: Breadcrumbs (C-38), Footer (C-39), Checkbox (C-40), Switch (C-41), Skeleton (C-42). Restyled: StatCard → DGA metric (KPI), EmptyState, LoadingState (DGA spinner), AppFrame (DGA header with app mark "G", side panel, main column + footer) |
| Screens | All screens: breadcrumb (Home > section > page; only existing screens), page header, container 1280, footer; Login with DGA header + footer. i18n keys `home`, `breadcrumb` (AR + EN). Map marker colours → DGA success 700 / warning 600 / error 700, cluster primary 600 |
| Tests changed because of the redesign | 1. `tests/web/app.test.tsx` BUG-10: the app name is now in the header **and** the footer → `getAllByText … toHaveLength(2)` in both languages |
| Bug fixed during the run | `.only-mobile` lost to `.row` (CSS order) → details page showed the actions twice at 1366 px; rule moved after `.row` in `base.css` |
| Audit tool | `visual-capture.spec.ts`: optional `AXE_PATH` → axe-core (WCAG 2.0 / 2.1 A + AA) + CSP violation events + console errors per screen → `visual-out/audit_<lang>_<width>.json`. **Written, typechecked, not run yet** |

## Gate status so far (nothing marked Passed that was not run)

| Gate | Status | Evidence |
|---|---|---|
| Build (typecheck, lint, web build) | Passed (21:20–21:31) | local run |
| Unit tests (Vitest) | 155 / 156 on the full run; the 1 failure was BUG-10 (expected, changed as above), file re-run 2 / 2. **Full re-run after the last CSS fix: not done** | local run |
| E2E gate (`test:gate`, port 5055, tiles blocked) | **37 passed, 3 skipped** (the usual one-project skips), 21:33–21:37, on the build before the `.only-mobile` fix | `$SP/gate1.txt` (scratch, not in repo) |
| Visual capture | 360-ar complete; 1366-en: 2 screens not captured (duplicate buttons → the bug above, fixed, **not re-run**) | not committed (to be re-captured) |
| axe 0 serious / critical | **Not run** | — |
| CSP 0 new violations | CSP header checked unchanged on 5055; **violation events not measured yet** | — |
| `check-prototype.js` | **Not run** (prototype not yet updated) | — |
| Package check (6 checks) | **Not run** | — |
| Baselines + before / after page | **Not done** | — |

## Next (in order)

1. Full Vitest run; rebuild; publish to a scratch folder; server on port 5055 with its own data folder (never `out/app`, never port 5000).
2. Visual capture with `AXE_PATH` (AR + EN × 360 / 1366): fix code for every axe serious / critical and every CSP violation other than KI-01 (ArcGIS).
3. E2E gate again.
4. Prototype + gallery (`docs/02-product-design/prototype/index.html`) with the same CSS; `check-prototype.js` on all routes; re-capture the 94 prototype baselines; before / after page.
5. Package build + `check-package.ps1` (6 checks).
6. Docs: design-system 3.0, ADR-07 font note (vendored files, telemetry), `docs/06-release/third-party-licences.md` (Noto → IBM Plex, DGA CSS), test docs, WORKLOG.
7. Stop for the user's visual review (no merge, tag or release).

## Exact resume point

Branch `feature/cr05-dga-b2`, last commit = this file's commit. Start at **Next 1**. Scratch helpers (may be cleared by
the system): `rebuild.sh`, `app5055/`, `data5055/`, axe at `spike-web/node_modules/axe-core/axe.min.js` in the session
scratchpad; if gone, re-publish and `npm pack axe-core@4.14.1` into a scratch folder.

## Open point for the user

**D-123 is already in `docs/decisions-log.md` on `main`** (commit cd99add "D-121 … D-123", pushed 21:10, before the pause
instruction). It was not removed: the log rule is "never edit an old decision; add a new row". The user decides:
remove the row, or add a row that withdraws it until the BO answers.
