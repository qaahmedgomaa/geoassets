# Reviewer package — build and checks (T-32, TC-82, D-104)

| Item | Value |
|---|---|
| Package | Self-contained `win-x64` folder, zipped: `GeoAssets-<version>-win-x64.zip` + `.sha256` (ADR-09 option C) |
| Built by | `scripts/build.ps1 -Package -Version <tag>` — locally, and by `.github/workflows/release.yml` on a tag `v*` (Windows runner) |
| Checked by | `scripts/release/check-package.ps1` — runs in `release.yml`; its output `package-check.txt` is attached to the release |
| Settings in the package | `Demo:Enabled = true`, `Urls = http://localhost:5000`; no connection string, no map key |

## What the check covers (D-104: no secrets, no API keys, no personal data, no unintended test data)

| # | Check | Covers |
|---|---|---|
| 1 | No data, database, key, log, symbol or dev-settings files (`*.db`, `*.pfx`, `*.pem`, `*.key`, `*.log`, `*.pdb`, `.env`, `appsettings.Development.json`, `data/`, `images/`, `keys/`, `logs/`) | Secrets, personal data, test data |
| 2 | **TC-82:** no API key, token, private key or password value in settings or web files (Esri `AAPK` / `AAPT`, Google `AIza`, GitHub `ghp_` / `github_pat_`, `BEGIN PRIVATE KEY`, key / token / secret / password fields with a value) | No API key (NFR-10, D-61) |
| 3 | Settings: demo mode on, localhost only, no connection string, no map key | Safe demo package (ADR-09) |
| 4 | No personal e-mail address or user folder path (`C:\Users\…`, `/home/…`) in text files | Personal data |
| 5 | No test-account or random-suffix test names (`demo-viewer-NNNNNN`, `e2eadmin`, `tc81user`, `Cat-NNNNNN`, …) in text files | Unintended test data |
| 6 | Our own assemblies contain no developer path or test-account name | Personal / test data compiled in |

The demo data itself (fictional users admin, viewer, fahad, khalid; about 46 demo assets) is **intended** and is
created by the app on its first start — it is not a file in the package.

## Runs

| Date | Package | Where | Result | Notes |
|---|---|---|---|---|
| 2026-12-17 | `v1.0.0-local` (before the fix) | Development PC | **Failed** | `data/logs/*.json` with test-account names in the package → **BUG-17** #83; 100 MB `libSkiaSharp.pdb` |
| 2026-12-17 | `v1.0.0-local` | Development PC | Failed (false alarms) | Only third-party SDK text: translations of the word "Password", ArcGIS page paths `/home/…`, the "Home" widget folder, a licence author's e-mail, numbers matched by a too-broad pattern. Check tightened (patterns named in the script); a planted bad folder still fails all 6 checks |
| 2026-12-17 | `v1.0.0-local`, zip 138,920,459 bytes, SHA-256 `0bc14eab…9094707`, 35,456 files, 318 MB unzipped | Development PC | **Passed — 6 / 6**, incl. **TC-82** | Built from 68bb906 (`scripts/build.ps1 -SkipBuild -Package`) |
| 2026-12-17 | **`v1.0.0`** (tag on 34f305c), zip 140,691,164 bytes, SHA-256 `a82273115dcecd8c4f42063ed2ae2c0e795a09c381beda20e9bdb15b3d252004` | `release.yml` run [50033839310](https://github.com/qaahmedgomaa/geoassets/actions/runs/50033839310), `windows-latest` (build, lint, all tests, package) | **Passed — 6 / 6**, incl. **TC-82** | Draft GitHub Release `v1.0.0`; `package-check.txt` attached. AI downloaded the zip: SHA-256 recomputed = published value |

## Clean start of the zip (AI, development PC — not TC-90)

Unzipped to an empty folder and started `GeoAssets.Api.exe --urls http://localhost:5058` with `PATH = C:\Windows\System32;C:\Windows`
and an empty `DOTNET_ROOT` (no `dotnet` / `node` reachable), 2026-12-17:

| Check | Result |
|---|---|
| `/api/health` | `{"status":"ok"}` after **6.4 s** |
| `/login` | 200 |
| `admin` / `admin1234` | Logged in, role ADMIN, list "45" active demo assets (+1 archived), Arabic by default, Add asset shown |
| `viewer` / `viewer1234` | Logged in, role VIEWER, no Add asset |
| `khalid` / `khalid1234` | Refused (`/api/auth/me` 401) |
| `data` folder | Created by the app next to the exe on first start |

This is not TC-90: the PC has the development tools installed (only hidden from the process). TC-90 is run by the user
on a clean machine (`TC-90-clean-machine.md`).
