# GeoAssets v1.0.0 — release notes

GeoAssets registers field assets of public utilities (street lights, trees, signs, …) with their location on a map,
a photo and their condition. Arabic by default, English available; Saudi Arabia only.

| Item | Value |
|---|---|
| Version | v1.0.0 (2026-12-17) |
| Package | `GeoAssets-v1.0.0-win-x64.zip` (Windows 10/11, 64-bit) and its `.sha256` file |
| Approval | Features F-01 … F-10 accepted by the Business Owner (D-98); Release & Delivery approved (D-104). **Final acceptance after the BO's trial and discussion** (D-106) |
| Database | **SQLite.** **Oracle: designed for, not yet tested** (planned task T-34, after delivery) |

## Run it (no installation, no development tools)

1. Download `GeoAssets-v1.0.0-win-x64.zip`. Optional: check it in PowerShell —
   `(Get-FileHash .\GeoAssets-v1.0.0-win-x64.zip -Algorithm SHA256).Hash` must equal the value in the `.sha256` file.
2. Unzip it to a folder you can write to (Desktop or Downloads — not `C:\Program Files`).
3. Double-click **`GeoAssets.Api.exe`**. If Windows SmartScreen appears: "More info" → "Run anyway" (not code-signed).
   A console window shows "DEMO MODE — not for real data"; keep it open.
4. Open **http://localhost:5000** in Chrome, Edge or Firefox.
5. To stop, close the console window. Data stays in the `data` folder next to the exe; delete it to start again
   with the demo data. If port 5000 is in use: `GeoAssets.Api.exe --urls http://localhost:5070`.

`START-HERE.txt` in the package has the same steps.

## Demo accounts (demo data only — fictional people)

| Username | Password | Role | Note |
|---|---|---|---|
| `admin` | `admin1234` | Admin | |
| `viewer` | `viewer1234` | Viewer | Read-only |
| `fahad` | `fahad1234` | Admin | |
| `khalid` | `khalid1234` | Viewer | **Deactivated** — shows the refused login |

Demo mode loads about 46 demo assets on the first start. It only listens on this computer (`localhost`) and refuses to
start on a network address or in IIS, so the published demo passwords can never be reached from the network.

## What is included

| Feature | |
|---|---|
| F-01 Sign-in and session | Login, logout, session ends after inactivity, roles Admin / Viewer |
| F-02 User management | Create, edit, deactivate / reactivate users (Admin) |
| F-03 Asset categories | Add, rename, delete categories (Arabic and English names) |
| F-04 Asset records | Add, edit, archive assets with location on the map |
| F-05 Asset photo | One JPG / PNG photo per asset, up to 5 MB |
| F-06 Nearby-asset warning | Warning for a same-category asset within 10 m |
| F-07 List, details, search, filters | Search (Arabic letter variants and diacritics ignored), filters, pages of 20 |
| F-08 Interactive map | Markers by status (colour and shape), clusters, popups, legend |
| F-09 Dashboard | Totals by status and category |
| F-10 Bilingual, Saudi context | Arabic (right-to-left) and English; dates DD/MM/YYYY; Asia/Riyadh |

Not included: **F-11** field-capture helpers ("My location", camera) — optional, deferred (D-75).
Proposals kept for later (D-103): PRO-20 keep form data on language switch; PRO-21 separate image messages.

## Test results (summary — full report: `docs/05-testing/test-report.md`)

| Area | Result |
|---|---|
| Automated (CI) | .NET unit 88, repository 20, API 109; web unit 156; end-to-end 37 (Chromium, Arabic 360 px and English 1366 px) — all passed |
| Manual (tester) | TC-70 … TC-83 passed (browsers, widths, languages, keyboard, map, users, categories, form, dashboard, usability, data protection, page not found); exploratory session — no bugs |
| Visual review | 92 screen pairs against the approved prototype; differences fixed or approved (DC-06, DC-07, DC-09) |
| Volume | 10,000 assets: list 0.35 s, dashboard 0.15 s, search 0.03 s, filter 0.05 s, map 1.88 s (targets 3 s / 2 s) |
| Bugs | 17 found (2 High, 5 Medium, 10 Low): 16 in implementation and testing, 1 in the package check (BUG-17: local data folder copied into the package, found before any release); all fixed, retested and closed by the tester; **none open** |
| Package | Package check **6 / 6 passed** (no data / key / log files; **TC-82: no API key**; demo + localhost settings; no personal data; no test data) — `package-check.txt` attached to this release. **TC-90** clean-machine check: run by the tester on this release's zip — result in the section below |

## Known limitations

| # | Limitation | Effect | Decision |
|---|---|---|---|
| 1 | **Safari not tested** (no Mac / iPhone available). Tested on Chrome 138, Edge 140, Firefox 159 | Safari support is **not claimed** | D-99 |
| 2 | **Oracle not tested.** The design allows Oracle; only SQLite runs and is tested in this release | Production on Oracle needs T-34 first | D-102, ADR-11 |
| 3 | **KI-01:** two console messages "Refused to apply inline style … style-src 'self'" from the map SDK on map pages | No visible or functional effect; the security policy (CSP) stays strict | D-81, D-102 |
| 4 | **Performance conditions:** timings measured with server and browser on one machine. The map background comes from the internet (OpenStreetMap, best-effort, no SLA); in some automated runs with live tiles the map took 3.2–5.2 s (target 3 s); the tester's measurement was 1.88 s | A slow or missing internet connection slows the map background or leaves it grey; markers, filters and popups still work | D-101, `TC-74-performance.md` |
| 5 | No login lockout after repeated failures (slow password hashing and logging instead) | Only if TQ-05 is decided later | technical-spec R-11 |
| 6 | Backup: no backup command in this release | Stop the app and copy the whole `data` folder (database, images, keys); restore = put the folder back | D-107; command proposed for later (PRO-22) |

## Hosting in the organization (not needed to try the package)

- Turn **off** demo mode (`Demo:Enabled = false`) and create the first Admin with `GeoAssets.Api.exe setup`
  (asks for username, full name and password, or reads `GEOASSETS_ADMIN_USERNAME`, `GEOASSETS_ADMIN_FULLNAME`,
  `GEOASSETS_ADMIN_PASSWORD`).
- IIS on Windows with the ASP.NET Core Hosting Bundle and HTTPS on the IIS binding (ADR-09, ADR-13, ADR-14).
- `DataDir` setting = folder for the database, images, keys and logs; back it up as one unit.
- Map background: an organization basemap can be configured (ADR-02); no API key is needed or shipped.

## Licences and attributions

ArcGIS Maps SDK for JavaScript © Esri (Esri Master License Agreement, redistributed without modification); map data
© OpenStreetMap contributors; open-source components under MIT, BSD-3-Clause, Apache-2.0 and OFL-1.1 — list in
`docs/06-release/third-party-licences.md`.

## Clean-machine check (TC-90)

**Passed** — 2026-12-17, by the tester, on **this release's zip** (SHA-256
`a82273115dcecd8c4f42063ed2ae2c0e795a09c381beda20e9bdb15b3d252004`, matched), in **Windows Sandbox** (Windows 11 Pro):
a fresh Windows with no .NET and no Node.js (`Get-Command dotnet, node` printed nothing).

All 11 steps as expected: hash checked; extracted; console showed DEMO MODE with no error; `/api/health` ok; admin
login in Arabic with demo data; viewer without admin actions; deactivated user refused; an asset with location and photo
saved and shown on the map; the asset still there after restarting the app; only a new `data` folder created.

Steps and results: [TC-90-clean-machine.md](https://github.com/qaahmedgomaa/geoassets/blob/f0429c6/docs/06-release/TC-90-clean-machine.md) ·
screenshots: [evidence/TC-90](https://github.com/qaahmedgomaa/geoassets/blob/c5278d4/docs/06-release/evidence/TC-90/README.md)
