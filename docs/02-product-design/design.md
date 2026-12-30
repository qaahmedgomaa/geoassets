# GeoAssets — Product Design (Phase 02)

| Item | Value |
|---|---|
| Version | 1.8 |
| Date | 2026-12-13 |
| Input | `docs/01-business-analysis/features.md` v1.0 (F-01 … F-11) and `requirements.md` v1.4 (v1.0 **Approved**, D-27; v1.4 pending BO confirmation in the joint review), `clarifications.md`, Business Owner answers to DQ-01 … DQ-10, `decisions-log.md` |
| Outputs | This document (sections 0–11) · `design-system.md` (tokens, components C-01 … C-37, patterns) · `edge-cases.md` (edge-case matrix per Feature, DQ-11) · `review-findings.md` (DR-01 … DR-51) · clickable prototype `prototype/index.html` with component gallery (`#/gallery`) · visual baselines `screens/` (92 screenshots) · `tools/` (capture and check scripts) |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). Includes the visual approval. |

### Version history
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | Step 1: sitemap, navigation, user flows, design questions DQ-01 … DQ-09. |
| 1.0 | 2026-12-10 | Business Owner answered DQ-01 … DQ-09. Decisions applied to flows. Step 2 added: screen specifications, message catalog, UI guidelines, requirements coverage, prototype. |
| 1.1 | 2026-12-10 | Design review in a real browser (desktop + 400 px mobile, AR + EN): findings DR-01 … DR-11 in `review-findings.md`. Fixed in this document and in the prototype: text wrapping rule, toast position, drawer closing, button alignment, legend above the map, map error state on every map, specific success messages (MSG-10 changed, MSG-33 … MSG-38 added), asset number and date hidden on the Add form (requirements.md v1.2). |
| 1.2 | 2026-12-10 | Automated test run (`prototype-test-report.md`): findings DR-12 … DR-18 added to `review-findings.md`. Fixed: DR-12 (dates entered and shown as DD/MM/YYYY, rule 5.6b, MSG-39), DR-15 (map error state on all three maps), DR-16 (demo quick login restores demo users). DR-13, DR-17, DR-18 recorded as inputs for Phase 03 (new section 8). DR-14 raised as design question DQ-10 (open). Approval moved to section 9. |
| 1.3 | 2026-12-10 | Business Owner answered DQ-10: usernames are case-insensitive, passwords case-sensitive (new BR-22 in requirements.md v1.3). Applied to FLOW-01, FLOW-07, SCR-01, SCR-08, DLG-05, the prototype and E-08. DR-14 resolved. |
| 1.4 | 2026-12-10 | Enhancement DR-19 (design decision, no business rule change): show/hide toggle on every password field (SCR-01, DLG-05). New UI guideline 5.6c; SCR-01 and DLG-05 updated; NFR-09 coverage updated. |
| 1.4a | 2026-12-10 | Status changed to "Complete — pending joint review with Phases 01 and 03" after the Business Owner's voice message of 2026-12-10, 19:30 (see section 9). No content change. |
| 1.5 | 2026-12-13 | CR-02 (manager review): taking the photo with the phone camera is **Could** (F-11), like "My location" (DQ-04); the Must image field is a file choice. The prototype keeps `capture="environment"` as a demonstration of the Could item. No other change. |
| 1.8 | 2026-12-16 | **User's decisions on the visual review TC-81a (D-96):** DC-06 (row links shown as links), DC-07 (counter at the end of the line), DC-09 (single action primary, C-01 rule) accepted — BO approval pending; DC-08 rejected → BUG-16. Prototype and 32 baselines updated (`screens/`). |
| 1.7 | 2026-12-13 | **User's visual review (closing point 2 of review 3, D-72):** VR-01 → BUG-01 + DC-02 (date picker, 5.6b, C-07); VR-02 → DC-01 (toast, 4.x, 5.9, C-21); VR-03 camera input `accept="image/*"`, phone test route, decision pending (F-11 unchanged); VR-04 → BUG-02 (long text, C-09). DC register opened (10.1). 12 baselines re-captured (`screens/README.md`). **Then DC-03 (user decision, D-73): toast at the top center of the content area, same in AR and EN** (4.x, 5.9, C-21); 4 gallery baselines re-captured. |
| 1.6 | 2026-12-13 | **Batch 2 (product-design skill, all steps).** New section 0 Feature map (Feature → screens/dialogs → flows → roles). Every screen and dialog lists its Features/REQ and the design-system components it uses. New `design-system.md` (tokens with contrast ratios, 37 components with all states, 8 patterns) and component gallery in the prototype. New `edge-cases.md` (matrix per Feature; new design question **DQ-11**, concurrent changes). Quality evaluation (Nielsen's 10 + WCAG 2.1 AA basics + automated checks): DR-20 … DR-51 in `review-findings.md`; small ones fixed in the prototype and here (e.g. amber text colour, control borders, keyboard row links, dialog focus, error linking, "Filters (n)", Edit/Delete at the bottom on phones). **F-11 (Could)** marked everywhere: "My location" and a separate "Take photo with camera" control. MSG-40 "Page not found" added (P-10, DR-51). New section 10 Design change control (DC-NN, visual regression + human review) and section 11 Visual approval package (screenshots AR/EN × 360/1366 px). The old 1.4 status-only row is renamed 1.4a (two rows had the same number). |

Design principles (from the requirements):
- Simple internal tool for 50 users. Few screens, one main menu. (NFR-09)
- Arabic is the default language (RTL); English is LTR. Every screen is designed for both. (NFR-02, Q-21)
- Mobile first: every screen works at 360 px width and up to 1920 px. (NFR-03)
- The Viewer never sees an action they cannot perform. The server also refuses it. (BR-12, NFR-07)
- No technology choices here (framework, map library). That is Phase 03. (NFR-10)
- Screens are built **only** from the design system (`design-system.md`, components C-01 … C-37, patterns P-*).

---

## 0. Feature map

Every Feature of `features.md` and where the design delivers it. F-10 applies to every screen. **F-11 is Could**
(optional enhancement, DQ-04, CR-02): its controls are marked in the prototype with the CouldTag (C-24) and can be
left out without changing any other screen.

| Feature | Priority | Screens / dialogs | User flows | Roles | Main components |
|---|---|---|---|---|---|
| F-01 Sign-in and session | Must | SCR-01; app frame (Log out); SCR-09 (MSG-17, MSG-40) | FLOW-01 | Admin, Viewer (anonymous: SCR-01 only) | C-05, C-06, C-22, C-29, C-30 |
| F-02 User management | Must | SCR-08; DLG-05, DLG-06 | FLOW-07 | Admin (Viewer → MSG-17) | C-13, C-17/C-18, C-32, C-06, C-10 |
| F-03 Asset categories | Must | SCR-07; DLG-03, DLG-04 | FLOW-06 | Admin manages; Viewer views | C-17/C-18, C-32, C-27 |
| F-04 Asset records (add, edit, archive) | Must | SCR-06 (add/edit), SCR-05 (Edit/Delete), menu and SCR-03/04 "Add asset"; DLG-02, DLG-07 | FLOW-02, FLOW-03, FLOW-04 | Admin | C-05, C-08, C-09, C-10, C-37, C-32 |
| F-05 Asset photo | Must (camera: Could → F-11) | SCR-06 image field; SCR-05 photo; SCR-04 popup thumbnail | FLOW-02, FLOW-03 | Admin manages; all view | C-11, C-36 |
| F-06 Nearby-asset warning | Must | DLG-01 (from SCR-06) | FLOW-02, FLOW-03 | Admin | C-32 (warning), C-17 |
| F-07 List, details, search, filters | Must | SCR-03, SCR-05, SCR-09 (MSG-16) | FLOW-05 | Admin, Viewer | C-04, C-17/C-18, C-19, C-20, C-27 |
| F-08 Interactive map view | Must | SCR-04 (popup, legend); shared filters with SCR-03 | FLOW-05 | Admin, Viewer (no actions in popup) | C-33, C-34, C-35, C-36, C-20 |
| F-09 Dashboard | Must | SCR-02 | (landing after FLOW-01) | Admin, Viewer | C-15, C-16, C-12 |
| F-10 Bilingual, Saudi context | Must | All screens incl. SCR-01 | FLOW-08 | Everyone | C-03, C-07, all (RTL/LTR) |
| F-11 Field-capture helpers | **Could** | SCR-06: "My location" button (REQ-MAP-01 AC3) and "Take photo with camera" (REQ-AST-07 AC5) | FLOW-02, FLOW-03 (optional steps) | Admin | C-37 (My location), C-11 (camera), C-22 warning (MSG-32) |

Check: 11 / 11 Features have at least one screen and one flow (F-09 is reached by FLOW-01's landing step; it has no
other flow because it has no actions, DQ-03).

---

## 1. Sitemap & Navigation

### 1.1 Screens

| ID | Screen (EN) | الشاشة (AR) | Purpose | Admin | Viewer | Features | Covers |
|---|---|---|---|---|---|---|---|
| SCR-01 | Login | تسجيل الدخول | Log in; choose language before login | ✅ | ✅ | F-01, F-10 | REQ-USR-01, NFR-02 |
| SCR-02 | Dashboard (home) | لوحة المؤشرات | Total, by category, by status | ✅ | ✅ | F-09 | REQ-DSH-01 … 03 |
| SCR-03 | Assets — List view | الأصول — قائمة | Paged list with search and filters | ✅ | ✅ | F-07 (F-04 entry) | REQ-AST-03, -08, -09 |
| SCR-04 | Assets — Map view | الأصول — خريطة | Same search and filters, markers by status, legend, popup | ✅ | ✅ | F-08, F-05 (thumbnail) | REQ-MAP-02 … 05 |
| SCR-05 | Asset details | تفاصيل الأصل | All data of one asset, small map, image | ✅ | ✅ (read-only) | F-07, F-05, F-04 (Edit/Delete) | REQ-AST-04 |
| SCR-06 | Asset form (Add / Edit) | نموذج الأصل (إضافة / تعديل) | Enter data, pick location on map, image | ✅ | ❌ | F-04, F-05, F-06, F-11 (Could) | REQ-AST-01, -02, -05, -07, REQ-MAP-01, -06 |
| SCR-07 | Categories | التصنيفات | List; Admin adds, renames, deletes | ✅ | ✅ (read-only) | F-03 | REQ-CAT-01 … 04 |
| SCR-08 | Users | المستخدمون | List; create, edit, deactivate / reactivate | ✅ | ❌ | F-02 | REQ-USR-03 … 05 |
| SCR-09 | Message pages | صفحات الرسائل | "Asset not found", "Access denied", "Page not found" | ✅ | ✅ | F-01, F-07 | REQ-AST-04 AC3, BR-12, NFR-07, P-10 |

Dialogs (open on top of a screen, no own URL):

| ID | Dialog | Opened from | Features | Covers |
|---|---|---|---|---|
| DLG-01 | Nearby assets warning — "Save anyway" / "Cancel" | SCR-06 on save | F-06 | REQ-MAP-06, BR-07 … 09, BR-21 |
| DLG-02 | Delete (archive) asset — confirm | SCR-05 | F-04 | REQ-AST-06 |
| DLG-03 | Category form (add / rename) | SCR-07 | F-03 | REQ-CAT-02, -03, BR-15 |
| DLG-04 | Delete category — confirm | SCR-07 | F-03 | REQ-CAT-04, BR-11 |
| DLG-05 | User form (create / edit / reset password) | SCR-08 | F-02 | REQ-USR-03, -04, BR-17 |
| DLG-06 | Deactivate user — confirm | SCR-08 | F-02 | REQ-USR-05, BR-17, BR-18, DQ-08 |
| DLG-07 | Discard unsaved changes — confirm | SCR-06 (leave or switch language) | F-04, F-10 | DQ-05 |

Design notes:
- SCR-03 and SCR-04 are **one Assets screen with two views** (List | Map). Search and filters are shared, so the list and the map always show the same set of assets. (REQ-MAP-05 AC1, Q-10)
- "Add asset" is a button on SCR-03/04 and an item in the main menu (one click, NFR-09). Edit and Delete are on SCR-05; the map popup links to SCR-05.
- Archived assets have no screen. (BR-05)

### 1.2 Main menu

| # | Menu item (EN) | (AR) | Goes to | Admin | Viewer |
|---|---|---|---|---|---|
| 1 | Dashboard | لوحة المؤشرات | SCR-02 | ✅ | ✅ |
| 2 | Asset list | قائمة الأصول | SCR-03 | ✅ | ✅ |
| 3 | Map | الخريطة | SCR-04 | ✅ | ✅ |
| 4 | Add asset | إضافة أصل | SCR-06 (add) | ✅ | ❌ hidden |
| 5 | Categories | التصنيفات | SCR-07 | ✅ | ✅ |
| 6 | Users | المستخدمون | SCR-08 | ✅ | ❌ hidden |
| — | Language switch: "English" / "العربية" | | Same screen, other language | ✅ | ✅ |
| — | User name + Log out | تسجيل الخروج | SCR-01 | ✅ | ✅ |

Layout of the menu:
- **Desktop (≥ 1024 px):** side menu, always visible. Right side in Arabic (RTL), left side in English (LTR). Top bar shows the user name, language switch and Log out.
- **Mobile (< 1024 px):** top bar with a menu button (☰). The menu opens as a drawer from the right (AR) or left (EN). Language switch and Log out are at the bottom of the drawer.
- **Closing the drawer (DR-04):** a close button (✕) at the top of the drawer, a tap on the dark area outside it, the `Esc` key, or choosing a menu item. The page behind is dimmed while the drawer is open.
- After login, every user lands on **SCR-02 Dashboard**.

### 1.3 Sitemap

```mermaid
flowchart TD
    L["SCR-01 Login"] --> D["SCR-02 Dashboard (home)"]
    D --- M{{"Main menu"}}
    M --> AL["SCR-03 Assets — List"]
    M --> AM["SCR-04 Assets — Map"]
    AL <-->|"switch view, filters kept"| AM
    AL --> AD["SCR-05 Asset details"]
    AM -->|"marker popup → details"| AD
    M -.->|"Admin only"| AF["SCR-06 Asset form"]
    AL -.->|"Admin: Add"| AF
    AD -.->|"Admin: Edit"| AF
    AD -.->|"Admin: Delete"| DLG2["DLG-02 Confirm archive"]
    AF -.-> DLG1["DLG-01 Nearby warning"]
    AF -.-> DLG7["DLG-07 Discard changes"]
    M --> C["SCR-07 Categories"]
    C -.->|"Admin"| DLG3["DLG-03 Category form"]
    C -.->|"Admin"| DLG4["DLG-04 Confirm delete"]
    M -.->|"Admin only"| U["SCR-08 Users"]
    U -.-> DLG5["DLG-05 User form"]
    U -.-> DLG6["DLG-06 Confirm deactivate"]
    M -->|"Log out"| L
```
Dashed lines = Admin only.

### 1.4 Role visibility per screen

| Element | Admin | Viewer |
|---|---|---|
| Menu items "Add asset", "Users" | shown | hidden |
| "Add asset" button on SCR-03 / SCR-04 | shown | hidden |
| Edit / Delete buttons on SCR-05 | shown | hidden |
| Map popup (SCR-04) | data + "Details" link | data + "Details" link (no actions, REQ-MAP-04 AC2) |
| Add / Rename / Delete on SCR-07 | shown | hidden (REQ-CAT-01 AC2) |
| Direct URL to SCR-06 or SCR-08 | opens | SCR-09 "Access denied" (BR-12, NFR-07) |

---

## 2. User Flows

Legend: rectangles = screens or steps, diamonds = decisions, edges marked `❌` = error / negative paths from the acceptance criteria.

### FLOW-01 — Log in / log out / session end
Covers: REQ-USR-01, REQ-USR-02, BR-19, BR-22, NFR-02, NFR-07, Q-21, DQ-01, DQ-06, DQ-07, DQ-10

```mermaid
flowchart TD
    S(["User opens any URL"]) --> A{"Logged in?"}
    A -->|"Yes"| P["Requested page (if role allows)"]
    A -->|"No"| L["SCR-01 Login — last language used on this device; Arabic (RTL) on first use"]
    L -.->|"❌ Browser Back after log out: no data, stays on Login"| L
    L --> LG{"Switch language?"}
    LG -->|"Yes"| L2["Login shown in English (LTR); choice remembered on this device"] --> F
    LG -->|"No"| F["Enter username + password → Log in"]
    F --> V{"Fields filled?"}
    V -->|"❌ No"| E1["Field error: required"] --> F
    V -->|"Yes"| C{"Credentials valid? (username any letter case; password exact case)"}
    C -->|"❌ No"| E2["'Invalid username or password' (does not say which)"] --> F
    C -->|"Yes"| AC{"Account active?"}
    AC -->|"❌ No"| E3["Login refused: account inactive"] --> F
    AC -->|"Yes"| D["SCR-02 Dashboard"]
    D --> O["Log out: session ends"] --> L
    D --> R["Any later request to the server"]
    R --> RA{"Account still active?"}
    RA -->|"❌ No (deactivated meanwhile)"| X["Request refused, no data returned; session ends → SCR-01 with 'Your session has ended'"]
    RA -->|"Yes"| RT{"Session timed out? (value decided in Phase 03)"}
    RT -->|"❌ Yes"| X
    RT -->|"No"| P
```

### FLOW-02 — Add asset (with nearby warning)
Covers: REQ-AST-01, REQ-AST-02, REQ-AST-07, REQ-MAP-01, REQ-MAP-06, BR-03, BR-07 … 09, BR-13, BR-14, BR-16, BR-20, BR-21, DQ-04, DQ-05, DQ-09

```mermaid
flowchart TD
    S(["Admin: menu 'Add asset' or button on Assets"]) --> K{"Any categories exist?"}
    K -->|"❌ No"| NC["'Add a category first' + link to SCR-07 Categories"]
    K -->|"Yes"| F["SCR-06 empty form; no asset number or date yet (assigned on save)"]
    F --> I["Enter name, category, status, notes (optional)"]
    I --> LOC["Tap map to place marker / drag it. Could (F-11): 'My location' (GPS). No manual coordinates."]
    LOC --> IMG{"Add image? (optional field; choose a file — camera capture is Could, F-11)"}
    IMG -->|"Yes"| UP{"JPG/PNG and ≤ 5 MB?"}
    UP -->|"❌ No"| EI["Error under image field; file not kept"] --> IMG
    UP -->|"Yes"| PRE["Preview shown"] --> SV
    IMG -->|"No"| SV["Save"]
    SV --> VAL{"Required fields filled and within limits?"}
    VAL -->|"❌ No"| EV["Field errors shown; data kept"] --> I
    VAL -->|"Yes"| KSA{"Location inside Saudi Arabia?"}
    KSA -->|"❌ No"| EK["Error: location must be inside Saudi Arabia"] --> LOC
    KSA -->|"Yes"| NB{"Active asset of same category ≤ 10 m?"}
    NB -->|"No"| OK["Saved: number + registration date assigned; success message"]
    NB -->|"Yes"| W["DLG-01 Nearby warning: list number, name, distance"]
    W -->|"Save anyway"| OK
    W -->|"Cancel"| F2["Back to form, data kept"] --> LOC
    OK --> DET["SCR-05 details of the new asset"]
    F -->|"Leave with unsaved data"| DC["DLG-07 'Discard unsaved changes?'"]
    DC -->|"Discard"| OUT["Go to chosen page"]
    DC -->|"Stay"| F
```
Notes: a duplicate asset name is **not** an error (BR-20). A Viewer never reaches this flow; a direct URL shows SCR-09 "Access denied".

### FLOW-03 — Edit asset
Covers: REQ-AST-05, REQ-AST-07, REQ-MAP-01, REQ-MAP-06, BR-06, BR-14, BR-16, BR-21, DQ-05

```mermaid
flowchart TD
    S(["Admin on SCR-05 → Edit"]) --> F["SCR-06 filled form; asset number and registration date read-only"]
    F --> CH["Change name / category / status / location / image / notes"]
    CH --> SV["Save"]
    SV --> VAL{"Required fields and limits OK?"}
    VAL -->|"❌ No"| EV["Field errors; nothing saved"] --> CH
    VAL -->|"Yes"| KSA{"Location inside Saudi Arabia?"}
    KSA -->|"❌ No"| EK["Location error"] --> CH
    KSA -->|"Yes"| LC{"Location or category changed?"}
    LC -->|"No"| OK["Saved; success message; only new status kept"]
    LC -->|"Yes"| NB{"OTHER active asset, same category, ≤ 10 m? (edited asset excluded)"}
    NB -->|"No"| OK
    NB -->|"Yes"| W["DLG-01 Nearby warning"]
    W -->|"Save anyway"| OK
    W -->|"Cancel"| CH
    OK --> DET["SCR-05 shows new values (also list, map, dashboard)"]
    F -->|"Cancel / leave with unsaved changes"| DC["DLG-07 'Discard unsaved changes?'"]
    DC -->|"Discard"| DET0["SCR-05 unchanged"]
    DC -->|"Stay"| CH
```

### FLOW-04 — Delete (archive) asset
Covers: REQ-AST-06, BR-04, BR-05

```mermaid
flowchart TD
    S(["Admin on SCR-05 → Delete"]) --> C["DLG-02: 'Delete asset [number] – [name]? It will no longer appear in the list, map or dashboard.'"]
    C -->|"Cancel"| N["Dialog closes; nothing changes"]
    C -->|"Confirm"| A["Asset archived"]
    A --> L["SCR-03 list with success message; asset gone from list, search, map, dashboard"]
    A -.->|"later: old URL opened"| NF["SCR-09 'Asset not found'"]
```
Viewer: no Delete button; a direct request is refused (REQ-AST-06 AC4).

### FLOW-05 — Search & filter (list and map)
Covers: REQ-AST-03, REQ-AST-08, REQ-AST-09, REQ-MAP-02 … 05, BR-04, NFR-04, DQ-02

```mermaid
flowchart TD
    S(["Any user opens Assets (List or Map)"]) --> E{"Any active assets?"}
    E -->|"No"| EM["Empty state: 'No assets yet' (+ 'Add asset' for Admin)"]
    E -->|"Yes"| V["All active assets: list newest first, 20 per page / markers by status + legend"]
    V --> Q["Type name or number in search (partial, case-insensitive)"]
    V --> FI["Set filters: category, status, date from–to (DD/MM/YYYY)"]
    FI --> DR{"'From' after 'To'?"}
    DR -->|"❌ Yes"| ED["Validation message; filter not applied"] --> FI
    DR -->|"No"| AP["Apply"]
    Q --> AP
    AP --> R{"Any match?"}
    R -->|"❌ No"| NR["'No results' (list) / no markers + 'No results' (map)"]
    R -->|"Yes"| RS["Matching active assets only"]
    RS --> SW{"Switch List ↔ Map"}
    SW --> RS2["Same result set in the other view"]
    RS --> SEL["List: open row / Map: tap marker → popup → 'Details'"] --> DET["SCR-05"]
    NR --> CL["'Clear filters'"] --> V
    RS --> CL
```

### FLOW-06 — Manage categories
Covers: REQ-CAT-01 … 04, BR-11, BR-15

```mermaid
flowchart TD
    S(["User opens SCR-07 Categories"]) --> R{"Role?"}
    R -->|"Viewer"| RO["List only (names in current language); no actions"]
    R -->|"Admin"| L["List with Add / Rename / Delete"]
    L --> ADD["Add → DLG-03 (Arabic name + English name)"]
    L --> REN["Rename → DLG-03 filled"]
    ADD --> SV["Save"]
    REN --> SV
    SV --> V1{"Both names filled?"}
    V1 -->|"❌ No"| E1["Field error"] --> SV
    V1 -->|"Yes"| V2{"Name already used in the same language?"}
    V2 -->|"❌ Yes"| E2["Error: name already used; nothing saved"] --> SV
    V2 -->|"No"| OK["Saved; list updated; new names shown everywhere"]
    L --> DEL["Delete → DLG-04 confirm"]
    DEL -->|"Cancel"| L
    DEL -->|"Confirm"| U{"Linked to any asset (incl. archived)?"}
    U -->|"❌ Yes"| E3["Refused: 'Category is in use'"] --> L
    U -->|"No"| DOK["Category removed"] --> L
```

### FLOW-07 — Manage users
Covers: REQ-USR-03, REQ-USR-04, REQ-USR-05, BR-10, BR-17, BR-18, BR-19, BR-22, DQ-06, DQ-08, DQ-10

```mermaid
flowchart TD
    S(["Admin opens SCR-08 Users"]) --> L["User list: name, username, role, Active/Inactive"]
    S0(["Viewer opens Users URL"]) -->|"❌"| AD["SCR-09 Access denied"]
    L --> C["Create → DLG-05 empty"]
    C --> CS["Save"]
    CS --> CV{"All fields filled, password ≥ 8, username unique ignoring letter case?"}
    CV -->|"❌ No"| CE["Field error; user not created"] --> C
    CV -->|"Yes"| COK["User created as Active"] --> L
    L --> E["Edit → DLG-05 filled"]
    E --> SELF{"Own account?"}
    SELF -->|"Yes"| RO["Role field read-only; no Deactivate"]
    SELF -->|"No"| ED["Name, username, role, new password editable"]
    RO --> ES["Save"]
    ED --> ES
    ES --> EV{"Username unique ignoring letter case (other users only)? Would any active Admin remain?"}
    EV -->|"❌ No"| EE["Error message; nothing changes"] --> E
    EV -->|"Yes"| EOK["Saved; role change applies at next login"] --> L
    L --> D["Deactivate (other user) → DLG-06 confirm"]
    D -->|"Cancel"| L
    D -->|"Confirm"| DV{"At least one active Admin remains?"}
    DV -->|"❌ No (e.g. two Admins deactivate each other)"| DE["Refused with message"] --> L
    DV -->|"Yes"| DOK["User Inactive; cannot log in; an open session ends at its next server request (FLOW-01)"] --> L
    L --> RA["Reactivate inactive user (no confirmation)"] --> RAOK["User Active; can log in"] --> L
```
No "Delete user" action exists (BR-19). No sign-up on SCR-01 (BR-10).

### FLOW-08 — Switch language
Covers: NFR-02, NFR-04, Q-17, Q-21, DQ-01, DQ-05

```mermaid
flowchart TD
    S(["Any screen, including SCR-01 Login"]) --> D["Language: last choice on this device; Arabic (RTL) on first use"]
    D --> T["Tap 'English' in top bar / drawer"]
    T --> UF{"On SCR-06 with unsaved changes?"}
    UF -->|"Yes"| DC["DLG-07 'Discard unsaved changes?'"]
    DC -->|"Stay"| D
    DC -->|"Discard"| EN
    UF -->|"No"| EN["Same screen in English, LTR: labels, messages, statuses, category names; menu moves to the left; choice remembered on this device"]
    EN --> T2["Tap 'العربية'"] --> D
    EN --> K["Kept the same in both: asset names and notes (shown as entered), asset numbers, dates DD/MM/YYYY"]
```

---

## 3. Design Questions

All design questions (DQ-01 … DQ-10) were answered by the Business Owner on 2026-12-10. Answers are recorded exactly as received (Arabic). DQ-10 came from design review finding DR-14.
The decisions are applied in the flows (section 2), screens (section 4) and prototype.

| ID | Screen / Flow | Question | Why it matters | Proposed default | Answer (Business Owner) | Status |
|---|---|---|---|---|---|---|
| DQ-01 | FLOW-08, all screens | Is the chosen language remembered for the next visit? | NFR-02 says the user can switch; it does not say if the choice is kept. | Remembered on the same device/browser. A new device starts in Arabic. | (1) اللغة: معتمد، يتم الاحتفاظ باختيار اللغة على نفس الجهاز، وتكون العربية هي اللغة الافتراضية عند الاستخدام لأول مرة. | Answered |
| DQ-02 | SCR-03 | What is the default sort order and page size of the asset list? Can the user change the sort? | REQ-AST-03 requires paging but no order. | Newest registration first, 20 per page. No user sorting. | (2) قائمة الأصول: معتمد، الأحدث تسجيلًا أولًا، و20 أصلًا في الصفحة، دون الحاجة إلى إمكانية تغيير الترتيب. | Answered |
| DQ-03 | SCR-02 | Should the dashboard show only numbers, or numbers with simple bars? Can the user click a count to open the filtered list? | "Simple dashboard"; a click-through would be a new feature. | Number cards plus simple bars for category and status. No click-through. | (3) لوحة المؤشرات: معتمد، عرض الأرقام ورسوم الأعمدة البسيطة، دون الحاجة إلى الانتقال إلى قائمة الأصول عند الضغط على المؤشرات. | Answered |
| DQ-04 | SCR-06 | Can the Admin type latitude/longitude by hand, or only pick on the map? | REQ-MAP-01 describes map picking only; field staff may already have coordinates. | Map picking and "My location" only; coordinates shown read-only. | (4) الموقع: معتمد، يتم تحديد الموقع من الخريطة دون الحاجة إلى إدخال الإحداثيات يدويًا. أما زر «موقعي» باستخدام GPS فهو تحسين اختياري وليس متطلبًا إلزاميًا. | Answered — changes REQ-MAP-01 AC3 (requirements.md v1.1) |
| DQ-05 | SCR-06, FLOW-08 | If the Admin leaves the asset form (or switches language) with unsaved changes, should the system warn them? | Avoids losing typed data; not in the requirements. | Show a "Discard changes?" confirmation. | (5) التغييرات غير المحفوظة: معتمد. | Answered |
| DQ-06 | FLOW-07 | When an Admin deactivates a user who is logged in, does that user's open session end at once? | BR-19 says "cannot log in"; REQ-USR-04 says role changes apply "at next login". | The deactivated user is logged out at their next action. Role changes apply at next login (as approved). | (6) إيقاف مستخدم أثناء استخدام النظام: معتمد، بشرط عدم السماح للمستخدم بتنفيذ أي عملية محمية أو الحصول على بيانات إضافية بعد إيقاف حسابه، وإنهاء جلسته عند أول طلب تالٍ للخادم. | Answered |
| DQ-07 | FLOW-01 | Should a session end automatically after a period of no activity? | Security on shared/mobile devices; not in requirements. | No business rule now; the technical value is decided in Phase 03 (ADR). | (7) انتهاء الجلسة تلقائيًا: معتمد، وتُترك المدة وآلية التنفيذ للمرحلة الهندسية. | Answered — value and mechanism in Phase 03 |
| DQ-08 | DLG-06 | Should deactivation and reactivation ask for confirmation? | Confirmation is required for delete (REQ-AST-06) but not stated for users. | Confirm on deactivate (DLG-06); no confirmation on reactivate. | (8) تأكيد إيقاف المستخدم: معتمد، ولا يشترط التأكيد عند إعادة التفعيل. | Answered |
| DQ-09 | SCR-06, FLOW-02 | What happens if the Admin opens Add Asset and no categories exist? | The category is required (BR-13), so the asset cannot be saved and the form would be a dead end. | Show the message "Add a category first" with a link to the Categories screen. | (9) عدم وجود تصنيفات: معتمد. | Answered |
| DQ-10 | SCR-01, SCR-08, DLG-05 | Are usernames compared ignoring letter case? (Can "Admin" and "admin" both exist? Can "ADMIN" log in as "admin"?) | Raised by design review DR-14 (test T05, T17): the prototype treats them as different users. No business rule covers it. | Usernames are unique ignoring letter case; login ignores letter case. | نعم، معتمد. أسماء المستخدمين غير حساسة لحالة الأحرف (Case-insensitive)، سواء عند إنشاء الحساب أو تعديله أو تسجيل الدخول. بالتالي، Admin وadmin وADMIN تعتبر نفس اسم المستخدم، ولا يسمح بتكرارها، ويمكن تسجيل الدخول باستخدام أي حالة للأحرف. أما كلمة المرور فتظل حساسة لحالة الأحرف (Case-sensitive). | Answered — new business rule BR-22 (requirements.md v1.3) |

### 3.1 Decisions applied

| ID | Decision | Applied in |
|---|---|---|
| DQ-01 | Language choice is remembered on the same device. Arabic on first use. | FLOW-01, FLOW-08, SCR-01, NFR-02 note, prototype |
| DQ-02 | Asset list: newest registration first, 20 per page, no sort control. | FLOW-05, SCR-03 |
| DQ-03 | Dashboard: numbers + simple bars; counts are not clickable. | SCR-02 |
| DQ-04 | Location is picked on the map only; no manual coordinates. "My location" (GPS) is optional (Could). | FLOW-02, SCR-06, requirements.md v1.1 (REQ-MAP-01 AC3) |
| DQ-05 | Leaving the asset form or switching language with unsaved changes asks "Discard unsaved changes?". | FLOW-02, FLOW-03, FLOW-08, SCR-06, DLG-07 |
| DQ-06 | After deactivation the user cannot do any protected action or get more data; the session ends at the next server request. | FLOW-01, FLOW-07, SCR-01 message MSG-05 |
| DQ-07 | Automatic session timeout exists; duration and mechanism are decided in Phase 03. | FLOW-01; open item for Phase 03 (section 7) |
| DQ-08 | Deactivate asks for confirmation; reactivate does not. | FLOW-07, DLG-06, SCR-08 |
| DQ-09 | No categories → "Add a category first" with a link to Categories. | FLOW-02, SCR-06 |
| DQ-10 | Usernames are case-insensitive (Admin = admin = ADMIN): unique ignoring case on create and edit; login accepts any case. Passwords stay case-sensitive. | BR-22 (requirements.md v1.3), FLOW-01, FLOW-07, SCR-01, SCR-08, DLG-05, prototype |

---

## 4. Screen Specifications

### 4.0 Common to all screens
- **App frame** (all screens except SCR-01): top bar (☰ on mobile, app name, user name, language switch, Log out) + side menu (desktop) or drawer (mobile). See 1.2.
- **Direction:** the whole page uses `dir="rtl"` in Arabic and `dir="ltr"` in English. Layout mirrors (menu, alignment, icons with direction such as arrows). See 5.7.
- **Loading state:** a light placeholder ("Loading…" / «جارٍ التحميل…») in the content area; buttons that submit show a busy state and cannot be pressed twice.
- **Error state:** if the server cannot be reached or returns an error, show MSG-28 with a "Try again" button. Data already typed in a form is kept.
- **Success:** a short message (toast) that says what happened (DR-09). Always in the same place: top of the content area, just below the app header, at the top center, same in Arabic and English, never over the page title or main actions (5.9, DR-03, DC-01, DC-03). Closes by itself after ~5 s or with ✕.
- **Session end:** any request refused because the session ended (logout, timeout, deactivation) sends the user to SCR-01 with MSG-05. (DQ-06, DQ-07)
- **Dates:** DD/MM/YYYY, Gregorian, Asia/Riyadh. (NFR-04)
- **Messages** use the IDs of the message catalog in 4.10.
- **Components:** every screen is built from `design-system.md`. Common to all screens (not repeated below): C-25 SkipLink, C-30 TopBar, C-31 SideNav / Drawer, C-03 LanguageSwitch, C-21 Toast, C-22 Banner, C-26 LoadingState, C-28 ErrorState. Each screen has its own page title "<screen> — GeoAssets" (DR-32).
- **Edge cases** per Feature: `edge-cases.md`.

### SCR-01 — Login
- **Purpose:** authenticate the user. (REQ-USR-01)
- **Roles:** everyone (not logged in).
- **Layout — mobile:** one centered column: app name, language switch (top corner), username, password, "Log in" button full width.
  **Desktop:** same card, max width 400 px, centered on the page.
- **Fields:**

| Field | Type | Validation |
|---|---|---|
| Username | text | Required (MSG-01). Any letter case is accepted: "ADMIN" logs in as "admin" (BR-22) |
| Password | password (masked) + show/hide toggle (5.6c, DR-19) | Required (MSG-01). Case-sensitive (BR-22). Masked again after "Log in" is pressed |

- **Actions:** Log in; switch language. No "Sign up" and no "Forgot password" (BR-10, out of scope).
- **States:** default · field errors · wrong credentials (MSG-03, fields not cleared except password) · inactive account (MSG-04) · session ended (MSG-05 shown on arrival) · busy while checking.
- **Language:** last choice on this device; Arabic on first use. (DQ-01, Q-21)
- **Features / REQ:** F-01, F-10 — REQ-USR-01, REQ-USR-02 AC1–AC2, BR-10, BR-19, BR-22, NFR-02.
- **Components:** C-14 Card, C-03 LanguageSwitch, C-05 TextField, C-06 PasswordField (+ C-02), C-23 FieldError, C-22 Banner (error MSG-03/04; info MSG-05), C-01 Button primary (busy).

### SCR-02 — Dashboard (home)
- **Purpose:** show simple indicators of active assets. (REQ-DSH-01 … 03)
- **Roles:** Admin, Viewer (same content).
- **Layout — mobile:** stacked: card "Total assets"; card "By status" (3 rows: status badge, count, bar); card "By category" (one row per category: name, count, bar).
  **Desktop:** "Total" card on top; "By status" and "By category" side by side.
- **Components:** number cards; horizontal bars whose length is proportional to the count (bar length = count ÷ total). Status rows use the status badge (color + shape, 5.2). Category names in the current language. Counts are **not** clickable. (DQ-03)
- **Row layout (DR-01):** each bar row has three columns: label · count · bar. The label column may shrink, and long labels (e.g. "Needs maintenance", long category names) wrap onto a second line. They never overlap the count, which has its own column.
- **States:** loading · error (MSG-28) · no assets: total 0, all status rows 0, categories listed with 0 (REQ-DSH-01 AC2, REQ-DSH-02 AC2) · no categories: "By category" shows "—".
- **Rules:** archived assets are not counted (BR-04); status counts and category counts each add up to the total.
- **Features / REQ:** F-09 — REQ-DSH-01, REQ-DSH-02, REQ-DSH-03.
- **Components:** C-15 StatCard, C-14 Card, C-16 BarRow, C-12 StatusBadge, C-26 / C-28.

### SCR-03 — Assets: List view
- **Purpose:** browse, search and filter active assets. (REQ-AST-03, -08, -09)
- **Roles:** Admin, Viewer.
- **Layout — mobile:** page title + view switch [List | Map]; search box full width; "Filters" button opens a filter panel (category, status, date from, date to, Apply, Clear); results as **cards** (number, name, category, status badge, date); pager at the bottom. Admin: floating/primary "Add asset" button.
  **Desktop:** search and filters in one row above a **table** with columns: Asset number · Name · Category · Status · Registration date. Pager under the table. "Add asset" button (Admin) at the top end of the title row.
- **Components:**

| Component | Behaviour | Validation / rule |
|---|---|---|
| Search box | Matches asset **name (partial, case-insensitive)** or **asset number** | — (REQ-AST-08) |
| Category filter | Single choice, "All" by default; names in current language | — |
| Status filter | Single choice, "All" by default | — |
| Date from / to | Date fields that show and accept **DD/MM/YYYY** in both languages (placeholder "DD/MM/YYYY", left-to-right), inclusive. A calendar picker may be added in Phase 03 only if it also shows DD/MM/YYYY (DR-12) | MSG-39 if the date is not a real DD/MM/YYYY date; MSG-15 if from > to; filter not applied (REQ-AST-09 AC4) |
| Apply / Clear filters | Apply runs search + filters together; Clear resets search and filters | — |
| Result count | "N assets" | — |
| Sort | Newest registration first; **no sort control** | DQ-02 |
| Pager | 20 per page; Previous / Next + "Page x of y" | DQ-02 |

- **Actions:** open a row/card → SCR-05 (all); "Add asset" → SCR-06 (Admin only); switch to Map view (filters kept).
- **States:** loading · error (MSG-28) · **empty** (no active assets): MSG-13, plus "Add asset" button for Admin only · **no results**: MSG-14 with "Clear filters" · filter validation error (MSG-15).
- **Rules:** only active assets (BR-04). Several assets may have the same name; all are shown (BR-20).
- **Filters on phones (DR-35):** when the filter panel is closed, the button reads "Filters (n)" with the number of active filters.
- **Keyboard (DR-23):** each table row has a link on the asset number (cards: on the name); Enter opens SCR-05.
- **Features / REQ:** F-07 (F-04 entry: "Add asset") — REQ-AST-03, REQ-AST-08, REQ-AST-09, REQ-AST-01 (entry), REQ-MAP-05 (shared set).
- **Components:** C-04 SegmentedControl, C-20 FilterBar (C-05 search, C-08, C-07, C-01), C-17 DataTable (≥ 600 px) / C-18 ListCard (< 600 px), C-12 StatusBadge, C-19 Pager, C-27 EmptyState (MSG-13, MSG-14), C-22 (MSG-15, MSG-39), C-01 "Add asset" (Admin).

### SCR-04 — Assets: Map view
- **Purpose:** see active assets on a map, by status. (REQ-MAP-02 … 05)
- **Roles:** Admin, Viewer.
- **Layout — mobile:** view switch [List | Map]; search box; "Filters" button (same panel as SCR-03); legend row; map fills the remaining height; popup appears as a bottom sheet.
  **Desktop:** same search/filter row as SCR-03; legend row; map fills the content area; popup next to the marker.
  The legend is **not drawn over the map**. It is a row directly above the map that wraps on small screens and is always fully visible. (DR-06)
- **Components:**

| Component | Behaviour |
|---|---|
| Map | Initial view covers Saudi Arabia (NFR-04). Zoom and pan. One marker per matching active asset. When zoomed out, close markers are grouped into a cluster showing a count (REQ-MAP-02 AC2). |
| Marker | Color **and shape** per status (5.2) (REQ-MAP-03). |
| Legend | The three statuses with color, shape and label (REQ-MAP-03 AC1). A row above the map, wraps, never cut off (DR-06). |
| Popup | Asset number, name, category, status badge, thumbnail (or placeholder), link "View details" → SCR-05. **No Edit/Delete in the popup for any role** (REQ-MAP-04). |
| Search / filters | Same as SCR-03 and shared with it (REQ-MAP-05). |

- **Actions:** tap marker → popup; "View details" → SCR-05; switch to List view; Admin: "Add asset".
- **States:** loading · map could not load: MSG-29 with "Try again" and a link to the List view (DR-15) · empty: map of Saudi Arabia with MSG-13 overlay · no results: no markers + MSG-14 overlay with "Clear filters".
- **Features / REQ:** F-08 (F-05 thumbnail) — REQ-MAP-02, REQ-MAP-03, REQ-MAP-04, REQ-MAP-05, NFR-04, NFR-06.
- **Components:** C-04, C-20, C-35 MapLegend, C-33 MapView, C-34 MapMarker (+ cluster), C-36 MapPopup, C-27 (overlay), C-33 error state.

### SCR-05 — Asset details
- **Purpose:** show all data of one active asset. (REQ-AST-04)
- **Roles:** Admin (with actions), Viewer (read-only).
- **Layout — mobile:** title (name) + status badge; image (or "No image" placeholder, MSG-31) full width; data list (label / value); small map with the asset marker; Admin buttons "Edit" and "Delete" at the bottom (prototype fixed, DR-37).
  **Desktop:** two columns: data on one side, image and small map on the other. Admin buttons in the title row. A "Back to assets" link (keeps the previous search/filters).
- **Data shown:** asset number · name · category · status · location (small map; coordinates shown as read-only text) · image · notes (or "—") · registration date.
- **Actions:** Admin: Edit → SCR-06; Delete → DLG-02. Viewer: none (buttons not shown).
- **States:** loading · error (MSG-28) · not found / archived → SCR-09 MSG-16 (REQ-AST-04 AC3) · no image → placeholder (REQ-AST-04 AC2) · small map could not load → MSG-29 with "Try again" in place of the small map; all other data is still shown (DR-07, DR-15) · after delete → SCR-03 with MSG-12.
- **Features / REQ:** F-07, F-05, F-04 (Edit/Delete entry) — REQ-AST-04, REQ-AST-05 (entry), REQ-AST-06 (entry).
- **Components:** C-01 link "Back to assets", C-12, C-01 secondary "Edit" + danger "Delete" (Admin), C-14 Card (data list), C-11 photo (display, `alt` "Photo of {name}"), C-33 MapView small, C-29 (MSG-16).

### SCR-06 — Asset form (Add / Edit)
- **Purpose:** register a new asset or change an existing one. (REQ-AST-01, -02, -05, -07, REQ-MAP-01, -06)
- **Roles:** Admin only. Viewer → SCR-09 "Access denied".
- **Layout — mobile:** one column: read-only info (asset number, registration date — **Edit only**, DR-10); name with counter "n / 100" (DR-26); category; status; notes with character counter; location map (full width, ~300 px high) with the read-only coordinates under it and the **"My location" button (Could, F-11)**; image (button **"Choose photo"** — Must; button **"Take photo with camera" — Could, F-11**; preview, "Remove"); buttons "Save" (primary) and "Cancel" at the bottom.
  **Desktop:** two columns: fields on one side, location map and image on the other; buttons in the bottom row.
- **Fields:**

| Field | Control | Required | Validation / rule | Message |
|---|---|---|---|---|
| Asset number | read-only text | system | **Add: not shown** (assigned on save, DR-10). Edit: shown read-only. Never editable (BR-01, REQ-AST-02) | — |
| Registration date | read-only text | system | **Add: not shown** (set on save, DR-10). Edit: shown read-only. Never editable (BR-14) | — |
| Name | text | Yes | 1–100 characters (no minimum beyond "required"; see DR-11); duplicates allowed (BR-20) | MSG-01, MSG-02 |
| Category | select (names in current language) | Yes | Exactly one (BR-13) | MSG-01 |
| Status | select: Good / Needs maintenance / Out of service | Yes | BR-02 | MSG-01 |
| Location | map: tap to place, drag to move | Yes | Inside Saudi Arabia (BR-16). **No manual coordinate entry** (DQ-04). Coordinates are shown read-only. | MSG-07, MSG-06 |
| "My location" button | button under the map, label "My location" (no "(optional)" in the user text, DR-40) | — | **Could — F-11** (DQ-04, REQ-MAP-01 AC3). If location access is refused or unavailable: MSG-32 (warning banner). | MSG-32 |
| Image | "Choose photo" (file) — Must, F-05 | No | One image; JPG or PNG; ≤ 5 MB; new image replaces old; "Remove" deletes it (BR-03). Hint "JPG or PNG, max 5 MB" from the catalog (DR-43) | MSG-08 |
| "Take photo with camera" button | camera capture — **Could** (F-11, REQ-AST-07 AC5, CR-02) | — | Same checks as a chosen file (BR-03). Separate control so it can be left out (DR-40) | MSG-08 |
| Notes | multi-line text + counter "n / 1000" | No | ≤ 1,000 characters | MSG-02 |

- **Actions:** Save; Cancel (back to SCR-05 on edit, or to SCR-03 on add).
- **Save sequence:** (1) field validation → (2) location inside Saudi Arabia → (3) nearby check when adding, or when editing with a changed location or category (BR-21) → DLG-01 if needed → (4) save, go to SCR-05 with **MSG-10 "Asset added" (add)** or **MSG-30 "Changes saved" (edit)** (DR-09).
- **States:** loading (edit) · field errors (all shown at once, focus on the first) · image error · busy while saving · server error (MSG-28, data kept) · **no categories** (add): instead of the form, MSG-27 with a link to SCR-07 (DQ-09) · unsaved changes on leave or language switch → DLG-07 (DQ-05) · location map could not load → MSG-29 with "Try again" in place of the map; the asset cannot be saved without a location (DR-07, DR-15).
- **Features / REQ:** F-04, F-05, F-06 (DLG-01), **F-11 (Could)** — REQ-AST-01, REQ-AST-02, REQ-AST-05, REQ-AST-07 (AC5 Could), REQ-MAP-01 (AC3 Could), REQ-MAP-06.
- **Components:** C-10 ReadOnlyField, C-05 TextField + C-09 CharCounter, C-08 SelectField ×2, C-09 TextArea, C-37 LocationPicker (C-33 picker, "My location" Could), C-11 ImageField (camera variant Could), C-23 FieldError, C-01 Save (busy) / Cancel, C-27 (MSG-27), C-32 (DLG-01, DLG-07).

### SCR-07 — Categories
- **Purpose:** see and manage categories. (REQ-CAT-01 … 04)
- **Roles:** Admin (manage), Viewer (read-only).
- **Layout — mobile:** list of cards: name in current language (other-language name smaller underneath); Admin: "Rename" and "Delete" in each card; "Add category" button at the top.
  **Desktop:** table: Arabic name · English name · (Admin) actions.
- **Actions:** Admin: Add → DLG-03; Rename → DLG-03 filled; Delete → DLG-04. Viewer: none.
- **Success messages (DR-09):** add → MSG-33 "Category added" · rename → MSG-34 "Category renamed" · delete → MSG-35 "Category deleted".
- **States:** loading · error (MSG-28) · empty: "No categories yet." (Admin also sees "Add category").
- **Features / REQ:** F-03 — REQ-CAT-01, REQ-CAT-02, REQ-CAT-03, REQ-CAT-04.
- **Components:** C-01 "Add category", C-17 DataTable / C-18 ListCard, C-01 Rename (secondary) / Delete (danger), C-27, C-22 (MSG-19), C-32 (DLG-03, DLG-04).

### SCR-08 — Users
- **Purpose:** manage user accounts. (REQ-USR-03 … 05)
- **Roles:** Admin only. Viewer → SCR-09 "Access denied".
- **Layout — mobile:** "Create user" button; list of cards: full name, username, role, Active/Inactive badge, actions "Edit" and "Deactivate"/"Reactivate".
  **Desktop:** table: Full name · Username · Role · Status · actions.
- **Actions:** Create → DLG-05; Edit → DLG-05; Deactivate (other users, active) → DLG-06; Reactivate (inactive) → immediate, no confirmation (DQ-08). **No delete** (BR-19). On the Admin's own row: no Deactivate action; in DLG-05 the role is read-only (BR-17). Usernames are shown as entered; duplicates are checked ignoring letter case (BR-22).
- **Success messages (DR-09):** create → MSG-36 "User created" · edit → MSG-30 "Changes saved" · deactivate → MSG-37 "User deactivated" · reactivate → MSG-38 "User reactivated".
- **States:** loading · error (MSG-28) · refused change (MSG-23, MSG-24).
- **Features / REQ:** F-02 — REQ-USR-03, REQ-USR-04, REQ-USR-05.
- **Components:** C-01 "Create user", C-17 / C-18, **C-13 UserStatusBadge** (DR-27), C-01 Edit / Deactivate (danger) / Reactivate, C-32 (DLG-05, DLG-06), C-22 (MSG-23, MSG-24).

### SCR-09 — Message pages
| Page | When | Content | Action |
|---|---|---|---|
| Asset not found | URL of an archived or unknown asset (REQ-AST-04 AC3) | MSG-16 | "Back to assets" |
| Access denied | Viewer opens an Admin-only URL (BR-12, NFR-07) | MSG-17 | "Back to dashboard" |
| Page not found | Unknown URL (P-10, D-40; added to the design by DR-51) | MSG-40 | "Back to dashboard" |

- **Features / REQ:** F-01 (BR-12), F-07 (REQ-AST-04 AC3). **Components:** C-29 MessagePage (C-14 + C-01).

### 4.9 Dialogs

| ID | Title | Content | Buttons | Rules |
|---|---|---|---|---|
| DLG-01 | MSG-09 title | MSG-09 text + list of nearby assets: number, name, distance in m | "Save anyway" · "Cancel" (default focus) | Cancel returns to the form with data kept (REQ-MAP-06 AC2) |
| DLG-02 | "Delete asset" | MSG-11 | "Delete" (danger) · "Cancel" (default focus) | REQ-AST-06 |
| DLG-03 | "Add category" / "Rename category" | Arabic name (required, ≤ 50, unique among Arabic names); English name (required, ≤ 50, unique among English names) | "Save" · "Cancel" | MSG-01, MSG-02, MSG-18 (BR-15) |
| DLG-04 | "Delete category" | MSG-20 | "Delete" (danger) · "Cancel" | In use → MSG-19 (BR-11) |
| DLG-05 | "Create user" / "Edit user" | Full name (req, ≤ 100) · Username (req, unique ignoring letter case — "Admin" is refused when "admin" exists, MSG-21; changing only the case of the same user's username is allowed, BR-22) · Password (create: req, ≥ 8; edit: "New password", optional, ≥ 8; masked, with show/hide toggle, masked again on Save and when the dialog closes — 5.6c, DR-19) · Role (Admin/Viewer; read-only on own account) | "Save" · "Cancel" | MSG-01, MSG-21, MSG-22, MSG-23, MSG-24 |
| DLG-06 | "Deactivate user" | MSG-25 | "Deactivate" (danger) · "Cancel" | MSG-24 if it would leave no active Admin (BR-18) |
| DLG-07 | "Unsaved changes" | MSG-26 | "Discard" · "Stay" (default focus) | DQ-05 |

Dialogs on mobile open full-width from the bottom; on desktop centered, max width 480 px. `Esc` and the "Cancel"/"Stay" button close them without changes.
All dialogs are **C-32 Dialog**: DLG-02, DLG-04, DLG-06, DLG-07 = *confirm* variant; DLG-03, DLG-05 = *form* variant (C-05, C-06, C-08, C-10, C-23, C-22); DLG-01 = *warning* variant with C-17 DataTable (nearby list). Focus starts on the safe button or first field, stays inside, and returns to the opener (DR-41).

### 4.10 Message catalog (AR + EN)

| ID | English | العربية |
|---|---|---|
| MSG-01 | This field is required. | هذا الحقل مطلوب. |
| MSG-02 | Maximum characters: {n} | الحد الأقصى لعدد الأحرف: {n} *(DC-05, D-93; was "Maximum {n} characters." / "الحد الأقصى {n} حرفًا.")* |
| MSG-03 | Invalid username or password. | اسم المستخدم أو كلمة المرور غير صحيحة. |
| MSG-04 | This account is inactive. Contact the system administrator. | هذا الحساب موقوف. يرجى التواصل مع مدير النظام. |
| MSG-05 | Your session has ended. Please log in again. | انتهت جلستك. يرجى تسجيل الدخول مرة أخرى. |
| MSG-06 | The location must be inside Saudi Arabia. | يجب أن يكون الموقع داخل حدود المملكة العربية السعودية. |
| MSG-07 | Pick the location on the map. | حدد الموقع على الخريطة. |
| MSG-08 | Use a JPG or PNG image of 5 MB or less. | استخدم صورة بصيغة JPG أو PNG بحجم 5 ميجابايت أو أقل. |
| MSG-09 | **Similar asset nearby** — There are assets of the same category within 10 m. Is this a different asset? | **يوجد أصل مشابه قريب** — توجد أصول من نفس التصنيف على بعد 10 أمتار أو أقل. هل هذا أصل مختلف؟ |
| MSG-10 | Asset added. | تمت إضافة الأصل. |
| MSG-11 | Delete asset {number} – {name}? It will no longer appear in the list, map or dashboard. | حذف الأصل {number} – {name}؟ لن يظهر بعد ذلك في القائمة أو الخريطة أو لوحة المؤشرات. |
| MSG-12 | Asset deleted. | تم حذف الأصل. |
| MSG-13 | No assets yet. | لا توجد أصول بعد. |
| MSG-14 | No results. Change the search or clear the filters. | لا توجد نتائج. غيّر البحث أو امسح عوامل التصفية. |
| MSG-15 | The "From" date must be on or before the "To" date. | يجب أن يكون تاريخ «من» قبل تاريخ «إلى» أو مساويًا له. |
| MSG-16 | Asset not found. | الأصل غير موجود. |
| MSG-17 | You do not have permission to open this page. | ليس لديك صلاحية لفتح هذه الصفحة. |
| MSG-18 | This name is already used by another category. | هذا الاسم مستخدم لتصنيف آخر. |
| MSG-19 | This category cannot be deleted because it is linked to assets. | لا يمكن حذف هذا التصنيف لأنه مرتبط بأصول. |
| MSG-20 | Delete category {name}? | حذف التصنيف {name}؟ |
| MSG-21 | This username is already used. | اسم المستخدم مستخدم مسبقًا. |
| MSG-22 | Password must be at least 8 characters. | يجب ألا تقل كلمة المرور عن 8 أحرف. |
| MSG-23 | You cannot change your own role or deactivate your own account. | لا يمكنك تغيير دورك أو إيقاف حسابك. |
| MSG-24 | Not allowed: the system must keep at least one active Admin. | غير مسموح: يجب أن يبقى مدير نظام نشط واحد على الأقل. |
| MSG-25 | Deactivate {name}? They will not be able to log in. | إيقاف {name}؟ لن يتمكن من تسجيل الدخول. |
| MSG-26 | Discard unsaved changes? | تجاهل التغييرات غير المحفوظة؟ |
| MSG-27 | Add a category first. — link: "Go to Categories" | أضف تصنيفًا أولًا. — رابط: «الانتقال إلى التصنيفات» |
| MSG-28 | Something went wrong. Try again. | حدث خطأ. حاول مرة أخرى. |
| MSG-29 | The map could not be loaded. Try again, or use the list. | تعذر تحميل الخريطة. حاول مرة أخرى أو استخدم القائمة. |
| MSG-30 | Changes saved. | تم حفظ التغييرات. |
| MSG-31 | No image | لا توجد صورة |
| MSG-32 | Your location is not available. Pick the location on the map. | تعذر تحديد موقعك. حدد الموقع على الخريطة. |
| MSG-33 | Category added. | تمت إضافة التصنيف. |
| MSG-34 | Category renamed. | تمت إعادة تسمية التصنيف. |
| MSG-35 | Category deleted. | تم حذف التصنيف. |
| MSG-36 | User created. | تم إنشاء المستخدم. |
| MSG-37 | User deactivated. | تم إيقاف المستخدم. |
| MSG-38 | User reactivated. | تمت إعادة تفعيل المستخدم. |
| MSG-39 | Enter a valid date as DD/MM/YYYY. | أدخل تاريخًا صحيحًا بصيغة يوم/شهر/سنة (DD/MM/YYYY). |
| MSG-40 | Page not found. | الصفحة غير موجودة. |

Rule (DR-09): every success message says what happened. MSG-30 "Changes saved" is used only for edits (asset edit, user edit).

---

## 5. UI Guidelines

Since v1.6 the exact values (tokens), components and patterns live in **`design-system.md`**; this section keeps the
rules in short form. If the two differ, `design-system.md` wins and this section is corrected.

### 5.1 Colors
| Use | Color | Notes |
|---|---|---|
| Primary (buttons, links, active menu) | `#1F5F8B` (blue) | White text on it (contrast ≥ 4.5:1) |
| Danger (Delete, Deactivate) | `#B3261E` | Only for destructive actions |
| Text | `#1C1C1C`; secondary `#5F6368` | |
| Input / select / text area borders | `#80868B` (`color-border-control`) | ≥ 3:1 (DR-21); `#D0D4DA` only for decorative dividers |
| Background / surface | `#F5F6F8` page; `#FFFFFF` cards | |
| Borders | `#D0D4DA` | |
| Error text and field border | `#B3261E` | Always with an icon and text, not color only |
| Success toast | `#1E7B34` background, white text | |

### 5.2 Asset status — color **and** shape (REQ-MAP-03)
| Status | AR | Color | Shape (second cue) | Badge |
|---|---|---|---|---|
| Good | بحالة جيدة | Green `#2E7D32` | ● circle | green circle + label |
| Needs maintenance | يحتاج إلى صيانة | Amber `#B26A00` (shape); text `#8A5300` (DR-20, 4.5:1) | ▲ triangle | amber triangle + label |
| Out of service | خارج الخدمة | Red `#C62828` | ■ square | red square + label |

The same color + shape + text label is used for map markers, the legend, badges in the list and the dashboard. A status is never shown by color alone.
The map legend is a row above the map (not on top of it), wraps when needed, and always shows all three statuses in full (DR-06).

### 5.3 Typography
- One sans-serif family that supports Arabic and Latin (for example Noto Sans Arabic / IBM Plex Sans Arabic; final font choice in Phase 03). Fallback: system UI fonts.
- Sizes: body 16 px (mobile and desktop), small 14 px, page title 22 px, card number 32 px. Line height 1.5 (Arabic needs the extra height).
- Numbers: Western digits (0–9) in both languages for asset numbers, counts and dates, so values look the same in AR and EN.

### 5.4 Spacing and layout
- 8 px spacing scale (8, 16, 24, 32).
- Breakpoints: < 600 px phone (cards, one column); 600–1023 px tablet (cards, drawer menu); ≥ 1024 px desktop (side menu, tables). Minimum width 360 px without horizontal scrolling (NFR-03).
- Touch targets at least 44 × 44 px.

### 5.5 Buttons
| Type | Use | Example |
|---|---|---|
| Primary (filled blue) | Main action of the screen/dialog, one per area | Save, Log in, Add asset |
| Secondary (outlined) | Other actions | Cancel, Clear filters, Edit |
| Danger (filled red) | Destructive, always behind a confirmation | Delete, Deactivate |
| Link | Navigation | View details, Back to assets |

Buttons show a busy state while working and cannot be clicked twice.
Button content (text and icon) is always centered vertically and horizontally, for buttons and for links styled as buttons (DR-05).

### 5.6 Forms and errors
- Label above each field; required fields marked with `*`.
- Validate on Save (and on leaving a field after the first Save). Show the error **under the field** in red with an icon, and give the first wrong field focus.
- Server errors that are not about one field (MSG-23, MSG-24, MSG-28) are shown in a message box at the top of the form/dialog.
- Typed data is never cleared after an error (except the password on SCR-01).

### 5.6a Long text and wrapping (DR-01, DR-02)
- **All user-entered text wraps on every screen**: asset names, notes, category names, full names, usernames, search terms. Rule: `overflow-wrap: anywhere`, so even a long word with no spaces (e.g. 1,000 characters of notes) breaks onto new lines.
- User text never makes the page wider than the screen and never pushes other elements off-screen. Columns in grids and flex rows are allowed to shrink (`minmax(0, 1fr)`, `min-width: 0`).
- Labels next to numbers (dashboard rows, badges) wrap onto a second line and never overlap the number.
- Check with: a 100-character name without spaces, a 1,000-character note without spaces, and the longest English labels at 360 px width.

### 5.6b Dates (DR-12, NFR-04)
- Every date is shown **and entered** as DD/MM/YYYY (Gregorian, Asia/Riyadh), in Arabic and in English. This includes date filter fields, not only displayed values.
- Do not rely on the browser's own date field for display, because it shows the format of the device (often MM/DD/YYYY). The field always shows DD/MM/YYYY; the browser's calendar is used **only as the picker** behind it (DC-02, VR-01): a click anywhere on the field, the calendar button, Alt+↓ or F4 opens it, and the chosen date is written as DD/MM/YYYY (C-07).
- Date fields are left-to-right in both languages, with the placeholder "DD/MM/YYYY". A date that is not real (e.g. 31/02/2026) or not in this format shows MSG-39.

### 5.6c Password fields (DR-19)
- Every password field (SCR-01 login, DLG-05 user form) has a **show/hide toggle**: an eye icon button inside the field, at its end (right in English, left in Arabic).
- The password is **masked by default**. Pressing the button shows it; pressing again masks it. The icon changes (eye / crossed-out eye).
- The button has an accessible label that matches its action and changes with the state: "إظهار كلمة المرور" / "إخفاء كلمة المرور" in Arabic, "Show password" / "Hide password" in English (also `aria-pressed`). It can be reached and used with the keyboard.
- The field is **masked again after submit** (Log in, Save) and **when the dialog closes**; a reopened form always starts masked.
- This is a design decision for usability on mobile (NFR-09). It does not change any business rule (passwords stay case-sensitive, BR-22).

### 5.7 RTL / LTR rules
- Arabic: `dir="rtl"`, text aligned right, menu on the right, drawer from the right. English: the mirror.
- Use start/end, not left/right, in all layouts.
- Mirror icons that show direction (back arrow, chevrons, pager arrows). Do not mirror logos, the map, or check marks.
- Asset names, notes, asset numbers, dates and coordinates are shown as entered, inside their own direction-neutral box so mixed Arabic/English text displays correctly.
- Every label, message, status and category name comes from the language catalog; no text is hard-coded in one language.

### 5.8 Confirmation dialogs
- Used for: delete asset (DLG-02), delete category (DLG-04), deactivate user (DLG-06), discard changes (DLG-07), and the nearby warning (DLG-01).
- The title names the action; the text names the object (number + name).
- The safe button ("Cancel"/"Stay") has default focus; the destructive button is red.
- Not used for reactivate user (DQ-08).

### 5.9 Success messages (toasts) (DR-03, DR-09)
- **One position for all success messages:** at the top of the content area, just below the app header. The app header stays at the top when the page scrolls, and the toast stays just below it. A toast never covers the header or the menu.
- **Position (DC-03, replaces the reading-start corner of DC-01):** at the **top center** of that area, the same in Arabic and English. It floats over the page for a moment; it does not push the page down, and it never covers the page title or the main actions (it moves just below that row when needed).
- Same look for all: green background, white text, **compact — sized to the message** (max 420 px), with a close button ✕.
- The text says what happened (MSG-10, MSG-12, MSG-30, MSG-33 … MSG-38); there is no generic "Saved".
- It closes by itself after about **5 seconds** (paused while pointed at or focused) or with ✕, and is announced to screen readers once (`role="status"`, `aria-live="polite"`).
- Errors are not toasts: field errors appear under the field, and other errors in a message box (5.6).

---

## 6. Requirements Coverage

### 6.1 Functional requirements
| REQ | Screen(s) / dialog(s) | Flow(s) |
|---|---|---|
| REQ-USR-01 Log in | SCR-01 | FLOW-01 |
| REQ-USR-02 Log out | App frame (top bar / drawer), SCR-01 | FLOW-01 |
| REQ-USR-03 Create user | SCR-08, DLG-05 | FLOW-07 |
| REQ-USR-04 Edit user | SCR-08, DLG-05 | FLOW-07 |
| REQ-USR-05 Deactivate / reactivate | SCR-08, DLG-06 | FLOW-07, FLOW-01 |
| REQ-AST-01 Add asset | SCR-06, SCR-03/04 ("Add asset"), menu | FLOW-02 |
| REQ-AST-02 Automatic number | SCR-06 (read-only), SCR-05 | FLOW-02 |
| REQ-AST-03 Asset list | SCR-03 | FLOW-05 |
| REQ-AST-04 Asset details | SCR-05, SCR-09 | FLOW-05, FLOW-04 |
| REQ-AST-05 Edit asset | SCR-05, SCR-06 | FLOW-03 |
| REQ-AST-06 Delete (archive) | SCR-05, DLG-02 | FLOW-04 |
| REQ-AST-07 Image | SCR-06, SCR-05 | FLOW-02, FLOW-03 |
| REQ-AST-08 Search | SCR-03, SCR-04 | FLOW-05 |
| REQ-AST-09 Filter | SCR-03, SCR-04 | FLOW-05 |
| REQ-CAT-01 View categories | SCR-07 | FLOW-06 |
| REQ-CAT-02 Add category | SCR-07, DLG-03 | FLOW-06 |
| REQ-CAT-03 Edit category | SCR-07, DLG-03 | FLOW-06 |
| REQ-CAT-04 Delete category | SCR-07, DLG-04 | FLOW-06 |
| REQ-MAP-01 Pick location | SCR-06 | FLOW-02, FLOW-03 |
| REQ-MAP-02 Show all on map | SCR-04 | FLOW-05 |
| REQ-MAP-03 Distinguish by status | SCR-04 (markers, legend), 5.2 | FLOW-05 |
| REQ-MAP-04 Data on selection | SCR-04 (popup) | FLOW-05 |
| REQ-MAP-05 Search/filter on map | SCR-04 | FLOW-05 |
| REQ-MAP-06 Nearby warning | SCR-06, DLG-01 | FLOW-02, FLOW-03 |
| REQ-DSH-01 Total | SCR-02 | — |
| REQ-DSH-02 By category | SCR-02 | — |
| REQ-DSH-03 By status | SCR-02 | — |

All 27 REQs are covered.

### 6.1a Features (F-01 … F-11)
See section 0 (Feature map). All 11 Features have screens and flows; every AC is reflected in a screen behaviour
(section 4) or an edge case (`edge-cases.md`). F-11 is Could and is isolated in two controls of SCR-06.

### 6.2 Non-functional requirements
| NFR | Where in the design |
|---|---|
| NFR-01 Browsers | No browser-specific design; checked in Phase 05 |
| NFR-02 Languages, RTL/LTR, Arabic default | 4.0, 4.10, 5.7, FLOW-08, prototype language switch |
| NFR-03 Mobile + desktop | Mobile and desktop layout for every screen (section 4), 5.4 |
| NFR-04 Saudi context | SCR-04 initial view, date format in 4.0 |
| NFR-05 Capacity | Paging (SCR-03), clustering (SCR-04) |
| NFR-06 Performance targets | Paging, clustering, loading states |
| NFR-07 Security | Login required, Access denied page, session end (FLOW-01), role visibility 1.4 |
| NFR-08 Data protection | No public screens; user data limited to name, username, role, status |
| NFR-09 Usability | One-click menu 1.2, messages say how to fix (4.10), 5.6, show/hide password (5.6c, DR-19) |
| NFR-10 Map service | No technology chosen; map placeholder in prototype; Phase 03 ADR |

### 6.3 Business rules with a visible design element
BR-01, BR-14 (read-only fields, SCR-06) · BR-02, BR-06 (status select) · BR-03 (image control) · BR-04, BR-05 (no archive screen; archived hidden) · BR-07 … 09, BR-21 (DLG-01) · BR-10 (no sign-up) · BR-11 (MSG-19) · BR-12 (role visibility 1.4) · BR-13 (required category) · BR-15 (MSG-18) · BR-16 (MSG-06) · BR-17 (MSG-23, read-only own role) · BR-18 (MSG-24) · BR-19 (no delete user, MSG-04) · BR-20 (no duplicate-name error) · BR-22 (username letter case: SCR-01, DLG-05, MSG-21).

---

## 7. Prototype

- **Location:** `docs/02-product-design/prototype/index.html` — open the file in a browser (double-click). No server or internet connection is needed.
- **What it is:** a low-fidelity clickable prototype with fake sample data. It is not the product: no real server, no real map, data is lost on reload (except the language choice).
- **Prototype controls** (grey bar at the very top, not part of the product):
  - **Role:** log in as Admin or as Viewer, to compare what each role sees.
  - **Language:** العربية / English (also in the app's own top bar).
  - **Empty data:** remove all assets and categories to see empty states and DQ-09.
  - **Simulate map error:** shows the map error state (MSG-29) on every map: Map view, details map and location picker. Turning it on opens the Map view (DR-07).
  - **Simulate deactivation:** your account is deactivated by another Admin; the next action ends the session (DQ-06). Logging in again as that same user is refused; any other demo login (Admin / Viewer buttons, or the login form as another user) resets the simulation and clears its banner (DR-08).
  - **Admin / Viewer quick login** always restores that demo user (active, original role), even after it was deactivated or changed (DR-16).
  - **Reset demo data.**
  - **Component gallery** (`#/gallery`, also without logging in): every design-system component in every state, the tokens, in the current language and direction. Built with the same CSS classes as the screens.
- **F-11 (Could) controls** — "My location" and "Take photo with camera" — carry a dashed **CouldTag** "Optional enhancement (Could) · F-11". The tag is a prototype annotation, never part of the product (C-24).
- **Tools** (`docs/02-product-design/tools/`, need Playwright for Node on the machine, not a project dependency): `capture-screens.js` makes the visual baselines in `screens/`; `check-prototype.js` runs the 234 accessibility and functional checks (`check-report.json`).
- **Demo logins:** `admin` / `admin1234` (Admin), `viewer` / `viewer1234` (Viewer), `khalid` / `khalid1234` (inactive — login refused).
- **Map:** a grey box stands for the map. The dashed rectangle is a rough stand-in for the borders of Saudi Arabia; clicking outside it gives MSG-06. A demo button places the marker 6 m from an existing asset to show the nearby warning (DLG-01).
- **States to try:** empty list, no results, date filter error, form validation errors, image too large or wrong type, location outside Saudi Arabia, nearby warning, delete confirmation, category in use (Public benches: linked only to an archived asset), own account limits, unsaved changes, session end after deactivation, access denied (Viewer opening `#users`), asset not found.

Not shown in the prototype: MSG-24 (last active Admin) only happens when two Admins act at the same time, which a one-person prototype cannot show; the rule is specified in FLOW-07 and DLG-05/06. Marker grouping (clustering) is described in SCR-04 but not drawn.

Inputs for Phase 03 are collected in section 8.

---

## 8. Notes for engineering (inputs for Phase 03)

These are not design decisions. They are limits of the prototype or technical choices that Phase 03 (Engineering Planning & Solution Design) must handle, each with its source.

| # | Source | Topic | What Phase 03 must do |
|---|---|---|---|
| E-01 | DR-13 (test T13), BR-16 | Saudi Arabia boundary | The prototype uses a rectangle (a point in Amman, Jordan is accepted). Validate the location against the **real boundary** of Saudi Arabia, on the server as well as in the form. Record the boundary data source and its licence in an ADR. |
| E-02 | DR-17 (test T03), NFR-07, BR-12, BR-17, BR-18 | Server-side permissions | The prototype checks roles in the user interface only. Every Admin action must be refused by the server for a Viewer or a user who is not logged in, and BR-17 / BR-18 must be checked on the server (including two Admins acting at the same time). Phase 05 must include API tests that call Admin actions as Viewer and without login. |
| E-03 | DR-18 (test T29), NFR-09 | Keyboard use of the location picker | The location can be picked with mouse or touch only. The map choice must allow keyboard use (e.g. move the marker with arrow keys, confirm with Enter), without allowing typed coordinates (DQ-04). |
| E-04 | DQ-07 | Session timeout | Decide the inactivity timeout value and mechanism (ADR). |
| E-05 | Q-11, NFR-10 | Map service and technology | Choose a map that covers Saudi Arabia, supports marker grouping (SCR-04) and fits licensing and cost (ADR). |
| E-06 | 5.3 | Font | Choose the final Arabic + Latin font. |
| E-07 | DR-12, 5.6b, DC-02 | Date fields | A text field that always shows DD/MM/YYYY, whatever the device settings, with a calendar picker behind it (C-07). |
| E-08 | DQ-10 (DR-14), BR-22 | Username letter case | Compare usernames ignoring letter case on the server (uniqueness on create/edit, and login), e.g. with a case-insensitive unique index. Passwords stay case-sensitive. |

---

## 9. Approval

| Item | Value |
|---|---|
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). |
| Version | 1.7 |
| Date | 2026-12-13 |
| Approver (Business Owner) | |
| Approval date | |
| Comments | |

Note: on 2026-12-10 the Business Owner answered and approved design questions DQ-01 … DQ-09.
Design review on 2026-12-10: findings DR-01 … DR-10, DR-12, DR-15, DR-16 are fixed; DR-13, DR-17, DR-18 are inputs for Phase 03 (section 8) (see `review-findings.md`).
DQ-10 (from DR-14) was answered by the Business Owner on 2026-12-10: usernames are case-insensitive, passwords case-sensitive (BR-22, requirements.md v1.3). No design question is open.
**Batch 2 (2026-12-13):** design system, edge-case matrix, quality evaluation (DR-20 … DR-51) and the visual approval package (section 11) were added. **Open for the BO:** DQ-11 (concurrent changes, `edge-cases.md`), DR-11 (below), Q-23 (tatweel, Phase 01), and the **visual approval** of the screenshots in `screens/`.
**Observation for the Business Owner (DR-11):** the asset name has no minimum length; one character is accepted (approved rule Q-13 / BR-13: required, max 100). Please confirm this is acceptable.

Originally, Phase 02 was to be approved on its own after the Business Owner reviewed these final outputs (this document, `review-findings.md` and the prototype). The approval also confirms the small requirements change in `requirements.md` v1.2 (DR-10).
**Business Owner decision (voice message, 2026-12-10, 19:30):** continue to Phase 03 now. The Business Owner will not approve phase by phase. After Phase 03 he will review Business Analysis, Product Design and the Plan together in the repository, before Implementation (Phase 04) starts. This document is therefore complete but **not Approved**; its approval is part of that joint review.

---

## 10. Design change control during implementation (DC-NN)

Implementation never invents UI (CLAUDE.md, implementation skill). Any needed new component, variant, state,
screen or text, or any change to an approved one, is a **design change** `DC-NN`.

### 10.1 Process
| Step | Who | What |
|---|---|---|
| 1 Raise | Developer (or tester) | Open a GitHub issue "Design change" (Change Request form, type `design`) with: DC-NN, screen/component, why (task, bug or finding), before → after, Features/REQ affected, screenshot or sketch. Link the task (`blocked by`). |
| 2 Classify | User (developer) + AI | **Minor** — inside the approved design, no visible change for the user (e.g. a token value within contrast rules, a missing state that follows an existing pattern). **Major** — new component/variant, new or changed text, layout change, anything that changes behaviour or a business rule. A business-rule change is a **Change Request** (CR-NN, requirements.md section 12), not a DC. |
| 3 Design first | AI / designer | Update `design-system.md` and/or this document and the prototype **before** code; add the component state to the gallery. |
| 4 Approve | Minor: user (developer). Major: **BO** (visual change) | Record in `decisions-log.md` (D-NN, type D) with the DC-NN. |
| 5 Implement | Developer | Build from the updated design; update the visual baseline of the affected screens in the same pull request (`Refs #DC issue`). |
| 6 Verify | Tester + human reviewer | Visual check (10.2) and the edge cases of the screen. Close the DC. |

**Design changes (register)**

| DC | Date | Screen / component | Change | Class | Requested / approved | Decision | Task · tracker | Baseline updated |
|---|---|---|---|---|---|---|---|---|
| DC-01 | 2026-12-13 | C-21 Toast (all success messages) | Full-width bar → compact toast at the reading-start corner, ~5 s, close button, persistent live region | Major (visible) — position superseded by DC-03 | Requested by the user (visual review VR-02); re-checked and closed by the user (#56, D-76); **BO approval pending** (joint review) | D-72 | T-08 · [#56](https://github.com/qaahmedgomaa/geoassets/issues/56) | GALLERY ×4 |
| DC-03 | 2026-12-13 | C-21 Toast — position | Reading-start corner → **top center of the content area**, same in AR and EN; floats, never over the page title or main actions; compact with max width, long text wraps; ~5 s, ✕, `role="status"` kept | Major (visible) | **Decided by the user** (design change on DC-01); closed by the user (#56, D-76); BO sees it in the joint review | D-73 | T-08 · [#56](https://github.com/qaahmedgomaa/geoassets/issues/56) | GALLERY ×4 |
| DC-02 | 2026-12-13 | C-07 DateField (filters SCR-03, SCR-04) | Calendar picker added behind the DD/MM/YYYY text field (fix of BUG-01) | Major (visible) | Requested by the user (visual review VR-01); re-checked and closed by the user (#55, D-76); **BO approval pending** | D-72 | T-08, T-18, T-23 · [#55](https://github.com/qaahmedgomaa/geoassets/issues/55) | GALLERY ×4; SCR-03 list / empty, SCR-04 map / error at 1366 px (AR, EN) |
| DC-04 | 2026-12-15 | SCR-01 Login — server not reachable | Proposed: new MSG-41 "Cannot connect to the server…" for no connection; 5xx keeps MSG-28 | — | Proposed from the user's first look at the real UI; **rejected by the user** — MSG-28 stays as approved | D-85 | [#64](https://github.com/qaahmedgomaa/geoassets/issues/64) (closed) | No change |
| DC-05 | 2026-12-15 | SCR-03 / SCR-04 count line (prototype text `count`; also the map cluster button name) | "{n} assets" / "{n} أصل" → count-neutral **"Assets: {n}"** / **"عدد الأصول: {n}"** (was wrong for most numbers: "1 assets"; Arabic noun form changes with the number). **MSG-02 (D-93):** "الحد الأقصى {n} حرفًا." was wrong for 100 / 1,000 → **"Maximum characters: {n}"** / **"الحد الأقصى لعدد الأحرف: {n}"** | Major (text) | Found by the AI in T-23; **approved by the user**; BO informed through the issue | D-91 | T-23 · [#65](https://github.com/qaahmedgomaa/geoassets/issues/65) | SCR-03-asset-list, SCR-04-asset-map (AR / EN, 360 / 1366); MSG-02: SCR-06-asset-form-errors shows no MSG-02 (empty-field errors only) — no baseline change |
| DC-06 | 2026-12-16 | SCR-03 asset list: name (phone cards) and number (desktop table) | Prototype bold black name / plain number → app shows **blue underlined links** | Major (visible) | Found in the user's visual review (TC-81a); **Accepted by the user** (impact analysis on #78); **approved by the BO** (D-100, 2026-12-17) | D-96 | [#78](https://github.com/qaahmedgomaa/geoassets/issues/78) | SCR-03-asset-list ×4, GALLERY ×4 (2026-12-16) |
| DC-07 | 2026-12-16 | C-09 CharCounter (SCR-06, dialogs) | Counter at the **start** of the line under the field → app at the **end** | Major (visible) | TC-81a; **Accepted by the user** (#79); **approved by the BO** (D-100, 2026-12-17) | D-96 | [#79](https://github.com/qaahmedgomaa/geoassets/issues/79) | SCR-06-asset-form-add / -edit / -errors ×12, GALLERY ×4 (2026-12-16) |
| DC-08 | 2026-12-16 | SCR-06 C-37 LocationPicker error (MSG-07 / MSG-06) | Error **under the map** → app **under Coordinates** (after hint and "Set location here"); map frame red | — | TC-81a; **rejected by the user** (#80): the app goes back to the prototype → **BUG-16** [#82](https://github.com/qaahmedgomaa/geoassets/issues/82) | D-96 | [#80](https://github.com/qaahmedgomaa/geoassets/issues/80) | No change (prototype was right) |
| DC-09 | 2026-12-16 | SCR-09 message pages (access denied, asset not found, page not found) | Single action **secondary** → app **primary** | Major (visible) | TC-81a; **Accepted by the user** with the rule "single action = primary; equal alternatives = secondary" (C-01, #81); **approved by the BO** (D-100, 2026-12-17) | D-96 | [#81](https://github.com/qaahmedgomaa/geoassets/issues/81) | SCR-09 ×12, GALLERY ×4 (2026-12-16) |
| DC-10 | 2026-12-30 | All screens (CR-05): app shell, SCR-01 login, SCR-02 dashboard, SCR-03 / SCR-04 list + map | **New layout** (D-124): split-screen login with an original illustration; full-screen map as the base layer with a DGA top navigation bar (no side drawer) and floating collapsible panels (KPI strip, filter + search, assets list, asset details); 375 px bottom sheet with tabs. Same features, data and permissions | Major (visible) — layout only | Requested by the BO / user (D-124) after prototype round 1 | Prototype round 1 (new) for the user's review | #84 | Prototype `prototype-dga/` round 1 (new); app baselines after approval |
| DC-11 | 2026-12-30 | App shell, SCR-01 login, main map screen (CR-05) | **Round 1 review changes** (user, layout / visual only): (1) language switch + user menu at the inline end of the top bar; (2) more compact floating map panels (smaller width, spacing 12 / 16 px, text-sm, metric value text-lg, 44 px targets kept); (3) login form as a compact card (max ≈ 400 px, radius-xl, shadow-lg); (4) login illustration: simplified outline of Saudi Arabia with map grid, pins and routes, Sadu-inspired pattern, line-art skyline, DGA palette (no emblem, flag, DGA or government logo, entity name or web photo); (5) **new GeoAssets logo** (original SVG: full AR / EN, icon-only, favicon 32 / 16, on-light / on-dark) in the top bar, login card and favicon, with a logo sheet. Same features, data and permissions | Major (visible) — layout / visual only | User's review of prototype round 1 (new layout) | Prototype round 1 (rev 2) for the user's review | #84 | Prototype `prototype-dga/` round 1 rev 2; app baselines after approval |
| DC-12 | 2026-12-30 | App shell, SCR-01 login, main map screen, Users (CR-05) | **Round 1 review 2** (user, exact values): (1) text scale on app screens — body / cells / list items text-sm 14/20; labels, helper, table headers, meta text-xs 12/18; panel titles text-md 16/24 600; page / section titles text-lg 18/28 600; KPI value display-xs 24/32 600, KPI label 12/18; login card title text-xl 20/30 600; nothing above 24 px; (2) map panels: KPI cards ≈ 160–180 px, padding 12, gap 8; side panels 320–360 px at 1440, padding 16; radius 12 px, shadow-lg; (3) top bar 56 px on desktop; language + profile as compact 36 px buttons (icon 20 px, text-sm), profile = 32 px avatar + name (name hidden below 960 px); 44 px touch target on mobile by padding. Font check closed: IBM Plex Sans Arabic verified by the user on 2026-12-30 (computed on text, woff2 from our own origin) | Minor (visible) — visual only | User's review 2 of prototype round 1 | Prototype round 1 (rev 3) for the user's review | #84 | Prototype `prototype-dga/` round 1 rev 3; app baselines after approval |
| DC-13 | 2026-12-30 | App shell, main map screen (CR-05) | **Round 1 review 3** (user, D-125): top bar 56 px at all widths; inputs 16 px below 600 px, 14 px from 600 px; buttons, breadcrumb, top-bar links 14 px; status tags 12 px; 6 navigation links kept (PRO-23 not approved); bug fixed: filter panel overlapped the KPI cards in LTR → fixed layout regions (KPI strip top, filters / list inline-start, details inline-end, logical CSS); panels draggable by a header handle inside the map area with keyboard moves and a "Reset layout" button (WCAG 2.5.7), positions kept for the session; 200 ms ease-out show / hide and collapse (none with prefers-reduced-motion); one "Hide panels / Show panels" toggle on the map; below 1024 px no dragging (bottom sheet), toggle still works. Same features, data and permissions | Major (visible) — layout / interaction only | User's review 3 of prototype round 1 | Prototype round 1 (rev 4) for the user's review | #84 | Prototype `prototype-dga/` round 1 rev 4; app baselines after approval |
| DC-14 | 2026-12-30 | Main map screen (CR-05) | **Glass panels** (user, addition to review 3): floating panels (KPI cards, filters, list, details) semi-transparent at rest — white ≈ 80 % + backdrop blur 8 px + neutral-200 border; on hover and focus-within ≈ 96 % + shadow-lg, ≈ 150 ms (none with reduced motion); every text ≥ 4.5 : 1 over the darkest map area at rest (opacity raised until it passes); opaque when backdrop-filter is unsupported or prefers-reduced-transparency is set; bottom sheet (< 1024 px) opaque; CSS only | Minor (visible) — visual only | User's addition to review 3 of prototype round 1 | Prototype round 1 (rev 5) for the user's review | #84 | Prototype `prototype-dga/` round 1 rev 5 |
| DC-15 | 2026-12-30 | All screens (CR-05) | **New visual direction** (user, D-127; reference `references/dga-direction/`): 56 px top bar; full-height map (light basemap) and every screen fills the window (100vh, min 560 px, only inner areas scroll); markers by status, shape + colour (good circle #067647, needs maintenance triangle #B54707 = DGA warning 700, out of service square #B42318, white outline), cluster #1B8354 with count, selected = white ring with #14573A border and soft halo; **one docked side panel** at the inline-start, 360 px, with a collapse button in its footer (animated, aria-expanded, none with reduced motion) for dashboard, map, details, form and message pages; a **large sheet beside the visible map** for the asset list, categories and users; dashboard panel = total, one segmented status bar (grows on load only), 3 status rows with marker shapes, categories with thin bars, primary button; **a status row filters the map by that status (the existing status filter — BO to confirm)**; popup without Edit / Delete (REQ-MAP-04, thumbnail kept for F-05); login = dark basemap, simplified Kingdom outline with routes, one line of copy + supporting line, thin Sadu band, 400 px card (no emblem, flag or government logos); phones = top bar, map, bottom sheet with tabs; English mirrored with logical CSS. Floating cards, dragging and "Reset layout" (DC-13, DC-14) removed. Same features, data and permissions | Major (visible) — layout / interaction only | User's new direction (D-127) | Prototype round 3 for the BO's review | #84 | Prototype `prototype-dga/` round 3; app baselines after approval |

### 10.2 Visual regression and human review
- **Baselines:** the approved screenshots in `screens/` (section 11). Name: `<SCR|DLG>-<nn>-<name>_<ar|en>_<360|1366>.png`.
  The same views, sizes and languages are captured from the built app in Phase 04/05.
- **Tool role:** an automated screenshot comparison (e.g. Playwright's screenshot assertion — the tool and its
  place in CI are a Phase 03 decision, see the open point below) shows **that** something changed and where (diff
  image). It never decides if the change is right.
- **Human role:** a person reviews every diff and decides: **expected** (from an approved DC → update the baseline in
  the same pull request), **defect** (→ BUG-NN linked to the screen, Feature and REQ), or **noise** (font
  anti-aliasing, map tiles, dates → mask the area). The person also checks what tools cannot judge: aesthetics,
  readability of real Arabic and English content, meaning of messages, motion and focus behaviour, and the map.
- **Masked areas:** live map tiles, dates of "today", demo photos.
- **Expected first difference:** the prototype is low-fidelity and uses system fonts; the first comparison of the
  built app against these baselines is a **human side-by-side review** (layout, order, texts, states). After the BO
  accepts the first build, its screenshots become the pixel baselines for later regressions (recorded as a DC).
- **Decided (user, 2026-12-13, D-52):** visual comparison is added to T-27 (E2E smoke; 2 projects 360 px AR / 1366 px EN since D-67,
  the other two by hand), see plan.md v2.1 and ADR-08 rev 7.

---

## 11. Visual approval package

Location: `docs/02-product-design/screens/` — **92 PNG screenshots** of the prototype (2026-12-13, Chromium 156,
Windows 11, system fonts), each in **Arabic and English** at **360 px and 1366 px** (full page). Made with
`tools/capture-screens.js`; `capture-report.json` confirms no horizontal scrolling and no script errors in any of them.

| View | File prefix | Features |
|---|---|---|
| SCR-01 Login | `SCR-01-login` | F-01, F-10 |
| SCR-02 Dashboard | `SCR-02-dashboard` | F-09 |
| SCR-03 Asset list · empty state | `SCR-03-asset-list` · `SCR-03-empty-state` | F-07 |
| SCR-04 Map with popup · map error | `SCR-04-asset-map` · `SCR-04-map-error` | F-08 |
| SCR-05 Asset details | `SCR-05-asset-details` | F-07, F-05 |
| SCR-06 Asset form add · edit · validation errors | `SCR-06-asset-form-add` · `-edit` · `-errors` | F-04, F-05, F-11 (Could tags) |
| SCR-07 Categories | `SCR-07-categories` | F-03 |
| SCR-08 Users | `SCR-08-users` | F-02 |
| SCR-09 Asset not found · Access denied · Page not found | `SCR-09-asset-not-found` · `-access-denied` · `-page-not-found` | F-07, F-01 |
| DLG-01 … DLG-07 | `DLG-01-nearby-warning` … `DLG-07-unsaved-changes` | F-06, F-04, F-03, F-02 |
| Component gallery | `GALLERY-components` | all |

**When (user decision, 2026-12-13, D-54):** the visual approval package goes to the BO **with the delivery** of
Phases 01–03 for the joint review.

**How the BO approves:** look at each screen in both languages (or open the prototype), then record "visual design
approved" with comments in `decisions-log.md`. Comments become DC-NN items before Phase 04. Approved screenshots
are the visual baselines of section 10.2. The grey prototype control bar at the top of each screenshot is not part of
the product.
