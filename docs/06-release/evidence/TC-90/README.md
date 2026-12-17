# TC-90 evidence — v1.0.0 draft release, 2026-12-17

Run by the user (tester) in **Windows Sandbox** (Windows 11 Pro, Classic Sandbox) on the draft release zip
`GeoAssets-v1.0.0-win-x64.zip`, SHA-256 `a82273115dcecd8c4f42063ed2ae2c0e795a09c381beda20e9bdb15b3d252004`.
Result and step table: [`../../TC-90-clean-machine.md`](../../TC-90-clean-machine.md) (Runs).

| File | Step | Shows |
|---|---|---|
| `00-clean-check.png` | Clean check | `Get-Command dotnet, node -ErrorAction SilentlyContinue` prints nothing |
| `02-hash.png` | 2 | `Get-FileHash` of the zip = `a82273115dce…3d252004` (the published value) |
| `04-console-demo-mode.png` | 4 (and 10) | Console: "DEMO MODE - not for real data…", listening on `http://localhost:5000`, Production, no error. This start (13:08:19) serves `GET /api/assets/47` with 200 — the asset added in step 9 is still there after the restart |
| `05-health.png` | 5 | `http://localhost:5000/api/health` → `{"status":"ok"}` |
| `06-admin-home.png` | 6 | Admin (fictional demo user) dashboard in Arabic: 46 assets incl. the TC-90 asset |
| `09-asset-on-map.png` | 9 | Asset GA-000047 "TC-90 test", photo, coordinates 23.929056, 45.521875, marker on the map, "© OpenStreetMap contributors" and "Powered by Esri" |
| `11-data-folder.png` | 11 | New `data` folder: `images`, `keys`, `logs`, `tmp`, `geoassets.db` (+ `-shm`, `-wal`) |

Steps 1, 3, 7, 8 and 10 have no screenshot; their results are the tester's statement (the TC-90 file asks for
screenshots of steps 4, 5, 6 and 9 only). `WDAGUtilityAccount` in the paths is Windows Sandbox's built-in account. No
password other than the public demo ones appears.
