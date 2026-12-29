# ADR-07 — Internationalization (AR/EN), RTL and dates

| Item | Value |
|---|---|
| Status | **Accepted — approved in the joint approval, 2026-12-13 (D-80)** |
| Date | 2026-12-29 (revision 5 — font IBM Plex Sans Arabic, CR-05); rev 4 2026-12-13 |
| Serves | NFR-02, NFR-03, NFR-04; Q-17, Q-19, Q-21; DQ-01; DR-12 (E-07); E-06; design.md 4.10, 5.3, 5.6b, 5.7 |
| Related | ADR-01, ADR-02 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Front-end JSON catalogs from the prototype, plain JS `t()`. |
| 2 | 2026-12-10 | React front end (ADR-01 rev 2): **react-i18next** with the prototype catalog reused unchanged (same keys, same `{n}` placeholders). |
| 3 | 2026-12-10 | Back end changed to ASP.NET Core (ADR-01 rev 3). **Front-end decision unchanged** (react-i18next). Only the server-side Riyadh date moves to C# (`TimeZoneInfo` + `TimeProvider`). |
| 4 | 2026-12-13 | Batch 3: front end in **TypeScript** (ADR-10) — message keys typed from `en.json` so a wrong key fails the type check; map engine is the **ArcGIS SDK** (ADR-02 rev 4): map UI language and basemap label language follow the UI language where the SDK / basemap supports it (**UNVERIFIED**, checked in T-20); otherwise labels are as in the basemap (consequence unchanged). Decision unchanged. |
| 5 | 2026-12-29 | **CR-05 (D-117):** font changed from Noto Sans Arabic + Noto Sans to **IBM Plex Sans Arabic** (the DGA Platforms Code font), official IBM package `@ibm/plex-sans-arabic` 1.1.0, SIL OFL 1.1, self-hosted; one family for Arabic and Latin (Latin letters, digits and punctuation checked in the Regular file, 2026-12-29), so `@ibm/plex-sans` is not needed. Approved by the user (D-117). Rest of the ADR unchanged. |

## Context
- Arabic (RTL) is the default; English (LTR) can be chosen at any time; the choice is remembered on the device
  (NFR-02, Q-21, DQ-01).
- All labels, messages (MSG-01 … MSG-39), statuses and category names appear in the selected language; asset names
  and notes are shown as entered (Q-17).
- Dates are Gregorian, **DD/MM/YYYY**, time zone Asia/Riyadh, **shown and entered** in that format (NFR-04, DR-12).
- The prototype already contains the full AR/EN catalog (152 keys each, placeholders like `{n}`, `{max}`, `{p}`) and the
  RTL/LTR layout rules (design.md 5.7).

## Options

| Criterion | **A. react-i18next + i18next, catalogs from the prototype** | B. Own small React context + `t()` hook | C. FormatJS / react-intl (ICU messages) | D. Server-side translation (API returns text by `Accept-Language`) |
|---|---|---|---|---|
| Alignment with org skills / maintenance | **High**: the most widely used React i18n library | Medium: our own code to maintain | Medium-high | Low: text in two places |
| Reuse of prototype catalog | Yes: keys unchanged; placeholder syntax set to `{` `}` | Yes | Needs catalog conversion to ICU syntax | No |
| Simplicity | Simple: `useTranslation()` → `t('MSG-21', { n })` | Simplest code, fewer features | More concepts | More tooling |
| Licence / cost | MIT (both) | — | BSD-3-Clause | — |
| Risk | Low | Low (grows over time) | Low | Two catalogs drift |

## Decision
**Option A.**
- **Catalogs:** `ar.json` and `en.json` extracted from the prototype with the **same keys and texts**; i18next is
  configured with `interpolation: { prefix: '{', suffix: '}', escapeValue: false }` (React already escapes) so the
  prototype placeholders work unchanged. Loaded with the bundle (no HTTP backend plugin). A unit test fails if a key
  is missing in one language or if placeholders differ between AR and EN.
- **API errors and results** carry **message IDs and parameters** (e.g. `{"code": "MSG-02", "field": "name",
  "params": {"n": 100}}`), never translated text. The front end translates.
- **Language choice:** stored in `localStorage`, default Arabic on first use (DQ-01). On change, the app sets
  `<html lang="ar|en" dir="rtl|ltr">`. No server state is needed.
- **Layout:** CSS logical properties (`margin-inline-start`, etc.), as in the prototype; mirrored icons only where they
  show direction (design.md 5.7). Leaflet controls stay in fixed map corners (not mirrored), as in the prototype.
- **Category names:** stored in two columns (Arabic, English) and shown by language (Q-17, BR-15).
- **Dates:** the server stores the registration **date** computed in Asia/Riyadh at creation (BR-14) — using the
  built-in `TimeZoneInfo` (`Asia/Riyadh`; Windows ID `Arab Standard Time` as fallback on servers without ICU) and `TimeProvider` (no date library) — and returns ISO `YYYY-MM-DD`.
  The front end shows DD/MM/YYYY. Date filter fields are **text fields with DD/MM/YYYY** (no browser date picker), validated
  as in the prototype (`MSG-39`); the server validates the ISO dates it receives (E-07).
- **Digits:** Western digits (0–9) in both languages (design.md 5.3).
- **Font (E-06):** **IBM Plex Sans Arabic** (SIL Open Font License 1.1; rev 5, CR-05 — was Noto Sans Arabic + Noto
  Sans), font files self-hosted with the
  app (no external font service: works on a closed network and sends no user data to third parties).

## Reasons
- Reuses the reviewed prototype texts unchanged; uses the library a React team is most likely to know; keeps the
  server language-neutral (API tests assert message IDs, not sentences).

## Consequences
- New messages added during implementation must be added to both JSON files and to design.md 4.10.
- Map tile labels are not controlled by this catalog (ADR-02 consequence).

## Implementation notes (T-08, 2026-12-14)
- Catalog keys are the prototype keys, except the message keys: `MSG11` → `MSG-11` (and `MSG09t` → `MSG-09-title`)
  so that the code the API returns (`"code": "MSG-11"`) is the key itself. Texts and placeholders are unchanged.
- Texts used only by the prototype tools (control bar, component gallery, Could tag, design notes) are not copied.
- i18next runs with `keySeparator: false` (flat keys) and `escapeValue: false`; TC-19 checks that values with HTML
  render as text.

## Libraries (this ADR) and licences
| Library / asset | Use | Licence |
|---|---|---|
| i18next 27.2.12 | Translation core | MIT (verified 2026-12-14: npm registry licence field and the LICENSE file in the package) |
| react-i18next 18.0.3 | React binding | MIT (verified 2026-12-14: npm registry licence field and the LICENSE file in the package) |
| Intl (browsers), `TimeZoneInfo` / `TimeProvider` (.NET) | Dates, time zone | — (platform) |
| **IBM Plex Sans Arabic** — via the official IBM package `@ibm/plex-sans-arabic` 1.1.0 (weights 400 / 600 / 700, woff2, bundled and served from our origin; rev 5, CR-05) | Font | SIL OFL 1.1 (verified 2026-12-29 at https://github.com/IBM/plex/blob/master/LICENSE.txt and the npm registry licence field; the package contains `LICENSE.txt`) |
| ~~Noto Sans Arabic, Noto Sans (`@fontsource/*` 5.3.1)~~ | Font until rev 4 | Removed in Phase 04 of CR-05 |
