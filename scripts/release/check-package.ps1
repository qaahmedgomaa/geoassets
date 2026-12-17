# Reviewer package check (T-32): TC-82 (no API key) and package hygiene (D-104: no secrets, no personal data,
# no unintended test data). Usage: scripts/release/check-package.ps1 -Path out/package/GeoAssets-<version>-win-x64
# Exit code 0 = all checks passed; 1 = at least one finding. Prints one line per check.
param([Parameter(Mandatory = $true)][string]$Path)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path $Path).Path
$failed = 0
function Report([string]$check, [object[]]$hits) {
  if ($hits.Count -eq 0) { Write-Host "PASS  $check" }
  else { $script:failed++; Write-Host "FAIL  $check"; $hits | Select-Object -First 20 | ForEach-Object { Write-Host "      $_" } }
}
$files = Get-ChildItem -Recurse -File $root
$rel = { param($f) $f.FullName.Substring($root.Length + 1) }

# 1. Files that must not be shipped: data, databases, keys, logs, uploads, dev settings, symbols, env files.
$bad = $files | Where-Object {
  $_.Extension -in '.db', '.sqlite', '.db-wal', '.db-shm', '.pfx', '.pem', '.key', '.log', '.pdb', '.env' -or
  $_.Name -in 'appsettings.Development.json', 'secrets.json', '.npmrc' -or
  (& $rel $_) -match '^(data|images|tmp|logs|keys)[\\/]'
} | ForEach-Object { & $rel $_ }
Report 'no data, database, key, log, symbol or dev-settings files' @($bad)

# Text files we produced (our assemblies are binary; the web app, settings and docs are text).
$text = $files | Where-Object { $_.Extension -in '.json', '.js', '.html', '.css', '.txt', '.config', '.xml', '.svg', '.mjs' }

# 2. TC-82: no API key. Key formats are searched in every text file: Esri AAPK / AAPT, Google AIza, GitHub ghp_ /
#    github_pat_, private keys. Key-like fields with a value ("token": "...") are searched in every text file except the
#    map SDK's translation files (t9n/messages.*.json hold the translated WORD "Password", e.g. "password":"Kennwort").
$keyFormats = 'AAPK[A-Za-z0-9_\-]{20,}', 'AAPT[A-Za-z0-9_\-]{20,}', 'AIza[0-9A-Za-z_\-]{30,}', 'ghp_[A-Za-z0-9]{30,}',
  'github_pat_[A-Za-z0-9_]{30,}', '-----BEGIN [A-Z ]*PRIVATE KEY-----'
$keyField = '"(EsriApiKey|ApiKey|apiKey|api_key|token|Token|secret|Secret|password|Password)"\s*:\s*"[^"]{6,}"'
$keyHits = foreach ($f in $text) {
  foreach ($p in $keyFormats) { Select-String -Path $f.FullName -Pattern $p -CaseSensitive | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [$p]" } }
  if ($f.FullName -notmatch '[\\/]t9n[\\/]') { Select-String -Path $f.FullName -Pattern $keyField -CaseSensitive | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [key field]" } } }
Report 'TC-82: no API key, token, private key or password value in settings or web files' @($keyHits)

# 3. The settings shipped: demo on, localhost only, no connection string, no map key.
$settings = Get-Content (Join-Path $root 'appsettings.json') -Raw | ConvertFrom-Json
$set = @()
if (-not $settings.Demo.Enabled) { $set += 'Demo.Enabled is not true' }
if ($settings.Urls -ne 'http://localhost:5000') { $set += "Urls is '$($settings.Urls)'" }
if ($settings.ConnectionStrings) { $set += 'ConnectionStrings present' }
if ($settings.Map.EsriApiKey) { $set += 'Map.EsriApiKey present' }
Report 'settings: demo mode, localhost:5000, no connection string, no map key' @($set)

# 4. Personal data and machine paths: Windows user folders (C:\Users\<name>), Linux user folders (/home/<name>/ — not
#    the map SDK's Emscripten folder /home/web_user/ nor ArcGIS Online page paths like /home/item.html), and personal
#    e-mail addresses. Third-party LICENSE notices are skipped for e-mail only: their authors' addresses must stay.
#    Paths are matched case-sensitively: the SDK has a "widgets/Home/" folder.
$paths = 'C:\\Users\\[A-Za-z]', '/home/(?!web_user/)[a-z][a-z0-9._-]{0,30}/'
$email = '[A-Za-z0-9._%+-]+@(gmail|outlook|hotmail|yahoo)\.com'
$pHits = foreach ($f in $text) {
  foreach ($p in $paths) { Select-String -Path $f.FullName -Pattern $p -CaseSensitive | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [$p]" } }
  if ($f.Name -notmatch 'LICEN[CS]E') { Select-String -Path $f.FullName -Pattern $email | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [e-mail]" } } }
Report 'no personal e-mail or user folder path in text files' @($pHits)

# 5. Unintended test data: the names our test scripts create (tests/e2e/specs, scripts/review): C1 accounts
#    demo-viewer-<digits>, E2E admin, TC-81 user, "TC-61 <stamp>" / "TC-63 asset <time>" style names, "Viewer <tag>".
$testData = 'demo-viewer-\d', 'e2eadmin', 'E2e-Check', 'tc81user', 'GEOASSETS_E2E', '\bTC-\d{2}a? (asset )?\d{6,}', '\bViewer [0-9a-f]{6,}\b'
$tHits = foreach ($f in $text) {
  foreach ($p in $testData) { Select-String -Path $f.FullName -Pattern $p | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [$p]" } } }
Report 'no test accounts or test-script names in text files' @($tHits)

# 6. Binaries of our own code: no developer paths or test names compiled in.
$ours = $files | Where-Object { $_.Name -like 'GeoAssets*.dll' -or $_.Name -like 'GeoAssets*.exe' }
$bHits = foreach ($f in $ours) {
  $bytes = [IO.File]::ReadAllBytes($f.FullName)
  $ascii = [Text.Encoding]::ASCII.GetString($bytes); $utf16 = [Text.Encoding]::Unicode.GetString($bytes)
  foreach ($p in 'C:\\Users\\', 'e2eadmin', 'demo-viewer-', 'tc81user') {
    if ($ascii -match $p -or $utf16 -match $p) { "$(& $rel $f) [$p]" } } }
Report 'our assemblies: no developer path or test account names' @($bHits)

Write-Host ("Files: {0}; size: {1:N1} MB" -f $files.Count, (($files | Measure-Object Length -Sum).Sum / 1MB))
if ($failed -gt 0) { Write-Host "$failed check(s) failed"; exit 1 }
Write-Host 'All package checks passed'
