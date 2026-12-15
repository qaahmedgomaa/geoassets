#!/usr/bin/env bash
# Build, test and publish GeoAssets (ADR-09). Usage: scripts/build.sh [--run] [--demo] [--skip-build] [--skip-tests]
#   --run         start the published app on http://localhost:5000 after building
#   --demo        with --run: demo mode (first start on an empty database loads the demo data; localhost only)
#   --skip-build  only start the already published app (used by Playwright's webServer)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUN=0; DEMO=0; SKIP_BUILD=0; SKIP_TESTS=0
for a in "$@"; do case "$a" in
  --run) RUN=1 ;; --demo) DEMO=1 ;; --skip-build) SKIP_BUILD=1 ;; --skip-tests) SKIP_TESTS=1 ;;
  *) echo "Unknown option: $a" >&2; exit 2 ;; esac; done
cd "$ROOT"
if [ "$SKIP_BUILD" -eq 0 ]; then
  npm ci
  npm run lint --workspace web
  npm run typecheck --workspace web
  [ "$SKIP_TESTS" -eq 1 ] || npm test --workspace web
  npm run build --workspace web                    # -> src/GeoAssets.Api/wwwroot
  dotnet restore GeoAssets.sln
  dotnet format GeoAssets.sln --verify-no-changes --no-restore
  dotnet build GeoAssets.sln -c Release --no-restore
  [ "$SKIP_TESTS" -eq 1 ] || dotnet test GeoAssets.sln -c Release --no-build --collect:"XPlat Code Coverage" --results-directory out/test-results
  dotnet publish src/GeoAssets.Api/GeoAssets.Api.csproj -c Release --no-restore -o out/app
fi
if [ "$RUN" -eq 1 ]; then
  cd out/app
  [ "$DEMO" -eq 0 ] || export Demo__Enabled=true
  exec dotnet GeoAssets.Api.dll --urls http://localhost:5000
fi
