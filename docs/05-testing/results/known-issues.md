# Known issues and accepted console messages (input to the T-40 test report)

Each item goes into the test report and the release notes (test-strategy 9.1 item 4) with severity, workaround and
planned fix. Accepted items are listed here so a tester does not file them again.

## Accepted console errors

| # | Where | Console message | Effect | Reason accepted | Source | Planned fix |
|---|---|---|---|---|---|---|
| KI-01 | Map pages (SCR-04 map, SCR-05 small map, SCR-06 picker), from the ArcGIS SDK (`ArcGisAssetMap` chunk and `GridShader`) | 2 × `Refused to apply inline style because it violates the following Content Security Policy directive: "style-src 'self'"` | **None visible** — the map, markers, clusters, legend and popup work (TC-75, TC-81a, retests) | The CSP stays strict: no `'unsafe-inline'` for styles; the only CSP exception is `'wasm-unsafe-eval'` (D-81). The two blocked inline `style` attributes were found and accepted in the T-20 check | D-81; ADR-02 E11 (T-20, 2026-12-13); TC-29; user confirmation 2026-12-16 (TC-74 run, Chrome 138) | None. Re-check when the ArcGIS SDK is upgraded |

Automated guard: `tests/e2e/specs/map-check.spec.ts` allows exactly these known blocks (`style-src-attr`, and the
eval probe `script-src`) and fails on any other CSP violation; the smoke test fails on any console error on the login
route (test-strategy 10.3). Severity: not a defect (accepted by the user).
