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

# 2. TC-82: no API key. Esri keys start with AAPK / AAPT; Google AIza; GitHub ghp_ / github_pat_; generic key fields
#    with a value; private keys.
$keyPatterns = 'AAPK[A-Za-z0-9_\-]{20,}', 'AAPT[A-Za-z0-9_\-]{20,}', 'AIza[0-9A-Za-z_\-]{30,}', 'ghp_[A-Za-z0-9]{30,}',
  'github_pat_[A-Za-z0-9_]{30,}', '-----BEGIN [A-Z ]*PRIVATE KEY-----', '"(EsriApiKey|ApiKey|apiKey|api_key|token|Token|secret|Secret|password|Password)"\s*:\s*"[^"]{6,}"'
$keyHits = foreach ($f in $text) { foreach ($p in $keyPatterns) { Select-String -Path $f.FullName -Pattern $p -CaseSensitive | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [$p]" } } }
Report 'TC-82: no API key, token, private key or password value in settings or web files' @($keyHits)

# 3. The settings shipped: demo on, localhost only, no connection string, no map key.
$settings = Get-Content (Join-Path $root 'appsettings.json') -Raw | ConvertFrom-Json
$set = @()
if (-not $settings.Demo.Enabled) { $set += 'Demo.Enabled is not true' }
if ($settings.Urls -ne 'http://localhost:5000') { $set += "Urls is '$($settings.Urls)'" }
if ($settings.ConnectionStrings) { $set += 'ConnectionStrings present' }
if ($settings.Map.EsriApiKey) { $set += 'Map.EsriApiKey present' }
Report 'settings: demo mode, localhost:5000, no connection string, no map key' @($set)

# 4. Personal data and machine paths: e-mail addresses, Windows / Linux user folders (/home/web_user is the map SDK's
#    built-in Emscripten virtual folder, not a real path).
$personal = 'C:\\Users\\', '/home/(?!web_user)[a-z]', '[A-Za-z0-9._%+-]+@(gmail|outlook|hotmail|yahoo)\.com'
$pHits = foreach ($f in $text) { foreach ($p in $personal) { Select-String -Path $f.FullName -Pattern $p | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [$p]" } } }
Report 'no personal e-mail, user folder or developer account name in text files' @($pHits)

# 5. Unintended test data: names used by test scripts (e2e users, C1 / C2 review accounts, random-suffix names).
$testData = 'demo-viewer-\d', 'e2eadmin', 'E2e-Check', 'tc81user', 'GEOASSETS_E2E', 'Cat[- ]?\d{6}', '-\d{6}\b'
$tHits = foreach ($f in ($text | Where-Object { $_.Name -notlike '*.js' -or $_.FullName -notmatch '[\\/]arcgis[\\/]' })) {
  foreach ($p in $testData) { Select-String -Path $f.FullName -Pattern $p | ForEach-Object { "$(& $rel $f):$($_.LineNumber) [$p]" } } }
Report 'no test accounts or random-suffix test names in text files' @($tHits)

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
