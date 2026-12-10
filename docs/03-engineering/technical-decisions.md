# GeoAssets — Technical Decisions (Phase 03, Step 1)

| Item | Value |
|---|---|
| Version | 0.1 |
| Date | 2026-12-10 |
| Inputs | `requirements.md` v1.3 (Approved) · `design.md` v1.4 (Complete — pending joint review) · `review-findings.md` · `prototype-test-report.md` · prototype |
| Status | **Draft — Step 1 for review** (Steps 2 and 3 follow after review) |

**Why Phase 03 started before design.md is Approved:** Business Owner decision (voice message, 2026-12-10, 19:30),
recorded in `design.md` section 9 and in `CLAUDE.md`: Phases 01–03 are reviewed together before Phase 04.

---

## 1. Decisions (all **Proposed**)

| ADR | Topic | Recommended option | Main IDs served |
|---|---|---|---|
| [ADR-01](../decisions/ADR-01-architecture-and-tech-stack.md) | Architecture and tech stack | **Django + Django REST Framework (JSON API) + plain JS front end from the prototype + SQLite**, one process | All REQs, NFR-05/06/07, DR-17 |
| [ADR-02](../decisions/ADR-02-map-library-and-base-map.md) | Map library and base map | **Leaflet + Leaflet.markercluster**, OpenStreetMap tiles with **configurable** tile URL; keyboard picking with centre crosshair + "Set location here" | REQ-MAP-*, NFR-04, Q-11, DR-18 |
| [ADR-03](../decisions/ADR-03-saudi-arabia-boundary-check.md) | Saudi Arabia boundary check | **geoBoundaries SAU ADM0** polygon (ODbL), checked **on the server** with Shapely | BR-16, DR-13 |
| [ADR-04](../decisions/ADR-04-nearby-asset-check.md) | Nearby-asset check | **Server**: indexed bounding box + exact haversine; HTTP 409 + "confirm" re-send for "Save anyway" | BR-07/08/09/21, REQ-MAP-06 |
| [ADR-05](../decisions/ADR-05-authentication-and-sessions.md) | Authentication and sessions | **Django server-side sessions**, CSRF, PBKDF2 (Django default), **30-minute idle timeout**, normalized unique username key | NFR-07, DQ-06, DQ-07, BR-17/18/19/22 |
| [ADR-06](../decisions/ADR-06-image-storage-and-validation.md) | Image storage and validation | **Files on disk**, served only to logged-in users; Pillow validation by content, **metadata removed**, thumbnail | BR-03, NFR-08 |
| [ADR-07](../decisions/ADR-07-i18n-and-rtl.md) | Internationalization and RTL | **Front-end JSON catalogs** (from prototype); API returns **message IDs**; DD/MM/YYYY text date fields; Noto fonts self-hosted | NFR-02, NFR-04, DQ-01, DR-12 |
| [ADR-08](../decisions/ADR-08-testing-tools.md) | Testing tools | **pytest + pytest-django** (unit + API, including a permission-matrix test) + **Playwright for Python** (E2E); GitHub Actions CI; Postman optional/manual | DR-17, Phase 04/05 gates |
| [ADR-09](../decisions/ADR-09-run-and-delivery.md) | Run and delivery | **Local run with Python** (setup + run scripts, Waitress); container file for Docker Engine/Podman as secondary; **not** Docker Desktop (paid for government) | Phase 06, NFR-07 |

Each ADR contains the option comparison table (fit, simplicity, licence/cost, effort for 2 days, risk), decision,
reasons and consequences.

---

## 2. Licences and costs of everything chosen

| Component | Use | Licence | Cost |
|---|---|---|---|
| Python 3.12+ | Runtime | PSF License | Free |
| Django (5.2 LTS) | Web framework, auth, sessions, ORM | BSD-3-Clause | Free |
| Django REST Framework | JSON API | BSD-3-Clause | Free |
| SQLite | Database | Public domain | Free |
| Shapely | Point-in-polygon (boundary) | BSD-3-Clause | Free |
| Pillow | Image validation, re-save, thumbnails | MIT-CMU (HPND) | Free |
| Waitress | App server (Windows + Linux) | ZPL 2.1 | Free |
| WhiteNoise | Static files | MIT | Free |
| Leaflet | Map | BSD-2-Clause | Free |
| Leaflet.markercluster | Marker grouping | MIT | Free |
| OpenStreetMap tiles | Base map (dev/demo/pilot) | Data ODbL; tile usage policy (no SLA, attribution required) | Free; production provider = TQ-04 |
| geoBoundaries SAU ADM0 | Boundary polygon | ODbL 1.0 (© OpenStreetMap contributors) | Free; attribution required |
| Noto Sans Arabic, Noto Sans | Fonts | SIL OFL 1.1 | Free |
| pytest, pytest-cov | Test runner, coverage | MIT | Free |
| pytest-django | Django test support | BSD-3-Clause | Free |
| Playwright, pytest-playwright | E2E browser tests | Apache-2.0 | Free |
| ruff | Lint | MIT | Free |
| GitHub Actions | CI | Service terms | Free minutes on the repository's plan |
| Docker Engine / Podman (optional) | Container run on a server | Apache-2.0 | Free (Docker **Desktop** is not used: paid for government entities) |

Checked at the source on 2026-12-10: OSM tile usage policy, geoBoundaries SAU licence, Docker Desktop licence terms.
The other licences are the well-known licences of these projects; they are re-checked when versions are pinned in Step 3.

---

## 3. Phase 02 inputs — how each is handled

| Input | Source | Handled by |
|---|---|---|
| E-01 Real Saudi Arabia boundary | DR-13 (T13), BR-16 | ADR-03 |
| E-02 Server-side permissions + API tests | DR-17 (T03), NFR-07 | ADR-01, ADR-05, ADR-08 |
| E-03 Keyboard location picking | DR-18 (T29), NFR-09 | ADR-02 |
| E-04 Session timeout | DQ-07 | ADR-05 (30 minutes idle) |
| E-05 Map service and technology | Q-11, NFR-10 | ADR-02 (+ TQ-04) |
| E-06 Font | design.md 5.3 | ADR-07 (Noto Sans Arabic + Noto Sans) |
| E-07 Date fields DD/MM/YYYY | DR-12, design.md 5.6b | ADR-07 |
| E-08 Username letter case | DQ-10, BR-22 | ADR-05 (normalized unique key) |
| Session end on deactivation | DQ-06 | ADR-05 |

---

## 4. Technical questions (TQ)

No business rule was changed. Where a technical choice touches a rule or needs a decision outside engineering,
it is a question with a proposed default.

| ID | Topic | Question | Why it matters | Proposed default | Answer | Status |
|---|---|---|---|---|---|---|
| TQ-01 | Environment | The development machine has **Node.js 16 (end of life), no Python and no Docker**. May we install **Python 3.12+** (and Playwright's Chromium for tests)? | ADR-01 needs Python; nothing can be built or tested without it | Install Python 3.12+ (free, from python.org); no Docker Desktop needed | | Open — **user** |
| TQ-02 | Boundary (BR-16) | Are there assets **offshore or on piers / islands**, or very close to the coastline or a land border? The chosen polygon follows the official boundary; we do not add a tolerance zone. | A tolerance would accept points in neighbour countries; none would refuse some edge cases | Use the boundary as is, no tolerance; verify with the test points in ADR-03 | | Open — Business Owner |
| TQ-03 | Role change (REQ-USR-04 AC1) | A role change takes effect at the user's **next request** (immediately), not only at the next login. Is that acceptable? | AC1 says "at their next login"; immediate effect is stricter and safer (a removed Admin loses rights at once) | Accept: takes effect at the next request | | Open — Business Owner |
| TQ-04 | Base map (Q-11) | OpenStreetMap public tiles are free but have **no SLA** and may block access without notice. Which tile provider for **production**? | Availability and possible cost | OSM tiles for development, demo and pilot; the organization chooses a production provider before go-live (setting only, no code change) | | Open — Business Owner |
| TQ-05 | Login security | Add **brute-force protection**? Proposed: after 5 failed logins for the same username within 15 minutes, further attempts for that username are refused for 15 minutes with the same generic message (MSG-03). | OWASP basics; not in the requirements, and it changes what users experience | Add it as proposed (no new message, so no hint about which usernames exist) | | Open — Business Owner |
| TQ-06 | Usernames | Remove **spaces before/after** a username on create, edit and login? (The prototype already does; test R8 logged in with "␣␣admin␣␣".) | Same identity question as BR-22; not written in any rule | Yes, trim on create, edit and login | | Open — Business Owner |
| TQ-07 | Hosting / data | Where will the production system be **hosted**, and who provides **HTTPS**? User names are personal data (Saudi PDPL). | Data location, HTTPS, cost | Delivered to run on the organization's own server in Saudi Arabia, behind its HTTPS proxy; no cloud service chosen by the project | | Open — Business Owner |

---

## 5. Quality checklist (Step 1)

| Check | Result |
|---|---|
| Every Phase 02 "input for Phase 03" item (DR-13, DR-17, DR-18, DQ-07) is handled by an ADR | ✅ ADR-03, ADR-01/05/08, ADR-02, ADR-05 (section 3) |
| Every role restriction enforced in the API, not only in the UI | ✅ ADR-05 (permission per endpoint, BR-17/18 in transactions), ADR-08 (permission-matrix test) — details in Step 2 |
| Licences and costs stated and acceptable | ✅ Section 2 — all free; two items depend on organization choices (TQ-04, TQ-07) |
| Fits about 2 working days; nothing over-engineered | ✅ One process, SQLite, no build step, no spatial database, no queues/containers required |
| No business rule changed or invented | ✅ Open points raised as TQ-02 … TQ-07 instead |
| Each decision has at least 2 options compared | ✅ 3–4 options per ADR |

---

## 6. What to review now
1. The nine ADRs, especially **ADR-01** (stack) and **ADR-02** (map + tiles).
2. **TQ-01** (install Python) — needed before Phase 04 can start.
3. TQ-02 … TQ-07 — to send to the Business Owner (or accept the proposed defaults).

After review: Step 2 (`technical-spec.md`).
