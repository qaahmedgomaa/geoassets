# Build, test and publish GeoAssets (ADR-09). Usage: scripts/build.ps1 [-Run] [-Demo] [-SkipBuild] [-SkipTests]
#   -Run        start the published app on http://localhost:5000 after building
#   -Demo       with -Run: demo mode (first start on an empty database loads the demo data; localhost only)
#   -SkipBuild  only start the already published app (used by Playwright's webServer)
param([switch]$Run, [switch]$Demo, [switch]$SkipBuild, [switch]$SkipTests)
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
if ($Run) {
  Set-Location (Join-Path $root 'out/app')
  if ($Demo) { $env:Demo__Enabled = 'true' }
  & dotnet GeoAssets.Api.dll --urls http://localhost:5000
}
