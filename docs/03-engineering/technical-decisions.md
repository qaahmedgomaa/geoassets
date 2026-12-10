# GeoAssets — Technical Decisions (Phase 03, Step 1)

| Item | Value |
|---|---|
| Version | 0.7 |
| Date | 2026-12-10 |
| Inputs | `requirements.md` v1.3 (Approved) · `design.md` v1.4 (Complete — pending joint review) · `review-findings.md` · `prototype-test-report.md` · prototype · **new input: organization's existing stack (React, Node.js, Esri / ArcGIS)** · user review notes on v0.1 |
| Status | **Complete — pending joint review** (Business Owner reviews Phases 01–03 together). ADR-01 and ADR-02 reviewed by the user on 2026-12-10: accepted as written. |

**Why Phase 03 started before design.md is Approved:** Business Owner decision (voice message, 2026-12-10, 19:30),
recorded in `design.md` section 9 and in `CLAUDE.md`: Phases 01–03 are reviewed together before Phase 04.

## Change log
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | First proposal: Django + DRF + plain JS + SQLite; Leaflet + OSM; pytest + Playwright (Python). TQ-01 … TQ-07. |
| 0.2 | 2026-12-10 | **New input:** the organization's existing apps use React, Node.js and Esri / ArcGIS. Added decision criterion **"alignment with the organization's stack, skills and maintenance"**. ADR-01 re-evaluated → React (Vite) + Node.js LTS + Fastify + SQLite (Knex); Django kept in the comparison with the reason it is no longer chosen. ADR-02 compares ArcGIS Maps SDK vs Leaflet (+ esri-leaflet); default Leaflet with configurable tile provider; new **TQ-08**. ADR-05 … ADR-09 revised for Node.js with every library and licence named. Review notes applied: (a) boundary checked on the server only (ADR-03); (b) unit + API tests with full permission matrix are the gate, E2E is a smoke set (ADR-08); (c) lockout-DoS risk in TQ-05; (d) CSP allows what the map needs (ADR-02, ADR-05). TQ-01 replaced; TQ-02 … TQ-07 sent to the Business Owner. All ADRs: "Accepted (pending joint Business Owner review)". |
| 0.3 | 2026-12-10 | User reviewed ADR-01 and ADR-02: **accepted as written**. Added **TQ-09** (organization's Node framework, language and database — to confirm with the development team). |
| 0.4 | 2026-12-10 | Step 2 (technical-spec.md): added `@fastify/compress` (MIT) for gzip of the map data (NFR-06) and listed Fastify's built-in logger pino (MIT) in the licence table. No decision changed. |
| 0.5 | 2026-12-10 | User review of technical-spec.md: ADR-05 rev 3 (custom Knex session store named; scrypt N=2^16, r=8, p=2 with explicit `maxmem` 128 MiB); ADR-06 rev 3 (libvips LGPL note); licence table completed (session store, libvips review flag); new section 2a "Licence points for the joint review". |
| 0.6 | 2026-12-10 | Step 3: added **TQ-10** (plan length: Must scope ≈ 22.5 h ≈ 2.8 working days vs. the ~2-day target). |
| 0.7 | 2026-12-10 | User review of Step 3: TQ-10 kept **open for the manager** (2 days cover implementation **and** testing; recommendation: measure velocity after M0 + M1, then re-plan); new **TQ-11** (Arabic search normalization) for the Business Owner; autocannon (MIT) added for the load test; GitHub Issues for defects (test-strategy 7.2). |

---

## 1. Decisions

Decision criteria used in every ADR: fit to requirements, simplicity, licence/cost, effort for ~2 days, risk, and
**alignment with the organization's stack, skills and maintenance** (added in v0.2).

| ADR | Topic | Decision | Status | Main IDs served |
|---|---|---|---|---|
| [ADR-01](../decisions/ADR-01-architecture-and-tech-stack.md) | Architecture and tech stack | **React (Vite, no SSR) + Node.js current LTS + Fastify REST API + SQLite via Knex** (portable to PostgreSQL); one Node process. Django (rev 1) no longer chosen: second ecosystem for the organization to staff and maintain. | Accepted (pending joint BO review) | All REQs, NFR-05/06/07, DR-17 |
| [ADR-02](../decisions/ADR-02-map-library-and-base-map.md) | Map library and base map | **Leaflet + Leaflet.markercluster** (used directly, no react-leaflet), **configurable tile provider**: OSM for dev/demo; **Esri basemaps by configuration** (esri-leaflet + static basemap tiles) if an ArcGIS key is available (TQ-08). ArcGIS Maps SDK compared, not chosen for now. Keyboard picking with centre crosshair. | Accepted (pending joint BO review) — default until TQ-08 | REQ-MAP-*, NFR-04, Q-11, DR-18 |
| [ADR-03](../decisions/ADR-03-saudi-arabia-boundary-check.md) | Saudi Arabia boundary check | **geoBoundaries SAU ADM0** (ODbL), checked **on the server only** with Turf; front end shows `MSG-06` from the API | Accepted (pending joint BO review) | BR-16, DR-13 |
| [ADR-04](../decisions/ADR-04-nearby-asset-check.md) | Nearby-asset check | **Server**: indexed bounding box + exact haversine (own code); HTTP 409 + "confirm" re-send for "Save anyway" | Accepted (pending joint BO review) | BR-07/08/09/21, REQ-MAP-06 |
| [ADR-05](../decisions/ADR-05-authentication-and-sessions.md) | Auth, sessions, CSRF, headers | **@fastify/session** (custom Knex store in SQLite), **@fastify/csrf-protection**, **@fastify/helmet** with a CSP that allows the map's inline styles and tile hosts, Node **scrypt** passwords (N=2^16, r=8, p=2, `maxmem` 128 MiB), **30-min idle timeout**, normalized unique username key, per-route roles | Accepted (pending joint BO review) | NFR-07, DQ-06, DQ-07, BR-17/18/19/22 |
| [ADR-06](../decisions/ADR-06-image-storage-and-validation.md) | Image storage and validation | **Files on disk**, authenticated routes; **@fastify/multipart** 5 MB limit; **sharp**: format by content, 40 MP limit, re-encode (**metadata removed**), thumbnail | Accepted (pending joint BO review) | BR-03, NFR-08 |
| [ADR-07](../decisions/ADR-07-i18n-and-rtl.md) | i18n and RTL | **react-i18next** with the **prototype catalog reused unchanged** (`{n}` placeholders); API returns message IDs; DD/MM/YYYY text date fields; Noto fonts self-hosted | Accepted (pending joint BO review) | NFR-02, NFR-04, DQ-01, DR-12 |
| [ADR-08](../decisions/ADR-08-testing-tools.md) | Testing tools | **Vitest** unit + API (`inject()`) with the **full permission matrix** = main gate; **Playwright Test** E2E **smoke set** (5 tests × 360/1366 px × AR/EN); rest manual in Phase 05; ESLint; GitHub Actions | Accepted (pending joint BO review) | DR-17, Phase 04/05 gates |
| [ADR-09](../decisions/ADR-09-run-and-delivery.md) | Run and delivery | **Local run with Node.js LTS**: `npm ci` → `npm run setup` → `npm run build` → `npm start`; container file (Docker Engine / Podman) optional; **not** Docker Desktop | Accepted (pending joint BO review) | Phase 06, NFR-07 |

Each ADR contains the option comparison table, decision, reasons, consequences, revision history and its own
library/licence table.

---

## 2. Licences and costs of everything chosen

| Component | Use | Licence | Cost |
|---|---|---|---|
| Node.js (current LTS) | Runtime | MIT | Free |
| npm CLI | Install, scripts | Artistic-2.0 | Free |
| Fastify | HTTP server, routing, JSON schema validation (Ajv, MIT) | MIT | Free |
| @fastify/static | Serve built front end | MIT | Free |
| @fastify/session, @fastify/cookie | Server-side sessions | MIT | Free |
| Session store (own code on Knex) | Sessions in the SQLite `sessions` table (technical-spec 2.2) | — (project code) | Free |
| @fastify/csrf-protection | CSRF tokens | MIT | Free |
| @fastify/helmet (helmet) | Security headers, CSP | MIT | Free |
| @fastify/multipart | Image upload with limits | MIT | Free |
| @fastify/compress | gzip of API responses (map data, NFR-06) | MIT | Free |
| pino (built into Fastify) | Logging | MIT | Free |
| node:crypto `scrypt` | Password hashing | MIT (part of Node.js) | Free |
| Knex | Query builder, migrations | MIT | Free |
| better-sqlite3 | SQLite driver | MIT | Free |
| SQLite | Database | Public domain | Free |
| sharp | Image validation, re-encode, thumbnails | Apache-2.0 | Free |
| libvips (in sharp's prebuilt binaries) | Image engine | **LGPL-3.0-or-later** (dynamically linked, unmodified) — **organization review, see 2a** | Free |
| @turf/boolean-point-in-polygon | Boundary check | MIT | Free |
| React, React DOM | UI | MIT | Free |
| React Router | Client routing | MIT | Free |
| Vite, @vitejs/plugin-react | Dev server, build | MIT | Free |
| i18next, react-i18next | Translations | MIT | Free |
| Leaflet 1.x | Map | BSD-2-Clause | Free |
| Leaflet.markercluster | Marker grouping | MIT | Free |
| esri-leaflet, esri-leaflet-static-basemap-tile | Esri basemaps in Leaflet (only when `MAP_PROVIDER=esri`) | Apache-2.0 | Free (the tile service itself: see below) |
| OpenStreetMap tiles | Base map (dev / demo / pilot) | Data ODbL; tile usage policy (no SLA, attribution required) | Free; production provider = TQ-04 / TQ-08 |
| ArcGIS Location Platform basemaps (optional) | Base map if TQ-08 = yes | Esri terms of use; API key | Free monthly allowance, then pay-as-you-go (or covered by an org agreement) |
| geoBoundaries SAU ADM0 | Boundary polygon | ODbL 1.0 (© OpenStreetMap contributors) | Free; attribution required |
| Noto Sans Arabic, Noto Sans | Fonts | SIL OFL 1.1 | Free |
| Vitest, @vitest/coverage-v8 | Unit + API tests, coverage | MIT | Free |
| @playwright/test | E2E smoke tests | Apache-2.0 | Free |
| ESLint, eslint-plugin-react-hooks | Lint | MIT | Free |
| concurrently (dev only) | Run API + Vite together | MIT | Free |
| autocannon (dev only) | Load test: 50 concurrent users on list / map / dashboard APIs (TC-74) | MIT | Free |
| GitHub Issues | Defect tracking (issue template + severity / priority labels) | Service terms | Free on the repository's plan |
| GitHub Actions | CI | Service terms | Free minutes on the repository's plan |
| Docker Engine / Podman (optional) | Container run on a server | Apache-2.0 | Free (Docker **Desktop** not used: paid for government entities) |

**Considered and not used:** ArcGIS Maps SDK for JavaScript (Esri proprietary terms, needs account/key — see ADR-02);
react-leaflet (Hippocratic License 2.1, not OSI-approved); Django / DRF / Python packages (ADR-01 rev 1).

Checked at the source on 2026-12-10: Node.js release status (nodejs.org), ArcGIS Maps SDK licensing and Location
Platform pricing (developers.arcgis.com, esri.com), esri-leaflet static basemap tiles (developers.arcgis.com),
OSM tile usage policy, geoBoundaries SAU licence, Docker Desktop licence terms. The other licences are the well-known
licences of these projects; they are re-checked when versions are pinned in Step 3 / Phase 04 (`package-lock.json`).

---

### 2a. Licence points for the joint review

| # | Component | Point | Proposed handling |
|---|---|---|---|
| L-01 | libvips in sharp's prebuilt binaries | **LGPL-3.0-or-later** (copyleft for the library itself). Used unmodified and dynamically linked, which LGPL allows; the organization may still need to review LGPL components under its policy. | Keep sharp; list it in release notes. If LGPL is not accepted: Jimp (MIT) for re-encoding (ADR-06 fallback). |
| L-02 | OpenStreetMap tiles | Usage policy, no SLA, attribution | Dev/demo only; production provider via TQ-04 / TQ-08 |
| L-03 | Esri basemaps (if TQ-08 = yes) | Esri terms of use; pay-as-you-go after the free allowance | Organization accepts the terms and owns the key |
| L-04 | geoBoundaries SAU ADM0 | ODbL 1.0: attribution, share-alike for the data | Attribution in the app ("About / data sources") and in the data README; the file is used unchanged |

---

## 3. Phase 02 inputs — how each is handled

| Input | Source | Handled by |
|---|---|---|
| E-01 Real Saudi Arabia boundary | DR-13 (T13), BR-16 | ADR-03 (server only) |
| E-02 Server-side permissions + API tests | DR-17 (T03), NFR-07 | ADR-01, ADR-05, ADR-08 (full permission matrix) |
| E-03 Keyboard location picking | DR-18 (T29), NFR-09 | ADR-02 |
| E-04 Session timeout | DQ-07 | ADR-05 (30 minutes idle) |
| E-05 Map service and technology | Q-11, NFR-10 | ADR-02 (+ TQ-04, TQ-08) |
| E-06 Font | design.md 5.3 | ADR-07 (Noto Sans Arabic + Noto Sans) |
| E-07 Date fields DD/MM/YYYY | DR-12, design.md 5.6b | ADR-07 |
| E-08 Username letter case | DQ-10, BR-22 | ADR-05 (normalized unique key) |
| Session end on deactivation | DQ-06 | ADR-05 |

---

## 4. Technical questions (TQ)

No business rule was changed. Where a technical choice touches a rule or needs a decision outside engineering,
it is a question with a proposed default. TQ-01 and TQ-09 are for the user; TQ-10 is for the manager; TQ-02 … TQ-07 were sent to the Business Owner on 2026-12-10; work continues
with the proposed default until an answer arrives.

| ID | Topic | Question | Why it matters | Proposed default | Answer | Status |
|---|---|---|---|---|---|---|
| TQ-01 | Environment | **Install Node.js current LTS** (the machine has Node 16, end of life). | ADR-01 needs a supported Node.js LTS; nothing can be built or tested on an end-of-life runtime | Install the current LTS line from nodejs.org (v26 "Lithium" is Active LTS on 2026-12-10) and pin it in `.nvmrc` / `engines`. *Note 2026-12-10: in this session `node -v` returned v22.21.1 (installed via nvm for Windows) — Maintenance LTS, supported but not the current line. Please confirm which Node is used on the machine.* | | Open — **user** |
| TQ-02 | Boundary (BR-16) | Are there assets **offshore or on piers / islands**, or very close to the coastline or a land border? The chosen polygon follows the official boundary; we do not add a tolerance zone. | A tolerance would accept points in neighbour countries; none would refuse some edge cases | Use the boundary as is, no tolerance; verify with the test points in ADR-03 | | Sent — default applied until answered |
| TQ-03 | Role change (REQ-USR-04 AC1) | A role change takes effect at the user's **next request** (immediately), not only at the next login. Is that acceptable? | AC1 says "at their next login"; immediate effect is stricter and safer (a removed Admin loses rights at once) | Accept: takes effect at the next request | | Sent — default applied until answered |
| TQ-04 | Base map (Q-11) | OpenStreetMap public tiles are free but have **no SLA** and may block access without notice. Which tile provider for **production**? | Availability and possible cost | OSM tiles for development, demo and pilot; the organization chooses a production provider before go-live (setting only, no code change). Linked to TQ-08 (Esri). | | Sent — default applied until answered |
| TQ-05 | Login security | Add **brute-force protection**? First proposal: after 5 failed logins for the same username within 15 minutes, refuse further attempts for 15 minutes with the same generic message (MSG-03). **Risk added in v0.2 — lockout DoS:** if the lock is per username only, **anyone can lock out a real Admin** (e.g. on purpose before an urgent task) just by typing wrong passwords for "admin"; with few Admins (BR-18) this can block all administration. **Revised proposal:** count failures per **username + IP address** (5 failures / 15 min → that username is locked **from that IP** for 15 min); other IPs are not affected; same generic MSG-03. | OWASP basics vs. availability for real Admins; not in the requirements, and it changes what users experience | **Not implemented until confirmed.** If confirmed: lock by username + IP as above. Behind a reverse proxy, the real client IP must come from the trusted proxy header (ADR-09). | | Sent — default applied until answered (default = not implemented) |
| TQ-06 | Usernames | Remove **spaces before/after** a username on create, edit and login? (The prototype already does; test R8 logged in with "␣␣admin␣␣".) | Same identity question as BR-22; not written in any rule | Yes, trim on create, edit and login | | Sent — default applied until answered |
| TQ-07 | Hosting / data | Where will the production system be **hosted**, and who provides **HTTPS**? User names are personal data (Saudi PDPL). | Data location, HTTPS, cost | Delivered to run on the organization's own server in Saudi Arabia, behind its HTTPS proxy (same as its other Node apps); no cloud service chosen by the project | | Sent — default applied until answered |
| TQ-08 | Base map (Q-11, ADR-02) | **Is an ArcGIS account / API key available for this project?** (ArcGIS Location Platform key with the "Static basemap tiles" privilege, restricted to the app's domain — or the organization's own ArcGIS basemap service URL.) | The organization uses Esri; Esri basemaps would match its other apps, but need an account, key and acceptance of Esri terms (possible pay-as-you-go cost after the free allowance) | **Until answered:** Leaflet with a configurable tile provider, **OSM for dev/demo**; the Esri basemap is switched on by configuration (`MAP_PROVIDER=esri` + key) with no code change | | **Open — Business Owner (new)** |
| TQ-09 | Stack details (ADR-01) | **Which Node framework (Express / Fastify / NestJS), language (JavaScript / TypeScript) and database do the organization's existing apps use?** | ADR-01 aligns with the organization's stack; these details were not given. Matching them makes maintenance easier | **Until answered:** Fastify, JavaScript, SQLite via Knex, as in ADR-01. If the answer differs, the change is made at task **T-01** (project setup) and recorded as an **ADR-01 revision**; API, data model and rules in the technical spec do not change. | | Open — **user** (confirm with the development team) |
| TQ-10 | Plan length (`tasks.md`) | The Must scope is estimated at **≈ 23 h ≈ 2.9 working days** (AI-assisted) **for implementation alone**. In his **first voice message** the manager said the **2 days cover implementation and testing**, so the real gap is **larger than 0.9 day**: Phase 05 testing must fit in the same 2 days. How should scope or time be adjusted? | All REQs except one AC are Must (approved), so only non-functional extras can be cut without the Business Owner | **No default — manager decides.** Recommendation: **start with the full plan, measure actual velocity after M0 + M1** (T-01 … T-10, planned 8.5 h), then **re-plan with the cut list** in `tasks.md` and agree the scope with the manager. | | Open — **manager** |
| TQ-11 | Arabic search (REQ-AST-08) | Should search **ignore Arabic letter variants** (أ / إ / آ / ا, ة / ه, ى / ي) **and diacritics**? Example: an asset named "أشجار" is **not** found by "اشجار" with plain matching. | REQ-AST-08 says partial and case-insensitive, which does not cover Arabic spelling variants; field staff type without hamza or diacritics | **Yes** — normalize these variants for **search only**; stored names are shown unchanged (technical-spec 2.4, 3.5; unit test TC-89). Category uniqueness (BR-15) is not affected | | Sent — default applied until answered (**new**) |

---

## 5. Quality checklist (Step 1, v0.2)

| Check | Result |
|---|---|
| Every Phase 02 "input for Phase 03" item (DR-13, DR-17, DR-18, DQ-07) is handled by an ADR | ✅ ADR-03, ADR-01/05/08, ADR-02, ADR-05 (section 3) |
| Every role restriction enforced in the API, not only in the UI | ✅ ADR-05 (roles declared per route, start-up check, BR-17/18 in transactions), ADR-08 (full permission matrix incl. deactivated user) |
| Boundary enforced on the server only (review note a) | ✅ ADR-03 — front end shows `MSG-06` from the API |
| CSP allows what the map needs (review note d) | ✅ ADR-05 CSP table: `style-src 'unsafe-inline'`, tile hosts from config, `data:` images; ADR-02 consequence |
| Licences and costs stated and acceptable | ✅ Section 2 — all libraries free and named with licence; Esri basemaps optional and decided by TQ-08; LGPL libvips noted |
| Alignment with the organization's stack (new criterion) | ✅ Criterion in every comparison; React + Node.js chosen; Esri basemaps possible by configuration |
| Fits about 2 working days; nothing over-engineered | ✅ One Node process, SQLite, no SSR, no state library, no spatial database, E2E limited to a smoke set |
| No business rule changed or invented | ✅ Open points raised as TQ-02 … TQ-08 instead; brute-force protection not implemented until TQ-05 is confirmed |
| Each decision has at least 2 options compared | ✅ 3–5 options per ADR |

---

## 6. What to review now
1. **ADR-01** (stack) and **ADR-02** (map + tiles) — the user reviews these before Step 2.
2. **TQ-01** — install Node.js current LTS (and confirm which Node the machine uses).
3. **TQ-08** — send to the Business Owner with TQ-02 … TQ-07.
4. **TQ-09** — confirm framework, language and database with the development team.
5. **TQ-10** — manager decides plan length / scope. **TQ-11** — send to the Business Owner.
6. Joint review: start with [`docs/REVIEW-GUIDE.md`](../REVIEW-GUIDE.md).

After review: Step 2 (`technical-spec.md`).
