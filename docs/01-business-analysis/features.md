# GeoAssets — Features (Phase 01, Step 2)

| Item | Value |
|---|---|
| Version | 1.1 |
| Date | 2026-12-13 |
| Sources | `docs/00-input/business-requirements.md`; `clarifications.md` (Q-01 … Q-23); `design.md` DQ-01 … DQ-10; `decisions-log.md`; `requirements.md` v1.4 |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). v1.1 (2026-12-13): F-11 Deferred (D-75). |

A **Feature** is the unit that is designed, planned, built, tested and closed. Each Feature is tracked as one GitHub
issue; its tasks are sub-issues (CLAUDE.md, project-tracking). Requirement and AC texts live in `requirements.md`
section 5 (one place, no copies); this file links them and adds the Feature view.

## 1. Feature register

| ID | Feature | User value | Roles | Priority | Depends on | Status |
|---|---|---|---|---|---|---|
| F-01 | Sign-in and session | Only authorized staff use the system; a shared device is safe after logout or inactivity | Admin, Viewer | Must | — | Backlog |
| F-02 | User management | The Admin gives and removes access without IT help; the system never loses its last Admin | Admin | Must | F-01 | Backlog |
| F-03 | Asset categories | Assets are classified (street lights, trees, signs …) in both languages | Admin (manage), Viewer (view) | Must | F-01 | Backlog |
| F-04 | Asset records (add, edit, archive) | A complete, current inventory with a correct location inside Saudi Arabia | Admin | Must | F-01, F-03 | Backlog |
| F-05 | Asset photo | Field staff recognize the asset; one photo kept per asset | Admin (manage), Viewer (view) | Must | F-04 | Backlog |
| F-06 | Nearby-asset warning | The same asset is not registered twice by mistake | Admin | Must | F-04 | Backlog |
| F-07 | Asset list, details, search and filters | Anyone finds an asset quickly by name, number, category, status or date — also in Arabic spelling variants | Admin, Viewer | Must | F-04 | Backlog |
| F-08 | Interactive map view | Users see where assets are and which need attention, without leaving the map | Admin, Viewer | Must | F-04, F-07 (shared filters) | Backlog |
| F-09 | Dashboard | Management sees inventory size, composition and condition at a glance | Admin, Viewer | Must | F-04 | Backlog |
| F-10 | Bilingual interface and Saudi context | Arabic-first staff and English users work in their language with local dates | Admin, Viewer | Must | — (applies to all) | Backlog |
| F-11 | Field-capture helpers (camera, "My location") | Faster capture on a phone in the field | Admin | **Could** (owner: optional enhancements) | F-04, F-05 | **Deferred** — out of approved scope (D-75) |

Counts: **11 Features** (10 Must, 1 Could) · **27 REQ** · **23 BR** · **10 NFR**. Every REQ and BR belongs to at least
one Feature (sections 3 and 4).

Status flow (project-tracking): Backlog → Ready (requirements + design + plan approved) → In Progress → In Test →
Done (accepted). All Features stay **Backlog** until the joint review approves Phases 01–03.

---

## 2. Features

### F-01
**Sign-in and session** — Must
- **Goal / value:** only authorized people use the system; sessions end on logout, after inactivity and when an
  account is deactivated.
- **Roles:** Admin, Viewer. Anonymous users see only the login page.
- **Requirements:** REQ-USR-01 Log in · REQ-USR-02 Log out.
- **Business rules:** BR-10 (no self-registration), BR-19 (deactivated user cannot log in), BR-22 (usernames
  case-insensitive, passwords case-sensitive).
- **Acceptance criteria:** REQ-USR-01 AC1–AC7 (positive AC1, AC2, AC6; negative AC3, AC4, AC5, AC7) · REQ-USR-02
  AC1–AC2 (negative AC2). Related design decisions: session ends at the next request after deactivation (DQ-06);
  automatic timeout after inactivity (DQ-07).
- **NFRs:** NFR-07 (login on every page, HTTPS, hashed passwords, security logs), NFR-08, NFR-02 (first visit in Arabic).
- **Out of scope:** password self-service ("forgot password"), single sign-on (proposal PRO-13).
- **Sources:** input "صلاحيات المستخدمين"; Q-07, Q-18, Q-21; DQ-06, DQ-07, DQ-10.

### F-02
**User management** — Must
- **Goal / value:** the Admin creates accounts, sets roles, resets passwords and deactivates people who leave;
  at least one active Admin always remains.
- **Roles:** Admin only (Viewer is refused).
- **Requirements:** REQ-USR-03 Create user · REQ-USR-04 Edit user · REQ-USR-05 Deactivate / reactivate.
- **Business rules:** BR-10, BR-12, BR-17 (no own role change / own deactivation), BR-18 (last active Admin),
  BR-19 (deactivate, never delete), BR-22.
- **Acceptance criteria:** REQ-USR-03 AC1–AC6 (boundary AC6: password 8 / 7, full name 100 / 101) · REQ-USR-04
  AC1–AC7 · REQ-USR-05 AC1–AC5 (AC4: two Admins deactivating each other at the same time). Design decisions:
  confirm on deactivate, not on reactivate (DQ-08).
- **NFRs:** NFR-07 (server-side checks of BR-17 / BR-18), NFR-08 (minimum personal data).
- **Dependencies:** F-01.
- **Out of scope:** hard delete of users; self-registration.
- **Sources:** Q-07, Q-18, Q-22; DQ-08, DQ-10.

### F-03
**Asset categories** — Must
- **Goal / value:** consistent classification of assets, named in Arabic and English.
- **Roles:** Admin manages; Viewer views.
- **Requirements:** REQ-CAT-01 View · REQ-CAT-02 Add · REQ-CAT-03 Edit · REQ-CAT-04 Delete.
- **Business rules:** BR-11 (category in use, incl. archived assets, cannot be deleted), BR-12, BR-15 (names unique
  per language, both required).
- **Acceptance criteria:** REQ-CAT-01 AC1–AC2 · REQ-CAT-02 AC1–AC4 (boundary AC4: 50 / 51 characters) ·
  REQ-CAT-03 AC1–AC2 · REQ-CAT-04 AC1–AC2.
- **NFRs:** NFR-02 (names shown in the current language), NFR-07.
- **Dependencies:** F-01.
- **Out of scope:** category-specific asset attributes (proposal PRO-10); category icons.
- **Sources:** input "إدارة تصنيفات الأصول"; Q-09, Q-17.

### F-04
**Asset records (add, edit, archive)** — Must
- **Goal / value:** register each field asset once, with a system number, current status and a valid location;
  keep it up to date; remove it from daily use without losing the record.
- **Roles:** Admin (Viewer is refused).
- **Requirements:** REQ-AST-01 Add · REQ-AST-02 Automatic asset number · REQ-AST-05 Edit · REQ-AST-06 Delete
  (archive) · REQ-MAP-01 Pick location on the map (AC3 "My location" → F-11, Could).
- **Business rules:** BR-01, BR-02, BR-04, BR-05, BR-06, BR-12, BR-13, BR-14, BR-16 (inside Saudi Arabia), BR-20,
  BR-21 (nearby check trigger, with F-06).
- **Acceptance criteria:** REQ-AST-01 AC1–AC6 (boundary AC6: name 100 / 101, notes 1,000 / 1,001) · REQ-AST-02
  AC1–AC2 · REQ-AST-05 AC1–AC6 · REQ-AST-06 AC1–AC5 · REQ-MAP-01 AC1, AC2, AC4 (AC3 in F-11). Design decisions:
  map picking only, no typed coordinates (DQ-04); discard-changes warning (DQ-05); no categories → "Add a category
  first" (DQ-09).
- **NFRs:** NFR-03 (form on a phone), NFR-04, NFR-07, NFR-09.
- **Dependencies:** F-01, F-03; works with F-05 (photo) and F-06 (nearby warning) on the same form.
- **Out of scope:** archive screen or restore (BR-05); status history (Q-04); bulk import (Q-12, proposal PRO-06).
- **Sources:** input "إدارة الأصول", "تحديد الموقع الجغرافي للأصل عند تسجيله"; Q-01, Q-03, Q-04, Q-13 … Q-15, Q-17;
  DQ-04, DQ-05, DQ-09.

### F-05
**Asset photo** — Must (camera capture: Could, F-11)
- **Goal / value:** one photo per asset so staff recognize it; the latest photo replaces the old one.
- **Roles:** Admin manages; everyone logged in sees it.
- **Requirements:** REQ-AST-07 Asset image (AC5 camera capture → F-11).
- **Business rules:** BR-03 (max 1 image, optional, JPG / PNG, ≤ 5 MB), BR-12.
- **Acceptance criteria:** REQ-AST-07 AC1–AC4, AC6 (boundary: exactly 5 MB accepted, more refused); placeholder
  when there is no image: REQ-AST-04 AC2.
- **NFRs:** NFR-07 (files checked for type and size), NFR-08 (images not public).
- **Dependencies:** F-04.
- **Out of scope:** more than one image (Q-02); photo history (proposal PRO-16).
- **Sources:** Q-02, Q-16; CR-02.

### F-06
**Nearby-asset warning** — Must
- **Goal / value:** avoid registering the same asset twice ("التعرف على الأصول المتقاربة جغرافيًا لتجنب تسجيل الأصل
  نفسه أكثر من مرة"), without blocking real neighbours.
- **Roles:** Admin.
- **Requirements:** REQ-MAP-06 Warn about nearby assets.
- **Business rules:** BR-04, BR-07 (≤ 10 m), BR-08 (same category), BR-09 (warning only), BR-21 (on add, and on
  edit of location or category; active only; excludes the edited asset).
- **Acceptance criteria:** REQ-MAP-06 AC1–AC9 (boundary AC9: 10.0 m warns, 10.1 m does not; AC3: 11 m) ·
  REQ-AST-05 AC3.
- **NFRs:** NFR-07 (checked on the server), NFR-06.
- **Dependencies:** F-04.
- **Out of scope:** automatic merging of duplicates; a duplicate report.
- **Sources:** Q-05, Q-06, Q-20.

### F-07
**Asset list, details, search and filters** — Must
- **Goal / value:** find any active asset quickly and see all its data.
- **Roles:** Admin, Viewer.
- **Requirements:** REQ-AST-03 List · REQ-AST-04 Details · REQ-AST-08 Search · REQ-AST-09 Filter.
- **Business rules:** BR-02, BR-04 (archived never shown), BR-14, BR-20, **BR-23** (Arabic search ignores letter
  variants and diacritics; stored data unchanged).
- **Acceptance criteria:** REQ-AST-03 AC1–AC5 (boundary AC5: 20 / 21 assets) · REQ-AST-04 AC1–AC3 · REQ-AST-08
  AC1–AC8 (AC7–AC8 Arabic variants, BR-23) · REQ-AST-09 AC1–AC5 (boundary AC5: first and last day of the range).
  Design decisions: newest first, 20 per page, no sort control (DQ-02).
- **NFRs:** NFR-04 (DD/MM/YYYY, Riyadh dates), NFR-05, NFR-06 (list ≤ 3 s, search / filter ≤ 2 s with 10,000 assets).
- **Dependencies:** F-04 (data). Search and filters are shared with F-08.
- **Out of scope:** export (Q-12); user-selectable sort (DQ-02); saved searches.
- **Open:** Q-23 (should search also ignore tatweel?).
- **Sources:** Q-03, Q-10, Q-19; DQ-02; TQ-11 (D-43).

### F-08
**Interactive map view** — Must
- **Goal / value:** see all active assets on a map of Saudi Arabia, spot problems by status, open an asset's data
  from the map, and use the same search and filters as the list.
- **Roles:** Admin, Viewer (no Edit / Delete in the popup).
- **Requirements:** REQ-MAP-02 Show all assets · REQ-MAP-03 Distinguish by status · REQ-MAP-04 Data on selection ·
  REQ-MAP-05 Search and filter on the map.
- **Business rules:** BR-02, BR-04, BR-12, BR-23 (same search as F-07).
- **Acceptance criteria:** REQ-MAP-02 AC1–AC3 · REQ-MAP-03 AC1–AC2 (not colour only) · REQ-MAP-04 AC1–AC2 ·
  REQ-MAP-05 AC1–AC2.
- **NFRs:** NFR-04 (initial view Saudi Arabia), NFR-06 (map ≤ 3 s with 10,000 assets), NFR-10 (map licence and cost).
- **Dependencies:** F-04, F-07 (shared filter logic).
- **Out of scope:** routing / navigation to an asset; offline maps (proposal PRO-08); heat maps (PRO-12).
- **Sources:** input "خريطة تفاعلية …"; Q-10, Q-11.

### F-09
**Dashboard** — Must
- **Goal / value:** inventory size, composition and condition at a glance.
- **Roles:** Admin, Viewer (Q-08).
- **Requirements:** REQ-DSH-01 Total · REQ-DSH-02 By category · REQ-DSH-03 By status.
- **Business rules:** BR-02, BR-04 (archived not counted).
- **Acceptance criteria:** REQ-DSH-01 AC1–AC2 · REQ-DSH-02 AC1–AC3 · REQ-DSH-03 AC1–AC2. Design decision: numbers +
  simple bars, not clickable (DQ-03).
- **NFRs:** NFR-06 (dashboard ≤ 3 s).
- **Dependencies:** F-04.
- **Out of scope:** extra reports (Q-12); click-through to the list (DQ-03); trends over time (needs history, Q-04).
- **Sources:** input "لوحة مؤشرات بسيطة"; Q-08, Q-12; DQ-03.

### F-10
**Bilingual interface and Saudi context** — Must (cross-cutting; applies to every screen)
- **Goal / value:** Arabic-first use with English available, local date and time conventions, map centred on Saudi Arabia.
- **Roles:** everyone, including the login page.
- **Requirements:** no separate functional REQ; delivers **NFR-02** and **NFR-04**; related REQ-USR-01 AC2.
- **Business rules:** — (Q-17: asset names and notes shown as entered).
- **Acceptance criteria (Given / When / Then):**
  - **AC1** Given a first visit on a device, When any page opens, Then it is in Arabic, right-to-left. (Q-21)
  - **AC2** Given a user switches to English, Then all labels, messages, statuses and category names appear in English,
    left-to-right; asset names and notes are shown as entered. (NFR-02, Q-17)
  - **AC3** Given a user chose English, When they come back on the same device, Then English is kept; Given a new
    device, Then Arabic is shown. (DQ-01)
  - **AC4 (negative)** On every screen, in both languages, no text appears untranslated or in the wrong direction.
  - **AC5 (boundary)** Given an asset registered at 00:30 Riyadh time on 02/11/2026 (21:30 UTC on 01/11/2026), Then its
    registration date is shown as 02/11/2026. Dates are Gregorian, DD/MM/YYYY. (NFR-04, Q-19)
  - **AC6** Given any map opens without a saved view, Then the initial view covers Saudi Arabia. (NFR-04)
- **NFRs:** NFR-02, NFR-03, NFR-04, NFR-09.
- **Out of scope:** Hijri calendar; other languages.
- **Sources:** input "يدعم اللغتين العربية والإنجليزية", "موجه للاستخدام داخل المملكة العربية السعودية"; Q-17, Q-19, Q-21; DQ-01.

### F-11
**Field-capture helpers (camera, "My location")** — **Could** (optional enhancements) — **Deferred: out of approved
scope** (manager's final notes, D-75, CR-04). Not built in this delivery; kept here for a later release.
- **Prototype check:** the camera input (`accept="image/*" capture="environment"`) opened the camera on a real
  Android phone (Chrome) — VR-03, #57, closed 2026-12-13.
- **Goal / value:** on a phone in the field, take the photo directly with the camera and place the marker at the
  current GPS position.
- **Roles:** Admin.
- **Requirements:** REQ-AST-07 **AC5** (camera capture) · REQ-MAP-01 **AC3** ("My location").
- **Business rules:** BR-03 and BR-16 still apply (the photo and the GPS point are validated like any other).
- **Acceptance criteria:** REQ-AST-07 AC5 · REQ-MAP-01 AC3 · **negative:** Given the user refuses location access or
  GPS is unavailable, Then a message says the location is not available and the map can still be used to pick the
  point (design SCR-06, MSG-32).
- **NFRs:** NFR-03.
- **Dependencies:** F-04, F-05. F-04 and F-05 are complete without F-11.
- **Out of scope:** typed coordinates (DQ-04); continuous GPS tracking.
- **Sources:** DQ-04 (owner: "تحسين اختياري وليس متطلبًا إلزاميًا"); CR-02 (manager review, D-48 — BO confirmation pending).

---

## 3. Business rules → Features

| BR | Features | | BR | Features |
|---|---|---|---|---|
| BR-01 | F-04 | | BR-13 | F-04 |
| BR-02 | F-04, F-07, F-08, F-09 | | BR-14 | F-04, F-07 |
| BR-03 | F-05, F-11 | | BR-15 | F-03 |
| BR-04 | F-04, F-06, F-07, F-08, F-09 | | BR-16 | F-04, F-11 |
| BR-05 | F-04 | | BR-17 | F-02 |
| BR-06 | F-04 | | BR-18 | F-02 |
| BR-07 | F-06 | | BR-19 | F-01, F-02 |
| BR-08 | F-06 | | BR-20 | F-04, F-07 |
| BR-09 | F-06 | | BR-21 | F-04, F-06 |
| BR-10 | F-01, F-02 | | BR-22 | F-01, F-02 |
| BR-11 | F-03 | | BR-23 | F-07, F-08 |
| BR-12 | F-02, F-03, F-04, F-05, F-08 | | | |

## 4. Requirements and NFRs → Features

| REQ | Feature | | REQ | Feature |
|---|---|---|---|---|
| REQ-USR-01, REQ-USR-02 | F-01 | | REQ-AST-07 | F-05 (AC5 → F-11) |
| REQ-USR-03 … 05 | F-02 | | REQ-MAP-06 | F-06 |
| REQ-CAT-01 … 04 | F-03 | | REQ-AST-03, -04, -08, -09 | F-07 |
| REQ-AST-01, -02, -05, -06, REQ-MAP-01 | F-04 (MAP-01 AC3 → F-11) | | REQ-MAP-02 … 05 | F-08 |
| | | | REQ-DSH-01 … 03 | F-09 |

| NFR | Features |
|---|---|
| NFR-01 Browsers | all |
| NFR-02 Arabic / English | F-10 (all screens) |
| NFR-03 Desktop and mobile | all; F-11 |
| NFR-04 Saudi context | F-10, F-04, F-07, F-08 |
| NFR-05 Initial volume 50 accounts, 10,000 assets | all (seeded data) |
| NFR-06 Performance targets | F-07, F-08, F-09 |
| NFR-07 Security | all; F-01, F-02 main |
| NFR-08 Data protection | all; F-02, F-05 |
| NFR-09 Usability | all |
| NFR-10 Map licence and cost | F-08, F-04 |

## 5. Quality checklist (business-analysis skill)

| Check | Result |
|---|---|
| Every REQ, BR and NFR has a source; no unsourced number or condition | ✅ NFR-05 corrected (CR-01); BR-23 sourced from TQ-11; tatweel left as question Q-23 |
| Every REQ and BR belongs to a Feature | ✅ 27 / 27 REQ, 23 / 23 BR (sections 3, 4) |
| Every Feature has ACs with negative and boundary cases | ✅ boundary ACs added in requirements v1.4; F-10 and F-11 have their own ACs |
| Owner's optional items are Could everywhere | ✅ F-11 (camera, "My location"); requirements, design, tasks, tests updated (CR-02) |
| Proposals separate from requirements | ✅ `proposals.md` |
| Audit trail vs technical / security logs clear | ✅ requirements section 7a |
