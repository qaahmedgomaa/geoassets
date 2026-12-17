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
