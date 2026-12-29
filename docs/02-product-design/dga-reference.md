# DGA Platforms Code — reference facts for CR-05 (#84)

| Item | Value |
|---|---|
| Purpose | Source of truth for the DGA look (D-114): only facts read at the official DGA site, each with its source |
| Source | **design.dga.gov.sa, Platforms Code v4.0**, read by the **user** on 2026-12-29 (the AI's tools could not open the DGA sites: TLS error / HTTP 403, see #84). Pages: `/guidelines/foundations/color-system`, `/typography`, `/layout-and-spacing`, `/developing`, `/design-installation`, `/about-platforms-code` |
| Status | **Incomplete** — the user's message ended at "container max 1280,": see section 6 |

## 1. Colours (the site's own CSS variables)

| Scale | 25 | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Primary (sa-flag) | #F7FDF9 | #F3FCF6 | #DFF6E7 | #B8EACB | #88D8AD | #54C08A | #25935F | **#1B8354** (primary) | #166A45 | #14573A | #104631 | #092A1E |
| Neutral | #FCFCFD | #F9FAFB | #F3F4F6 | #E5E7EB | #D2D6DB | #9DA4AE | #6C727E | #4D5761 | #384250 | #1F2A37 | #111927 | #0C111B |

| Feedback | 50 | 200 | 600 | 700 |
|---|---|---|---|---|
| Error / red | #FEF3F2 | #FECDCA | #D92C20 | #B42318 |
| Warning / yellow | #FFFAEB | #FEDF89 | #DC6803 | #B54707 |
| Info / blue | #EFF8FF | #B2DDFF | #156FEE | #175CD3 |
| Success / green | #ECFDF3 | #ABEFC6 | #069454 | #067647 |

Primary button: default 600, hover 700, selected 800, pressed 900. Secondary accents (optional): gold 600 #DBA102,
lavender 500 #80519F.

## 2. Typography

**IBM Plex Sans Arabic**, weights 400 / 500 / 600 / 700. The Saudi font is **not** used (DGA: national occasions only).

| Style | Size / line height (px) |
|---|---|
| Text xs / sm / md / lg / xl | 12/18 · 14/20 · 16/24 · 18/28 · 20/30 |
| Display xs / sm / md | 24/32 · 30/38 · 36/44 (−2 % letter spacing from md up) |

## 3. Spacing, radius, shadows, layout

| Item | Values |
|---|---|
| Spacing (px) | 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160 |
| Radius (px) | 2, 4, 6, 8, 10, 12, 16, 20, 24, full 9999 |
| Shadow xs | `0 1px 2px rgba(16,24,40,.05)` |
| Shadow sm | `0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.1)` |
| Shadow md | `0 2px 4px -2px rgba(16,24,40,.06), 0 4px 8px -2px rgba(16,24,40,.1)` |
| Breakpoints | 600 / 960 / 1280 px; container max 1280 px; rest of the layout section **not received** |

## 4. Contrast check (AI, 2026-12-29, WCAG 2.1 formula)

| Pair | Ratio | Use allowed |
|---|---|---|
| Primary 600 on white / white on primary 600 | 4.75 | Text and buttons ✓ |
| White on primary 700 (hover) | 6.60 | ✓ |
| Neutral 900 / 700 / 600 / 500 on white | 17.61 / 10.18 / 7.36 / 4.83 | Text ✓ (500 = smallest text colour allowed) |
| Neutral 500 on neutral 50 | 4.62 | Text ✓ |
| Neutral 400 on white | **2.51** | **Not** for control borders (WCAG 1.4.11 needs 3:1) — decorative dividers only |
| Neutral 300 on white | 1.46 | Decorative only |
| Error 600 / 700 on white | 4.85 / 6.57 | ✓ |
| Warning 600 on white | **3.49** | Icons / shapes only; **text uses warning 700** (5.43) |
| Success 600 on white | **3.91** | Icons / shapes only; **text uses success 700** (5.69) |
| Info 600 on white / info 700 on info 50 | 4.63 / 5.57 | ✓ |
| Feedback 700 on its own 50 (error / warning / success) | 6.05 / 5.20 / 5.40 | Badges, banners ✓ |
| Gold 600 on white | **2.30** | Decoration only — never text, never meaning |

Consequence for the design system: input and control borders use **neutral 500** (4.83), not 400.

## 5. Font licence (verified at the official source, AI, 2026-12-29)

| Fact | Source |
|---|---|
| IBM Plex: "licensed under the SIL Open Font License, Version 1.1"; may be "bundled, redistributed … with any software, provided that each copy contains the above copyright notice and this license" | https://github.com/IBM/plex/blob/master/LICENSE.txt |
| Official package `@ibm/plex-sans-arabic` 1.1.0, licence OFL-1.1, repository `github.com/ibm/plex`, published by IBM | IBM/plex README package table; `npm view @ibm/plex-sans-arabic` (2026-12-29) |
| Whether the Arabic package also has Latin glyphs | **UNVERIFIED** — checked from the font files after the dependency is approved |

## 6. Not received / not verified

| Item | State |
|---|---|
| Rest of the layout section (grid, gutters, margins) | **Not received** (message cut at "container max 1280,") |
| Icon library (name, source, licence) | **Not received** |
| Official Figma library link (`/design-installation`) | **Not received** |
| Official code package (`/developing`): name, publisher, CSP compatibility | **Not received** — until then **no** code package is used (D-114) |
| Terms of use for a non-government platform (`/about-platforms-code`) | **Not received** |
| Component styles (buttons, fields, tables, …) beyond the button colours | **Not received** |
