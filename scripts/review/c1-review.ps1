# C1 review script (Checkpoint 1, tasks T-00 ... T-13, issues #13 ... #23). Windows PowerShell 5.1 or 7.
# Calls the running API as Admin, creates demo users / categories with a per-run suffix, prints PASS / FAIL per check.
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\review\c1-review.ps1 [-BaseUrl http://localhost:5000] [-AdminUser admin]
# The Admin password is asked (not echoed) unless -AdminPassword is given. It deletes the demo category it creates and
# deactivates the demo Viewer at the end. Exit codes: 0 all passed, 1 a check failed, 2 server not reachable.
param(
  [string]$BaseUrl = 'http://localhost:5000',
  [string]$AdminUser = 'admin',
  [string]$AdminPassword
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
if (-not $AdminPassword) {
  $sec = Read-Host -AsSecureString "Password for $AdminUser"
  $AdminPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
}
$run = Get-Date -Format 'HHmmss'
$script:pass = 0; $script:fail = 0

function New-Session {
  $h = New-Object System.Net.Http.HttpClientHandler
  $h.CookieContainer = New-Object System.Net.CookieContainer
  $h.AllowAutoRedirect = $false
  $c = New-Object System.Net.Http.HttpClient($h)
  $c.BaseAddress = [Uri]$BaseUrl
  [pscustomobject]@{ Client = $c; Csrf = '' }
}

function Send($s, [string]$Method, [string]$Path, $Body = $null, $Raw = $null, [switch]$NoCsrf, [hashtable]$Headers = @{}, [string]$ContentType = 'application/json') {
  $req = New-Object System.Net.Http.HttpRequestMessage((New-Object System.Net.Http.HttpMethod($Method)), $Path)
  if ($Body -ne $null -or $Raw -ne $null) {
    $text = if ($Raw -ne $null) { $Raw } else { ConvertTo-Json $Body -Compress }
    $req.Content = New-Object System.Net.Http.StringContent($text, [Text.Encoding]::UTF8, $ContentType)
  }
  if (-not $NoCsrf -and $s.Csrf) { $req.Headers.Add('X-CSRF-TOKEN', $s.Csrf) }
  foreach ($k in $Headers.Keys) { $req.Headers.TryAddWithoutValidation($k, $Headers[$k]) | Out-Null }
  $res = $s.Client.SendAsync($req).Result
  $hdr = @{}
  foreach ($x in $res.Headers) { $hdr[$x.Key] = ($x.Value -join ', ') }
  if ($res.Content) { foreach ($x in $res.Content.Headers) { $hdr[$x.Key] = ($x.Value -join ', ') } }
  $text = if ($res.Content) { $res.Content.ReadAsStringAsync().Result } else { '' }
  [pscustomobject]@{ Status = [int]$res.StatusCode; Body = [string]$text; Headers = $hdr }
}

function Login($s, [string]$User, [string]$Password) {
  $r = Send $s POST '/api/auth/login' @{ username = $User; password = $Password } -NoCsrf
  if ($r.Status -eq 200) { $s.Csrf = ($r.Body | ConvertFrom-Json).csrfToken }
  $r
}

function Check([string]$Task, [string]$What, [bool]$Ok, [string]$Got = '') {
  if ($Ok) { $script:pass++; Write-Host ("PASS  {0,-5} {1}" -f $Task, $What) -ForegroundColor Green }
  else { $script:fail++; Write-Host ("FAIL  {0,-5} {1}  -> got: {2}" -f $Task, $What, $Got) -ForegroundColor Red }
}

function Has($r, [int]$Status, [string]$Text = '') { $r.Status -eq $Status -and ($Text -eq '' -or $r.Body.Contains($Text)) }
function Show($r) { "$($r.Status) $($r.Body)" }

Write-Host "C1 review against $BaseUrl (run $run)" -ForegroundColor Cyan
$anon = New-Session

# Stop at once when the back end is down (no FAIL per check).
try { $probe = $anon.Client.GetAsync('/api/health').Result; $probe.Dispose() }
catch {
  Write-Host "Cannot reach the server at $BaseUrl. Start the back end first (scripts\build.ps1 -Run), then run this script again." -ForegroundColor Red
  exit 2
}

# T-01 #14 build and run
$r = Send $anon GET '/api/health'
Check 'T-01' 'GET /api/health -> 200 {"status":"ok"}' (Has $r 200 '"status":"ok"') (Show $r)
$r = Send $anon GET '/'
Check 'T-01' 'GET / serves the React app (index.html)' ($r.Status -eq 200 -and $r.Body.Contains('<div id="root"')) "$($r.Status)"

# T-20 #15 map CSP (D-81) and T-03 #17 headers
$csp = $r.Headers['Content-Security-Policy']
Check 'T-20' "CSP has 'wasm-unsafe-eval' and no 'unsafe-inline' / 'unsafe-eval'" ($csp -and $csp.Contains("'wasm-unsafe-eval'") -and -not $csp.Contains("'unsafe-inline'") -and -not $csp.Contains("'unsafe-eval'")) "$csp"
Check 'T-20' 'CSP allows the OSM tile host' ($csp -and $csp.Contains('https://tile.openstreetmap.org')) "$csp"
$r = Send $anon GET '/api/health'
Check 'T-03' 'Security headers: nosniff, DENY, no-store on /api' ($r.Headers['X-Content-Type-Options'] -eq 'nosniff' -and $r.Headers['X-Frame-Options'] -eq 'DENY' -and $r.Headers['Cache-Control'] -eq 'no-store') (($r.Headers.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join '; ')
$r = Send $anon GET '/api/does-not-exist'
Check 'T-03' 'Unknown /api path -> 404 envelope' (Has $r 404 '"type":"not_found"') (Show $r)
$r = Send $anon POST '/api/auth/login' -Raw '{"username":' -NoCsrf
Check 'T-03' 'Malformed JSON -> 400 envelope body MSG-28, no parser text (BUG-01 #60)' ((Has $r 400 '"field":"body","code":"MSG-28"') -and -not $r.Body.Contains('LineNumber')) (Show $r)
$r = Send $anon POST '/api/auth/login' @{ username = $AdminUser; password = $AdminPassword } -NoCsrf -Headers @{ Origin = 'https://evil.example' }
Check 'T-03' 'Login from a foreign Origin -> 403 csrf' (Has $r 403 '"type":"csrf"') (Show $r)

# T-05 #19 / T-06 #20 sessions and login
$r = Send $anon GET '/api/auth/me'
Check 'T-05' 'Anonymous /api/auth/me -> 401 MSG-05 (JSON, no redirect)' (Has $r 401 'MSG-05') (Show $r)
$admin = New-Session
$r = Login $admin $AdminUser.ToUpperInvariant() $AdminPassword
Check 'T-06' "Login with '$($AdminUser.ToUpperInvariant())' (other letter case) -> 200 + csrfToken" ((Has $r 200 '"csrfToken"') -and -not $r.Body.Contains('passwordHash')) "$($r.Status)"
if ($r.Status -ne 200) { Write-Host 'Admin login failed: check -AdminUser / password (create one with: dotnet GeoAssets.Api.dll setup).' -ForegroundColor Red; exit 1 }
$r = Login (New-Session) $AdminUser ($AdminPassword + 'x')
Check 'T-06' 'Wrong password -> 401 MSG-03' (Has $r 401 'MSG-03') (Show $r)
$r = Login (New-Session) "nobody-$run" $AdminPassword
Check 'T-06' 'Unknown username -> same 401 MSG-03' (Has $r 401 'MSG-03') (Show $r)
$r = Send $admin GET '/api/config'
Check 'T-06' 'GET /api/config -> engine arcgis, page size 20, idle 30, no apiKey for osm' ((Has $r 200 '"engine":"arcgis"') -and $r.Body.Contains('"pageSize":20') -and $r.Body.Contains('"sessionIdleMinutes":30') -and -not $r.Body.Contains('apiKey')) (Show $r)

# T-04 #18 text rules, T-07 #21 users
$viewerName = "demo-viewer-$run"; $pw = 'Demo-Pass-2026'
$r = Send $admin POST '/api/users' @{ fullName = 'Demo Viewer'; username = $viewerName; password = $pw; role = 'VIEWER' }
Check 'T-07' "Create Viewer '$viewerName' -> 201 active" ((Has $r 201 '"isActive":true')) (Show $r)
$viewerId = if ($r.Status -eq 201) { ($r.Body | ConvertFrom-Json).id } else { 0 }
$r = Send $admin POST '/api/users' @{ fullName = 'X'; username = $viewerName.ToUpperInvariant(); password = $pw; role = 'VIEWER' }
Check 'T-07' 'Same username in other letter case -> 400 MSG-21 (BR-22)' (Has $r 400 'MSG-21') (Show $r)
$r = Send $admin POST '/api/users' @{ fullName = 'X'; username = "short-$run"; password = '1234567'; role = 'VIEWER' }
Check 'T-04' 'Password of 7 characters -> 400 MSG-22' (Has $r 400 'MSG-22') (Show $r)
$r = Send $admin POST '/api/users' @{ fullName = ('n' * 101); username = "long-$run"; password = $pw; role = 'VIEWER' }
Check 'T-04' 'Full name of 101 characters -> 400 MSG-02' (Has $r 400 'MSG-02') (Show $r)
$r = Send $admin POST '/api/users' @{ fullName = ' '; username = "blank-$run"; password = $pw; role = 'VIEWER' }
Check 'T-04' 'Blank full name -> 400 MSG-01' (Has $r 400 'MSG-01') (Show $r)
$me = (Send $admin GET '/api/auth/me').Body | ConvertFrom-Json
$r = Send $admin PATCH "/api/users/$($me.user.id)" @{ role = 'VIEWER' }
Check 'T-07' 'Change own role -> 409 MSG-23 (BR-17)' (Has $r 409 'MSG-23') (Show $r)
$r = Send $admin POST "/api/users/$($me.user.id)/deactivate"
Check 'T-07' 'Deactivate own account -> 409 MSG-23 (BR-17)' (Has $r 409 'MSG-23') (Show $r)
$r = Send $admin DELETE "/api/users/$viewerId"
Check 'T-07' 'No delete route for users -> 404 (BR-19)' ($r.Status -eq 404) (Show $r)

$viewer = New-Session
$r = Login $viewer $viewerName $pw
Check 'T-06' 'Demo Viewer logs in -> 200 role VIEWER' (Has $r 200 '"role":"VIEWER"') (Show $r)
$r = Send $viewer GET '/api/users'
Check 'T-05' 'Viewer on an Admin API -> 403 MSG-17' (Has $r 403 'MSG-17') (Show $r)

# T-11 #22 categories
$en = "Demo trees $run"
$r = Send $viewer GET '/api/categories'
Check 'T-11' 'Viewer can list categories -> 200' ($r.Status -eq 200) (Show $r)
$r = Send $viewer POST '/api/categories' @{ nameAr = "تجربة $run"; nameEn = $en }
Check 'T-11' 'Viewer creates a category -> 403 (BR-12)' ($r.Status -eq 403) (Show $r)
$r = Send $admin POST '/api/categories' @{ nameAr = "أشجار تجربة $run"; nameEn = $en }
Check 'T-11' "Admin creates '$en' with an Arabic name -> 201" ($r.Status -eq 201) (Show $r)
$catId = if ($r.Status -eq 201) { ($r.Body | ConvertFrom-Json).id } else { 0 }
$r = Send $admin POST '/api/categories' @{ nameAr = "اسم آخر $run"; nameEn = $en.ToLowerInvariant() }
Check 'T-11' 'Same English name in lower case -> 400 MSG-18 (BR-15)' (Has $r 400 'MSG-18') (Show $r)
$r = Send $admin PUT "/api/categories/$catId" @{ nameAr = "أشجار تجربة $run"; nameEn = "$en renamed" }
Check 'T-11' 'Rename -> 200 with the new name' (Has $r 200 'renamed') (Show $r)

# T-13 #23 boundary through the assets API (T-16): points outside Saudi Arabia are refused, nothing is saved
foreach ($pt in @(@{ n = 'Amman'; lat = 31.9454; lon = 35.9284 }, @{ n = 'Manama'; lat = 26.2285; lon = 50.586 })) {
  $r = Send $admin POST '/api/assets' @{ name = "Boundary check $run"; categoryId = $catId; status = 'GOOD'; latitude = $pt.lat; longitude = $pt.lon }
  Check 'T-13' "Asset in $($pt.n) -> 400 MSG-06 (BR-16)" (Has $r 400 '"field":"location","code":"MSG-06"') (Show $r)
}

# T-05 #19 CSRF
$r = Send $admin DELETE "/api/categories/$catId" -NoCsrf
Check 'T-05' 'DELETE without X-CSRF-TOKEN -> 403 csrf' (Has $r 403 '"type":"csrf"') (Show $r)
$r = Send $admin POST '/api/categories' -Raw '{"nameAr":"a","nameEn":"b"}' -ContentType 'application/x-www-form-urlencoded'
Check 'T-05' 'Form-encoded body -> 415' ($r.Status -eq 415) (Show $r)
$r = Send $admin DELETE "/api/categories/$catId"
Check 'T-11' 'Delete an unused category -> 204' ($r.Status -eq 204) (Show $r)

# T-07 #21 deactivation ends the user's session (DQ-06), reactivation
$r = Send $admin POST "/api/users/$viewerId/deactivate"
Check 'T-07' 'Admin deactivates the demo Viewer -> 200' (Has $r 200 '"isActive":false') (Show $r)
$r = Send $viewer GET '/api/categories'
Check 'T-07' "Deactivated Viewer's open session -> 401 at next request" ($r.Status -eq 401) (Show $r)
$r = Login (New-Session) $viewerName $pw
Check 'T-06' 'Inactive user with correct password -> 401 MSG-04' (Has $r 401 'MSG-04') (Show $r)
$r = Send $admin POST "/api/users/$viewerId/reactivate"
Check 'T-07' 'Reactivate -> 200, can log in again' ((Has $r 200 '"isActive":true') -and (Login (New-Session) $viewerName $pw).Status -eq 200) (Show $r)

# T-06 #20 logout
$r = Send $admin POST '/api/auth/logout'
Check 'T-06' 'Logout -> 204' ($r.Status -eq 204) (Show $r)
$r = Send $admin GET '/api/auth/me'
Check 'T-06' 'After logout -> 401' ($r.Status -eq 401) (Show $r)
$admin2 = New-Session
Login $admin2 $AdminUser $AdminPassword | Out-Null

# Clean-up: the demo Viewer is deactivated (accounts are never deleted, BR-19).
$r = Send $admin2 POST "/api/users/$viewerId/deactivate"
Check 'T-07' 'Clean-up: demo Viewer deactivated' (Has $r 200 '"isActive":false') (Show $r)

Write-Host ''
Write-Host 'Not checked through the API (see the review brief): T-00 build, T-02 database file, T-13 accepted points (TC-05, unit tests: creating an asset here would keep the demo category in use), MSG-24 (only reachable in the concurrent case, TC-32).' -ForegroundColor Yellow
Write-Host ("Result: {0} passed, {1} failed. Demo user left (inactive): {2}." -f $script:pass, $script:fail, $viewerName) -ForegroundColor Cyan
if ($script:fail -gt 0) { exit 1 }
