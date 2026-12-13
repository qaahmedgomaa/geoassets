---
name: release
description: Use for the Release & Delivery phase of any project — release readiness checks, packaging, clean-environment verification, release notes, deliverables and the final project report.
---

# Release & Delivery

Goal: a complete, runnable, documented release that the receiver can install and use without help.

## Readiness (all must pass)
- System acceptance gate passed (qa-testing); all Must Features Done and accepted.
- CI green on the release commit; dependency audit has no high/critical issues; licences of all components listed.
- No secrets in the repository or package; configuration documented with an example file.

## Steps
1. Version the release (`vX.Y.Z`) and tag the commit.
2. Build the release package(s) as defined in the delivery ADR.
3. **Clean-environment check**: install and run the package on a fresh machine or CI runner; run the smoke tests.
4. Release notes: version, date, included Features, known issues and workarounds, setup steps, configuration,
   first-admin creation, backup and restore, supported browsers/platforms, licences and attributions.
5. Publish the release with the package and notes; record approval in `decisions-log.md`.

## Deliverables checklist
Runnable application · repository · all phase outputs · skills, instructions and workflows · tracker with closed
Features and bugs · test results and evidence · final report (experience, time spent per phase vs plan, challenges,
decisions, results, lessons and process improvements).
