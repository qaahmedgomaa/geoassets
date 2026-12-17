# GeoAssets
Geographic asset management system — AI-assisted full-lifecycle training project.
See `CLAUDE.md` for the working methodology and `docs/` for phase outputs.

> **Manager:** response to both reviews, comment by comment → **[docs/REVIEW-RESPONSE.md](docs/REVIEW-RESPONSE.md)**

## Project tracking
- **Project board:** https://github.com/users/qaahmedgomaa/projects/1 (fields Status, Item type, Feature, Priority, Severity, Estimate (min), Actual (min), Planned day; everything **Backlog** until the joint review approves Phases 01–03)
- **Issues:** https://github.com/qaahmedgomaa/geoassets/issues — one issue per Feature (`type:feature`), its tasks as **sub-issues** (`type:task`) with "blocked by" dependencies; bugs and change requests through the issue forms
- Created by [`scripts/tracking/create-issues.ps1`](scripts/tracking/create-issues.ps1) (re-runnable; skips what exists)

## Run in 2 minutes

> **Status (2026-12-17, T-32):** path (b) works. Path (a): the package is built by `scripts/build.ps1 -Package` (locally) or by `release.yml` on a version tag, checked by `scripts/release/check-package.ps1`, and attached to the GitHub Release once the clean-machine check TC-90 passes.

**(a) Download and run — nothing to install (Windows 10/11, 64-bit)**
1. Open the repository's **Releases** page and download `GeoAssets-<version>-win-x64.zip`.
2. Unzip it to a folder you can write to (Desktop or Downloads — not `C:\Program Files`).
3. Double-click **`GeoAssets.Api.exe`**. If Windows SmartScreen appears: "More info" → "Run anyway" (the exe is not signed).
4. Open **http://localhost:5000** and log in with a demo account: `admin` / `admin1234` (Admin) or `viewer` / `viewer1234` (Viewer).
   Details are in `START-HERE.txt` inside the zip. Demo mode only listens on this computer.

**(b) Clone and build — for developers** (needs the .NET 10 SDK and Node.js LTS)
```powershell
git clone https://github.com/qaahmedgomaa/geoassets.git
cd geoassets
powershell -ExecutionPolicy Bypass -File scripts\build.ps1 -Run -Demo
```
The script builds the React app into the ASP.NET Core `wwwroot`, so one process serves the app and the API on
**http://localhost:5000**. On Linux / macOS: `./scripts/build.sh --run --demo`.
The first start in demo mode, on an empty database, loads the demo data: 5 categories, 45 assets (+ 1 archived) and
the accounts above, plus `fahad` / `fahad1234` (Admin) and `khalid` / `khalid1234` (inactive). Later starts never
load it again or change data. To start fresh, stop the app and delete `out/app/data`. Demo mode refuses to start on
any address other than `localhost` / `127.0.0.1` / `[::1]`, and never runs in IIS.

**Run the latest code for a manual check or retest** (your own data in `src\GeoAssets.Api\data`, no tests, no demo
data). Stop a running back end first (Ctrl+C), then:
```powershell
git pull
powershell -ExecutionPolicy Bypass -File scripts\run-latest.ps1
```
It puts Node 22 (the version in `.nvmrc`, from nvm's folder) first in `PATH` **for this run only**, so the web build
does not fall back to another installed Node; builds the web app; starts the back end on **http://localhost:5000**.
Press Ctrl+F5 once in the browser. Options: `-Node <folder of node.exe>`, `-Urls http://localhost:<port>`.

**Other commands** (run from `out/app`, or `dotnet run --project src/GeoAssets.Api -- <command>`):

| Command | What it does |
|---|---|
| `dotnet GeoAssets.Api.dll setup` | Real installation without demo data: creates the first Admin (asks, or reads `GEOASSETS_ADMIN_USERNAME` / `_FULLNAME` / `_PASSWORD`) |
| `dotnet GeoAssets.Api.dll seed-demo` | Loads the demo data into an empty database; refused unless demo mode is on (`Demo__Enabled=true`) |
| `dotnet GeoAssets.Api.dll seed-10k` | Volume data (NFR-05): 10,000 active + 200 archived assets, 50 users `vol01` … `vol50` (`vol01`–`vol05` Admin) into an **empty** database; password from `GEOASSETS_SEED_PASSWORD`, or a random one shown once. Use its own data folder: `DataDir=<folder>` |

## Joint review of Phases 01–03
Start here: **[docs/REVIEW-GUIDE.md](docs/REVIEW-GUIDE.md)** — where every output is, a one-page summary per phase,
and the table of decisions needed (with proposed defaults) before Phase 04 can start.

## Bug reports
Defects are tracked as GitHub Issues with the "Bug report" template (`.github/ISSUE_TEMPLATE/`); labels in
[`.github/labels.md`](.github/labels.md), process in `docs/03-engineering/test-strategy.md` section 8. A fix references the bug with `Refs #N` —
never `Closes` / `Fixes` — so no commit or merged PR closes it: the bug goes Fixed → Retest and the tester closes it
only after the retest passes, with evidence.
