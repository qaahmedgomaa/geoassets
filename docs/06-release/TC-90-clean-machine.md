# TC-90 — Clean-machine check of the reviewer package (by hand, D-67 O5, D-104)

| Item | Value |
|---|---|
| Covers | Phase 06 gate "runs from a clean setup"; ADR-09 option C; release condition test-strategy 9.2 item 4 |
| Task | T-32 (#50) |
| Tester | User |
| Result values | Passed · Failed · Blocked · Not run |

## The clean machine

Any Windows 10 or 11 (64-bit) PC **that never had the development tools**: no .NET SDK, no Node.js, no repository.
Options, best first:
1. **Another physical PC** (a family or office laptop).
2. **Windows Sandbox** on your own PC (Windows 11 Pro has it: "Turn Windows features on or off" → *Windows Sandbox*,
   restart). Every start is a fresh, empty Windows, deleted when closed. Copy the zip into it by copy / paste.
3. A **new virtual machine** (Hyper-V "Quick Create" → Windows 11 dev environment, or VirtualBox with a Windows image).

Check it is clean before the test — in PowerShell on that machine:
`Get-Command dotnet, node -ErrorAction SilentlyContinue` → must print **nothing**.

## Steps and expected results

| # | Step | Expected |
|---|---|---|
| 1 | Download `GeoAssets-<version>-win-x64.zip` and `.sha256` from the GitHub Release (draft: open it while signed in to GitHub) | Files saved |
| 2 | PowerShell: `(Get-FileHash .\GeoAssets-<version>-win-x64.zip -Algorithm SHA256).Hash.ToLower()` | Equals the value in the `.sha256` file |
| 3 | Right-click the zip → Extract All → Desktop | Folder `GeoAssets-<version>-win-x64` with `START-HERE.txt`, `GeoAssets.Api.exe` |
| 4 | Double-click `GeoAssets.Api.exe` (SmartScreen: "More info" → "Run anyway") | Console shows "DEMO MODE — not for real data"; no error; within 60 s |
| 5 | Browser: `http://localhost:5000/api/health` | `{"status":"ok"}` |
| 6 | `http://localhost:5000` → log in `admin` / `admin1234` | Home page in Arabic; demo data (about 46 assets) |
| 7 | Log out → log in `viewer` / `viewer1234` | Viewer: no Add asset, no Users / Categories admin |
| 8 | Log in `khalid` / `khalid1234` | Refused (deactivated user) |
| 9 | As admin: add an asset with a location and a photo; open it on the map | Saved; marker shown (map background needs internet) |
| 10 | Close the console window; start the exe again; log in | The asset from step 9 is still there (data kept in `data`) |
| 11 | Look at the folder | A `data` folder was created by the app; nothing else changed |

Evidence to keep (put in `docs/06-release/evidence/TC-90/`): screenshots of steps 4, 5, 6 and 9, and a short note of the
machine (Windows version, physical PC / Sandbox / VM), date and package version. No passwords other than the public
demo ones.

## Runs

| Date | Tester | Package (version, SHA-256) | Machine | Result | Notes |
|---|---|---|---|---|---|
| — | User | — | — | **Not run** | |
