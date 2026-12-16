# GeoAssets — Decisions for the Business Owner (end of Phase 05)

Date: 2026-12-16 · Test report: [test-report.md 1.0](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/05-testing/test-report.md)
· Evidence per Feature: [feature-acceptance.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/05-testing/feature-acceptance.md)

All tests have been run and there are no open bugs. Please tick each item, or give your reason if you do not accept it.

## 1. Accept the Features (all tests passed; gate items 1–4 met)

- [ ] F-01 Sign-in and session — [#1](https://github.com/qaahmedgomaa/geoassets/issues/1)
- [ ] F-02 User management — [#2](https://github.com/qaahmedgomaa/geoassets/issues/2)
- [ ] F-03 Asset categories — [#3](https://github.com/qaahmedgomaa/geoassets/issues/3)
- [ ] F-04 Asset records — [#4](https://github.com/qaahmedgomaa/geoassets/issues/4)
- [ ] F-05 Asset photo — [#5](https://github.com/qaahmedgomaa/geoassets/issues/5)
- [ ] F-06 Nearby-asset warning — [#6](https://github.com/qaahmedgomaa/geoassets/issues/6)
- [ ] F-07 List, details, search, filters — [#7](https://github.com/qaahmedgomaa/geoassets/issues/7)
- [ ] F-08 Interactive map — [#8](https://github.com/qaahmedgomaa/geoassets/issues/8)
- [ ] F-09 Dashboard — [#9](https://github.com/qaahmedgomaa/geoassets/issues/9)
- [ ] F-10 Bilingual interface, Saudi context — [#10](https://github.com/qaahmedgomaa/geoassets/issues/10)

(F-11 is optional (Could) and deferred by decision D-75, so it is not part of this acceptance.)

## 2. Accept a test gap

- [ ] **Safari was not tested** because no Mac or iPhone was available. The app passed on Chrome 138, Edge 140 and
  Firefox 159. We will not claim Safari support in the release notes —
  [TC-70](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/05-testing/results/TC-70.md)

## 3. Approve visible design changes (from the visual review; the user accepted them, D-96)

Each issue has before/after screenshots and an impact analysis.

- [ ] DC-06 The asset numbers and names in the asset list look like links (blue, underlined) —
  [#78](https://github.com/qaahmedgomaa/geoassets/issues/78)
- [ ] DC-07 The character counter sits at the end of the line, away from error messages —
  [#79](https://github.com/qaahmedgomaa/geoassets/issues/79)
- [ ] DC-09 When a page offers only one action, its button is primary (filled); when the actions are equal alternatives, they use secondary buttons —
  [#81](https://github.com/qaahmedgomaa/geoassets/issues/81)

## 4. Accept the system

- [ ] I accept GeoAssets for release (test-strategy 9.1). Conditions written in the test report: tested on SQLite
  only — **Oracle is designed for, not yet tested** (T-34, after delivery); performance measured with server and
  browser on one machine; known issue KI-01 (2 harmless console messages from the map SDK, no visible effect).

## 5. Optional — proposals for later (not in scope; no change now)

- [ ] PRO-20 Keep the form data when the user switches the language
- [ ] PRO-21 Separate messages for "wrong image type" and "image too large"

Both are in [proposals.md](https://github.com/qaahmedgomaa/geoassets/blob/main/docs/01-business-analysis/proposals.md).
They came from the exploratory session and are rated Low.
