# ADR-07 — Internationalization (AR/EN), RTL and dates

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | NFR-02, NFR-03, NFR-04; Q-17, Q-19, Q-21; DQ-01; DR-12 (E-07); E-06; design.md 4.10, 5.3, 5.6b, 5.7 |
| Related | ADR-01, ADR-02 |

## Context
- Arabic (RTL) is the default; English (LTR) can be chosen at any time; the choice is remembered on the device
  (NFR-02, Q-21, DQ-01).
- All labels, messages (MSG-01 … MSG-39), statuses and category names appear in the selected language; asset names
  and notes are shown as entered (Q-17).
- Dates are Gregorian, **DD/MM/YYYY**, time zone Asia/Riyadh, **shown and entered** in that format (NFR-04, DR-12).
- The prototype already contains the full AR/EN catalog and RTL/LTR layout rules (design.md 5.7).

## Options

| Criterion | A. Front-end catalog (JSON per language, from the prototype); API returns message IDs | B. Server-side translation (Django gettext; API returns translated text by `Accept-Language`) | C. i18n library in the front end (e.g. i18next) |
|---|---|---|---|
| Fit | Matches the prototype exactly; one source of texts | Works, but text lives in two places (server + front-end labels) | Works; more features than needed |
| Simplicity | Simple: `t('MSG-21')` | More tooling (message files, compile) | Extra dependency |
| Licence / cost | Free | Free | MIT, free |
| Effort | Lowest (reuse) | Medium | Low-medium |
| Risk | Low | Two catalogs can drift | Low |

## Decision
**Option A.**
- **Catalog:** `ar.json` and `en.json` with the same keys, taken from the prototype; an automated test fails if a key
  is missing in one language (already done for the prototype: 152 keys each).
- **API errors and results** carry **message IDs and parameters** (e.g. `{"code": "MSG-02", "field": "name",
  "params": {"n": 100}}`), never translated text. The front end translates.
- **Language choice:** stored in the browser (`localStorage`), default Arabic on first use (DQ-01); `<html lang dir>`
  is set accordingly. No server state is needed.
- **Layout:** CSS logical properties (start/end), as in the prototype; mirrored icons only where they show direction
  (design.md 5.7).
- **Category names:** stored in two columns (Arabic, English) and shown by language (Q-17, BR-15).
- **Dates:** the server stores the registration **date** computed in Asia/Riyadh at creation (BR-14) and returns
  ISO `YYYY-MM-DD`. The front end shows DD/MM/YYYY. Date filter fields are **text fields with DD/MM/YYYY**
  (no browser date picker, whose format depends on the device), validated as in the prototype (`MSG-39`);
  the server also validates the ISO dates it receives (E-07).
- **Digits:** Western digits (0–9) in both languages (design.md 5.3).
- **Font (E-06):** **Noto Sans Arabic** + **Noto Sans** (SIL Open Font License 1.1, free), self-hosted with the app
  (no external font service: works on a closed network and sends no user data to third parties).

## Reasons
- Reuses the reviewed prototype texts unchanged, keeps one source of truth for wording, and keeps the server
  language-neutral (simpler API tests: assert message IDs, not sentences).

## Consequences
- New messages added during implementation must be added to both JSON files and to design.md 4.10.
- Map tile labels are not controlled by this catalog (ADR-02 consequence).
