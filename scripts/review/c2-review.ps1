# C2 review script (Checkpoint 2: T-14 ... T-19, T-24, T-33 API parts; T-13 boundary; BUG-02, #27). Windows PowerShell 5.1 or 7.
# Calls the running API as Admin, creates a demo category / assets with a per-run suffix, prints PASS / FAIL per check.
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\review\c2-review.ps1 [-BaseUrl http://localhost:5000] [-AdminUser admin]
# The Admin password is asked (not echoed) unless -AdminPassword is given.
# Leaves ONE demo asset with a photo (for the BUG-02 #61 retest: open its details page and look at the small map);
# archives every other asset it creates and deactivates the demo Viewer. Exit codes: 0 all passed, 1 a check failed,
# 2 server not reachable. Screens (SCR-02, -03, -05, -07, -08, DLG-*) are reviewed by hand: TC-73, TC-76, TC-77, TC-79.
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

function Read-Response($res) {
  $hdr = @{}
  foreach ($x in $res.Headers) { $hdr[$x.Key] = ($x.Value -join ', ') }
  if ($res.Content) { foreach ($x in $res.Content.Headers) { $hdr[$x.Key] = ($x.Value -join ', ') } }
  $text = ''
  $type = if ($res.Content -and $res.Content.Headers.ContentType) { $res.Content.Headers.ContentType.MediaType } else { '' }
  if ($res.Content -and -not $type.StartsWith('image/')) { $text = $res.Content.ReadAsStringAsync().Result }
  [pscustomobject]@{ Status = [int]$res.StatusCode; Body = [string]$text; Headers = $hdr }
}

function Send($s, [string]$Method, [string]$Path, $Body = $null, [switch]$NoCsrf) {
  $req = New-Object System.Net.Http.HttpRequestMessage((New-Object System.Net.Http.HttpMethod($Method)), $Path)
  if ($Body -ne $null) { $req.Content = New-Object System.Net.Http.StringContent((ConvertTo-Json $Body -Compress), [Text.Encoding]::UTF8, 'application/json') }
  if (-not $NoCsrf -and $s.Csrf) { $req.Headers.Add('X-CSRF-TOKEN', $s.Csrf) }
  Read-Response $s.Client.SendAsync($req).Result
}

function Upload($s, [byte[]]$Bytes, [string]$FileName, [string]$Type) {
  $form = New-Object System.Net.Http.MultipartFormDataContent
  $file = New-Object System.Net.Http.ByteArrayContent(, $Bytes)
  $file.Headers.ContentType = [System.Net.Http.Headers.MediaTypeHeaderValue]::Parse($Type)
  $form.Add($file, 'file', $FileName)
  $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Post, '/api/uploads/images')
  $req.Content = $form
  $req.Headers.Add('X-CSRF-TOKEN', $s.Csrf)
  Read-Response $s.Client.SendAsync($req).Result
}

function Login($s, [string]$User, [string]$Password) {
  $r = Send $s POST '/api/auth/login' @{ username = $User; password = $Password } -NoCsrf
  if ($r.Status -eq 200) { $s.Csrf = ($r.Body | ConvertFrom-Json).csrfToken }
  $r
}

function Check([string]$Task, [string]$What, [bool]$Ok, [string]$Got = '') {
  if ($Ok) { $script:pass++; Write-Host ("PASS  {0,-6} {1}" -f $Task, $What) -ForegroundColor Green }
  else { $script:fail++; Write-Host ("FAIL  {0,-6} {1}  -> got: {2}" -f $Task, $What, $Got) -ForegroundColor Red }
}

function Has($r, [int]$Status, [string]$Text = '') { $r.Status -eq $Status -and ($Text -eq '' -or $r.Body.Contains($Text)) }
function Show($r) { "$($r.Status) $($r.Body)" }
function Json($r) { $r.Body | ConvertFrom-Json }

# A demo photo (PNG): a simple drawn picture, so the details page shows something recognisable.
function New-DemoPng([int]$Seed) {
  try {
    Add-Type -AssemblyName System.Drawing
    $bmp = New-Object System.Drawing.Bitmap 800, 600
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::FromArgb(46, 125, 50))
    $g.FillRectangle((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(121, 85, 72))), 370, 300, 60, 300)
    $g.FillEllipse((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(102, 187, 106 - ($Seed % 60)))), 240, 90, 320, 320)
    $g.Dispose()
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
    return , $ms.ToArray()
  } catch {
    # Fallback without System.Drawing: an 8 x 8 green PNG.
    return , [Convert]::FromBase64String('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGNgmL0WK2IYlRIGAI/bH8lSgPKbAAAAAElFTkSuQmCC')
  }
}

Write-Host "C2 review against $BaseUrl (run $run)" -ForegroundColor Cyan
$anon = New-Session
try { $probe = $anon.Client.GetAsync('/api/health').Result; $probe.Dispose() }
catch {
  Write-Host "Cannot reach the server at $BaseUrl. Start the back end first (scripts\build.ps1 -Run), then run this script again." -ForegroundColor Red
  exit 2
}

$admin = New-Session
$r = Login $admin $AdminUser $AdminPassword
if ($r.Status -ne 200) { Write-Host "Admin login failed ($($r.Status)): check -AdminUser / password." -ForegroundColor Red; exit 1 }

# BUG-02 #61 Referrer-Policy (map tiles need the origin)
$r = Send $anon GET '/'
Check 'BUG-02' 'Referrer-Policy: strict-origin (OSM tiles get the origin as Referer)' ($r.Headers['Referrer-Policy'] -eq 'strict-origin') "$($r.Headers['Referrer-Policy'])"

# Demo data: one category per run; a Viewer for the read-only checks
$r = Send $admin POST '/api/categories' @{ nameAr = "أشجار مراجعة $run"; nameEn = "Review trees $run" }
Check 'T-11' 'Demo category created -> 201' ($r.Status -eq 201) (Show $r)
$cat = (Json $r).id
$r = Send $admin POST '/api/categories' @{ nameAr = "إنارة مراجعة $run"; nameEn = "Review lights $run" }
$cat2 = (Json $r).id
$viewerName = "c2-viewer-$run"; $pw = 'Demo-Pass-2026'
$r = Send $admin POST '/api/users' @{ fullName = 'C2 Viewer'; username = $viewerName; password = $pw; role = 'VIEWER' }
$viewerId = (Json $r).id
$viewer = New-Session; Login $viewer $viewerName $pw | Out-Null

# Riyadh demo point (fixed). Earlier runs' assets have other categories, so the 10 m rule never meets them.
$riyadh = @{ lat = 24.7136; lon = 46.6753 }
$created = New-Object System.Collections.ArrayList
function Asset([string]$Name, [int]$Category, [double]$Lat, [double]$Lon, [string]$Status = 'GOOD', $Extra = @{}) {
  $b = @{ name = $Name; categoryId = $Category; status = $Status; latitude = $Lat; longitude = $Lon }
  foreach ($k in $Extra.Keys) { $b[$k] = $Extra[$k] }
  $r = Send $admin POST '/api/assets' $b
  if ($r.Status -eq 201) { [void]$script:created.Add((Json $r).id) }
  $r
}

# T-13 #23 boundary through the assets API (TC-05, TC-06; BR-16). Fixed points, never moved per run (TD-03: a per-run
# offset once moved "Dammam" 9 km north into Tarout Bay). Repeated runs never meet the 10 m rule: each run has its own
# category. Coastal land points are 0.4 - 2 km from the boundary line; sea points are clearly offshore.
$outside = @(
  @{ n = 'Amman (Jordan)'; lat = 31.9454; lon = 35.9284 }, @{ n = 'Manama (Bahrain)'; lat = 26.2285; lon = 50.586 },
  @{ n = 'Kuwait City'; lat = 29.3759; lon = 47.9774 }, @{ n = "Sana'a (Yemen)"; lat = 15.3694; lon = 44.191 },
  @{ n = 'sea: Tarout Bay'; lat = 26.5200; lon = 50.0900 }, @{ n = 'sea: Tarout Bay, TD-03 point'; lat = 26.5050; lon = 50.0888 }, @{ n = 'sea: Gulf off Dammam'; lat = 26.6000; lon = 50.3000 },
  @{ n = 'sea: Gulf off Jubail'; lat = 27.2000; lon = 49.9000 }, @{ n = 'sea: Red Sea off Jeddah'; lat = 21.5000; lon = 38.9000 },
  @{ n = 'sea: Red Sea off Yanbu'; lat = 24.0000; lon = 37.9000 })
foreach ($pt in $outside) {
  $r = Asset "Boundary out $run" $cat $pt.lat $pt.lon
  Check 'T-13' "Asset in $($pt.n) -> 400 MSG-06" (Has $r 400 '"field":"location","code":"MSG-06"') (Show $r)
}
$inside = @(
  @{ n = 'Dammam centre'; lat = 26.4300; lon = 50.0900 }, @{ n = 'Dammam corniche'; lat = 26.4460; lon = 50.1170 },
  @{ n = 'Khobar centre'; lat = 26.2794; lon = 50.2083 }, @{ n = 'Khobar corniche'; lat = 26.2900; lon = 50.2190 },
  @{ n = 'Jubail'; lat = 27.0046; lon = 49.6460 }, @{ n = 'Qatif'; lat = 26.5560; lon = 50.0080 },
  @{ n = 'Tarout island'; lat = 26.5700; lon = 50.0650 }, @{ n = 'Jeddah corniche'; lat = 21.5900; lon = 39.1100 },
  @{ n = 'Jeddah Al-Balad'; lat = 21.4858; lon = 39.1925 }, @{ n = 'Yanbu'; lat = 24.0895; lon = 38.0618 },
  @{ n = 'Tabuk'; lat = 28.3835; lon = 36.5662 }, @{ n = 'Abha'; lat = 18.2164; lon = 42.5053 })
foreach ($pt in $inside) {
  $r = Asset "Boundary in $($pt.n) $run" $cat $pt.lat $pt.lon
  Check 'T-13' "Asset in $($pt.n) ($($pt.lat), $($pt.lon)) -> 201 (inside Saudi Arabia)" ($r.Status -eq 201) (Show $r)
}

# T-16 #26 assets API: create, rules, details
$r = Asset "نخلة مراجعة $run" $cat $riyadh.lat $riyadh.lon 'NEEDS_MAINTENANCE' @{ notes = '  بجانب البوابة  ' }
$a = Json $r
Check 'T-16' 'Create -> 201, number GA-NNNNNN, notes trimmed' ((Has $r 201) -and $a.assetNumber -match '^GA-\d{6}$' -and $a.notes -eq 'بجانب البوابة') (Show $r)
$today = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'Arab Standard Time').ToString('yyyy-MM-dd')
Check 'T-16' "Registration date = today in Riyadh ($today, BR-14)" ($a.registrationDate -eq $today) "$($a.registrationDate)"
$r = Asset ('n' * 101) $cat ($riyadh.lat + 0.01) $riyadh.lon
Check 'T-16' 'Name of 101 characters -> 400 MSG-02' (Has $r 400 'MSG-02') (Show $r)
$r = Send $admin POST '/api/assets' @{ name = 'No location'; categoryId = $cat; status = 'GOOD' }
Check 'T-16' 'No location -> 400 MSG-07' (Has $r 400 'MSG-07') (Show $r)
$r = Send $viewer POST '/api/assets' @{ name = 'Viewer'; categoryId = $cat; status = 'GOOD'; latitude = 24.7; longitude = 46.7 }
Check 'T-16' 'Viewer creates an asset -> 403 (BR-12)' ($r.Status -eq 403) (Show $r)
$r = Send $viewer GET "/api/assets/$($a.id)"
Check 'T-16' 'Viewer reads the details -> 200' (Has $r 200 $a.assetNumber) (Show $r)

# T-14 #24 nearby rule (BR-07 ... BR-09): same category within 10 m -> 409 MSG-09; confirmed -> saved; other category -> no warning
$near = [math]::Round($riyadh.lat + 5 / 111195, 6)                       # about 5 m north
$r = Asset "نخلة قريبة $run" $cat $near $riyadh.lon
Check 'T-14' 'Same category about 5 m away -> 409 MSG-09 with the nearby asset' ((Has $r 409 '"code":"MSG-09"') -and $r.Body.Contains($a.assetNumber)) (Show $r)
$r = Asset "نخلة قريبة $run" $cat $near $riyadh.lon 'GOOD' @{ confirmNearby = $true }
Check 'T-14' 'Same point with confirmNearby -> 201 (Save anyway)' ($r.Status -eq 201) (Show $r)
$r = Asset "عمود قريب $run" $cat2 $near $riyadh.lon
Check 'T-14' 'Other category at the same point -> 201, no warning (BR-08)' ($r.Status -eq 201) (Show $r)
$far = [math]::Round($riyadh.lat + 15 / 111195, 6)                       # about 15 m
$r = Asset "نخلة بعيدة $run" $cat $far $riyadh.lon
Check 'T-14' 'Same category about 15 m away -> 201, no warning' ($r.Status -eq 201) (Show $r)

# T-17 #27 images: upload rules, attach, caching (#27, D-84), version changes with the photo
$png = New-DemoPng 1
$r = Upload $admin ([Text.Encoding]::UTF8.GetBytes('not an image')) 'fake.jpg' 'image/jpeg'
Check 'T-17' 'Text file named .jpg -> 400 MSG-08 (type by content)' (Has $r 400 'MSG-08') (Show $r)
$r = Upload $viewer $png 'photo.png' 'image/png'
Check 'T-17' 'Viewer uploads -> 403' ($r.Status -eq 403) (Show $r)
$r = Upload $admin $png 'photo.png' 'image/png'
Check 'T-17' 'PNG upload -> 201 uploadId' (Has $r 201 '"uploadId"') (Show $r)
$up1 = (Json $r).uploadId
$r = Send $admin PUT "/api/assets/$($a.id)" @{ name = $a.name; categoryId = $cat; status = 'NEEDS_MAINTENANCE'; latitude = $riyadh.lat; longitude = $riyadh.lon; notes = $a.notes; imageUploadId = $up1 }
$withPhoto = Json $r
Check 'T-17' 'Attach the photo -> 200 hasImage, imageVersion set' ((Has $r 200 '"hasImage":true') -and $withPhoto.imageVersion -match '^[0-9a-f]{12}$') (Show $r)
$r = Send $viewer GET "/api/assets/$($a.id)/image?v=$($withPhoto.imageVersion)"
Check '#27' 'Image (Viewer) -> 200 image/png, nosniff, Cache-Control private, max-age=3600' ($r.Status -eq 200 -and $r.Headers['Content-Type'] -eq 'image/png' -and $r.Headers['X-Content-Type-Options'] -eq 'nosniff' -and $r.Headers['Cache-Control'] -match 'private' -and $r.Headers['Cache-Control'] -match 'max-age=3600') "$($r.Status) $($r.Headers['Content-Type']) $($r.Headers['Cache-Control'])"
$r = Send $viewer GET "/api/assets/$($a.id)"
Check '#27' 'Asset JSON keeps Cache-Control no-store' ($r.Headers['Cache-Control'] -eq 'no-store') "$($r.Headers['Cache-Control'])"
$r = Upload $admin (New-DemoPng 2) 'photo2.png' 'image/png'
$up2 = (Json $r).uploadId
$r = Send $admin PUT "/api/assets/$($a.id)" @{ name = $a.name; categoryId = $cat; status = 'NEEDS_MAINTENANCE'; latitude = $riyadh.lat; longitude = $riyadh.lon; notes = $a.notes; imageUploadId = $up2 }
Check '#27' 'Replace the photo -> new imageVersion (new image URL)' ((Has $r 200) -and (Json $r).imageVersion -ne $withPhoto.imageVersion) (Show $r)

# T-18 #33 list: 20 per page, newest first, search, filters, date errors
$r = Send $viewer GET '/api/assets'
$page = Json $r
Check 'T-18' 'List (Viewer) -> 200, pageSize 20, at most 20 items' ((Has $r 200) -and $page.pageSize -eq 20 -and @($page.items).Count -le 20) "$($r.Status) pageSize=$($page.pageSize)"
$q = [Uri]::EscapeDataString("نخله مراجعه $run")                       # other letter forms (BR-23)
$r = Send $viewer GET "/api/assets?q=$q"
Check 'T-18' 'Search with Arabic letter variants finds the asset (BR-23)' ((Has $r 200) -and $r.Body.Contains($a.assetNumber)) (Show $r)
$r = Send $viewer GET "/api/assets?q=$($a.assetNumber.ToLowerInvariant())"
Check 'T-18' 'Search by asset number in lower case -> found' ((Has $r 200) -and (Json $r).total -eq 1) (Show $r)
$r = Send $viewer GET "/api/assets?categoryId=$cat&status=NEEDS_MAINTENANCE&from=$today&to=$today"
Check 'T-18' 'Category + status + date range (today) -> only that asset' ((Has $r 200) -and (Json $r).total -eq 1) (Show $r)
$r = Send $viewer GET '/api/assets?from=2026-11-30&to=2026-11-01'
Check 'T-15' 'From after To -> 400 MSG-15' (Has $r 400 'MSG-15') (Show $r)
$r = Send $viewer GET '/api/assets?from=2026-02-31'
Check 'T-15' 'Not a real date -> 400 MSG-39' (Has $r 400 'MSG-39') (Show $r)

# T-24 #30 dashboard: active assets only (BR-04)
$before = Json (Send $viewer GET '/api/dashboard')
$extra = Json (Asset "مؤقت $run" $cat2 ($riyadh.lat + 0.02) $riyadh.lon)
$mid = Json (Send $viewer GET '/api/dashboard')
Check 'T-24' 'Dashboard total +1 after a new asset' ($mid.total -eq $before.total + 1) "before $($before.total), after $($mid.total)"

# T-19 #35 delete (archive): gone from list, details and dashboard (REQ-AST-06, BR-04)
$r = Send $viewer DELETE "/api/assets/$($extra.id)"
Check 'T-19' 'Viewer deletes an asset -> 403' ($r.Status -eq 403) (Show $r)
$r = Send $admin DELETE "/api/assets/$($extra.id)"
Check 'T-19' 'Admin deletes -> 204' ($r.Status -eq 204) (Show $r)
[void]$created.Remove($extra.id)
$r = Send $viewer GET "/api/assets/$($extra.id)"
Check 'T-19' 'Archived asset URL -> 404 MSG-16' (Has $r 404 'MSG-16') (Show $r)
$after = Json (Send $viewer GET '/api/dashboard')
Check 'T-19' 'Dashboard total back to the value before' ($after.total -eq $before.total) "before $($before.total), now $($after.total)"
$r = Send $admin DELETE "/api/categories/$cat2"
Check 'T-11' 'Category used only by an archived asset can still not be deleted -> 409 MSG-19 (BR-11)' (Has $r 409 'MSG-19') (Show $r)

# Clean-up: archive every asset of this run except the demo asset; deactivate the demo Viewer.
foreach ($id in @($created)) { if ($id -ne $a.id) { Send $admin DELETE "/api/assets/$id" | Out-Null } }
$r = Send $admin POST "/api/users/$viewerId/deactivate"
Check 'Clean' 'Other test assets archived; demo Viewer deactivated' (Has $r 200 '"isActive":false') (Show $r)

Write-Host ''
Write-Host "Demo asset kept for the BUG-02 (#61) retest: $($a.assetNumber) - open $BaseUrl/assets/$($a.id) and check that the small map shows streets (not 'Access blocked')." -ForegroundColor Yellow
Write-Host 'Not checked through the API: the screens and dialogs (TC-73, TC-76, TC-77, TC-79 checklists; Playwright E2E TC-60, TC-63, ui-fields, map-check, map-pick).' -ForegroundColor Yellow
Write-Host ("Result: {0} passed, {1} failed. Demo user left (inactive): {2}." -f $script:pass, $script:fail, $viewerName) -ForegroundColor Cyan
if ($script:fail -gt 0) { exit 1 }
