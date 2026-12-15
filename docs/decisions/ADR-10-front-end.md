# ADR-10 — Front end: React + TypeScript

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-46) — approved in the joint approval, 2026-12-13 (D-80)** |
| Date | 2026-12-13 (revision 1; the front-end part of ADR-01 rev 3 moved here) |
| Decided by | User (technical decision), 2026-12-13 |
| Serves | All screens SCR-01 … SCR-09, DLG-01 … DLG-07; NFR-01, NFR-02, NFR-03, NFR-09 |
| Related | `context.md`; ADR-01, ADR-02 (map module), ADR-07 (i18n), ADR-08 (tests) |

## Revision history
| Rev | Date | Change |
|---|---|---|
| — | 2026-12-10 | (in ADR-01 rev 2/3) React + Vite, **JavaScript**, React Router, no state library. |
| **1** | **2026-12-13** | Own ADR. **TypeScript** instead of JavaScript (user decision D-46). **Correction of an earlier statement by the AI** (made in review discussion, not recorded in the repository): it suggested that TypeScript adds risk at run time. That was wrong. TypeScript checks types **before the code runs** (in the editor and at build), so it finds many errors earlier; the compiled output is plain JavaScript, so it adds no run-time errors. Its real cost is **build and tooling complexity** (a type-check step, type definitions, stricter code). |

## Context (from `context.md`)
- The organization's front ends are **React** (DT-1, U-QA). Whether they use TypeScript is **UNKNOWN** (Q-C1).
- The prototype (Phase 02) already has every screen, state and message in plain HTML/JS; the design system has 37
  components (design-system.md).
- The front end only hides actions; every rule and role check is on the server (NFR-07).

## Verified facts (checked 2026-12-13)
| Fact | Source |
|---|---|
| "TypeScript is JavaScript with syntax for types." "Catch errors early in your editor." "TypeScript code converts to JavaScript, which runs anywhere JavaScript runs." | [typescriptlang.org](https://www.typescriptlang.org/) |
| TypeScript licence: Apache License 2.0 | [TypeScript LICENSE](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt) |
| React licence: MIT | [React LICENSE](https://github.com/facebook/react/blob/main/LICENSE) |
| Vite transpiles TypeScript but does not type-check; a separate `tsc --noEmit` step is needed | **UNVERIFIED** (not fetched today) — confirmed at T-01 by running the build; does not drive the decision |

## Options

| Criterion | **A. React + TypeScript (Vite)** | B. React + JavaScript (Vite) — rev 3 | C. Angular (TypeScript) | D. Server-rendered Razor Pages (ASP.NET Core) |
|---|---|---|---|---|
| 1. Fit to Features | High: SPA with map, dialogs, forms, AR/EN | High | High | Medium: map, dialogs and live filters need much client script anyway |
| 2. Organization's technologies | **High** (React) | **High** (React) | Low (not used) | Medium (.NET, but the organization's front ends are React) |
| 3. Team skills | High for React; TS skill UNKNOWN (Q-C1) | High | Low | Medium |
| 4. Development and maintenance | **Types for API payloads and component props**: renames and missing fields are found at build time; editor help | Fewer build steps; errors in payload shapes found only when running or testing | Opinionated, heavy | Two UI technologies mixed |
| 5. Security and performance | Same output as B (plain JS bundle); React escapes text | same | similar | similar |
| 6. Scalability (of the code base) | **Best**: types make larger changes safer as Features grow | Medium | High | Medium |
| 7. Cost | Free (MIT / Apache-2.0) | Free | Free | Free |
| 8. Testing and delivery | Vitest + Testing Library + Playwright work with TS; **extra type-check step in CI** | Simplest build | Own test tools | xUnit + Playwright |
| 9. Product continuity | React and TS widely used and maintained | same | same | same |

## Decision
**User decision (2026-12-13, D-46): Option A — React + TypeScript, built with Vite, no server-side rendering.**

- `strict: true` in `tsconfig.json`; `tsc --noEmit` in CI and in `scripts/build.*` (build fails on a type error).
- **API types written once** in `web/src/api/types.ts` from the API specification (technical-spec section 5). No code
  generator now (keeps the toolchain small); revisit trigger below.
- React Router for routes (a *data router*, `createBrowserRouter`, since T-21: it lets a form with unsaved changes ask before it is left — `useBlocker`, DLG-07, DQ-05; same library and version); **no global state library** — session in one React context, server data per page through
  the API layer (technical-spec 1.3); URL holds search and filters (FLOW-05).
- Design-system components (design-system.md) as typed React components in `web/src/components/`.
- The map is one module behind a typed interface (ADR-02).

### Reasons (user)
1. Same library as the organization's front ends (React).
2. TypeScript finds many errors before the code runs (wrong field names, missing props, wrong message parameters) —
   valuable when building fast with AI help, and for the team that maintains it later.
3. The cost (type-check step, type definitions) is small and known.

## Consequences
- CI and build scripts add `npm run typecheck`.
- ESLint uses the TypeScript parser (`typescript-eslint`, licence checked at pinning).
- Front-end files are `.ts` / `.tsx`; i18n catalogs stay JSON (ADR-07); a unit test keeps AR/EN keys equal.
- If the organization's React apps use JavaScript (Q-C1), its developers read TypeScript easily; no change planned.

## Revisit triggers
- API changes become frequent or a second client appears → generate types from an OpenAPI document (built into
  ASP.NET Core 10 — UNVERIFIED, check before use).
- Server data handling grows (caching, retries on many screens) → consider a data-fetching library (new ADR, licence check).

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| React, React DOM | UI | MIT (verified 2026-12-13) |
| React Router (`react-router` 7.18.7) | Routing | MIT (verified 2026-12-14: npm registry licence field and LICENSE.md in the package). 8.x needs Node ≥ 22.22; the project pins Node 22.21.1, so 7.x |
| TypeScript | Types, type check | Apache-2.0 (verified 2026-12-13) |
| Vite, @vitejs/plugin-react | Dev server, build | MIT (checked at pinning) |
| typescript-eslint, ESLint, eslint-plugin-react-hooks | Lint | MIT (checked at pinning) |
