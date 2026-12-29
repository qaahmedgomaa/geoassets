# Build, test and publish GeoAssets (ADR-09). Usage: scripts/build.ps1 [-Run] [-Demo] [-SkipBuild] [-SkipTests] [-Package [-Version vX.Y.Z]]
#   -Run        start the published app on http://localhost:5000 after building
#   -Demo       with -Run: demo mode (first start on an empty database loads the demo data; localhost only)
#   -SkipBuild  only start the already published app (used by Playwright's webServer)
#   -Package    after the build: reviewer package = self-contained win-x64 folder, zipped with START-HERE.txt and a
#               SHA-256 file, in out/ (ADR-09 option C; T-32). Checked by scripts/release/check-package.ps1 (TC-82)
param([switch]$Run, [switch]$Demo, [switch]$SkipBuild, [switch]$SkipTests, [switch]$Package, [string]$Version = 'dev')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
function Invoke-Step([string]$exe, [string[]]$arguments) {
  & $exe @arguments
  if ($LASTEXITCODE -ne 0) { throw "Failed: $exe $($arguments -join ' ')" }
}
if (-not $SkipBuild) {
  Invoke-Step npm @('ci')
  Invoke-Step npm @('run', 'lint', '--workspace', 'web')
  Invoke-Step npm @('run', 'typecheck', '--workspace', 'web')
  if (-not $SkipTests) { Invoke-Step npm @('test', '--workspace', 'web') }
  Invoke-Step npm @('run', 'build', '--workspace', 'web')
  Invoke-Step dotnet @('restore', 'GeoAssets.sln')
  Invoke-Step dotnet @('format', 'GeoAssets.sln', '--verify-no-changes', '--no-restore')
  Invoke-Step dotnet @('build', 'GeoAssets.sln', '-c', 'Release', '--no-restore')
  if (-not $SkipTests) { Invoke-Step dotnet @('test', 'GeoAssets.sln', '-c', 'Release', '--no-build', '--collect:XPlat Code Coverage', '--results-directory', 'out/test-results') }
  Invoke-Step dotnet @('publish', 'src/GeoAssets.Api/GeoAssets.Api.csproj', '-c', 'Release', '--no-restore', '-o', 'out/app')
}
if ($Package) {
  $name = "GeoAssets-$Version-win-x64"
  $pkg = Join-Path $root "out/package/$name"
  if (Test-Path $pkg) { Remove-Item -Recurse -Force $pkg }
  # Self-contained single folder (not single-file); no debug symbols (they carry build paths).
  Invoke-Step dotnet @('publish', 'src/GeoAssets.Api/GeoAssets.Api.csproj', '-c', 'Release', '-r', 'win-x64',
    '--self-contained', 'true', '-p:DebugType=none', '-p:DebugSymbols=false', "-p:InformationalVersion=$Version", '-o', $pkg)
  # Reviewer settings: demo mode on, localhost only (the app refuses demo mode on any other address, ADR-09).
  $settings = Get-Content (Join-Path $pkg 'appsettings.json') -Raw | ConvertFrom-Json
  $settings | Add-Member -NotePropertyName Demo -NotePropertyValue ([pscustomobject]@{ Enabled = $true }) -Force
  $settings.Urls = 'http://localhost:5000'
  [IO.File]::WriteAllText((Join-Path $pkg 'appsettings.json'), ($settings | ConvertTo-Json -Depth 5))
  Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $pkg 'appsettings.Development.json')
  # Native symbol files that come with NuGet packages (e.g. libSkiaSharp.pdb, ~100 MB) are not needed to run.
  Get-ChildItem -Path $pkg -Recurse -Filter *.pdb | Remove-Item -Force
  (Get-Content (Join-Path $root 'scripts/release/START-HERE.txt') -Raw).Replace('{VERSION}', $Version) |
    Set-Content -Encoding utf8 (Join-Path $pkg 'START-HERE.txt')
  # CR-05: licence notices of the ported DGA component CSS (MIT) and the IBM Plex font (OFL-1.1) go with every copy.
  Copy-Item (Join-Path $root 'THIRD-PARTY-NOTICES.txt') (Join-Path $pkg 'THIRD-PARTY-NOTICES.txt')
  $zip = Join-Path $root "out/$name.zip"
  if (Test-Path $zip) { Remove-Item -Force $zip }
  # .NET ZipFile: much faster than Compress-Archive for the ~35,000 files of the map SDK; keeps the top folder.
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::CreateFromDirectory($pkg, $zip, [IO.Compression.CompressionLevel]::Optimal, $true)
  $hash = (Get-FileHash -Algorithm SHA256 $zip).Hash.ToLowerInvariant()
  [IO.File]::WriteAllText("$zip.sha256", "$hash  $name.zip`n")
  Write-Host "Package: $zip"
  Write-Host "SHA-256: $hash"
}
if ($Run) {
  Set-Location (Join-Path $root 'out/app')
  if ($Demo) { $env:Demo__Enabled = 'true' }
  & dotnet GeoAssets.Api.dll --urls http://localhost:5000
}
