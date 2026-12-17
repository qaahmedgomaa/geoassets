# ADR-09 — How the app is run and delivered

| Item | Value |
|---|---|
| Status | **Accepted — approved in the joint approval, 2026-12-13 (D-80)** |
| Date | 2026-12-13 (revision 6 — clean-machine check by hand for this delivery; Oracle only after T-34) |
| Serves | Phase 06 gate "app runs from a clean setup"; NFR-01, NFR-07 (HTTPS), NFR-08; Q-11 (cost) |
| Related | ADR-01, ADR-02, ADR-05, ADR-06, ADR-08, TQ-01, TQ-04, TQ-07, TQ-08, TQ-12 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Local run with Python (Waitress, WhiteNoise); container optional. |
| 2 | 2026-12-10 | Local run with Node.js LTS and npm scripts; container optional (Docker Engine / Podman, not Docker Desktop). |
| 3 | 2026-12-10 | **ASP.NET Core stack (ADR-01 rev 3).** **Kestrel** locally; **IIS on Windows** with the ASP.NET Core Hosting Bundle for the organization; **Jenkins-compatible build steps** documented; **GitHub Actions** for this repository; **no Docker** (the organization does not use it). |
| 4 | 2026-12-10 | **Simple, reliable delivery** (user request): one-command developer build/run (`scripts/build.ps1`, `scripts/build.sh`) that builds the React app into `wwwroot` (one process, one URL); **reviewer package** = self-contained single-folder `win-x64` publish, zipped with `START-HERE.txt`, built by GitHub Actions and attached to a **GitHub Release**; **demo mode** (demo data on first run only); **clean-machine check** on a fresh `windows-latest` runner = Phase 06 gate "runs from a clean setup". Local URL changed to `http://localhost:5000`. |
| 7 | 2026-12-17 | T-32 facts: exe name corrected to `GeoAssets.Api.exe` (the assembly name; the docs said `GeoAssets.exe`, T-32, 2026-12-17); the `backup` command named here was **not built** (no requirement or task); **manual backup accepted by the user for this delivery (D-107)**: stop the app, copy the `data` folder; command → PRO-22; `-Package` is in `scripts/build.ps1`; package checked by `scripts/release/check-package.ps1` (D-104). |
| 6 | 2026-12-13 | **D-67 O5, D-70:** for this delivery the clean-machine check TC-90 is done **by hand** on another Windows PC without .NET / Node (the `windows-latest` job below is the later option). The reviewer package and release notes state **"Oracle: designed for, not yet tested (T-34)"**; the Oracle SQL script exists only after T-34. Never an API key in the package (D-61). |
| 5 | 2026-12-13 | Batch 3: **.NET 10 SDK / Hosting Bundle** (ADR-01 rev 4); build script adds `npm run typecheck` (ADR-10); CI produces the **Oracle idempotent migration script** as an artefact (ADR-11); the reviewer package stays **SQLite**, and uses the map setting of ADR-02 rev 4 (**P-13:** OSM via `WebTileLayer`, no personal Esri key in the zip — to confirm). The "Options — hosting for the organization" table and section 4 (IIS) are now **ADR-13 (deployment architecture)**; HTTPS, proxy and firewall points are **ADR-14 (network configuration)**. This ADR keeps: developer build/run, demo mode, reviewer package, clean-machine check, Jenkins steps, settings. |

## Context
- Phase 06 requires the app to run from a clean setup, with documented steps.
- Development machine: Windows; .NET 10 SDK (TQ-01; D-46) and Node.js LTS (React build and test tools).
- The organization builds with **Jenkins** and deploys to **IIS on Windows**; **no Docker** (TQ-09 answer).
- Docker Desktop needs a paid subscription for government entities (checked 2026-12-10) — not needed now.
- HTTPS is required for real use (NFR-07); hosting location for personal data: TQ-07.

## Options — hosting for the organization

| Criterion | **A. Kestrel locally + IIS (in-process, Hosting Bundle) on the organization's server** | B. Windows service running Kestrel (`UseWindowsService`) behind a proxy | C. Container image | D. Cloud PaaS (e.g. Azure App Service) |
|---|---|---|---|---|
| Alignment with org | **High**: same as their other ASP.NET Core apps (Jenkins → IIS) | Medium | Low: they use no Docker | Low; data location question |
| "Clean setup" for reviewers | `dotnet` + `npm` commands, no IIS needed | Same | Needs a container runtime | Only a URL |
| HTTPS | IIS binding with the organization's certificate | Proxy needed | Proxy needed | Built in |
| Licence / cost | Free (IIS is part of Windows Server, which the organization runs) | Free | Docker Desktop paid for government | Monthly cost |
| Risk | Low (known setup) | Medium | Medium | Data residency (PDPL), cost |

## Options — how a reviewer runs the app

| Criterion | A. Clone + build (needs .NET SDK + Node) | B. Framework-dependent publish (needs the .NET runtime) | **C. Self-contained single-folder publish, `win-x64`, zipped** | D. Self-contained **single-file** exe |
|---|---|---|---|---|
| What the reviewer installs | .NET SDK, Node.js LTS | .NET runtime of the right version | **Nothing** (Windows 10/11 x64) | Nothing |
| Steps | clone → build script | install runtime → unzip → run | **unzip → double-click `GeoAssets.Api.exe`** | download → run |
| Native parts (SQLite, SkiaSharp) | from NuGet | in the folder | **in the folder, loaded normally** | must be extracted to a temp folder at start (`IncludeNativeLibrariesForSelfExtract`); more antivirus false alarms |
| Size | — | ~15 MB | ~80–100 MB unzipped, ~40 MB zip | similar |
| Risk | Version mismatch on the reviewer PC | Wrong runtime installed | Low; Windows SmartScreen warning for an unsigned exe (documented in START-HERE) | Higher (temp extraction, antivirus) |

Decision: **A for developers** (one command) and **C for reviewers** (download and run). D is not used.

## Decision
1. **Developer build and run — one command (Kestrel):**
   - **`scripts/build.ps1`** (Windows PowerShell 5.1 and 7) and **`scripts/build.sh`** (Linux / macOS / Git Bash) do the
     same steps: `npm ci` (only if `node_modules` is missing or the lockfile changed) → `npm run build` (Vite writes the
     React app into `src/GeoAssets.Api/wwwroot/`) → `dotnet build`. Switches: `-Run` / `--run` starts the app;
     `-Demo` / `--demo` turns on demo mode (below); `-Package` / `--package` builds the reviewer zip locally (same as CI).
   - Result: **one process serves the SPA and the API on one URL, `http://localhost:5000`** (no Vite server, no CORS).
   - If PowerShell blocks scripts: `powershell -ExecutionPolicy Bypass -File scripts\build.ps1 -Run -Demo`.
   - CI calls `scripts/build.sh`, so the script is tested on every push and cannot silently break.
   - The individual steps behind the script (also used by Jenkins and for debugging):
   - Pinned versions: `global.json` (.NET 10 SDK, TQ-12 decided) and `.nvmrc` (Node LTS).
   - `npm ci` — front-end and test-tool packages (exact versions from `package-lock.json`).
   - `npm run build` — Vite builds the React app into `src/GeoAssets.Api/wwwroot/`.
   - `dotnet run --project src/GeoAssets.Api -- setup` — creates the data folder and the SQLite database (EF Core
     migrations) and the first Admin (asks for username and password, or reads them from environment variables in CI);
     never creates demo users.
   - `dotnet run --project src/GeoAssets.Api` — one process serves `/api`, the built app and the protected images on
     `http://localhost:5000` (port is a setting). Pending migrations are applied at start (SQLite).
   - Other commands of the same executable: `seed-demo` (demo mode only), `seed-10k` (NFR-06). **`backup` was not
     built** (rev 7, D-107): for this delivery, backup = stop the app and copy the whole `data` folder (database, images,
     keys, logs); restore = put the folder back. A backup command is proposal **PRO-22**.
   - Development: `dotnet watch` for the API and `npm run dev` for Vite (proxies `/api` to Kestrel).
2. **Reviewer package — self-contained, no install (option C):**
   - `dotnet publish src/GeoAssets.Api -c Release -r win-x64 --self-contained true -o GeoAssets` (after `npm run build`),
     **single folder**, not single-file. The folder contains `GeoAssets.Api.exe`, the .NET runtime, the native SQLite and
     SkiaSharp libraries, `wwwroot` and an `appsettings.json` with **`Demo:Enabled = true`** and
     **`Urls = http://localhost:5000`**.
   - Zipped as `GeoAssets-<version>-win-x64.zip` with **`START-HERE.txt`** at the top:
     1. Unzip to a folder you can write to (e.g. Desktop or Downloads — not `C:\Program Files`).
     2. Double-click `GeoAssets.Api.exe` (if Windows SmartScreen appears: "More info" → "Run anyway"; the exe is not code-signed).
     3. Open **http://localhost:5000** in Chrome, Edge or Firefox.
     4. Demo accounts: `admin` / `admin1234` (Admin), `viewer` / `viewer1234` (Viewer) — same as the prototype; demo only.
     5. Close the console window to stop. Data is kept in the `data` folder next to the exe; delete it to start fresh.
   - **Demo mode (`Demo:Enabled`)**: on start, if the database is **empty** (first run), the demo data set is loaded
     (categories, about 46 assets, the demo users above); later runs never re-seed or overwrite data. **Guard:** with demo
     mode on, the app **refuses to start** unless it listens on a loopback address only (`localhost` / `127.0.0.1`) and
     is not hosted in IIS — published demo passwords can never be reachable from the network. A start-up banner in the
     console says "DEMO MODE — not for real data".
   - Listening on `localhost` only also avoids the Windows Firewall prompt.
   - **Built by GitHub Actions** (`.github/workflows/release.yml`, on a version tag `v*`): full test suite → package →
     `START-HERE.txt` added → zip → SHA-256 checksum → **attached to a GitHub Release** (with `gh release` and the
     workflow's `GITHUB_TOKEN`; no third-party action).
3. **Clean-machine check — Phase 06 gate "runs from a clean setup":** *(this delivery: by hand on another Windows
   PC with the same steps, D-67 O5; the automated job below is the later option)*
   - A second job in the release workflow runs on a **fresh `windows-latest` runner** (new VM, no repository checkout,
     no build): downloads the zip **from the Release**, checks the SHA-256, unzips, starts `GeoAssets.Api.exe` with a PATH
     **without** `dotnet` and `node` and `DOTNET_ROOT` pointing to an empty folder (so a preinstalled SDK cannot be used),
     then a PowerShell smoke check (TC-90): `GET /api/health` → 200 `{"status":"ok"}` within 60 s; `GET /login` → 200
     HTML with the app root and its script file → 200; `POST /api/auth/login` as demo `admin` → 200 role `ADMIN` and
     `GET /api/auth/me` with the cookie → 200; same for `viewer`; then the process is stopped and its console log kept
     as an artefact.
   - A red check marks the release as not passed; the gate is met only when the check is green on the published zip.
   - Limitation: a GitHub runner is not an ordinary office PC (it has developer tools installed). The PATH /
     `DOTNET_ROOT` isolation covers that for .NET and Node; a one-time manual run on a colleague's PC is recommended in
     Phase 06 but is not the gate.
4. **Organization's server — IIS on Windows:**
   - `dotnet publish src/GeoAssets.Api -c Release -o publish` after `npm run build` → copy to the IIS site folder.
   - IIS with the **ASP.NET Core Hosting Bundle** (same major version as the app), application pool "No Managed Code",
     **in-process** hosting (`web.config` generated by publish, with `maxAllowedContentLength` above the upload limit,
     ADR-06).
   - **Data folder outside the site folder** (setting `DataDir`), with **Modify** rights for the app-pool identity
     (`IIS AppPool\GeoAssets`) only: SQLite file + WAL files, images, temporary uploads, Data Protection keys, logs.
   - HTTPS binding on IIS with the organization's certificate (TQ-07); `Https:Enabled = true` → secure cookie + HSTS.
     If another reverse proxy sits in front, `ForwardedHeaders` with known proxies only (real client IP for logs / TQ-05).
   - Settings per server via environment variables on the app pool or `appsettings.Production.json` outside Git;
     the Esri key (if TQ-08 = yes) as an environment variable.
   - **Oracle in production — only after T-34 passes** (ADR-11, D-70): `Database:Provider = Oracle` + connection string from the app-pool
     environment; the Oracle migration set's idempotent SQL script (CI artefact) is run by the organization's DBA
     before the new version starts. *(Section 4 is superseded by ADR-13; kept for history.)*
5. **Jenkins (organization) — documented steps, same as CI:**
   `dotnet restore` → `dotnet build -c Release` → `dotnet test` (unit + API, coverage) → `npm ci` → `npm run lint` →
   `npm run test:web` → `npm run build` → `npm run e2e` (optional on the build agent) → `dotnet publish` → archive the
   `publish` folder → deploy to IIS (the organization's existing deploy step: e.g. Web Deploy or copy with the app pool
   stopped by `app_offline.htm`). A sample `Jenkinsfile` is not part of the Must scope; the steps go into the Phase 06
   release notes.
6. **GitHub Actions (this repository):** `ci.yml` — the build and test steps on every push (ADR-08), using `scripts/build.sh`; `release.yml` — reviewer package, GitHub Release and clean-machine check on a version tag.
7. **No Docker.** A container file is not delivered (the organization does not use Docker).
8. **Settings and secrets:** `appsettings.json` (defaults, no secrets, committed) + `appsettings.Development.json`
   (local, no secrets) + **environment variables** (`Map__EsriApiKey`, …) + **.NET user-secrets** on
   developer machines. No secret is ever committed (technical-spec 8.1).

## Reasons
- Same build and hosting path as the organization's other ASP.NET Core apps; no licence cost.
- Reviewers need **nothing installed**: download, unzip, double-click; developers need **one command**.
- "Runs from a clean setup" is **proven automatically** on every release, not only described.

## Consequences
- The reviewer zip is about 40 MB (self-contained runtime); it is a GitHub Release asset, not committed to Git.
- Demo mode is for review only; the loopback/IIS guard is covered by an API test (TC-91).
- Phase 06 release notes list: .NET and Node versions, the commands above, first-Admin creation, IIS settings
  (Hosting Bundle, app pool, folder rights, `maxAllowedContentLength`), HTTPS, backup of the data folder (SQLite online
  backup + images + keys), and the Jenkins steps.
- SQLite on IIS: one app-pool worker process only (no web garden), so one process writes the database file; overlapped
  recycle is acceptable because SQLite locks the file (writes wait briefly).
- An offline server needs the published folder from a connected machine (self-contained not required: the Hosting
  Bundle provides the runtime).
- Production hosting, certificate and data location: TQ-07; production map tiles: TQ-04 / TQ-08.

## Tools (this ADR) and licences
| Tool | Use | Licence |
|---|---|---|
| .NET 10 SDK, Kestrel (LTS, D-46) | Build, run locally | MIT |
| ASP.NET Core Hosting Bundle (ASP.NET Core Module) | Run under IIS | MIT |
| IIS | Organization's web server | Part of Windows Server (organization's licence) |
| Node.js LTS, npm | Front-end build and test tools | MIT / Artistic-2.0 (npm CLI) |
| concurrently (dev only, optional) | Run `dotnet watch` + Vite together | MIT |
| Jenkins | Organization's build server | MIT |
| GitHub Releases, GitHub CLI `gh` (preinstalled on GitHub runners) | Publish the reviewer zip | Service terms / MIT |
| PowerShell (Windows PowerShell 5.1 / PowerShell 7) | `build.ps1`, clean-machine smoke check | Part of Windows / MIT |
| GitHub Actions | CI for this repository | Service terms |
