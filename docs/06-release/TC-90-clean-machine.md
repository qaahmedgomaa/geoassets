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
| 2026-12-17 | User | **v1.0.0** draft release zip `GeoAssets-v1.0.0-win-x64.zip`, SHA-256 `a82273115dcecd8c4f42063ed2ae2c0e795a09c381beda20e9bdb15b3d252004` (matched) | **Windows Sandbox** (Windows 11 Pro, Classic Sandbox) — option 2 above; `dotnet` / `node` not found | **Passed** | Steps 1–11 as expected. Evidence: [`evidence/TC-90/`](evidence/TC-90/README.md) |

### Run 2026-12-17 — step results

| # | Result | Evidence |
|---|---|---|
| Clean check | `Get-Command dotnet, node` printed nothing | `00-clean-check.png` |
| 1 | Zip downloaded from the draft release | Tester's statement |
| 2 | Hash = published value | `02-hash.png` |
| 3 | Extracted; `START-HERE.txt` and `GeoAssets.Api.exe` present | Tester's statement |
| 4 | Console: DEMO MODE, `http://localhost:5000`, no error | `04-console-demo-mode.png` |
| 5 | `{"status":"ok"}` | `05-health.png` |
| 6 | Admin home in Arabic with demo data | `06-admin-home.png` |
| 7 | Viewer: no admin actions | Tester's statement |
| 8 | `khalid` refused | Tester's statement |
| 9 | Asset "TC-90 test" with location and photo saved; marker on the map | `09-asset-on-map.png` |
| 10 | After closing and restarting the exe the asset was still there | Tester's statement; the console in `04-…png` is of the restarted app (13:08:19) serving `/api/assets/47` with 200 |
| 11 | Only a new `data` folder (`images`, `keys`, `logs`, `tmp`, database) | `11-data-folder.png` |

**Notes.** (1) Test-strategy 9.2 item 4 says "another Windows PC"; the run used Windows Sandbox: a fresh Windows that
never had the development tools, but on the development PC's hardware. (2) "Extract All" with its default target
produces a nested folder `GeoAssets-v1.0.0-win-x64\GeoAssets-v1.0.0-win-x64` (the zip holds one top folder, and Windows
proposes a folder named after the zip). It works; it is only an extra level for the reviewer. Not changed.
