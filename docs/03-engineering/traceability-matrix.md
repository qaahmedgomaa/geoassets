# GeoAssets — Traceability Matrix (Phase 03, Step 3)

| Item | Value |
|---|---|
| Version | 1.0 |
| Date | 2026-12-13 |
| Inputs | `features.md` v1.0 · `requirements.md` v1.4 · `design.md` v1.6 · `technical-spec.md` v1.2 · **`plan.md` v2.1** · `test-strategy.md` v1.2 |
| Change (v1.0) | Batch 4: **section 0 — traceability per Feature** (Feature → REQ / BR / NFR → screens and flows → API → tasks → tests → Feature gate); task IDs follow `plan.md` (new T-33 location picker, T-34 Oracle, Phase 05/06 tasks T-35 … T-43); REQ-MAP-01 and DR-18 now trace to T-33. |
| Change (v0.5) | Batch 1: new BR-23 row; NFR-05 = initial volume (CR-01); REQ-AST-07 AC5 → T-29 / TC-85 (CR-02, Could); TQ-11 answered. Feature view per F-NN: `features.md`. |
| Change (v0.4) | Delivery rows added in section 4 (build script, demo mode, reviewer package / clean-machine gate): T-01, T-28, T-32; TC-90, TC-91. |
| Change (v0.3) | Stack corrected to ASP.NET Core (ADR-01 rev 3): implementation wording in BR-03 (SkiaSharp) and BR-16 (NetTopologySuite). **No row, task or test ID changed**; traceability check re-run on 2026-12-10. |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). |

## 0. Traceability per Feature

One row per Feature. Tasks and tests are collected from the REQ, BR and NFR rows below (by script, 2026-12-13), so
this view and the detailed rows cannot disagree. Foundation tasks T-00, T-01, T-34 and the Phase 05/06 tasks serve every
Feature and are not repeated per row. The **Feature gate** is defined in `test-strategy.md` section 7.2.

| Feature | REQ (ACs in `requirements.md`) | BR | NFR | Screens / flows | API (`/api`) | Tasks (plan.md) | Tests | Feature gate |
|---|---|---|---|---|---|---|---|---|
| **F-01** Sign-in and session | REQ-USR-01, REQ-USR-02 | BR-10, BR-19, BR-22 | NFR-07, NFR-08, NFR-02 | SCR-01; app frame; SCR-09 · FLOW-01 | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` | T-02, T-03, T-04, T-05, T-06, T-07, T-09 | TC-01 U, TC-03 U, TC-17 U, TC-20 A, TC-22 A, TC-23 A, TC-24 A, TC-25 A, TC-27 A, TC-30 A, TC-31 A, TC-33 A, TC-60 E | 13 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-02** User management | REQ-USR-03, REQ-USR-04, REQ-USR-05 | BR-10, BR-12, BR-17, BR-18, BR-19, BR-22 | NFR-07, NFR-08 | SCR-08; DLG-05, DLG-06 · FLOW-07 | `GET /users`, `POST /users`, `PATCH /users/:id`, `POST /users/:id/deactivate`, `/reactivate` | T-02, T-04, T-05, T-06, T-07, T-09, T-10, T-26 | TC-01 U, TC-03 U, TC-15 U, TC-17 U, TC-20 A, TC-21 A, TC-22 A, TC-23 A, TC-24 A, TC-27 A, TC-30 A, TC-31 A, TC-32 A, TC-33 A, TC-34 A, TC-60 E, TC-64 E, TC-76 M, TC-87 A | 19 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-03** Asset categories | REQ-CAT-01, REQ-CAT-02, REQ-CAT-03, REQ-CAT-04 | BR-11, BR-12, BR-15 | NFR-02, NFR-07 | SCR-07; DLG-03, DLG-04 · FLOW-06 | `GET /categories`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` | T-02, T-05, T-11, T-12, T-26 | TC-17 U, TC-20 A, TC-21 A, TC-35 A, TC-36 A, TC-37 A, TC-64 E, TC-77 M, TC-87 A | 9 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-04** Asset records | REQ-AST-01, REQ-AST-02, REQ-AST-05, REQ-AST-06, REQ-MAP-01 | BR-01, BR-02, BR-04, BR-05, BR-06, BR-12, BR-13, BR-14, BR-16, BR-20, BR-21 | NFR-03, NFR-04, NFR-07, NFR-09 | SCR-06, SCR-05; DLG-02, DLG-07 · FLOW-02, 03, 04 | `POST /assets`, `POST /uploads/images`, `PUT /assets/:id`, `DELETE /assets/:id`, `POST/PUT /assets` | T-02, T-04, T-05, T-13, T-14, T-15, T-16, T-18, T-19, T-20, T-21, T-22, T-24, T-26, T-33 | TC-02 U, TC-05 U, TC-06 U, TC-08 U, TC-09 U, TC-10 U, TC-12 U, TC-16 U, TC-17 U, TC-20 A, TC-21 A, TC-38 A, TC-39 A, TC-40 A, TC-41 A, TC-43 A, TC-44 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-61 E, TC-63 E, TC-64 E, TC-73 M, TC-78 M, TC-87 A | 28 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-05** Asset photo | REQ-AST-07 | BR-03, BR-12 | NFR-07, NFR-08 | SCR-06 image field; SCR-05; SCR-04 popup · FLOW-02, 03 | `POST /uploads/images`, `POST/PUT /assets`, `GET /assets/:id/image` | T-05, T-17, T-21, T-26 | TC-13 U, TC-20 A, TC-21 A, TC-47 A, TC-64 E, TC-78 M, TC-87 A, TC-88 A | 8 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-06** Nearby-asset warning | REQ-MAP-06 | BR-04, BR-07, BR-08, BR-09, BR-21 | NFR-07, NFR-06 | DLG-01 · FLOW-02, 03 | `POST/PUT /assets` | T-14, T-16, T-18, T-21, T-22, T-24 | TC-07 U, TC-08 U, TC-09 U, TC-12 U, TC-42 A, TC-43 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-61 E, TC-63 E | 13 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-07** List, details, search, filters | REQ-AST-03, REQ-AST-04, REQ-AST-08, REQ-AST-09 | BR-02, BR-04, BR-14, BR-20, BR-23 | NFR-04, NFR-05, NFR-06 | SCR-03, SCR-05, SCR-09 · FLOW-05 | `GET /assets?page`, `GET /assets/:id`, `/image`, `/thumbnail`, `GET /assets?q`, `GET /map/assets?q`, `GET /assets`, `GET /map/assets` | T-02, T-14, T-15, T-16, T-17, T-18, T-19, T-20, T-22, T-24 | TC-08 U, TC-10 U, TC-11 U, TC-12 U, TC-17 U, TC-38 A, TC-39 A, TC-40 A, TC-45 A, TC-46 A, TC-48 A, TC-49 A, TC-50 A, TC-51 A, TC-52 A, TC-62 E, TC-63 E, TC-74 M, TC-88 A, TC-89 U | 20 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-08** Interactive map | REQ-MAP-02, REQ-MAP-03, REQ-MAP-04, REQ-MAP-05 | BR-02, BR-04, BR-12, BR-23 | NFR-04, NFR-06, NFR-10 | SCR-04 · FLOW-05 | `GET /map/assets`, `GET /assets/:id/thumbnail` | T-02, T-05, T-14, T-15, T-16, T-18, T-20, T-22, T-23, T-24, T-26 | TC-08 U, TC-12 U, TC-17 U, TC-20 A, TC-21 A, TC-39 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-62 E, TC-63 E, TC-64 E, TC-74 M, TC-75 M, TC-89 U | 17 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-09** Dashboard | REQ-DSH-01, REQ-DSH-02, REQ-DSH-03 | BR-02, BR-04 | NFR-06 | SCR-02 · FLOW-01 landing | `GET /dashboard` | T-02, T-14, T-16, T-18, T-22, T-24 | TC-08 U, TC-12 U, TC-17 U, TC-39 A, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-63 E, TC-79 M | 11 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-10** Bilingual, Saudi context | — (delivers NFR-02, NFR-04) | — | NFR-02, NFR-03, NFR-04, NFR-09 | All screens · FLOW-08 | — (no own endpoint; applies to all) | T-08, T-15, T-20, T-22, T-25, T-27 | TC-10 U, TC-11 U, TC-14 U, TC-60 E, TC-64 E, TC-71 M, TC-72 M, TC-73 M, TC-75 M, TC-80 M | 10 TCs passed with evidence; ACs verified; no open Critical/High |
| **F-11** Field-capture helpers (**Could**) | REQ-AST-07 AC5, REQ-MAP-01 AC3 | BR-03, BR-16 (still apply) | NFR-03 | SCR-06 (My location, camera) · FLOW-02, 03 optional steps | none new | T-29 | TC-85 M | **Deferred — out of approved scope (D-75)**; not in this delivery |


Columns of sections 1–4: requirement → screen(s) / dialog(s) (design.md) → API endpoint(s) (technical-spec.md 3, all under `/api`) →
implementation task(s) (`plan.md`) → planned test cases (`test-strategy.md` 8; type **U** unit · **A** API · **E** E2E
smoke · **M** manual · **R** release check).

## 1. Functional requirements (27)

| ID | Requirement | Screens / dialogs | API | Tasks | Tests |
|---|---|---|---|---|---|
| REQ-USR-01 | Log in | SCR-01 | `POST /auth/login`, `GET /auth/me`; 401 on all protected routes | T-04, T-05, T-06, T-09 | TC-01 U, TC-22 A, TC-23 A, TC-24 A, TC-20 A, TC-60 E |
| REQ-USR-02 | Log out | App frame, SCR-01 | `POST /auth/logout`; `Cache-Control: no-store` | T-03, T-06, T-09 | TC-25 A, TC-60 E |
| REQ-USR-03 | Create user | SCR-08, DLG-05 | `GET /users`, `POST /users` | T-07, T-10 | TC-30 A, TC-20 A, TC-64 E, TC-76 M, TC-87 A |
| REQ-USR-04 | Edit user | SCR-08, DLG-05 | `PATCH /users/:id` | T-07, T-10 | TC-31 A, TC-32 A, TC-34 A, TC-76 M |
| REQ-USR-05 | Deactivate / reactivate user | SCR-08, DLG-06 | `POST /users/:id/deactivate`, `/reactivate` | T-05, T-07, T-10 | TC-27 A, TC-32 A, TC-33 A, TC-76 M |
| REQ-AST-01 | Add asset | SCR-06, SCR-03/04 (button), DLG-01 | `POST /assets`, `POST /uploads/images` | T-16, T-21 | TC-38 A, TC-39 A, TC-20 A, TC-61 E, TC-64 E, TC-78 M, TC-87 A |
| REQ-AST-02 | Automatic asset number | SCR-06 (Edit, read-only), SCR-05 | `POST /assets` (server number); PUT refuses `assetNumber` | T-02, T-16 | TC-16 U, TC-38 A, TC-40 A |
| REQ-AST-03 | Asset list | SCR-03 | `GET /assets?page` | T-18 | TC-48 A, TC-74 M |
| REQ-AST-04 | Asset details | SCR-05, SCR-09 (MSG-16) | `GET /assets/:id`, `/image`, `/thumbnail` | T-16, T-17, T-19, T-20 | TC-46 A, TC-63 E |
| REQ-AST-05 | Edit asset | SCR-05, SCR-06 | `PUT /assets/:id` | T-16, T-21 | TC-40 A, TC-43 A, TC-44 A, TC-64 E, TC-78 M |
| REQ-AST-06 | Delete (archive) asset | SCR-05, DLG-02 | `DELETE /assets/:id` | T-16, T-19 | TC-45 A, TC-63 E |
| REQ-AST-07 | Asset image | SCR-06, SCR-05 | `POST /uploads/images`, `POST/PUT /assets` (`imageUploadId`, `removeImage`), `GET /assets/:id/image` | T-17, T-21, T-29 (AC5, Could) | TC-13 U, TC-47 A, TC-78 M, TC-87 A, TC-88 A, TC-85 M (AC5) |
| REQ-AST-08 | Search assets | SCR-03, SCR-04 | `GET /assets?q`, `GET /map/assets?q` | T-15, T-18, T-22 | TC-12 U, TC-49 A, TC-51 A, TC-62 E, TC-88 A, TC-89 U |
| REQ-AST-09 | Filter assets | SCR-03, SCR-04 | `GET /assets`, `GET /map/assets` (`categoryId`, `status`, `from`, `to`) | T-15, T-18, T-22 | TC-11 U, TC-50 A, TC-62 E |
| REQ-CAT-01 | View categories | SCR-07 | `GET /categories` | T-11, T-12 | TC-35 A, TC-64 E, TC-77 M |
| REQ-CAT-02 | Add category | SCR-07, DLG-03 | `POST /categories` | T-11, T-12 | TC-35 A, TC-77 M, TC-87 A |
| REQ-CAT-03 | Edit category | SCR-07, DLG-03 | `PUT /categories/:id` | T-11, T-12 | TC-36 A, TC-77 M |
| REQ-CAT-04 | Delete category | SCR-07, DLG-04 | `DELETE /categories/:id` | T-11, T-12 | TC-37 A, TC-77 M |
| REQ-MAP-01 | Pick location | SCR-06 (LocationPicker) | `POST/PUT /assets` (lat/lng, MSG-06, MSG-07) | T-13, T-16, T-20, T-33, T-21, T-29 (AC3, Could) | TC-05 U, TC-06 U, TC-41 A, TC-61 E, TC-73 M, TC-85 M |
| REQ-MAP-02 | Show all assets on map | SCR-04 | `GET /map/assets` | T-22 | TC-51 A, TC-74 M, TC-75 M |
| REQ-MAP-03 | Distinguish by status | SCR-04 (markers, legend) | `GET /map/assets` (`s`) | T-22, T-23 | TC-51 A, TC-75 M |
| REQ-MAP-04 | Asset data on selection | SCR-04 (popup) | `GET /map/assets`, `GET /assets/:id/thumbnail` | T-23 | TC-64 E, TC-75 M |
| REQ-MAP-05 | Search / filter on map | SCR-04 | `GET /map/assets` (same filters as list) | T-22, T-23 | TC-51 A, TC-62 E |
| REQ-MAP-06 | Nearby warning | SCR-06, DLG-01 | `POST/PUT /assets` → 409 `nearby`, `confirmNearby` | T-14, T-16, T-21 | TC-07 U, TC-08 U, TC-09 U, TC-42 A, TC-43 A, TC-61 E |
| REQ-DSH-01 | Total assets | SCR-02 | `GET /dashboard` | T-24 | TC-52 A, TC-79 M |
| REQ-DSH-02 | Assets by category | SCR-02 | `GET /dashboard` | T-24 | TC-52 A, TC-79 M |
| REQ-DSH-03 | Assets by status | SCR-02 | `GET /dashboard` | T-24 | TC-52 A, TC-79 M |

## 2. Business rules (22)

| ID | Rule (short) | Screens / dialogs | API / enforcement | Tasks | Tests |
|---|---|---|---|---|---|
| BR-01 | Asset number system-generated, unique, not editable | SCR-06, SCR-05 | `counters` in `POST /assets`; schemas refuse `assetNumber`; unique index | T-02, T-16 | TC-16 U, TC-17 U, TC-38 A, TC-40 A |
| BR-02 | Status is one of three | SCR-06 | Schema enum + check constraint | T-02, T-16 | TC-17 U, TC-39 A |
| BR-03 | ≤ 1 image, JPG/PNG, ≤ 5 MB | SCR-06 | `POST /uploads/images` (multipart limit, SkiaSharp), replace / remove | T-17, T-21 | TC-13 U, TC-47 A, TC-78 M, TC-87 A |
| BR-04 | Delete = archive; archived hidden everywhere | SCR-03/04/05, SCR-02 | `DELETE /assets/:id`; `is_archived = false` in every query; 404 for archived | T-14, T-16, T-18, T-22, T-24 | TC-08 U, TC-12 U, TC-45 A, TC-48 A, TC-49 A, TC-51 A, TC-52 A, TC-63 E |
| BR-05 | No view / restore of archived assets | — | No route exists | T-16, T-26 | TC-20 A, TC-45 A |
| BR-06 | Only current status | SCR-06 | Update in place; no history table | T-16 | TC-44 A |
| BR-07 | Nearby = ≤ 10 m | DLG-01 | Haversine ≤ 10.0 m | T-14 | TC-07 U, TC-42 A |
| BR-08 | Same category only | DLG-01 | Query by category | T-14 | TC-08 U, TC-42 A |
| BR-09 | Warning only; Admin can save | DLG-01 | 409 + `confirmNearby` | T-16, T-21 | TC-42 A, TC-61 E |
| BR-10 | Only Admin creates users; no sign-up | SCR-01, SCR-08 | `POST /users` Admin-only; no sign-up route | T-07, T-09 | TC-33 A, TC-20 A, TC-60 E |
| BR-11 | Category in use (incl. archived) cannot be deleted | DLG-04 | 409 MSG-19 + FK RESTRICT | T-02, T-11 | TC-17 U, TC-37 A |
| BR-12 | Viewer cannot change data | All (actions hidden), SCR-09 | Role per route; start-up check | T-05, T-26 | TC-20 A, TC-21 A, TC-64 E |
| BR-13 | Required fields and lengths | SCR-06 | Schemas + service checks; NOT NULL | T-04, T-16 | TC-02 U, TC-39 A, TC-87 A |
| BR-14 | Registration date by system, not editable | SCR-06, SCR-05 | Set at create (Riyadh); schemas refuse it | T-15, T-16 | TC-10 U, TC-38 A, TC-40 A |
| BR-15 | Category names unique per language | DLG-03 | Per-language keys, unique indexes | T-02, T-11 | TC-17 U, TC-35 A, TC-36 A, TC-87 A |
| BR-16 | Location inside Saudi Arabia | SCR-06 (MSG-06 from API) | NetTopologySuite `Covers`, server only | T-13, T-16 | TC-05 U, TC-06 U, TC-41 A |
| BR-17 | No own role change / self-deactivation | SCR-08, DLG-05 | 409 MSG-23 | T-07, T-10 | TC-31 A, TC-33 A, TC-76 M |
| BR-18 | At least one active Admin | DLG-05, DLG-06 | Count in transaction → 409 MSG-24 | T-07 | TC-15 U, TC-32 A |
| BR-19 | Deactivate, never delete; inactive cannot log in | SCR-01, SCR-08 | MSG-04 at login; `is_active` re-checked every request; no delete route | T-05, T-06, T-07 | TC-24 A, TC-27 A, TC-33 A |
| BR-20 | Asset names may repeat | SCR-06, SCR-03 | No uniqueness check | T-16, T-18 | TC-38 A, TC-49 A |
| BR-21 | Nearby on add and on location/category change; active only; excludes self | DLG-01 | Change detection + `id <> self` | T-14, T-16 | TC-08 U, TC-09 U, TC-43 A |
| BR-22 | Usernames case-insensitive, passwords case-sensitive | SCR-01, DLG-05 | `username_key` unique; exact password | T-02, T-04, T-06, T-07 | TC-01 U, TC-03 U, TC-17 U, TC-22 A, TC-23 A, TC-30 A, TC-31 A, TC-60 E |
| BR-23 | Arabic search ignores letter variants and diacritics; stored data unchanged | SCR-03, SCR-04 | `name_key` normalization (spec 2.4, 3.5); `GET /assets?q`, `GET /map/assets?q` | T-15 | TC-89 U, TC-49 A |

## 3. Non-functional requirements (10)

| ID | Requirement (short) | Screens | Approach (spec) | Tasks | Tests |
|---|---|---|---|---|---|
| NFR-01 | Browsers: latest Chrome, Edge, Safari, Firefox | All | 6.4 | T-01 | TC-70 M |
| NFR-02 | AR (default) + EN, RTL / LTR | All | ADR-07, 6.2 | T-08, T-25, T-27 | TC-14 U, TC-60 E (all smoke in AR and EN), TC-72 M |
| NFR-03 | Desktop and mobile, 360 – 1920 px | All | 6.2 | T-08, T-25, T-27 | TC-60 … TC-64 E (360 / 1366), TC-71 M |
| NFR-04 | Saudi context: map view, Gregorian DD/MM/YYYY, Asia/Riyadh | SCR-04, all dates | 6.2, 6.3, ADR-07 | T-15, T-20, T-22, T-25 | TC-10 U, TC-11 U, TC-72 M, TC-75 M |
| NFR-05 | Initial volume: 50 user accounts, 10,000 assets | SCR-03, SCR-04, SCR-02 | 6.1 | T-22, T-28 | TC-74 M |
| NFR-06 | Performance targets (3 s / 2 s) | SCR-02, SCR-03, SCR-04 | 6.1 (paging, indexes, gzip, clustering, lazy map) | T-18, T-22, T-24, T-28 | TC-51 A (payload), TC-74 M |
| NFR-07 | Security: login, server-side roles and BR-17/18, hashing, HTTPS, upload checks | All | Section 5 | T-03, T-04, T-05, T-06, T-17, T-26 | TC-03 U, TC-04 U, TC-20 A, TC-21 A, TC-25 A, TC-26 A, TC-28 A, TC-29 A, TC-47 A, TC-54 A, TC-81 M, TC-84 M (optional Postman), TC-19 U, TC-65 E, TC-88 A |
| NFR-08 | Data protection: nothing public, minimal personal data | All | 2.1, 5, 7.1 | T-02, T-17, T-26 | TC-13 U (EXIF/GPS removed), TC-20 A, TC-53 A, TC-81 M |
| NFR-09 | Usability: one-click menu, helpful messages | All | design 1.2, 4.10; 6.4 | T-08, T-20, T-25 | TC-73 M, TC-80 M |
| NFR-10 | Map service covers KSA, licence and cost respected | SCR-04, SCR-06 | ADR-02, technical-decisions 2 / 2a | T-20, T-30 | TC-18 U, TC-29 A, TC-82 M |

## 4. Phase 02 inputs and review points

| ID | Topic | Handled by | Tasks | Tests |
|---|---|---|---|---|
| DR-13 / E-01 | Real Saudi boundary, server | ADR-03, spec 3.5 | T-13, T-16 | TC-06 U, TC-41 A |
| DR-17 / E-02 | Server-side permissions, API tests | ADR-05, spec 5.3 | T-05, T-26 | TC-20 A, TC-21 A |
| DR-18 / E-03 | Keyboard location picking | ADR-02, spec 6.3 | T-33 | TC-73 M |
| DQ-07 / E-04 | Session timeout 30 min | ADR-05, spec 5.1 | T-05 | TC-26 A |
| DQ-06 | Session ends after deactivation | spec 5.1 | T-05, T-07 | TC-27 A |
| E-05 | Map technology | ADR-02 | T-20, T-22 | TC-18 U, TC-75 M |
| E-06 | Font | ADR-07 | T-08 | TC-72 M |
| E-07 / DR-12 | DD/MM/YYYY date fields | ADR-07, spec 6.2 | T-15, T-18 | TC-11 U, TC-50 A, TC-72 M |
| E-08 / DQ-10 | Username letter case | ADR-05, spec 2.1 | T-02, T-04 | TC-01 U, TC-22 A |
| DR-19 | Show / hide password | design 5.6c | T-09 | TC-73 M |
| DQ-05 / DQ-09 | Unsaved changes, no categories | design SCR-06 | T-21 | TC-78 M |
| P-10 | MSG-40 "Page not found" | spec 1.4 | T-08 | TC-14 U, TC-83 M |
| TQ-05 | Login lockout per username + IP (only if confirmed) | spec 5.1 | T-31 | TC-86 A |
| TQ-11 | Arabic search normalization — **answered yes** (BO, 2026-12-13) → BR-23 | spec 2.4, 3.5 | T-15 | TC-89 U |
| P-12 | 5 MB = 5,242,880 bytes | spec 3.1 | T-17 | TC-87 A |
| Spec 5.7 | Stored XSS protection (React escaping, `textContent` popups, i18n without HTML) | spec 5.7 | T-08, T-23, T-27 | TC-19 U, TC-65 E |
| ADR-09 | One-command build / run (`scripts/build.ps1`, `build.sh`), one URL | ADR-09 rev 4, spec 8.2 | T-01 | CI builds through `build.sh`; T-01 "done when"; TC-90 R |
| ADR-09 | Demo mode: first-run seed, loopback / IIS guard | ADR-09, spec 8.1, 8.3 | T-28 | TC-91 A |
| ADR-11 / D-46, D-67, D-70 | Oracle migration set + CI Oracle job — **after delivery (T-34)**; until it passes Oracle is designed for, not tested | ADR-11, ADR-08 | T-34 | All repository + API TCs on Oracle (test-strategy 2) |
| D-61 | Map engine check first; one engine; no key in any package | ADR-02 rev 5 | T-20, T-32 | TC-82 M, TC-90 R |
| Phase 06 gate | Runs from a clean setup: reviewer package (self-contained `win-x64` zip, GitHub Release) and clean-machine check | ADR-09, spec 8.2 | T-32 | TC-90 R |

## 5. Completeness check

| Check | Result |
|---|---|
| Every REQ has screen, API, task and at least one test | ✅ 27 / 27 |
| Every BR has enforcement, task and at least one automated test | ✅ 22 / 22 |
| Every NFR has an approach, task and at least one test | ✅ 10 / 10 |
| Every TC listed here exists in `test-strategy.md` 10, and every task exists in `plan.md` | ✅ checked by script on 2026-12-13 |
| Every Must Feature has REQ/NFR, screen, task and at least one test (section 0) | ✅ 10 / 10; F-11 (Could) **Deferred** (D-75) → T-29, TC-85 later |
