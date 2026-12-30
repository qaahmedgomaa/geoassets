# GeoAssets — Consultative Proposals (Phase 01, Step 4)

| Item | Value |
|---|---|
| Version | 1.0 |
| Date | 2026-12-13 |
| Status | **Proposed — for Business Owner review.** Nothing here is in scope until the BO accepts it (decisions-log entry, then a Change Request if the current scope changes). |

These are ideas from the analyst, **not requirements**. They come from what organizations that manage public
utilities and public facilities usually need after a first asset inventory: maintenance, inspections, accountability
and links to other systems. Each proposal names the problem, the value, when it fits and its cost.

Impact scale: **S** ≤ 0.5 day · **M** 0.5–2 days · **L** > 2 days (AI-assisted development, including tests).
None of them fits the current 2-day time box (D-45) except where "Now" is written, and even those only if the BO trades
Must work for them.

## 1. Register

| ID | Proposal | Problem it solves / value | Now or future phase | Priority (proposed) | Impact on time / cost / complexity | Status |
|---|---|---|---|---|---|---|
| PRO-01 | **Fault reports from field staff** — a Viewer can report "out of service / needs maintenance" on an asset (photo + note); the Admin reviews and changes the status | Today only the Admin can change a status, so field staff report problems outside the system and news gets lost; faster repair of street lights, signs etc. | Future (release 2) | High | M · new role rule (Viewer can create a report), new screen and list; no new cost | Proposed |
| PRO-02 | **Business audit trail / status history** — who changed what and when, earlier statuses | Accountability for public assets; answers "since when is this light broken?"; basis for maintenance KPIs. Currently out of scope (Q-04, requirements 7a) | Future; *design for it now* (stable IDs, server-side change points) at no extra cost | High | M · history table + screen; storage grows slowly | Proposed |
| PRO-03 | **Maintenance work orders** — open a work order from a fault, assign it to a team, close it with a note | Turns the inventory into an operations tool; tracks response time | Future (after PRO-01, PRO-02) | Medium | L · new entities, roles, statuses, notifications | Proposed |
| PRO-04 | **Periodic inspection plan** — inspection due dates per category (e.g. lights every 6 months) and an "overdue" list | Preventive maintenance and safety compliance | Future | Medium | M · new fields per category and a scheduled list | Proposed |
| PRO-05 | **Asset tag / QR code** — print a QR label with the asset number; scanning opens the asset's page | Field staff identify an asset in seconds; fewer mistakes than reading numbers | Future | Medium | S–M · QR generation and a print view; label printing cost for the organization | Proposed |
| PRO-06 | **Bulk import from Excel / CSV** | The organization probably already has lists of assets; typing 10,000 by hand is slow. Out of scope now (Q-12) | Future (or before go-live as a one-time migration) | High | M · import validation must apply all BRs (inside KSA, nearby check, categories) | Proposed |
| PRO-07 | **Export and printable reports** (Excel / PDF of the filtered list, dashboard print) | Management and other departments ask for reports; avoids screenshots. Out of scope now (Q-12) | Future | Medium | S–M | Proposed |
| PRO-08 | **Offline field capture (installable web app)** — register assets without network, sync later | Some sites (parks, roads outside cities) have weak coverage | Future | Low | L · sync conflicts, nearby check offline, security of stored data | Proposed |
| PRO-09 | **Integration with the organization's GIS (ArcGIS layers)** — show district / municipality boundaries, roads or utility networks as map layers; publish GeoAssets as a layer | Puts assets in the same picture as the rest of the organization's spatial data; avoids double maintenance | Future; the chosen ArcGIS Maps SDK (D-46) keeps this possible | Medium | M–L · depends on the organization's ArcGIS services and licence (TQ for the BO) | Proposed |
| PRO-10 | **Category-specific attributes** (e.g. lamp type and wattage for lights, species for trees) | One generic form does not record what maintenance teams need | Future | Medium | M · configurable fields, validation and filters | Proposed |
| PRO-11 | **District / municipality field and filter** | Work is organized by area; dashboards per area for area managers | Future (could come from PRO-09 automatically) | Medium | S–M · from a boundary layer or a list | Proposed |
| PRO-12 | **Map analysis views** — clustering by area, heat map of out-of-service assets | Shows where problems concentrate; helps plan budgets and crews | Future | Low | S–M | Proposed |
| PRO-13 | **Single sign-on with the organization's directory** (e.g. Active Directory / Entra ID) | One password; accounts close automatically when staff leave; follows the organization's security policy | Future | Medium | M · depends on the organization's identity system | Proposed |
| PRO-14 | **Notifications** — e-mail or in-app alert when an asset becomes out of service or an inspection is overdue | Problems are noticed without someone watching the dashboard | Future (with PRO-01 / PRO-04) | Low | M · mail server or service; possible cost | Proposed |
| PRO-15 | **Archive view and restore** for the Admin | A wrongly archived asset can only be fixed in the database today (BR-05) | Future — or **Now** if the BO wants it (small) | Medium | S · one list + restore action; nearby check on restore | Proposed |
| PRO-16 | **Several photos per asset / photo history** (before / after repair) | Evidence of condition and of work done. Now 1 photo (Q-02) | Future | Low | S–M · storage grows (5 MB each) | Proposed |
| PRO-17 | **Public (citizen) reporting** — residents report a broken light or a fallen sign on a public page or app | Many more eyes in the field; better public service | Future (long term, after PRO-01 / PRO-03) | Low | L · public access, abuse protection, privacy, possibly SMS cost | Proposed |
| PRO-18 | **Asset value and lifecycle data** (install date, expected life, cost) | Budget planning and replacement planning; asset-management reporting | Future | Low | M | Proposed |
| PRO-19 | **Language button in the header on mobile from 768 px** (today it is inside the ☰ drawer below 1024 px) | Faster language switch on tablets and large phones; raised by the user in the browser checks (2026-12-15) | After feature freeze (BO list) | Low | S · header layout at 768–1023 px, responsive checks | Proposed |
| PRO-20 | **Keep the form data when the language is switched** (today DLG-07 asks to discard, design 4.9 / DQ-05) | Less re-typing when a user switches language in the middle of a form; observed by the user in the exploratory session (T-38, 2026-12-16, observation a) | After feature freeze (BO list) | Low | M · forms keep their state across the language switch; DLG-07 rule for the language switch changes (design change) | **Kept for later** (BO, D-103, 2026-12-17) — not in this release |
| PRO-21 | **Separate image messages for wrong type and too large** (today one message covers both) | Clearer reason why an image is refused; observed by the user in the exploratory session (T-38, 2026-12-16, observation b) | After feature freeze (BO list) | Low | S · one new message (AR / EN), client and server checks; message catalogue change (design change) | **Kept for later** (BO, D-103, 2026-12-17) — not in this release |
| PRO-22 | **Backup command** (`GeoAssets.Api.exe backup`): a consistent copy of the database (SQLite online backup) together with images and keys, while the app runs | Safer, repeatable backups without stopping the app; named in ADR-09 but not built (T-32, 2026-12-17) | Before real use with real data | Low | S · one command, a test that restores the copy; production on Oracle uses the database's own backup | **Proposed** — manual backup (stop the app, copy the `data` folder) accepted for this delivery by the user (D-107); not in this release |
| PRO-23 | **One map home screen** (CR-05 prototype): Dashboard, Asset list and Map merged into one screen (KPI strip + list panel + full-screen map); top bar with 4 links instead of 6 | Fewer screens and clicks; the map stays visible while filtering the list; raised by the AI in prototype round 1 (2026-12-30) | With CR-05, if the BO accepts | Low | M · navigation and routes change, SCR-02 / -03 / -04 merge (design change, tests and baselines) | **Proposed** — not approved by the user (D-125); 6 links kept until the BO decides |

## 2. Recommended order (analyst view — the BO decides)
1. **PRO-02 audit trail** and **PRO-01 fault reports** — the largest business value for a public-utilities
   organization; they make the inventory trustworthy and useful every day.
2. **PRO-06 bulk import** — likely needed before real go-live with 10,000 assets.
3. **PRO-09 GIS integration** and **PRO-11 districts** — natural next step with the ArcGIS-based map.
4. The rest by need.

What the current build does **now** at no extra cost, so these stay possible (CLAUDE.md "build a foundation that
allows growth"): stable asset IDs and numbers, all writes through server-side services (a later audit hook point),
a map module behind one interface (layers can be added), roles checked on the server (a new role can be added).

## 3. Decision record
When the BO accepts, defers or rejects a proposal: set the Status here, add a `D-NN` row in `docs/decisions-log.md`,
and — if accepted into the current scope — open a Change Request (`requirements.md` section 12).
