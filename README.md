# GeoAssets
Geographic asset management system — AI-assisted full-lifecycle training project.
See `CLAUDE.md` for the working methodology and `docs/` for phase outputs.

## Run in 2 minutes

> **Status:** planned in Phase 03 (ADR-09). Path (a) works from the first GitHub Release (Phase 06); path (b) works once
> Phase 04 has started. Until then this section describes the target.

**(a) Download and run — nothing to install (Windows 10/11, 64-bit)**
1. Open the repository's **Releases** page and download `GeoAssets-<version>-win-x64.zip`.
2. Unzip it to a folder you can write to (Desktop or Downloads — not `C:\Program Files`).
3. Double-click **`GeoAssets.exe`**. If Windows SmartScreen appears: "More info" → "Run anyway" (the exe is not signed).
4. Open **http://localhost:5000** and log in with a demo account: `admin` / `admin1234` (Admin) or `viewer` / `viewer1234` (Viewer).
   Details are in `START-HERE.txt` inside the zip. Demo mode only listens on this computer.

**(b) Clone and build — for developers** (needs the .NET SDK per TQ-12 and Node.js LTS)
```powershell
git clone https://github.com/qaahmedgomaa/geoassets.git
cd geoassets
powershell -ExecutionPolicy Bypass -File scripts\build.ps1 -Run -Demo
```
The script builds the React app into the ASP.NET Core `wwwroot`, so one process serves the app and the API on
**http://localhost:5000**. On Linux / macOS: `./scripts/build.sh --run --demo`.

## Joint review of Phases 01–03
Start here: **[docs/REVIEW-GUIDE.md](docs/REVIEW-GUIDE.md)** — where every output is, a one-page summary per phase,
and the table of decisions needed (with proposed defaults) before Phase 04 can start.

## Bug reports
Defects are tracked as GitHub Issues with the "Bug report" template (`.github/ISSUE_TEMPLATE/`); labels in
[`.github/labels.md`](.github/labels.md), process in `docs/03-engineering/test-strategy.md` section 7.
