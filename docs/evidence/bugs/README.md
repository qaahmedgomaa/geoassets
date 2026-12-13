# Bug evidence

Screenshots and other evidence for bugs filed in GitHub Issues (user's requirement, `docs/decisions-log.md` D-78).

- One folder per bug: `docs/evidence/bugs/BUG-NN/` (the bug's `BUG-NN` ID, not the issue number).
- PNG files with clear names in step order, e.g. `01-form-filled-360-ar.png`, `02-actual-error-msg.png`,
  `retest-01-fixed.png`.
- Embed them in the issue body (and in retest comments) with a **permalink** so they render and never break:
  `![Actual error](https://github.com/qaahmedgomaa/geoassets/blob/<commit-sha>/docs/evidence/bugs/BUG-NN/02-actual-error-msg.png?raw=true)`
- API bugs: paste the request and the response (status, body) in the issue; no file needed.
- Never include passwords, session cookies, CSRF tokens or API keys.
- Failing E2E tests already produce a screenshot and a trace (Playwright `screenshot: 'only-on-failure'`,
  `trace: 'retain-on-failure'`, test-strategy section 11); copy the screenshot here when filing the bug.
