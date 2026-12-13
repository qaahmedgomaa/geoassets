# ADR-14 — Network configuration

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-60)** — one domain, API under `/api`, behind the organization's HTTPS reverse proxy; TQ-14 sent to the BO (who may reach it from where); approved in the joint approval, 2026-12-13 (D-80). |
| Date | 2026-12-13 (revision 1) |
| Serves | NFR-03 (mobile use), NFR-07 (HTTPS, server-side security), NFR-08 (no public data); F-08 map; F-11 (Could) |
| Related | `context.md`; ADR-02 (map hosts), ADR-05 (cookies, CSP, forwarded headers), ADR-13 (deployment — separate choice); TQ-05, TQ-07, TQ-14 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-13 | First version: network choices separated from deployment (manager review). |
| 2 | 2026-12-13 | **User decision D-60: option B** — one domain, the API under `/api`, behind the organization's HTTPS reverse proxy. TQ-14 now asks only *who* may reach it from *where* and whether browsers may reach Esri; status Sent, defaults applied. |

## Context (from `context.md`)
- **Who must reach GeoAssets, and from where, is UNKNOWN** (TQ-14). The app is built for mobile browsers (NFR-03) and has
  field-capture helpers (F-11, Could): field staff may be outside the office network.
- Whether a reverse proxy / WAF exists in front of IIS is UNKNOWN (TQ-14).
- The map (ADR-02) loads basemaps **from the browser** directly: Esri cloud hosts, or the organization's ArcGIS
  Enterprise, or OSM in the demo. The **server makes no outbound calls** (technical-spec 7).
- No data is public (NFR-08); every page needs login (NFR-07).

## Options on the 9 criteria

| Criterion | A. Internal network only (field staff through the organization's VPN) | **B. Published through the organization's reverse proxy / WAF over HTTPS; IIS not directly exposed** | C. IIS directly on the internet |
|---|---|---|---|
| 1. Fit (mobile field use) | Medium: only with VPN on phones | **High** | High |
| 2. Organization's technologies | UNKNOWN (VPN?) | UNKNOWN (proxy / WAF?) | — |
| 3. Team skills | Organization IT | Organization IT | — |
| 4. Development and maintenance | Simple | Proxy rule + forwarded headers | Simple |
| 5. Security | **Smallest exposure** | Good: TLS + WAF in front, only port 443 published | **Weakest**: server directly exposed |
| 6. Scalability | — | Proxy can balance several servers later (ADR-13 C) | — |
| 7. Cost | Existing | Existing (if present) | — |
| 8. Testing and delivery | Testers need VPN | Same as production for testers | — |
| 9. Continuity | — | — | — |

## Recommendation
**Build the app so that it works correctly behind a reverse proxy (B), and deploy it as A or B according to TQ-14.**
Default until answered: **A (internal network)** — the safest choice; B when the organization confirms mobile access is
needed and a proxy / WAF exists. C is not recommended.

Rules that hold in every option:
| Rule | Detail |
|---|---|
| HTTPS only | Port 443; HTTP → HTTPS redirect; HSTS; `Secure` cookie (`Https:Enabled = true`) |
| Same origin | SPA, API and images on one host name; **no CORS policy** (ADR-05) |
| Forwarded headers | Only from **known proxies** (`ForwardedHeaders:KnownProxies`), so logs and a future login lockout (TQ-05) see the real client IP |
| Inbound | Users → 443 on the proxy (B) or IIS (A) |
| App server → database | Oracle Net from the app server to the database server only (port per DBA) |
| Outbound from the server | **None** (no SSRF surface) |
| Outbound from browsers | Map hosts only: Esri cloud hosts **or** the organization's ArcGIS Enterprise (TQ-13); exact host list fixed with the CSP in T-20 (ADR-02 E11, UNVERIFIED) |
| Demo package | Listens on `localhost` only; refuses other addresses (ADR-09) |

**User decision (2026-12-13, D-60): B — one domain (e.g. `https://geoassets.<organization domain>`), the SPA at `/`
and the API under `/api`, published through the organization's HTTPS reverse proxy.** TLS ends at the proxy (the proxy
→ IIS leg uses HTTPS too unless the organization's practice says otherwise — TQ-14). The rules above apply unchanged;
same origin means no CORS and the session cookie stays `SameSite=Lax`, `Secure`.

**TQ-14 (Sent, default applied):** who may reach it from where (default: the proxy publishes it to the organization's
users, including field staff on mobile data, only if the organization's policy allows; otherwise internal + VPN) and
whether browsers may reach Esri hosts (default: yes).

## Consequences
- If users' browsers cannot reach Esri's cloud (closed network), the map needs the organization's ArcGIS Enterprise
  or an internal tile service (TQ-13 / TQ-14); the map module allows this by configuration (ADR-02).
- Release notes (Phase 06) list the firewall/proxy rules above.

## Revisit triggers
- TQ-14 answered → record who may reach it from where, and the Esri host rule (rev 3).
- A public (citizen) view is requested → new business scope (BO, Change Request), new network design.
