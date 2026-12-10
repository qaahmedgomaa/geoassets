# ADR-05 — Authentication, password hashing, sessions, CSRF and security headers

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 2 — Node.js / Fastify stack) |
| Serves | REQ-USR-01 … REQ-USR-05; BR-10, BR-12, BR-17, BR-18, BR-19, BR-22; NFR-07, NFR-08; DQ-06, DQ-07; DR-17 (E-02), E-04, E-08 |
| Related | ADR-01, ADR-02 (CSP for the map), ADR-06, ADR-09, TQ-03, TQ-05, TQ-06 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Django sessions, CSRF, PBKDF2, Django security middleware. |
| 2 | 2026-12-10 | Same behaviour on Node.js / Fastify (ADR-01 rev 2): official Fastify plugins for sessions, CSRF and headers; Node built-in `crypto.scrypt` for passwords. CSP now explicitly allows what the map needs (review note d). Brute-force note updated with the lockout-DoS risk (TQ-05, review note c). |
| 3 | 2026-12-10 | User review of technical-spec.md: **session store named** — custom Knex store in our own code (no extra package); **scrypt parameters corrected** — N=2^17, r=8 needs 128 MiB per hash, above Node's default `maxmem` (32 MiB), so `crypto.scrypt` would throw; changed to N=2^16, r=8, p=2 (OWASP equal-strength setting, 64 MiB) with `maxmem` 128 MiB set explicitly. CSRF token returned by login and `GET /api/auth/me` (technical-spec 3.1). |

## Context
- Login with username + password; no self-registration (BR-10). Two roles: Admin, Viewer.
- **Every** role check must be on the server (NFR-07, DR-17 / test T03).
- Usernames are case-insensitive; passwords are case-sensitive (BR-22). Password min 8 characters (data model 4.3).
- Deactivated users cannot log in (BR-19); an open session ends at the next server request and returns no data (DQ-06).
- Automatic session timeout: value and mechanism are decided here (DQ-07 / E-04).
- An Admin cannot change their own role or deactivate themselves (BR-17); at least one active Admin always (BR-18).

## Options — session mechanism

| Criterion | **A. Server-side sessions (`@fastify/session`, stored in SQLite) + HttpOnly cookie + CSRF token** | B. JWT access/refresh tokens in the browser | C. Encrypted cookie session (`@fastify/secure-session`, no server store) | D. External identity provider (SSO / OAuth) |
|---|---|---|---|---|
| Deactivation ends access at next request (DQ-06) | Yes: user re-loaded from DB on every request | Only after token expiry, unless a deny-list is added | Yes if the user is re-loaded, but logout cannot revoke a copied cookie | Depends on provider |
| Idle timeout | `rolling` cookie + store expiry | Must be built | Must be built (timestamp in cookie) | Provider-controlled |
| Logout really ends the session | Yes (row deleted) | No (token valid until expiry) | No | Yes |
| Licence / cost | Free (MIT) | Free libraries | Free (MIT) | Usually paid / out of scope |
| Risk | Low | Medium (token storage, XSS) | Low-medium | High for 2 days; no provider named |

## Options — password hashing

| Criterion | **A. Node built-in `crypto.scrypt`** | B. `argon2` package (Argon2id) | C. `bcrypt` / `bcryptjs` |
|---|---|---|---|
| OWASP status | Accepted (Password Storage Cheat Sheet); equal-strength settings include N=2^17/r=8/p=1 (128 MiB) and N=2^16/r=8/p=2 (64 MiB) | First choice | Accepted for legacy; 72-byte input limit |
| Dependency | None (part of Node.js) | Native module (prebuilt binaries) | Native or slow pure-JS |
| Licence | MIT (Node.js) | MIT | MIT |

## Decision
- **Sessions:** `@fastify/session` + `@fastify/cookie`, sessions stored in a `sessions` table in SQLite
  through a **custom Knex session store in our own code** (~40 lines, `src/server/plugins/session-store.js`) that
  implements the `@fastify/session` store interface `get` / `set` / `destroy`, plus `destroyByUser` (DQ-06) and
  `deleteExpired`. No extra package: existing stores either bypass Knex (not portable to PostgreSQL) or would need a
  maintenance and licence check for a few lines of code. The default in-memory store is not used (lost on restart,
  grows without limit). Details: technical-spec.md 2.2. Cookie: `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` when served over HTTPS (ADR-09).
  The session ID is **regenerated at login** (prevents session fixation) and the row is deleted at logout.
- **Idle timeout (DQ-07):** **30 minutes without any request** ends the session (`rolling: true`, cookie `maxAge` and
  store expiry 30 min, renewed on each request). The next request returns HTTP 401 and the front end shows SCR-01 with
  `MSG-05`. The value is one setting (`SESSION_IDLE_TIMEOUT_MINUTES`). Expired rows are removed at start-up and hourly.
- **CSRF:** `@fastify/csrf-protection` with the secret kept in the session. The front end gets the token from the
  login response and from `GET /api/auth/me` (rev 3; replaces a separate `GET /api/auth/csrf`) and sends it in the `x-csrf-token` header on every POST / PUT / PATCH / DELETE.
  Missing or wrong token → HTTP 403. `SameSite=Lax` is a second layer, not the only one.
- **Deactivation (DQ-06):** the user is loaded from the database on every request (one indexed read); an inactive user
  is treated as not logged in → session destroyed, HTTP 401, no data (`MSG-05`). Login of an inactive user → `MSG-04`.
- **Passwords:** Node built-in `crypto.scrypt` with **N=2^16, r=8, p=2** (OWASP equal-strength setting), 16-byte random
  salt, 64-byte key and **`maxmem` = 128 MiB set explicitly** (the default 32 MiB would make `crypto.scrypt` throw for
  N=2^17, r=8, and is too small for 64 MiB as well). Memory: 128 × N × r = **64 MiB per hash**; at most 4 hashes run at
  once on the libuv thread pool → **≤ 256 MiB peak** during simultaneous logins (rare for 50 users). Stored as `scrypt$N$r$p$salt$hash` so parameters can be raised later; compared
  with `crypto.timingSafeEqual`. Minimum length 8 (approved). No other password rules are added (they would be new
  business rules). Passwords are case-sensitive and never returned by the API or written to logs.
- **Usernames (BR-22 / E-08):** stored as entered **plus** a normalized key (`username_key` = trimmed,
  `toLowerCase()` after Unicode NFKC normalization) with a **unique index**. Create, edit and login compare the key,
  so "Admin" = "admin" = "ADMIN". Trimming spaces is subject to TQ-06. Portable to PostgreSQL (plain column + index).
- **Authorization:** one role field on the user (`ADMIN` / `VIEWER`). Every route declares its allowed roles in its
  route config; one `preHandler` hook checks them: anonymous → 401, wrong role → 403 (`MSG-17`). A route without a
  declared role list fails a start-up check (no route can be forgotten). BR-17 and BR-18 are checked in the service layer
  inside a database transaction (SQLite serializes writes, so two Admins deactivating each other cannot both succeed).
- **Role changes** take effect at the user's **next request** (the role is read from the database each time). See TQ-03.
- **Input validation:** every route has a Fastify JSON schema for body, query and params (unknown fields removed,
  types and lengths checked). Queries only through Knex with bound parameters (no string-built SQL).
- **Security headers:** `@fastify/helmet` (wraps `helmet`) — `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: same-origin`, `X-Frame-Options: DENY` / `frame-ancestors 'none'`, HSTS when HTTPS is on (ADR-09),
  and this **Content Security Policy**, built at start-up from the map settings (ADR-02):

  | Directive | Value | Why |
  |---|---|---|
  | `default-src` | `'self'` | Only our own files by default |
  | `script-src` | `'self'` | Vite build emits files only; no inline scripts, no `eval` |
  | `style-src` | `'self' 'unsafe-inline'` | **Map needs it:** Leaflet and markercluster write inline `style` (positions, sizes, cluster icons). Scripts stay strict, so the risk is low. |
  | `img-src` | `'self' data: blob:` + **tile host(s) of the configured provider** (`https://tile.openstreetmap.org`, or `https://static-map-tiles-api.arcgis.com` when `MAP_PROVIDER=esri`) | Tiles, Leaflet `data:` icons, image preview before upload |
  | `connect-src` | `'self'` (+ Esri host if the Esri plugin fetches service metadata) | API calls |
  | `font-src` | `'self'` | Self-hosted Noto fonts (ADR-07) |
  | `object-src` / `base-uri` / `form-action` / `frame-ancestors` | `'none'` / `'self'` / `'self'` / `'none'` | Standard hardening |

  The CSP applies to the production build served by Fastify. The Vite dev server is not covered (development only).
  An E2E smoke test fails if the browser reports a CSP violation on the map screens (ADR-08).
- **Output encoding:** React escapes text by default; `dangerouslySetInnerHTML` is not used. Leaflet popups are built
  from DOM nodes with `textContent`, not HTML strings, because asset names and notes are user input.
- **Brute-force protection:** not implemented until TQ-05 is answered (it changes what users experience). Proposed:
  count failures per **username + IP address**, not per username alone (see TQ-05 for the lockout-DoS risk).

## Reasons
- Meets DQ-06 and DQ-07 with maintained, official plugins; keeps tokens out of JavaScript; puts all checks on the server;
  password hashing needs no extra dependency.

## Consequences
- The front end sends the CSRF token with every change request (one place: the `fetch` wrapper).
- API tests (ADR-08) cover: the full permission matrix (every endpoint × anonymous / Viewer / Admin); login with other
  letter case; wrong-case password refused; inactive login refused; session ends after deactivation; idle timeout;
  missing CSRF token refused; session ID changes at login; BR-17; BR-18; security headers and CSP present.
- scrypt with N=2^16, r=8, p=2 uses 64 MiB and ~100–300 ms per hash (≤ 256 MiB peak with 4 at once); acceptable for
  50 users. A unit test hashes and verifies with the production parameters, so a wrong `maxmem` fails the build.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| @fastify/session | Server-side sessions | MIT |
| Session store (own code, Knex) | Stores sessions in the SQLite `sessions` table | — (project code) |
| @fastify/cookie | Cookies | MIT |
| @fastify/csrf-protection | CSRF tokens | MIT |
| @fastify/helmet (+ helmet) | Security headers, CSP | MIT |
| node:crypto `scrypt` | Password hashing | MIT (part of Node.js) |
| Fastify JSON schema validation (Ajv) | Input validation | MIT |
