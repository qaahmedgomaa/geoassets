# Run the latest code for a manual check: builds the web app with Node 22 and starts the back end (one process, the
# API and the built app) on http://localhost:5000 with the data in src/GeoAssets.Api/data.
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\run-latest.ps1 [-Node <folder of node.exe>] [-Urls <url>]
# Node 22 is put first in PATH for this script's session only: npm and the build tools it starts (Vite) all use it.
# Nothing on the machine changes (no nvm use, no user or system PATH change). Stop the app with Ctrl+C.
param(
  [string]$Node = (Join-Path $env:LOCALAPPDATA ('nvm\v' + (Get-Content (Join-Path (Split-Path -Parent $PSScriptRoot) '.nvmrc')).Trim())),
  [string]$Urls = 'http://localhost:5000'
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path (Join-Path $Node 'node.exe'))) { throw "node.exe not found in '$Node'. Pass -Node <folder of Node 22>." }
$env:Path = "$Node;$env:Path"                                   # this session only
$version = (& node --version).TrimStart('v')
if ([version]$version -lt [version]'22.12.0') { throw "Node $version found first in PATH; 22.12 or newer is needed." }
Write-Host "Node $version from $Node"

Set-Location (Split-Path -Parent $PSScriptRoot)
if (-not (Test-Path 'node_modules')) { & npm ci; if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' } }
& npm run build --workspace web                                  # -> src/GeoAssets.Api/wwwroot
if ($LASTEXITCODE -ne 0) { throw 'Web build failed' }
Write-Host "Starting GeoAssets on $Urls (Ctrl+C to stop). In the browser: Ctrl+F5 once to load the new app."
& dotnet run --project src\GeoAssets.Api -- --urls $Urls
