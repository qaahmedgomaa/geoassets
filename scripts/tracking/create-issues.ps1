<#
  GeoAssets - create the tracking items on GitHub (project-tracking skill).
  Creates: Feature issues F-01 ... F-11 + a cross-cutting parent, every task of docs/03-engineering/plan.md as a
  sub-issue of its Feature, "blocked by" dependencies, deferred design findings linked in the task bodies, and the
  GitHub Project "GeoAssets" with its fields; adds all issues with their values. Everything starts in Backlog.
  Safe to run again: existing issues (same title prefix), links, fields and items are reused, not duplicated.
  Needs: gh CLI, authenticated with the "project" scope. Run: powershell -ExecutionPolicy Bypass -File scripts/tracking/create-issues.ps1
  The data below was generated from features.md, design.md, traceability-matrix.md and plan.md (2026-12-13).
#>
param([string]$Repo = 'qaahmedgomaa/geoassets', [string]$Owner = 'qaahmedgomaa', [string]$ProjectTitle = 'GeoAssets')
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
$utf8 = New-Object System.Text.UTF8Encoding $false
$tmp = Join-Path $env:TEMP 'geoassets-tracking.json'

function Invoke-Gh([string[]]$GhArgs) {
    for ($try = 1; $try -le 3; $try++) {      # retry: network time-outs happen
        $out = & gh @GhArgs
        if ($LASTEXITCODE -eq 0) { return ($out -join "`n") }
        Start-Sleep -Seconds (3 * $try)
    }
    throw "gh failed: gh $($GhArgs -join ' ')"
}
function Invoke-GhApi([string]$Method, [string]$Path, $Object, [switch]$AllowFail) {
    [IO.File]::WriteAllText($tmp, (ConvertTo-Json $Object -Depth 10 -Compress), $utf8)
    $out = & gh api -X $Method $Path --input $tmp
    if ($LASTEXITCODE -ne 0 -and $Method -ne 'POST') { Start-Sleep -Seconds 3; $out = & gh api -X $Method $Path --input $tmp }
    if ($LASTEXITCODE -ne 0) { if ($AllowFail) { return $null }; throw "gh api $Method $Path failed (re-run the script: it skips what exists)" }
    if ($out) { return (($out -join "`n") | ConvertFrom-Json) }
}
function Invoke-GraphQL([string]$Query, $Variables) {
    return Invoke-GhApi 'POST' 'graphql' @{ query = $Query; variables = $Variables }
}

$data = @'
{
 "features": [
  {
   "id": "F-01",
   "title": "[F-01] Sign-in and session",
   "priority": "Must",
   "estimate": 70,
   "body": "**F-01 — Sign-in and session** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Only authorized staff use the system; a shared device is safe after logout or inactivity  \n**Roles:** Admin, Viewer  \n**Screens / dialogs:** SCR-01; app frame (Log out); SCR-09 (MSG-17, MSG-40)  \n**Flows:** FLOW-01\n\n**Sign-in and session** — Must\n- **Goal / value:** only authorized people use the system; sessions end on logout, after inactivity and when an\n  account is deactivated.\n- **Roles:** Admin, Viewer. Anonymous users see only the login page.\n- **Requirements:** REQ-USR-01 Log in · REQ-USR-02 Log out.\n- **Business rules:** BR-10 (no self-registration), BR-19 (deactivated user cannot log in), BR-22 (usernames\n  case-insensitive, passwords case-sensitive).\n- **Acceptance criteria:** REQ-USR-01 AC1–AC7 (positive AC1, AC2, AC6; negative AC3, AC4, AC5, AC7) · REQ-USR-02\n  AC1–AC2 (negative AC2). Related design decisions: session ends at the next request after deactivation (DQ-06);\n  automatic timeout after inactivity (DQ-07).\n- **NFRs:** NFR-07 (login on every page, HTTPS, hashed passwords, security logs), NFR-08, NFR-02 (first visit in Arabic).\n- **Out of scope:** password self-service (\"forgot password\"), single sign-on (proposal PRO-13).\n- **Sources:** input \"صلاحيات المستخدمين\"; Q-07, Q-18, Q-21; DQ-06, DQ-07, DQ-10.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-01 U\n- [ ] TC-03 U\n- [ ] TC-17 U\n- [ ] TC-20 A\n- [ ] TC-22 A\n- [ ] TC-23 A\n- [ ] TC-24 A\n- [ ] TC-25 A\n- [ ] TC-27 A\n- [ ] TC-30 A\n- [ ] TC-31 A\n- [ ] TC-33 A\n- [ ] TC-60 E\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-02",
   "title": "[F-02] User management",
   "priority": "Must",
   "estimate": 30,
   "body": "**F-02 — User management** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** The Admin gives and removes access without IT help; the system never loses its last Admin  \n**Roles:** Admin  \n**Screens / dialogs:** SCR-08; DLG-05, DLG-06  \n**Flows:** FLOW-07\n\n**User management** — Must\n- **Goal / value:** the Admin creates accounts, sets roles, resets passwords and deactivates people who leave;\n  at least one active Admin always remains.\n- **Roles:** Admin only (Viewer is refused).\n- **Requirements:** REQ-USR-03 Create user · REQ-USR-04 Edit user · REQ-USR-05 Deactivate / reactivate.\n- **Business rules:** BR-10, BR-12, BR-17 (no own role change / own deactivation), BR-18 (last active Admin),\n  BR-19 (deactivate, never delete), BR-22.\n- **Acceptance criteria:** REQ-USR-03 AC1–AC6 (boundary AC6: password 8 / 7, full name 100 / 101) · REQ-USR-04\n  AC1–AC7 · REQ-USR-05 AC1–AC5 (AC4: two Admins deactivating each other at the same time). Design decisions:\n  confirm on deactivate, not on reactivate (DQ-08).\n- **NFRs:** NFR-07 (server-side checks of BR-17 / BR-18), NFR-08 (minimum personal data).\n- **Dependencies:** F-01.\n- **Out of scope:** hard delete of users; self-registration.\n- **Sources:** Q-07, Q-18, Q-22; DQ-08, DQ-10.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-01 U\n- [ ] TC-03 U\n- [ ] TC-15 U\n- [ ] TC-17 U\n- [ ] TC-20 A\n- [ ] TC-21 A\n- [ ] TC-22 A\n- [ ] TC-23 A\n- [ ] TC-24 A\n- [ ] TC-27 A\n- [ ] TC-30 A\n- [ ] TC-31 A\n- [ ] TC-32 A\n- [ ] TC-33 A\n- [ ] TC-34 A\n- [ ] TC-60 E\n- [ ] TC-64 E\n- [ ] TC-76 M\n- [ ] TC-87 A\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-03",
   "title": "[F-03] Asset categories",
   "priority": "Must",
   "estimate": 25,
   "body": "**F-03 — Asset categories** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Assets are classified (street lights, trees, signs …) in both languages  \n**Roles:** Admin (manage), Viewer (view)  \n**Screens / dialogs:** SCR-07; DLG-03, DLG-04  \n**Flows:** FLOW-06\n\n**Asset categories** — Must\n- **Goal / value:** consistent classification of assets, named in Arabic and English.\n- **Roles:** Admin manages; Viewer views.\n- **Requirements:** REQ-CAT-01 View · REQ-CAT-02 Add · REQ-CAT-03 Edit · REQ-CAT-04 Delete.\n- **Business rules:** BR-11 (category in use, incl. archived assets, cannot be deleted), BR-12, BR-15 (names unique\n  per language, both required).\n- **Acceptance criteria:** REQ-CAT-01 AC1–AC2 · REQ-CAT-02 AC1–AC4 (boundary AC4: 50 / 51 characters) ·\n  REQ-CAT-03 AC1–AC2 · REQ-CAT-04 AC1–AC2.\n- **NFRs:** NFR-02 (names shown in the current language), NFR-07.\n- **Dependencies:** F-01.\n- **Out of scope:** category-specific asset attributes (proposal PRO-10); category icons.\n- **Sources:** input \"إدارة تصنيفات الأصول\"; Q-09, Q-17.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-17 U\n- [ ] TC-20 A\n- [ ] TC-21 A\n- [ ] TC-35 A\n- [ ] TC-36 A\n- [ ] TC-37 A\n- [ ] TC-64 E\n- [ ] TC-77 M\n- [ ] TC-87 A\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-04",
   "title": "[F-04] Asset records (add, edit, archive)",
   "priority": "Must",
   "estimate": 85,
   "body": "**F-04 — Asset records (add, edit, archive)** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** A complete, current inventory with a correct location inside Saudi Arabia  \n**Roles:** Admin  \n**Screens / dialogs:** SCR-06 (add/edit), SCR-05 (Edit/Delete), menu and SCR-03/04 \"Add asset\"; DLG-02, DLG-07  \n**Flows:** FLOW-02, FLOW-03, FLOW-04\n\n**Asset records (add, edit, archive)** — Must\n- **Goal / value:** register each field asset once, with a system number, current status and a valid location;\n  keep it up to date; remove it from daily use without losing the record.\n- **Roles:** Admin (Viewer is refused).\n- **Requirements:** REQ-AST-01 Add · REQ-AST-02 Automatic asset number · REQ-AST-05 Edit · REQ-AST-06 Delete\n  (archive) · REQ-MAP-01 Pick location on the map (AC3 \"My location\" → F-11, Could).\n- **Business rules:** BR-01, BR-02, BR-04, BR-05, BR-06, BR-12, BR-13, BR-14, BR-16 (inside Saudi Arabia), BR-20,\n  BR-21 (nearby check trigger, with F-06).\n- **Acceptance criteria:** REQ-AST-01 AC1–AC6 (boundary AC6: name 100 / 101, notes 1,000 / 1,001) · REQ-AST-02\n  AC1–AC2 · REQ-AST-05 AC1–AC6 · REQ-AST-06 AC1–AC5 · REQ-MAP-01 AC1, AC2, AC4 (AC3 in F-11). Design decisions:\n  map picking only, no typed coordinates (DQ-04); discard-changes warning (DQ-05); no categories → \"Add a category\n  first\" (DQ-09).\n- **NFRs:** NFR-03 (form on a phone), NFR-04, NFR-07, NFR-09.\n- **Dependencies:** F-01, F-03; works with F-05 (photo) and F-06 (nearby warning) on the same form.\n- **Out of scope:** archive screen or restore (BR-05); status history (Q-04); bulk import (Q-12, proposal PRO-06).\n- **Sources:** input \"إدارة الأصول\", \"تحديد الموقع الجغرافي للأصل عند تسجيله\"; Q-01, Q-03, Q-04, Q-13 … Q-15, Q-17;\n  DQ-04, DQ-05, DQ-09.\n\n**Open review points (joint review, BO):** DR-11 (no minimum length for asset names), DQ-11 (concurrent changes; defaults applied, D-53).\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-02 U\n- [ ] TC-05 U\n- [ ] TC-06 U\n- [ ] TC-08 U\n- [ ] TC-09 U\n- [ ] TC-10 U\n- [ ] TC-12 U\n- [ ] TC-16 U\n- [ ] TC-17 U\n- [ ] TC-20 A\n- [ ] TC-21 A\n- [ ] TC-38 A\n- [ ] TC-39 A\n- [ ] TC-40 A\n- [ ] TC-41 A\n- [ ] TC-43 A\n- [ ] TC-44 A\n- [ ] TC-45 A\n- [ ] TC-48 A\n- [ ] TC-49 A\n- [ ] TC-51 A\n- [ ] TC-52 A\n- [ ] TC-61 E\n- [ ] TC-63 E\n- [ ] TC-64 E\n- [ ] TC-73 M\n- [ ] TC-78 M\n- [ ] TC-87 A\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-05",
   "title": "[F-05] Asset photo",
   "priority": "Must",
   "estimate": 25,
   "body": "**F-05 — Asset photo** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Field staff recognize the asset; one photo kept per asset  \n**Roles:** Admin (manage), Viewer (view)  \n**Screens / dialogs:** SCR-06 image field; SCR-05 photo; SCR-04 popup thumbnail  \n**Flows:** FLOW-02, FLOW-03\n\n**Asset photo** — Must (camera capture: Could, F-11)\n- **Goal / value:** one photo per asset so staff recognize it; the latest photo replaces the old one.\n- **Roles:** Admin manages; everyone logged in sees it.\n- **Requirements:** REQ-AST-07 Asset image (AC5 camera capture → F-11).\n- **Business rules:** BR-03 (max 1 image, optional, JPG / PNG, ≤ 5 MB), BR-12.\n- **Acceptance criteria:** REQ-AST-07 AC1–AC4, AC6 (boundary: exactly 5 MB accepted, more refused); placeholder\n  when there is no image: REQ-AST-04 AC2.\n- **NFRs:** NFR-07 (files checked for type and size), NFR-08 (images not public).\n- **Dependencies:** F-04.\n- **Out of scope:** more than one image (Q-02); photo history (proposal PRO-16).\n- **Sources:** Q-02, Q-16; CR-02.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-13 U\n- [ ] TC-20 A\n- [ ] TC-21 A\n- [ ] TC-47 A\n- [ ] TC-64 E\n- [ ] TC-78 M\n- [ ] TC-87 A\n- [ ] TC-88 A\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-06",
   "title": "[F-06] Nearby-asset warning",
   "priority": "Must",
   "estimate": 15,
   "body": "**F-06 — Nearby-asset warning** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** The same asset is not registered twice by mistake  \n**Roles:** Admin  \n**Screens / dialogs:** DLG-01 (from SCR-06)  \n**Flows:** FLOW-02, FLOW-03\n\n**Nearby-asset warning** — Must\n- **Goal / value:** avoid registering the same asset twice (\"التعرف على الأصول المتقاربة جغرافيًا لتجنب تسجيل الأصل\n  نفسه أكثر من مرة\"), without blocking real neighbours.\n- **Roles:** Admin.\n- **Requirements:** REQ-MAP-06 Warn about nearby assets.\n- **Business rules:** BR-04, BR-07 (≤ 10 m), BR-08 (same category), BR-09 (warning only), BR-21 (on add, and on\n  edit of location or category; active only; excludes the edited asset).\n- **Acceptance criteria:** REQ-MAP-06 AC1–AC9 (boundary AC9: 10.0 m warns, 10.1 m does not; AC3: 11 m) ·\n  REQ-AST-05 AC3.\n- **NFRs:** NFR-07 (checked on the server), NFR-06.\n- **Dependencies:** F-04.\n- **Out of scope:** automatic merging of duplicates; a duplicate report.\n- **Sources:** Q-05, Q-06, Q-20.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-07 U\n- [ ] TC-08 U\n- [ ] TC-09 U\n- [ ] TC-12 U\n- [ ] TC-42 A\n- [ ] TC-43 A\n- [ ] TC-45 A\n- [ ] TC-48 A\n- [ ] TC-49 A\n- [ ] TC-51 A\n- [ ] TC-52 A\n- [ ] TC-61 E\n- [ ] TC-63 E\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-07",
   "title": "[F-07] Asset list, details, search and filters",
   "priority": "Must",
   "estimate": 50,
   "body": "**F-07 — Asset list, details, search and filters** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Anyone finds an asset quickly by name, number, category, status or date — also in Arabic spelling variants  \n**Roles:** Admin, Viewer  \n**Screens / dialogs:** SCR-03, SCR-05, SCR-09 (MSG-16)  \n**Flows:** FLOW-05\n\n**Asset list, details, search and filters** — Must\n- **Goal / value:** find any active asset quickly and see all its data.\n- **Roles:** Admin, Viewer.\n- **Requirements:** REQ-AST-03 List · REQ-AST-04 Details · REQ-AST-08 Search · REQ-AST-09 Filter.\n- **Business rules:** BR-02, BR-04 (archived never shown), BR-14, BR-20, **BR-23** (Arabic search ignores letter\n  variants and diacritics; stored data unchanged).\n- **Acceptance criteria:** REQ-AST-03 AC1–AC5 (boundary AC5: 20 / 21 assets) · REQ-AST-04 AC1–AC3 · REQ-AST-08\n  AC1–AC8 (AC7–AC8 Arabic variants, BR-23) · REQ-AST-09 AC1–AC5 (boundary AC5: first and last day of the range).\n  Design decisions: newest first, 20 per page, no sort control (DQ-02).\n- **NFRs:** NFR-04 (DD/MM/YYYY, Riyadh dates), NFR-05, NFR-06 (list ≤ 3 s, search / filter ≤ 2 s with 10,000 assets).\n- **Dependencies:** F-04 (data). Search and filters are shared with F-08.\n- **Out of scope:** export (Q-12); user-selectable sort (DQ-02); saved searches.\n- **Open:** Q-23 (should search also ignore tatweel?).\n- **Sources:** Q-03, Q-10, Q-19; DQ-02; TQ-11 (D-43).\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-08 U\n- [ ] TC-10 U\n- [ ] TC-11 U\n- [ ] TC-12 U\n- [ ] TC-17 U\n- [ ] TC-38 A\n- [ ] TC-39 A\n- [ ] TC-40 A\n- [ ] TC-45 A\n- [ ] TC-46 A\n- [ ] TC-48 A\n- [ ] TC-49 A\n- [ ] TC-50 A\n- [ ] TC-51 A\n- [ ] TC-52 A\n- [ ] TC-62 E\n- [ ] TC-63 E\n- [ ] TC-74 M\n- [ ] TC-88 A\n- [ ] TC-89 U\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-08",
   "title": "[F-08] Interactive map view",
   "priority": "Must",
   "estimate": 80,
   "body": "**F-08 — Interactive map view** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Users see where assets are and which need attention, without leaving the map  \n**Roles:** Admin, Viewer  \n**Screens / dialogs:** SCR-04 (popup, legend); shared filters with SCR-03  \n**Flows:** FLOW-05\n\n**Interactive map view** — Must\n- **Goal / value:** see all active assets on a map of Saudi Arabia, spot problems by status, open an asset's data\n  from the map, and use the same search and filters as the list.\n- **Roles:** Admin, Viewer (no Edit / Delete in the popup).\n- **Requirements:** REQ-MAP-02 Show all assets · REQ-MAP-03 Distinguish by status · REQ-MAP-04 Data on selection ·\n  REQ-MAP-05 Search and filter on the map.\n- **Business rules:** BR-02, BR-04, BR-12, BR-23 (same search as F-07).\n- **Acceptance criteria:** REQ-MAP-02 AC1–AC3 · REQ-MAP-03 AC1–AC2 (not colour only) · REQ-MAP-04 AC1–AC2 ·\n  REQ-MAP-05 AC1–AC2.\n- **NFRs:** NFR-04 (initial view Saudi Arabia), NFR-06 (map ≤ 3 s with 10,000 assets), NFR-10 (map licence and cost).\n- **Dependencies:** F-04, F-07 (shared filter logic).\n- **Out of scope:** routing / navigation to an asset; offline maps (proposal PRO-08); heat maps (PRO-12).\n- **Sources:** input \"خريطة تفاعلية …\"; Q-10, Q-11.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-08 U\n- [ ] TC-12 U\n- [ ] TC-17 U\n- [ ] TC-20 A\n- [ ] TC-21 A\n- [ ] TC-39 A\n- [ ] TC-45 A\n- [ ] TC-48 A\n- [ ] TC-49 A\n- [ ] TC-51 A\n- [ ] TC-52 A\n- [ ] TC-62 E\n- [ ] TC-63 E\n- [ ] TC-64 E\n- [ ] TC-74 M\n- [ ] TC-75 M\n- [ ] TC-89 U\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-09",
   "title": "[F-09] Dashboard",
   "priority": "Must",
   "estimate": 15,
   "body": "**F-09 — Dashboard** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Management sees inventory size, composition and condition at a glance  \n**Roles:** Admin, Viewer  \n**Screens / dialogs:** SCR-02  \n**Flows:** (landing after FLOW-01)\n\n**Dashboard** — Must\n- **Goal / value:** inventory size, composition and condition at a glance.\n- **Roles:** Admin, Viewer (Q-08).\n- **Requirements:** REQ-DSH-01 Total · REQ-DSH-02 By category · REQ-DSH-03 By status.\n- **Business rules:** BR-02, BR-04 (archived not counted).\n- **Acceptance criteria:** REQ-DSH-01 AC1–AC2 · REQ-DSH-02 AC1–AC3 · REQ-DSH-03 AC1–AC2. Design decision: numbers +\n  simple bars, not clickable (DQ-03).\n- **NFRs:** NFR-06 (dashboard ≤ 3 s).\n- **Dependencies:** F-04.\n- **Out of scope:** extra reports (Q-12); click-through to the list (DQ-03); trends over time (needs history, Q-04).\n- **Sources:** input \"لوحة مؤشرات بسيطة\"; Q-08, Q-12; DQ-03.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-08 U\n- [ ] TC-12 U\n- [ ] TC-17 U\n- [ ] TC-39 A\n- [ ] TC-45 A\n- [ ] TC-48 A\n- [ ] TC-49 A\n- [ ] TC-51 A\n- [ ] TC-52 A\n- [ ] TC-63 E\n- [ ] TC-79 M\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-10",
   "title": "[F-10] Bilingual interface and Saudi context",
   "priority": "Must",
   "estimate": 60,
   "body": "**F-10 — Bilingual interface and Saudi context** · Priority: **Must** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Arabic-first staff and English users work in their language with local dates  \n**Roles:** Admin, Viewer  \n**Screens / dialogs:** All screens incl. SCR-01  \n**Flows:** FLOW-08\n\n**Bilingual interface and Saudi context** — Must (cross-cutting; applies to every screen)\n- **Goal / value:** Arabic-first use with English available, local date and time conventions, map centred on Saudi Arabia.\n- **Roles:** everyone, including the login page.\n- **Requirements:** no separate functional REQ; delivers **NFR-02** and **NFR-04**; related REQ-USR-01 AC2.\n- **Business rules:** — (Q-17: asset names and notes shown as entered).\n- **Acceptance criteria (Given / When / Then):**\n  - **AC1** Given a first visit on a device, When any page opens, Then it is in Arabic, right-to-left. (Q-21)\n  - **AC2** Given a user switches to English, Then all labels, messages, statuses and category names appear in English,\n    left-to-right; asset names and notes are shown as entered. (NFR-02, Q-17)\n  - **AC3** Given a user chose English, When they come back on the same device, Then English is kept; Given a new\n    device, Then Arabic is shown. (DQ-01)\n  - **AC4 (negative)** On every screen, in both languages, no text appears untranslated or in the wrong direction.\n  - **AC5 (boundary)** Given an asset registered at 00:30 Riyadh time on 02/11/2026 (21:30 UTC on 01/11/2026), Then its\n    registration date is shown as 02/11/2026. Dates are Gregorian, DD/MM/YYYY. (NFR-04, Q-19)\n  - **AC6** Given any map opens without a saved view, Then the initial view covers Saudi Arabia. (NFR-04)\n- **NFRs:** NFR-02, NFR-03, NFR-04, NFR-09.\n- **Out of scope:** Hijri calendar; other languages.\n- **Sources:** input \"يدعم اللغتين العربية والإنجليزية\", \"موجه للاستخدام داخل المملكة العربية السعودية\"; Q-17, Q-19, Q-21; DQ-01.\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-10 U\n- [ ] TC-11 U\n- [ ] TC-14 U\n- [ ] TC-60 E\n- [ ] TC-64 E\n- [ ] TC-71 M\n- [ ] TC-72 M\n- [ ] TC-73 M\n- [ ] TC-75 M\n- [ ] TC-80 M\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "F-11",
   "title": "[F-11] Field-capture helpers (camera, \"My location\")",
   "priority": "Could",
   "estimate": 30,
   "body": "**F-11 — Field-capture helpers (camera, \"My location\")** · Priority: **Could** · Status: **Backlog** (until the joint review approves Phases 01–03)\n\n**User value:** Faster capture on a phone in the field  \n**Roles:** Admin  \n**Screens / dialogs:** SCR-06: \"My location\" button (REQ-MAP-01 AC3) and \"Take photo with camera\" (REQ-AST-07 AC5)  \n**Flows:** FLOW-02, FLOW-03 (optional steps)\n\n**Field-capture helpers (camera, \"My location\")** — **Could** (optional enhancements)\n- **Goal / value:** on a phone in the field, take the photo directly with the camera and place the marker at the\n  current GPS position.\n- **Roles:** Admin.\n- **Requirements:** REQ-AST-07 **AC5** (camera capture) · REQ-MAP-01 **AC3** (\"My location\").\n- **Business rules:** BR-03 and BR-16 still apply (the photo and the GPS point are validated like any other).\n- **Acceptance criteria:** REQ-AST-07 AC5 · REQ-MAP-01 AC3 · **negative:** Given the user refuses location access or\n  GPS is unavailable, Then a message says the location is not available and the map can still be used to pick the\n  point (design SCR-06, MSG-32).\n- **NFRs:** NFR-03.\n- **Dependencies:** F-04, F-05. F-04 and F-05 are complete without F-11.\n- **Out of scope:** typed coordinates (DQ-04); continuous GPS tracking.\n- **Sources:** DQ-04 (owner: \"تحسين اختياري وليس متطلبًا إلزاميًا\"); CR-02 (manager review, D-48 — BO confirmation pending).\n\n### Test cases (Feature gate: all passed with evidence, ACs verified, no open Critical/High, BO acceptance)\n- [ ] TC-85 M\n\nTasks: the sub-issues of this issue. Sources: [features.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/features.md) · [traceability-matrix.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · [design.md section 0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/design.md)\n"
  },
  {
   "id": "Cross-cutting",
   "title": "[Cross-cutting] Foundation, quality and delivery (not a business Feature)",
   "priority": "Must",
   "estimate": 575,
   "body": "Parent for tasks that serve **every** Feature and have no single Feature: setup, solution and CI, database, security baseline, security completion, E2E + visual, seeds and publish, Phase 05 testing, bug fixing, Phase 06 release, and the post-delivery Oracle task.\n\nThis is **not** a Feature of `features.md`; it exists so that every task has a parent (project-tracking skill). Status: **Backlog**.\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Test strategy: [test-strategy.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/test-strategy.md)\n"
  }
 ],
 "tasks": [
  {
   "id": "T-00",
   "title": "[T-00] Environment setup (SDKs, Node, labels/Project by hand)",
   "feature": "Cross-cutting",
   "deps": [],
   "estimate": 30,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-00** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Environment setup (SDKs, Node, labels/Project by hand)\n\n| Item | Value |\n|---|---|\n| Covers | CLAUDE.md (tracking), plan.md 2 |\n| Tests first | — (checklist: SDKs installed, `dotnet --version` 10.x, Node LTS, Oracle access noted for T-34) |\n| Done when | Tools installed and versions recorded in WORKLOG; GitHub Project in use |\n| Blocked by | — |\n| Estimate | 30 min (AI 0 + human 30) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-01",
   "title": "[T-01] Solution, projects, Vite+TS, lint, build scripts, CI (SQLite + E2E jobs)",
   "feature": "Cross-cutting",
   "deps": [
    "T-00"
   ],
   "estimate": 45,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-01** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Solution, projects, Vite+TS, lint, build scripts, CI (SQLite + E2E jobs)\n\n| Item | Value |\n|---|---|\n| Covers | NFR-07 (supply chain), R-01, R-15 |\n| Tests first | API: health returns 200 `{status:\"ok\"}`; E2E: built app loads the login page |\n| Done when | `dotnet test` passes; **on a fresh clone, `scripts/build.ps1 -Run` (Windows) and `scripts/build.sh --run` (CI, Linux) build the React app into `wwwroot` and one process serves the SPA and `/api/health` on `http://localhost:5000`**; CI is green on GitHub |\n| Blocked by | T-00 |\n| Estimate | 45 min (AI 15 + human 30) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-20",
   "title": "[T-20] ArcGIS + OSM without key check (time-boxed) + map module foundation",
   "feature": "F-08",
   "deps": [
    "T-01"
   ],
   "estimate": 35,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-20** · Feature: **F-08** · Priority: **Must** · Planned day: **D1**\n\n**Work:** ArcGIS + OSM without key check (time-boxed) + map module foundation\n\n| Item | Value |\n|---|---|\n| Covers | ADR-02 rev 5, D-61, NFR-10, NFR-04, E9/E10/E11 |\n| Tests first | TC-18 |\n| Done when | Engine decided and recorded (ADR-02): ArcGIS + OSM works **without any key**, or Leaflet; `AssetMap` interface + one implementation; attribution; CSP hosts fixed; renders in headless CI; **no key in any file** |\n| Blocked by | T-01 |\n| Estimate | 35 min (AI 10 + human 25) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-02",
   "title": "[T-02] Database (SQLite), entities, migrations, unit of work; Oracle-ready mapping",
   "feature": "Cross-cutting",
   "deps": [
    "T-01"
   ],
   "estimate": 25,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-02** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Database (SQLite), entities, migrations, unit of work; Oracle-ready mapping\n\n| Item | Value |\n|---|---|\n| Covers | BR-01, BR-02, BR-11, BR-15, BR-22, BR-04 (schema) |\n| Tests first | TC-16, TC-17 |\n| Done when | Fresh DB has all tables, keys, checks and indexes; constraint tests pass on real SQLite |\n| Blocked by | T-01 |\n| Estimate | 25 min (AI 10 + human 15) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-03",
   "title": "[T-03] Errors, security headers/CSP, logging",
   "feature": "Cross-cutting",
   "deps": [
    "T-02"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-03** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Errors, security headers/CSP, logging\n\n| Item | Value |\n|---|---|\n| Covers | NFR-07, REQ-USR-02 AC2, ADR-05 |\n| Tests first | TC-29, TC-54, TC-28 (Origin part) |\n| Done when | Headers and CSP match spec 5.6 for `osm` and `esri`; error envelope matches spec 3.1 |\n| Blocked by | T-02 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-04",
   "title": "[T-04] Text rules, password hasher",
   "feature": "F-01",
   "deps": [
    "T-01"
   ],
   "estimate": 10,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-04** · Feature: **F-01** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Text rules, password hasher\n\n| Item | Value |\n|---|---|\n| Covers | BR-13, BR-22, NFR-07 |\n| Tests first | TC-01, TC-02, TC-03 |\n| Done when | Unit tests pass, incl. \"stored iteration count = 210,000\" |\n| Blocked by | T-01 |\n| Estimate | 10 min (AI 5 + human 5) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-05",
   "title": "[T-05] Sessions, cookie auth, idle timeout, roles, antiforgery",
   "feature": "F-01",
   "deps": [
    "T-03",
    "T-04"
   ],
   "estimate": 30,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-05** · Feature: **F-01** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Sessions, cookie auth, idle timeout, roles, antiforgery\n\n| Item | Value |\n|---|---|\n| Covers | NFR-07, DQ-06, DQ-07, BR-12, DR-17 |\n| Tests first | TC-04, TC-21, TC-26, TC-28 |\n| Done when | Store and auth tests pass (idle 29 / 31 min with `FakeTimeProvider`); a test endpoint without roles makes start-up fail |\n| Blocked by | T-03, T-04 |\n| Estimate | 30 min (AI 10 + human 20) |\n\n**Deferred design findings handled in this task:** [DR-17](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-06",
   "title": "[T-06] Auth endpoints, first Admin, security log",
   "feature": "F-01",
   "deps": [
    "T-05"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-06** · Feature: **F-01** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Auth endpoints, first Admin, security log\n\n| Item | Value |\n|---|---|\n| Covers | REQ-USR-01, REQ-USR-02, BR-19, BR-22, TQ-06 |\n| Tests first | TC-22, TC-23, TC-24, TC-25, TC-53 |\n| Done when | Login works with any username letter case; wrong-case password refused; `dotnet run -- setup` creates the first Admin |\n| Blocked by | T-05 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-07",
   "title": "[T-07] Users API + BR-17/18",
   "feature": "F-02",
   "deps": [
    "T-06"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-07** · Feature: **F-02** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Users API + BR-17/18\n\n| Item | Value |\n|---|---|\n| Covers | REQ-USR-03, -04, -05, BR-10, BR-17, BR-18, BR-19, BR-22, DQ-06, TQ-03 |\n| Tests first | TC-15, TC-27, TC-30, TC-31, TC-32, TC-33, TC-34 |\n| Done when | All user API tests pass, incl. \"A and B deactivate each other → second refused\" |\n| Blocked by | T-06 |\n| Estimate | 15 min (AI 5 + human 10) |\n\n**Deferred design findings handled in this task:** [DR-17](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-11",
   "title": "[T-11] Categories API",
   "feature": "F-03",
   "deps": [
    "T-05"
   ],
   "estimate": 10,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-11** · Feature: **F-03** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Categories API\n\n| Item | Value |\n|---|---|\n| Covers | REQ-CAT-01 … 04, BR-11, BR-15 |\n| Tests first | TC-35, TC-36, TC-37 |\n| Done when | All category API tests pass |\n| Blocked by | T-05 |\n| Estimate | 10 min (AI 5 + human 5) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-13",
   "title": "[T-13] Boundary",
   "feature": "F-04",
   "deps": [
    "T-01"
   ],
   "estimate": 10,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-13** · Feature: **F-04** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Boundary\n\n| Item | Value |\n|---|---|\n| Covers | BR-16, DR-13, E-01 |\n| Tests first | TC-05, TC-06 |\n| Done when | Accepted and refused test points pass |\n| Blocked by | T-01 |\n| Estimate | 10 min (AI 5 + human 5) |\n\n**Deferred design findings handled in this task:** [DR-13](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-14",
   "title": "[T-14] Nearby",
   "feature": "F-06",
   "deps": [
    "T-02"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-14** · Feature: **F-06** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Nearby\n\n| Item | Value |\n|---|---|\n| Covers | BR-07, BR-08, BR-21, BR-04, REQ-MAP-06 |\n| Tests first | TC-07, TC-08, TC-09 |\n| Done when | 9.9 / 10.0 / 10.1 / 11 m cases and filters pass |\n| Blocked by | T-02 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-15",
   "title": "[T-15] Dates, filters, Arabic search key",
   "feature": "F-07",
   "deps": [
    "T-02"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-15** · Feature: **F-07** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Dates, filters, Arabic search key\n\n| Item | Value |\n|---|---|\n| Covers | BR-14, NFR-04, REQ-AST-08, REQ-AST-09, DR-12, TQ-11 |\n| Tests first | TC-10, TC-11, TC-12, TC-89 |\n| Done when | Unit tests pass incl. Riyadh day boundary and 31/02 |\n| Blocked by | T-02 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-16",
   "title": "[T-16] Assets API (save sequence, archive, DQ-11)",
   "feature": "F-04",
   "deps": [
    "T-13",
    "T-14",
    "T-15",
    "T-11"
   ],
   "estimate": 25,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-16** · Feature: **F-04** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Assets API (save sequence, archive, DQ-11)\n\n| Item | Value |\n|---|---|\n| Covers | REQ-AST-01, -02, -04, -05, -06, REQ-MAP-01, REQ-MAP-06, BR-01, -02, -04, -05, -06, -09, -13, -14, -16, -20, -21 |\n| Tests first | TC-38, TC-39, TC-40, TC-41, TC-42, TC-43, TC-44, TC-45, TC-46, TC-87 (text limits), TC-88 |\n| Done when | All asset API tests pass |\n| Blocked by | T-13, T-14, T-15, T-11 |\n| Estimate | 25 min (AI 10 + human 15) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-17",
   "title": "[T-17] Images (SkiaSharp pipeline, routes)",
   "feature": "F-05",
   "deps": [
    "T-16"
   ],
   "estimate": 25,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-17** · Feature: **F-05** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Images (SkiaSharp pipeline, routes)\n\n| Item | Value |\n|---|---|\n| Covers | REQ-AST-07, BR-03, NFR-07, NFR-08 |\n| Tests first | TC-13, TC-47, TC-87 (5,242,880 / +1 bytes), TC-88 (upload IDs) |\n| Done when | Unit and API image tests pass; EXIF GPS gone after upload; rotated photo upright |\n| Blocked by | T-16 |\n| Estimate | 25 min (AI 10 + human 15) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-08",
   "title": "[T-08] Front-end shell, i18n, tokens, base components",
   "feature": "F-10",
   "deps": [
    "T-01"
   ],
   "estimate": 30,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-08** · Feature: **F-10** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Front-end shell, i18n, tokens, base components\n\n| Item | Value |\n|---|---|\n| Covers | NFR-02, NFR-03, NFR-09, DQ-01, Q-21, P-10, NFR-07 (XSS) |\n| Tests first | TC-14, TC-19 |\n| Done when | Catalog parity test passes (incl. MSG-40); app frame renders in AR (RTL) and EN (LTR) |\n| Blocked by | T-01 |\n| Estimate | 30 min (AI 10 + human 20) |\n\n**Deferred design findings handled in this task:** [DR-47](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-09",
   "title": "[T-09] Login and session UI",
   "feature": "F-01",
   "deps": [
    "T-06",
    "T-08"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-09** · Feature: **F-01** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Login and session UI\n\n| Item | Value |\n|---|---|\n| Covers | REQ-USR-01, REQ-USR-02, NFR-07, DR-19, DQ-06, DQ-07 |\n| Tests first | TC-60 (E2E written now, run in T-27) |\n| Done when | Login / logout / session-end flows work by hand in AR and EN |\n| Blocked by | T-06, T-08 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-24",
   "title": "[T-24] Dashboard API + SCR-02",
   "feature": "F-09",
   "deps": [
    "T-16",
    "T-09"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-24** · Feature: **F-09** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Dashboard API + SCR-02\n\n| Item | Value |\n|---|---|\n| Covers | REQ-DSH-01, -02, -03, BR-04 |\n| Tests first | TC-52; TC-79 checklist written |\n| Done when | API test passes; dashboard right after add / delete |\n| Blocked by | T-16, T-09 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-10",
   "title": "[T-10] Users screen",
   "feature": "F-02",
   "deps": [
    "T-07",
    "T-09"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-10** · Feature: **F-02** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Users screen\n\n| Item | Value |\n|---|---|\n| Covers | REQ-USR-03, -04, -05, BR-17, DQ-08 |\n| Tests first | TC-76 checklist written |\n| Done when | Screen flows work against the API for Admin; Viewer sees SCR-09 |\n| Blocked by | T-07, T-09 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-12",
   "title": "[T-12] Categories screen",
   "feature": "F-03",
   "deps": [
    "T-11",
    "T-09"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-12** · Feature: **F-03** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Categories screen\n\n| Item | Value |\n|---|---|\n| Covers | REQ-CAT-01 … 04 |\n| Tests first | TC-77 checklist written |\n| Done when | Flows work for Admin; Viewer has no actions |\n| Blocked by | T-11, T-09 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-18",
   "title": "[T-18] Asset list, filters, pager",
   "feature": "F-07",
   "deps": [
    "T-15",
    "T-16",
    "T-09"
   ],
   "estimate": 20,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-18** · Feature: **F-07** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Asset list, filters, pager\n\n| Item | Value |\n|---|---|\n| Covers | REQ-AST-03, -08, -09, BR-04, BR-20, DQ-02, DR-12 |\n| Tests first | TC-48, TC-49, TC-50 |\n| Done when | API tests pass; list works in AR and EN with filters kept in the URL |\n| Blocked by | T-15, T-16, T-09 |\n| Estimate | 20 min (AI 5 + human 15) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-33",
   "title": "[T-33] Location picker + small map",
   "feature": "F-04",
   "deps": [
    "T-20",
    "T-08"
   ],
   "estimate": 20,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-33** · Feature: **F-04** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Location picker + small map\n\n| Item | Value |\n|---|---|\n| Covers | REQ-MAP-01, BR-16 (UI), DR-18, NFR-09 |\n| Tests first | TC-73 checklist written; TC-05/06 reused |\n| Done when | Tap / drag picking, centre crosshair + \"Set location here\" with arrow-key pan and +/− zoom, small read-only map on details |\n| Blocked by | T-20, T-08 |\n| Estimate | 20 min (AI 5 + human 15) |\n\n**Deferred design findings handled in this task:** [DR-18](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-19",
   "title": "[T-19] Details and delete",
   "feature": "F-07",
   "deps": [
    "T-16",
    "T-17",
    "T-33"
   ],
   "estimate": 15,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-19** · Feature: **F-07** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Details and delete\n\n| Item | Value |\n|---|---|\n| Covers | REQ-AST-04, REQ-AST-06, BR-04 |\n| Tests first | TC-63 (E2E written now) |\n| Done when | Details and delete work; archived URL shows MSG-16 |\n| Blocked by | T-16, T-17, T-33 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-21",
   "title": "[T-21] Asset form, nearby dialog, unsaved changes",
   "feature": "F-04",
   "deps": [
    "T-17",
    "T-33",
    "T-12"
   ],
   "estimate": 30,
   "day": "D1",
   "priority": "Must",
   "body": "**Task T-21** · Feature: **F-04** · Priority: **Must** · Planned day: **D1**\n\n**Work:** Asset form, nearby dialog, unsaved changes\n\n| Item | Value |\n|---|---|\n| Covers | REQ-AST-01, -02, -05, -07, REQ-MAP-01, REQ-MAP-06, DQ-05, DQ-09, BR-09 |\n| Tests first | TC-61 (E2E written now); TC-78 checklist written |\n| Done when | Add and edit flows work end to end in AR and EN |\n| Blocked by | T-17, T-33, T-12 |\n| Estimate | 30 min (AI 10 + human 20) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-22",
   "title": "[T-22] Map data, markers, clustering",
   "feature": "F-08",
   "deps": [
    "T-18",
    "T-20"
   ],
   "estimate": 30,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-22** · Feature: **F-08** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Map data, markers, clustering\n\n| Item | Value |\n|---|---|\n| Covers | REQ-MAP-02, REQ-MAP-03, REQ-MAP-05, NFR-04, NFR-06 |\n| Tests first | TC-51 |\n| Done when | API test passes; 10,000 seeded markers display and cluster |\n| Blocked by | T-18, T-20 |\n| Estimate | 30 min (AI 10 + human 20) |\n\n**Deferred design findings handled in this task:** [DR-45](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md), [DR-46](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-23",
   "title": "[T-23] Popup, legend, shared filters",
   "feature": "F-08",
   "deps": [
    "T-22"
   ],
   "estimate": 15,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-23** · Feature: **F-08** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Popup, legend, shared filters\n\n| Item | Value |\n|---|---|\n| Covers | REQ-MAP-03, REQ-MAP-04, REQ-MAP-05, DR-06, DR-15 |\n| Tests first | TC-62, TC-64 (E2E written now); TC-75 checklist written |\n| Done when | Same result set on list and map; popup correct for Admin and Viewer |\n| Blocked by | T-22 |\n| Estimate | 15 min (AI 5 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-25",
   "title": "[T-25] RTL / responsive pass (360/768/1366/1920)",
   "feature": "F-10",
   "deps": [
    "T-10",
    "T-12",
    "T-21",
    "T-23",
    "T-24",
    "T-19"
   ],
   "estimate": 30,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-25** · Feature: **F-10** · Priority: **Must** · Planned day: **D2**\n\n**Work:** RTL / responsive pass (360/768/1366/1920)\n\n| Item | Value |\n|---|---|\n| Covers | NFR-02, NFR-03, NFR-04, NFR-09, DR-01, DR-02, DR-03, DR-12 |\n| Tests first | TC-71, TC-72 checklists |\n| Done when | No horizontal scroll at 360 px; no untranslated text; checklists pass |\n| Blocked by | T-10, T-12, T-21, T-23, T-24, T-19 |\n| Estimate | 30 min (AI 10 + human 20) |\n\n**Deferred design findings handled in this task:** [DR-48](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md), [DR-49](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-26",
   "title": "[T-26] Security completion, permission matrix",
   "feature": "Cross-cutting",
   "deps": [
    "T-07",
    "T-11",
    "T-16",
    "T-17",
    "T-22",
    "T-24"
   ],
   "estimate": 15,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-26** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Security completion, permission matrix\n\n| Item | Value |\n|---|---|\n| Covers | NFR-07, NFR-08, BR-12, DR-17 |\n| Tests first | TC-20 |\n| Done when | Matrix test covers 100 % of endpoints and passes |\n| Blocked by | T-07, T-11, T-16, T-17, T-22, T-24 |\n| Estimate | 15 min (AI 5 + human 10) |\n\n**Deferred design findings handled in this task:** [DR-17](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-27",
   "title": "[T-27] E2E smoke on 2 projects (O4) + visual comparison",
   "feature": "Cross-cutting",
   "deps": [
    "T-25",
    "T-26"
   ],
   "estimate": 35,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-27** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** E2E smoke on 2 projects (O4) + visual comparison\n\n| Item | Value |\n|---|---|\n| Covers | ADR-08, NFR-02, NFR-03, NFR-07, design.md 10.2 |\n| Tests first | TC-60 … TC-65 |\n| Done when | Smoke suite green locally and in CI; visual diffs reviewed by a person |\n| Blocked by | T-25, T-26 |\n| Estimate | 35 min (AI 10 + human 25) |\n\n**Deferred design findings handled in this task:** [DR-50](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/02-product-design/review-findings.md) (review-findings.md section B5).\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-28",
   "title": "[T-28] Seeds (demo, 10k), publish, run notes, first 10k timing",
   "feature": "Cross-cutting",
   "deps": [
    "T-24",
    "T-22"
   ],
   "estimate": 25,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-28** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Seeds (demo, 10k), publish, run notes, first 10k timing\n\n| Item | Value |\n|---|---|\n| Covers | NFR-05, NFR-06, Phase 06 gate |\n| Tests first | TC-74 preparation, TC-91 |\n| Done when | Clean clone → `build.ps1 -Run -Demo` works with demo data; demo guard test passes; published folder runs; 10k seed loads; timings with 10k noted |\n| Blocked by | T-24, T-22 |\n| Estimate | 25 min (AI 10 + human 15) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-35",
   "title": "[T-35] Phase 05 start: RC build, results folder, templates",
   "feature": "Cross-cutting",
   "deps": [
    "T-27",
    "T-28"
   ],
   "estimate": 10,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-35** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Phase 05 start: RC build, results folder, templates\n\n| Item | Value |\n|---|---|\n| Covers | test-strategy 6.2, 7.3 |\n| Tests first | — |\n| Done when | Release-candidate build, `docs/05-testing/results/` with evidence template and Feature acceptance checklist |\n| Blocked by | T-27, T-28 |\n| Estimate | 10 min (AI 5 + human 5) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-36",
   "title": "[T-36] Manual TC-70, TC-71: browsers, widths",
   "feature": "Cross-cutting",
   "deps": [
    "T-35"
   ],
   "estimate": 35,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-36** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Manual TC-70, TC-71: browsers, widths\n\n| Item | Value |\n|---|---|\n| Covers | NFR-01, NFR-03 |\n| Tests first | TC-70, TC-71 |\n| Done when | Results with evidence (test-strategy 6.2) |\n| Blocked by | T-35 |\n| Estimate | 35 min (AI 0 + human 35) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-43",
   "title": "[T-43] Manual TC-72, 73, 75–83 + visual human review (TC-81a)",
   "feature": "Cross-cutting",
   "deps": [
    "T-35"
   ],
   "estimate": 45,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-43** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Manual TC-72, 73, 75–83 + visual human review (TC-81a)\n\n| Item | Value |\n|---|---|\n| Covers | NFR-02, NFR-04, NFR-07, NFR-08, NFR-09, NFR-10, design 10.2 |\n| Tests first | TC-72, TC-73, TC-75 … TC-83, TC-81a (visual review); E2E 360 EN / 1366 AR by hand (O4) |\n| Done when | Results with evidence; visual differences classified (bug / accepted / DC) |\n| Blocked by | T-35 |\n| Estimate | 45 min (AI 0 + human 45) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-37",
   "title": "[T-37] Volume / performance TC-74 (SQLite)",
   "feature": "Cross-cutting",
   "deps": [
    "T-35"
   ],
   "estimate": 20,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-37** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Volume / performance TC-74 (SQLite)\n\n| Item | Value |\n|---|---|\n| Covers | NFR-05, NFR-06 |\n| Tests first | TC-74 |\n| Done when | Timings with documented conditions |\n| Blocked by | T-35 |\n| Estimate | 20 min (AI 5 + human 15) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-38",
   "title": "[T-38] Exploratory sessions F-02, F-04, F-06, F-08",
   "feature": "Cross-cutting",
   "deps": [
    "T-35"
   ],
   "estimate": 20,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-38** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Exploratory sessions F-02, F-04, F-06, F-08\n\n| Item | Value |\n|---|---|\n| Covers | F-02, F-04, F-06, F-08 |\n| Tests first | exploratory |\n| Done when | Session notes per Feature, bugs raised |\n| Blocked by | T-35 |\n| Estimate | 20 min (AI 0 + human 20) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-39",
   "title": "[T-39] Bug fixing + retest + regression tests (budget)",
   "feature": "Cross-cutting",
   "deps": [
    "T-36",
    "T-43",
    "T-37",
    "T-38"
   ],
   "estimate": 60,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-39** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Bug fixing + retest + regression tests (budget)\n\n| Item | Value |\n|---|---|\n| Covers | test-strategy 8.3, 12 |\n| Tests first | regression test per bug |\n| Done when | Critical / High fixed and retested; each fix has a regression test |\n| Blocked by | T-36, T-43, T-37, T-38 |\n| Estimate | 60 min (AI 20 + human 40) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-40",
   "title": "[T-40] Test report, Feature evidence, acceptance gate",
   "feature": "Cross-cutting",
   "deps": [
    "T-39"
   ],
   "estimate": 20,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-40** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Test report, Feature evidence, acceptance gate\n\n| Item | Value |\n|---|---|\n| Covers | test-strategy 7.2, 9.1 |\n| Tests first | — |\n| Done when | Test report; Feature acceptance evidence; system acceptance gate ready for the BO |\n| Blocked by | T-39 |\n| Estimate | 20 min (AI 10 + human 10) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-32",
   "title": "[T-32] Reviewer package (no key) + clean-machine check by hand (O5)",
   "feature": "Cross-cutting",
   "deps": [
    "T-40"
   ],
   "estimate": 25,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-32** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Reviewer package (no key) + clean-machine check by hand (O5)\n\n| Item | Value |\n|---|---|\n| Covers | ADR-09, D-61, test-strategy 9.2 |\n| Tests first | TC-90 (by hand on another Windows PC, O5), TC-82 (no key in the package) |\n| Done when | Reviewer zip + SHA-256 on a GitHub Release; runs on a clean machine |\n| Blocked by | T-40 |\n| Estimate | 25 min (AI 5 + human 20) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-41",
   "title": "[T-41] Release notes",
   "feature": "Cross-cutting",
   "deps": [
    "T-40"
   ],
   "estimate": 15,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-41** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Release notes\n\n| Item | Value |\n|---|---|\n| Covers | release skill; ADR-11, ADR-13, ADR-14 |\n| Tests first | — |\n| Done when | Release notes: install, IIS + proxy, SPA/API split, backup / restore, licences, known issues |\n| Blocked by | T-40 |\n| Estimate | 15 min (AI 10 + human 5) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-42",
   "title": "[T-42] Final report",
   "feature": "Cross-cutting",
   "deps": [
    "T-32",
    "T-41"
   ],
   "estimate": 15,
   "day": "D2",
   "priority": "Must",
   "body": "**Task T-42** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **D2**\n\n**Work:** Final report\n\n| Item | Value |\n|---|---|\n| Covers | release skill |\n| Tests first | — |\n| Done when | Final report with planned vs actual per phase and lessons |\n| Blocked by | T-32, T-41 |\n| Estimate | 15 min (AI 10 + human 5) |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n"
  },
  {
   "id": "T-34",
   "title": "[T-34] Oracle migration set + CI Oracle job (post-delivery, before go-live)",
   "feature": "Cross-cutting",
   "deps": [
    "T-02"
   ],
   "estimate": 120,
   "day": "After delivery",
   "priority": "Must",
   "body": "**Task T-34** · Feature: **Cross-cutting** · Priority: **Must** · Planned day: **After delivery**\n\n**Work:** Oracle migration set + CI Oracle job (post-delivery, before go-live)\n\n| Item | Value |\n|---|---|\n| Covers | ADR-11, D-46, D-67 (post-delivery) |\n| Tests first | All repository + API TCs on Oracle |\n| Done when | Oracle migration set in step with SQLite (drift check), CI Oracle job green, SQL script artefact for the DBA |\n| Blocked by | T-02 |\n| Estimate | 120 min (AI 0 + human 120) — plan v1.0 estimate |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n\n> Deferred by the user's decision O1 (D-67); the design stays Oracle-ready.\n"
  },
  {
   "id": "T-29",
   "title": "[T-29] Field-capture helpers: My location + camera (Could, not in Plan A)",
   "feature": "F-11",
   "deps": [
    "T-21"
   ],
   "estimate": 30,
   "day": "Not planned",
   "priority": "Could",
   "body": "**Task T-29** · Feature: **F-11** · Priority: **Could** · Planned day: **Not planned**\n\n**Work:** Field-capture helpers: My location + camera (Could, not in Plan A)\n\n| Item | Value |\n|---|---|\n| Covers | REQ-MAP-01 AC3, REQ-AST-07 AC5, F-11 (Could), CR-02, DQ-04 |\n| Tests first | TC-85 |\n| Done when | \"My location\" (MSG-32 on refusal) and camera capture on phones; photo and point validated like any other (BR-03, BR-16) |\n| Blocked by | T-21 |\n| Estimate | 30 min (AI 0 + human 30) — plan v1.0 estimate |\n\nPlan: [plan.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/plan.md) · Traceability: [traceability-matrix.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/03-engineering/traceability-matrix.md) · Definition of done: project-tracking skill.\n\n> F-11 is **Could** and is not built in Plan A (D-67).\n"
  }
 ]
}
'@ | ConvertFrom-Json

# ---------- labels ----------
$labels = @(
  @('type:feature','0e8a16','Feature (F-NN)'), @('type:task','1d76db','Task (T-NN)'), @('type:bug','d73a4a','Bug (BUG-NN)'),
  @('type:cr','5319e7','Change Request (CR-NN)'), @('type:cross-cutting','bfdadc','Parent for cross-cutting tasks'),
  @('priority: Must','b60205','BO priority Must'), @('priority: Could','c5def5','BO priority Could (optional enhancement)'))
foreach ($l in $labels) { Invoke-Gh @('label','create',$l[0],'--repo',$Repo,'--color',$l[1],'--description',$l[2],'--force') | Out-Null }

# ---------- existing issues ----------
$existing = @{}
$page = 1
do {
    $batch = Invoke-Gh @('api', "repos/$Repo/issues?state=all&per_page=100&page=$page") | ConvertFrom-Json
    foreach ($i in $batch) { if (-not $i.pull_request -and $i.title -match '^\[([^\]]+)\]') { $existing[$Matches[1]] = $i } }
    $page++
} while ($batch.Count -eq 100)

function Get-OrCreateIssue($key, $title, $body, $labelList) {
    if ($existing.ContainsKey($key)) { Write-Host "exists  $title"; return $existing[$key] }
    $issue = Invoke-GhApi 'POST' "repos/$Repo/issues" @{ title = $title; body = $body; labels = [string[]]@($labelList) }
    Write-Host "created #$($issue.number) $title"
    $existing[$key] = $issue
    Start-Sleep -Milliseconds 800
    return $issue
}

# ---------- Feature issues and tasks ----------
$issues = @{}
foreach ($f in $data.features) {
    $lab = if ($f.id -eq 'Cross-cutting') { @('type:cross-cutting') } else { @('type:feature', "priority: $($f.priority)") }
    $issues[$f.id] = Get-OrCreateIssue $f.id $f.title $f.body $lab
}
foreach ($t in $data.tasks) {
    $issues[$t.id] = Get-OrCreateIssue $t.id $t.title $t.body @('type:task', "priority: $($t.priority)")
}

# ---------- sub-issues ----------
foreach ($f in $data.features) {
    $parent = $issues[$f.id]
    $have = @((Invoke-Gh @('api', "repos/$Repo/issues/$($parent.number)/sub_issues?per_page=100") | ConvertFrom-Json) | ForEach-Object { $_.id })
    foreach ($t in ($data.tasks | Where-Object { $_.feature -eq $f.id })) {
        $child = $issues[$t.id]
        if ($have -notcontains $child.id) {
            Invoke-GhApi 'POST' "repos/$Repo/issues/$($parent.number)/sub_issues" @{ sub_issue_id = [int64]$child.id } | Out-Null
            Write-Host "sub-issue #$($child.number) -> #$($parent.number)"
        }
    }
}

# ---------- blocked by ----------
foreach ($t in $data.tasks) {
    $me = $issues[$t.id]
    $have = @((Invoke-Gh @('api', "repos/$Repo/issues/$($me.number)/dependencies/blocked_by?per_page=100") | ConvertFrom-Json) | ForEach-Object { $_.id })
    foreach ($d in $t.deps) {
        $blocker = $issues[$d]
        if ($have -notcontains $blocker.id) {
            Invoke-GhApi 'POST' "repos/$Repo/issues/$($me.number)/dependencies/blocked_by" @{ issue_id = [int64]$blocker.id } | Out-Null
            Write-Host "#$($me.number) blocked by #$($blocker.number)"
        }
    }
}

# ---------- project ----------
$projects = (Invoke-Gh @('project','list','--owner',$Owner,'--format','json','--limit','100') | ConvertFrom-Json).projects
$project = $projects | Where-Object { $_.title -eq $ProjectTitle } | Select-Object -First 1
if (-not $project) {
    $project = Invoke-Gh @('project','create','--owner',$Owner,'--title',$ProjectTitle,'--format','json') | ConvertFrom-Json
    Write-Host "project created: $($project.url)"
}
$pnum = [string]$project.number
$pid_ = $project.id

$statusNames = @('Backlog','Ready','Todo','In Progress','In Review','In Test','Blocked','Reopened','New','Confirmed','Fixed','Retest',
                 'Proposed','Impact analysed','Approved','Rejected','Implemented','Verified','Done','Closed')
$selects = [ordered]@{
  'Item type'   = @('Feature','Task','Bug','Change Request','Cross-cutting')
  'Feature'     = @('F-01','F-02','F-03','F-04','F-05','F-06','F-07','F-08','F-09','F-10','F-11','Cross-cutting')
  'Priority'    = @('Must','Should','Could','P1','P2','P3')
  'Severity'    = @('Critical','High','Medium','Low')
  'Planned day' = @('D1','D2','After delivery','Not planned')
  'Found in phase' = @('04 Implementation','05 Testing & QA','06 Release','After release')   # bugs: defects per phase
}
$numbers = @('Estimate (min)','Actual (min)','AI usage (%)')   # measured during Phases 04-06 (manager review 3)
function Get-Fields { return (Invoke-Gh @('project','field-list',$pnum,'--owner',$Owner,'--format','json','--limit','50') | ConvertFrom-Json).fields }
$fields = Get-Fields
foreach ($name in $selects.Keys) {
    if (-not ($fields | Where-Object { $_.name -eq $name })) {
        Invoke-Gh @('project','field-create',$pnum,'--owner',$Owner,'--name',$name,'--data-type','SINGLE_SELECT','--single-select-options',($selects[$name] -join ',')) | Out-Null
        Write-Host "field $name"
    }
}
foreach ($name in $numbers) {
    if (-not ($fields | Where-Object { $_.name -eq $name })) {
        Invoke-Gh @('project','field-create',$pnum,'--owner',$Owner,'--name',$name,'--data-type','NUMBER') | Out-Null
        Write-Host "field $name"
    }
}
# built-in Status field: statuses of the project-tracking skill
$fields = Get-Fields
$status = $fields | Where-Object { $_.name -eq 'Status' }
$missing = $statusNames | Where-Object { @($status.options | ForEach-Object { $_.name }) -notcontains $_ }
if ($missing) {
    $opts = @($statusNames | ForEach-Object { @{ name = $_; color = 'GRAY'; description = '' } })
    $q = 'mutation($id:ID!,$o:[ProjectV2SingleSelectFieldOptionInput!]){updateProjectV2Field(input:{fieldId:$id,singleSelectOptions:$o}){projectV2Field{... on ProjectV2SingleSelectField{id}}}}'
    Invoke-GraphQL $q @{ id = $status.id; o = $opts } | Out-Null
    Write-Host 'Status options set'
    $fields = Get-Fields
}
function Get-FieldId($name) { return ($fields | Where-Object { $_.name -eq $name }).id }
function Get-OptionId($name, $option) { return (($fields | Where-Object { $_.name -eq $name }).options | Where-Object { $_.name -eq $option }).id }
function Set-Select($item, $field, $option) {
    Invoke-Gh @('project','item-edit','--id',$item,'--project-id',$pid_,'--field-id',(Get-FieldId $field),'--single-select-option-id',(Get-OptionId $field $option)) | Out-Null
}
function Set-Number($item, $field, $value) {
    Invoke-Gh @('project','item-edit','--id',$item,'--project-id',$pid_,'--field-id',(Get-FieldId $field),'--number',[string]$value) | Out-Null
}
function Add-Item($issue) {
    $url = "https://github.com/$Repo/issues/$($issue.number)"
    return (Invoke-Gh @('project','item-add',$pnum,'--owner',$Owner,'--url',$url,'--format','json') | ConvertFrom-Json).id
}

foreach ($f in $data.features) {
    $item = Add-Item $issues[$f.id]
    Set-Select $item 'Status' 'Backlog'
    if ($f.id -eq 'Cross-cutting') { Set-Select $item 'Item type' 'Cross-cutting' } else { Set-Select $item 'Item type' 'Feature' }
    Set-Select $item 'Feature' $f.id
    Set-Select $item 'Priority' $f.priority
    Set-Number $item 'Estimate (min)' $f.estimate
    Write-Host "project item $($f.id)"
}
foreach ($t in $data.tasks) {
    $item = Add-Item $issues[$t.id]
    Set-Select $item 'Status' 'Backlog'
    Set-Select $item 'Item type' 'Task'
    Set-Select $item 'Feature' $t.feature
    Set-Select $item 'Priority' $t.priority
    Set-Select $item 'Planned day' $t.day
    Set-Number $item 'Estimate (min)' $t.estimate
    Write-Host "project item $($t.id)"
}
Write-Host "Done. Issues: https://github.com/$Repo/issues  Project: $($project.url)"
