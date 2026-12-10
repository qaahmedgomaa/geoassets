# GitHub labels for defect tracking

Create these labels once in the repository (**Issues → Labels → New label**), or with the GitHub CLI.
Meaning and triage rules: `docs/03-engineering/test-strategy.md` section 7.

| Label | Colour | Description |
|---|---|---|
| `bug` | `#d73a4a` | Defect |
| `needs-triage` | `#fbca04` | Severity / priority not set yet |
| `severity: critical` | `#b60205` | Security or data protection broken, data loss, core flow blocked |
| `severity: high` | `#d93f0b` | Must requirement or business rule wrong (workaround exists) |
| `severity: medium` | `#fbca04` | Affects use but not the result |
| `severity: low` | `#0e8a16` | Cosmetic or wording |
| `priority: P1` | `#5319e7` | Fix now (blocks release / testing) |
| `priority: P2` | `#1d76db` | Fix in this phase |
| `priority: P3` | `#c5def5` | Fix if time allows |
| `security` | `#000000` | Security-related (at least High until triaged) |

With the GitHub CLI (`gh`, not installed on the development machine on 2026-12-10):

```sh
gh label create "needs-triage" --color fbca04 --description "Severity / priority not set yet"
gh label create "severity: critical" --color b60205 --description "Security or data protection broken, data loss, core flow blocked"
gh label create "severity: high" --color d93f0b --description "Must requirement or business rule wrong (workaround exists)"
gh label create "severity: medium" --color fbca04 --description "Affects use but not the result"
gh label create "severity: low" --color 0e8a16 --description "Cosmetic or wording"
gh label create "priority: P1" --color 5319e7 --description "Fix now (blocks release / testing)"
gh label create "priority: P2" --color 1d76db --description "Fix in this phase"
gh label create "priority: P3" --color c5def5 --description "Fix if time allows"
gh label create "security" --color 000000 --description "Security-related (at least High until triaged)"
```
(`bug` exists by default in new GitHub repositories.)
