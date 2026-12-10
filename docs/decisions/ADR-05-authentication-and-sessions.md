# ADR-05 — Authentication, password hashing, sessions, CSRF and security headers

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 4 — ASP.NET Core stack, ADR-01 rev 3) |
| Serves | REQ-USR-01 … REQ-USR-05; BR-10, BR-12, BR-17, BR-18, BR-19, BR-22; NFR-07, NFR-08; DQ-06, DQ-07; DR-17 (E-02), E-04, E-08 |
| Related | ADR-01, ADR-02 (CSP for the map), ADR-06, ADR-08, ADR-09, TQ-03, TQ-05, TQ-06 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Django sessions, CSRF, PBKDF2, Django security middleware. |
| 2 | 2026-12-10 | Node.js / Fastify: official plugins for sessions, CSRF, headers; `crypto.scrypt`. CSP allows what the map needs (review note d). Lockout-DoS note (TQ-05, review note c). |
| 3 | 2026-12-10 | Custom Knex session store named; scrypt N=2^16, r=8, p=2 with `maxmem` 128 MiB; CSRF token returned by login and `GET /api/auth/me`. |
| 4 | 2026-12-10 | **ASP.NET Core stack (ADR-01 rev 3).** Built-in **cookie authentication with a server-side ticket store** (EF Core `Sessions` table), user re-checked on every request, 30-minute idle check on the server; built-in **antiforgery** (header `X-CSRF-TOKEN`); **ASP.NET Core Identity `PasswordHasher`** (PBKDF2-HMAC-SHA512, 210,000 iterations); own small security-headers middleware with the same CSP. **Why not the organization's 7-day JWT** added. Behaviour, rules and API unchanged. |

## Context
- Login with username + password; no self-registration (BR-10). Two roles: Admin, Viewer.
- **Every** role check must be on the server (NFR-07, DR-17 / test T03).
- Usernames case-insensitive, passwords case-sensitive (BR-22). Password min 8 characters (data model 4.3).
- Deactivated users cannot log in (BR-19); **an open session ends at the next server request and returns no data (DQ-06)**.
- **Automatic logout after 30 minutes without activity (DQ-07 / E-04).**
- An Admin cannot change their own role or deactivate themselves (BR-17); at least one active Admin always (BR-18).
- The organization's apps use **JWT with 7-day tokens** (TQ-09 answer).

## Options — session mechanism

| Criterion | **A. ASP.NET Core cookie authentication + server-side ticket store (EF Core `Sessions` table) + antiforgery** | B. JWT bearer, 7-day tokens (organization's pattern) | C. JWT, short access token + refresh token + deny-list | D. Cookie authentication without a server store (whole ticket in the cookie) |
|---|---|---|---|---|
| Deactivation ends access at the next request (DQ-06) | **Yes**: user re-loaded on every request; all their session rows deleted | **No**: a token stays valid up to 7 days unless every request checks the database (then it is a session) | Only after the access token expires (minutes), or with a deny-list lookup per request | Yes if the user is re-loaded each request, but a copied cookie stays usable until it expires |
| 30-minute idle timeout (DQ-07) | **Yes**: `LastSeenUtc` checked and updated on the server | **No**: a JWT has a fixed expiry, not an idle one | Partly: needs refresh logic and server state | Only with a timestamp in the cookie and re-issue on each request |
| Logout really ends the session | **Yes** (row deleted) | No (token valid until expiry) | Only with a deny-list | No |
| Token exposed to JavaScript (XSS) | No (`HttpOnly` cookie) | Yes if kept in `localStorage` (usual for SPAs) | Same | No |
| CSRF protection needed | Yes (antiforgery, built in) | No (bearer header) | No | Yes |
| Alignment with the organization | Medium: standard ASP.NET Core feature, not their JWT pattern | **High** | Medium | Medium |
| Licence / effort | Built in (MIT); ~60 lines for the ticket store and events | Built in | Most code | Built in |

### Why not the organization's 7-day JWT (option B)
Two approved rules cannot be met with a stateless 7-day token:
1. **DQ-06 — deactivation ends access at the next request.** A JWT stays valid until it expires (up to 7 days). To
   refuse it earlier, the server must look up the user or a deny-list **on every request** — which is server-side
   session state anyway, with more moving parts.
2. **DQ-07 — logout after 30 minutes without activity.** A JWT has a fixed lifetime from issue, not an idle timer.
   Making it "idle" needs a short token plus refresh tokens and server state for revocation.
Also: logout cannot revoke a JWT, and a token in `localStorage` can be read by any injected script.
Cookie sessions meet both rules with built-in ASP.NET Core features. **If the organization requires JWT** (e.g. a
shared gateway), that needs a new ADR and either a change to DQ-06 / DQ-07 by the Business Owner or option C with a
per-request check.

## Options — password hashing (.NET)

| Criterion | **A. ASP.NET Core Identity `PasswordHasher<TUser>` (PBKDF2-HMAC-SHA512), iterations set to 210,000** | B. Argon2id (Konscious.Security.Cryptography) | C. BCrypt.Net-Next |
|---|---|---|---|
| OWASP status | Accepted: PBKDF2-HMAC-SHA512 with **210,000** iterations (Password Storage Cheat Sheet) | First choice | Accepted for legacy; 72-byte limit |
| Dependency | `Microsoft.Extensions.Identity.Core` (Microsoft, ASP.NET Core family) — no native code | Third-party, pure C# | Third-party |
| Memory per hash | Negligible (no 64 MiB per hash as with scrypt; no `maxmem` issue) | 64 MiB+ (tunable) | Small |
| Upgrade path | Iteration count stored in the hash; `VerifyHashedPassword` returns `SuccessRehashNeeded` when settings are raised | Own format | Cost in hash |
| Alignment | **High** (standard in ASP.NET Core apps) | Low | Medium |
| Licence | MIT | MIT | MIT |

## Decision

### Sessions — cookie authentication with a server-side ticket store
- **Cookie authentication** (`AddAuthentication().AddCookie(...)`, built in). Cookie `ga_sid`: `HttpOnly`,
  `SameSite=Lax`, `Path=/`, `SecurePolicy = Always` when HTTPS is on (ADR-09). Session cookie (not persistent).
- **`SessionStore` = `DbTicketStore`** (our own ~40 lines, implements `ITicketStore`): the cookie holds only a random
  session key (protected by ASP.NET Core Data Protection); the authentication ticket is stored in the **`Sessions`**
  table (technical-spec 2.2). `StoreAsync` / `RenewAsync` / `RetrieveAsync` / `RemoveAsync`, plus
  `RemoveByUserAsync(userId)` (DQ-06) and `DeleteExpiredAsync()` (start-up and hourly, `BackgroundService`).
  *Why a store:* without it the whole ticket lives in the cookie and logout or deactivation cannot revoke it.
- **Login:** the old session row (if any) is removed, `SignInAsync` creates a **new** session key (no fixation).
- **Every request — `OnValidatePrincipal`:** loads the user by ID (`Id, Role, IsActive, FullName, Username`).
  Not found or inactive → `RejectPrincipal()` + session row deleted → 401 (DQ-06). Role taken **from the database**
  (TQ-03). **Idle check:** if `now − LastSeenUtc` > 30 minutes → reject + delete → 401 `MSG-05`; otherwise
  `LastSeenUtc = now` (one indexed update; 50 users).
  *Why not only `SlidingExpiration`:* ASP.NET Core renews a sliding cookie only after **half** of its lifetime has
  passed, so a 30-minute sliding cookie would log users out after 15–30 minutes of inactivity. The server-side
  `LastSeenUtc` check gives exactly 30 minutes. The cookie's own `ExpireTimeSpan` (8 h, sliding) is only an outer limit.
- **API behaviour instead of redirects:** `OnRedirectToLogin` → **401** envelope; `OnRedirectToAccessDenied` → **403**
  `MSG-17` envelope (the defaults would redirect to HTML pages).
- **Data Protection keys** (they protect the cookie) are persisted to `DataDir/keys` and, on Windows, encrypted with
  DPAPI, so sessions survive restarts and IIS app-pool recycles. The keys folder is never committed.
- **Idle timeout value** is one setting (`Session:IdleTimeoutMinutes`, default 30).

### CSRF — built-in antiforgery
- `AddAntiforgery(o => o.HeaderName = "X-CSRF-TOKEN")`; a global `AutoValidateAntiforgeryToken` filter checks every
  POST / PUT / PATCH / DELETE; `POST /api/auth/login` is marked `[IgnoreAntiforgeryToken]` (protected by the Origin
  check below). Missing or wrong token → **403** `csrf` envelope.
- The token is returned in the body of the login response and of `GET /api/auth/me` (technical-spec 3.1).
  Antiforgery tokens are bound to the signed-in user, so the login response creates its token **after** sign-in for the
  new principal. `SameSite=Lax` is a second layer, not the only one.
- **Origin check** (own middleware): on unsafe methods, including login, a present `Origin` header must equal the app's
  origin; JSON bodies require `Content-Type: application/json`. No CORS policy is registered.

### Passwords
- **`PasswordHasher<User>`** with `PasswordHasherOptions.IterationCount = 210_000` (format V3: PBKDF2-HMAC-SHA512,
  128-bit salt, 256-bit subkey; iteration count stored in the hash). The library default (100,000) is below the current
  OWASP value, so it is set explicitly; a unit test checks the stored iteration count.
- Verification is constant-time (built in). `SuccessRehashNeeded` → hash re-saved with the current settings.
- Unknown usernames are verified against a fixed dummy hash, so the response time does not reveal which usernames exist.
- Min length 8 (approved), max 128 (technical, P-05); case-sensitive, never trimmed, never returned or logged.
  No other password rules (they would be new business rules).
- Time per hash about 100–200 ms (measured in Phase 05); no special memory need.

### Usernames (BR-22 / E-08)
Stored as entered **plus** `UsernameKey` = trimmed (TQ-06), Unicode **NFKC** normalized (`string.Normalize`), then
`ToLowerInvariant()`, with a **unique index**. Create, edit and login compare the key ("Admin" = "admin" = "ADMIN").
Portable to Oracle (plain column + index, no collation settings).

### Authorization
- One role per user (`ADMIN` / `VIEWER`). Each controller action declares its roles with `[Authorize(Roles = ...)]` or
  `[AllowAnonymous]`; the **fallback policy requires an authenticated user**, so a forgotten attribute is never public.
- **Start-up check:** the app enumerates all endpoints (`EndpointDataSource`) and **refuses to start** if an endpoint
  has neither role metadata nor `[AllowAnonymous]` (TC-21).
- BR-17 / BR-18 checks run in the service layer **inside one database transaction**; SQLite write transactions take the
  write lock at `BEGIN` (Microsoft.Data.Sqlite opens non-deferred transactions — confirmed by TC-32 in T-07), so two
  Admins deactivating each other cannot both succeed.
- Role changes take effect at the user's **next request** (TQ-03).

### Input validation
- Request DTOs are C# records; System.Text.Json with `UnmappedMemberHandling = Disallow` → unknown fields refused
  (no mass assignment; `assetNumber` / `registrationDate` cannot be sent).
- Field rules (required, lengths in code points, enums) in our own validators that return the **message IDs** of the
  error envelope (technical-spec 3.1); `[ApiController]`'s default ProblemDetails response is replaced by the envelope.
- Database access only through EF Core LINQ or parameterized SQL; no string-built SQL.

### Security headers — own middleware (ASP.NET Core has no helmet)
`UseHsts()` when HTTPS is on (ADR-09); `SecurityHeadersMiddleware` (~30 lines) adds `X-Content-Type-Options: nosniff`,
`Referrer-Policy: same-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: geolocation=(self), camera=(), microphone=()`
and this **Content Security Policy**, built at start-up from the map settings (ADR-02) — unchanged from rev 2:

| Directive | Value | Why |
|---|---|---|
| `default-src` | `'self'` | Only our own files by default |
| `script-src` | `'self'` | Vite build emits files only; no inline scripts, no `eval` |
| `style-src` | `'self' 'unsafe-inline'` | **Map needs it:** Leaflet and markercluster write inline `style`. Scripts stay strict. |
| `img-src` | `'self' data: blob:` + **tile host(s) of the configured provider** (`https://tile.openstreetmap.org`, or `https://static-map-tiles-api.arcgis.com` when `Map:Provider = esri`) | Tiles, Leaflet `data:` icons, image preview before upload |
| `connect-src` | `'self'` (+ Esri host if the Esri plugin fetches service metadata) | API calls |
| `font-src` | `'self'` | Self-hosted Noto fonts (ADR-07) |
| `object-src` / `base-uri` / `form-action` / `frame-ancestors` | `'none'` / `'self'` / `'self'` / `'none'` | Standard hardening |

The CSP applies to the built app served by ASP.NET Core; the Vite dev server is development only. An E2E smoke test
fails on a CSP violation on the map screens (ADR-08).

### Output encoding
React escapes text; `dangerouslySetInnerHTML` is not used; Leaflet popups use `textContent`.

### Brute-force protection
Not implemented until TQ-05 is answered. If confirmed: failures counted per **username + IP address** (lockout-DoS
risk, TQ-05), with the client IP from the trusted proxy (ADR-09). The built-in rate limiter
(`Microsoft.AspNetCore.RateLimiting`) can add a general per-IP limit on the login route.

## Reasons
- Meets DQ-06 and DQ-07 exactly, with features built into ASP.NET Core; keeps tokens out of JavaScript; all checks on
  the server; password hashing with the standard ASP.NET Core hasher and no memory concerns.

## Consequences
- The front end sends `X-CSRF-TOKEN` with every change request (one place: the `fetch` wrapper).
- Data Protection keys are part of the data folder backup; losing them logs everyone out (no data loss).
- API tests (ADR-08) cover: full permission matrix (every endpoint × anonymous / Viewer / Admin / deactivated); login
  with other letter case; wrong-case password refused; inactive login refused; session ends after deactivation; idle
  timeout at 30 min with a fake clock (`FakeTimeProvider`); missing CSRF token refused; session key changes at login;
  401 / 403 are JSON, not redirects; BR-17; BR-18; security headers and CSP present.
- Unlike the organization's other apps, GeoAssets uses cookies, not bearer tokens; this is stated in the Phase 06
  release notes.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| ASP.NET Core authentication (cookies), authorization, antiforgery, Data Protection, rate limiting | Sessions, roles, CSRF, cookie protection, optional login limit | MIT |
| `DbTicketStore` (own code, EF Core) | Server-side session store in the `Sessions` table | — (project code) |
| Microsoft.Extensions.Identity.Core (`PasswordHasher<T>` only; no Identity UI or Identity tables) | Password hashing | MIT |
| System.Text.Json | JSON, unknown-field refusal | MIT |
| `SecurityHeadersMiddleware`, `OriginCheckMiddleware` (own code) | Headers, CSP, Origin check | — (project code) |
