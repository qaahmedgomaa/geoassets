# ADR-05 — Authentication, password hashing, sessions and timeout

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | REQ-USR-01 … REQ-USR-05; BR-10, BR-12, BR-17, BR-18, BR-19, BR-22; NFR-07, NFR-08; DQ-06, DQ-07; DR-17 (E-02), E-04, E-08 |
| Related | ADR-01, TQ-03, TQ-05, TQ-06 |

## Context
- Login with username + password; no self-registration (BR-10). Two roles: Admin, Viewer.
- **Every** role check must be on the server (NFR-07, DR-17 / test T03).
- Usernames are case-insensitive; passwords are case-sensitive (BR-22). Password min 8 characters (data model 4.3).
- Deactivated users cannot log in (BR-19); an open session ends at the next server request and returns no data (DQ-06).
- Automatic session timeout: value and mechanism are decided here (DQ-07 / E-04).
- An Admin cannot change their own role or deactivate themselves (BR-17); at least one active Admin always (BR-18).

## Options

| Criterion | A. Server-side sessions (Django session framework) + HttpOnly cookie + CSRF token | B. JWT access/refresh tokens stored in the browser | C. External identity provider (SSO / OAuth) |
|---|---|---|---|
| Deactivation ends access at next request (DQ-06) | Yes: the user is re-loaded on every request; Django's default backend treats an inactive user as logged out | Only after token expiry, unless a deny-list is added | Depends on provider |
| Idle timeout | Built in (sliding cookie age) | Must be built | Provider-controlled |
| Simplicity | Built in | More code, token storage risks (XSS) | Not in scope; no provider named |
| Licence / cost | Free (Django BSD-3) | Free libraries | Usually paid / out of scope |
| Risk | Low | Medium | High for 2 days |

Password hashing options: **Django default PBKDF2-SHA256** (built in, framework-managed iteration count) vs **Argon2**
(`argon2-cffi`, MIT; extra native dependency) vs bcrypt. All are acceptable to OWASP; the default needs no extra package.

## Decision
- **Sessions:** Django server-side sessions stored in the database; cookie `HttpOnly`, `SameSite=Lax`, and `Secure`
  when served over HTTPS (ADR-09). DRF `SessionAuthentication`, which enforces the **CSRF token** on every
  POST / PUT / PATCH / DELETE.
- **Idle timeout (DQ-07):** **30 minutes without any request** ends the session (sliding expiry: the cookie age is
  renewed on each request). The next request returns HTTP 401 and the front end shows SCR-01 with `MSG-05`.
  The value is one setting (`SESSION_IDLE_TIMEOUT_MINUTES`).
- **Deactivation (DQ-06):** the user is loaded from the database on every request; an inactive user is treated as
  not logged in → HTTP 401, no data, session ended (`MSG-05`). Login of an inactive user → `MSG-04`.
- **Passwords:** Django default hasher (PBKDF2-SHA256); minimum length 8 (approved). No other password rules are added
  (they would be new business rules). Passwords are case-sensitive and never returned by the API.
- **Usernames (BR-22 / E-08):** stored as entered **plus** a normalized key (`username_key` = trimmed, Unicode
  case-folded) with a **unique constraint**. Create, edit and login compare the key, so "Admin" = "admin" = "ADMIN".
  Trimming spaces is subject to TQ-06.
- **Authorization:** one role field on the user (`ADMIN` / `VIEWER`). Every API endpoint declares its allowed roles
  with a permission class; anonymous → 401, wrong role → 403 (`MSG-17`). BR-17 and BR-18 are checked in the service
  layer inside a database transaction (SQLite serializes writes, so two Admins deactivating each other cannot both
  succeed).
- **Role changes** take effect at the user's **next request** (the role is read from the database each time). See TQ-03.
- **Other web protections:** Django security middleware (clickjacking protection, `nosniff`, referrer policy),
  a Content Security Policy that allows only our own scripts and the configured tile host (ADR-02), ORM queries only
  (no string-built SQL), output escaping in the front end (`textContent` / escaping helper, as in the prototype).
- **Brute-force protection:** proposed in TQ-05 (not added until confirmed, because it changes what users see).

## Reasons
- Meets DQ-06 and DQ-07 with framework features, keeps tokens out of JavaScript, and puts all checks on the server.

## Consequences
- The front end must send the CSRF token with every change request (read from the CSRF cookie; standard pattern).
- API tests (ADR-08) cover: every Admin endpoint as Viewer (403) and anonymous (401); login with other letter case;
  wrong-case password refused; inactive login refused; session ends after deactivation; idle timeout; BR-17; BR-18.
