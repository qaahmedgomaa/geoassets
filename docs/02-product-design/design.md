# GeoAssets — Product Design (Phase 02)

| Item | Value |
|---|---|
| Version | 0.1 |
| Date | 2026-12-10 |
| Input | `docs/01-business-analysis/requirements.md` v1.0 (**Approved** 2026-12-10), `clarifications.md` |
| Scope of this version | Step 1 — Sections 1–3 (structure). Sections 4–6 and the prototype follow in Step 2. |
| Status | **Draft** — structure for review |

Design principles (from the requirements):
- Simple internal tool for 50 users. Few screens, one main menu. (NFR-09)
- Arabic is the default language (RTL); English is LTR. Every screen is designed for both. (NFR-02, Q-21)
- Mobile first: every screen works at 360 px width and up to 1920 px. (NFR-03)
- The Viewer never sees an action they cannot perform. The server also refuses it. (BR-12, NFR-07)
- No technology choices here (framework, map library). That is Phase 03. (NFR-10)

---

## 1. Sitemap & Navigation

### 1.1 Screens

| ID | Screen (EN) | الشاشة (AR) | Purpose | Admin | Viewer | Covers |
|---|---|---|---|---|---|---|
| SCR-01 | Login | تسجيل الدخول | Log in; choose language before login | ✅ | ✅ | REQ-USR-01, NFR-02 |
| SCR-02 | Dashboard (home) | لوحة المؤشرات | Total, by category, by status | ✅ | ✅ | REQ-DSH-01 … 03 |
| SCR-03 | Assets — List view | الأصول — قائمة | Paged list with search and filters | ✅ | ✅ | REQ-AST-03, -08, -09 |
| SCR-04 | Assets — Map view | الأصول — خريطة | Same search and filters, markers by status, legend, popup | ✅ | ✅ | REQ-MAP-02 … 05 |
| SCR-05 | Asset details | تفاصيل الأصل | All data of one asset, small map, image | ✅ | ✅ (read-only) | REQ-AST-04 |
| SCR-06 | Asset form (Add / Edit) | نموذج الأصل (إضافة / تعديل) | Enter data, pick location on map, image | ✅ | ❌ | REQ-AST-01, -02, -05, -07, REQ-MAP-01, -06 |
| SCR-07 | Categories | التصنيفات | List; Admin adds, renames, deletes | ✅ | ✅ (read-only) | REQ-CAT-01 … 04 |
| SCR-08 | Users | المستخدمون | List; create, edit, deactivate / reactivate | ✅ | ❌ | REQ-USR-03 … 05 |
| SCR-09 | Message pages | صفحات الرسائل | "Asset not found", "Access denied" | ✅ | ✅ | REQ-AST-04 AC3, BR-12, NFR-07 |

Dialogs (open on top of a screen, no own URL):

| ID | Dialog | Opened from | Covers |
|---|---|---|---|
| DLG-01 | Nearby assets warning — "Save anyway" / "Cancel" | SCR-06 on save | REQ-MAP-06, BR-07 … 09, BR-21 |
| DLG-02 | Delete (archive) asset — confirm | SCR-05 | REQ-AST-06 |
| DLG-03 | Category form (add / rename) | SCR-07 | REQ-CAT-02, -03, BR-15 |
| DLG-04 | Delete category — confirm | SCR-07 | REQ-CAT-04, BR-11 |
| DLG-05 | User form (create / edit / reset password) | SCR-08 | REQ-USR-03, -04, BR-17 |
| DLG-06 | Deactivate user — confirm | SCR-08 | REQ-USR-05, BR-17, BR-18 |

Design notes:
- SCR-03 and SCR-04 are **one Assets screen with two views** (List | Map). Search and filters are shared, so the list and the map always show the same set of assets. (REQ-MAP-05 AC1, Q-10)
- "Add asset" is a button on SCR-03/04 and an item in the main menu (one click, NFR-09). Edit and Delete are on SCR-05 and in the map popup link to SCR-05.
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

### FLOW-01 — Log in / log out
Covers: REQ-USR-01, REQ-USR-02, BR-19, NFR-02, Q-21

```mermaid
flowchart TD
    S(["User opens any URL"]) --> A{"Logged in?"}
    A -->|"Yes"| P["Requested page (if role allows)"]
    A -->|"No"| L["SCR-01 Login — Arabic (RTL) by default"]
    L -.->|"❌ Browser Back after log out: no data, stays on Login"| L
    L --> LG{"Switch language?"}
    LG -->|"Yes"| L2["Login shown in English (LTR)"] --> F
    LG -->|"No"| F["Enter username + password → Log in"]
    F --> V{"Fields filled?"}
    V -->|"❌ No"| E1["Field error: required"] --> F
    V -->|"Yes"| C{"Credentials valid?"}
    C -->|"❌ No"| E2["'Invalid username or password' (does not say which)"] --> F
    C -->|"Yes"| AC{"Account active?"}
    AC -->|"❌ No"| E3["Login refused: account inactive"] --> F
    AC -->|"Yes"| D["SCR-02 Dashboard"]
    D --> O["Log out: session ends"] --> L
```

### FLOW-02 — Add asset (with nearby warning)
Covers: REQ-AST-01, REQ-AST-02, REQ-AST-07, REQ-MAP-01, REQ-MAP-06, BR-03, BR-07 … 09, BR-13, BR-14, BR-16, BR-20, BR-21

```mermaid
flowchart TD
    S(["Admin: menu 'Add asset' or button on Assets"]) --> F["SCR-06 empty form; asset number and date shown as 'set automatically'"]
    F --> I["Enter name, category, status, notes (optional)"]
    I --> LOC["Tap map to place marker / drag it / 'My location' (mobile)"]
    LOC --> IMG{"Add image? (optional)"}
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
```
Notes: a duplicate asset name is **not** an error (BR-20). A Viewer never reaches this flow; a direct URL shows SCR-09 "Access denied".

### FLOW-03 — Edit asset
Covers: REQ-AST-05, REQ-AST-07, REQ-MAP-01, REQ-MAP-06, BR-06, BR-14, BR-16, BR-21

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
    F -->|"Cancel"| DET0["SCR-05 unchanged"]
```

### FLOW-04 — Delete (archive) asset
Covers: REQ-AST-06, BR-04, BR-05

```mermaid
flowchart TD
    S(["Admin on SCR-05 → Delete"]) --> C["DLG-02: 'Delete asset [number] – [name]? It will no longer appear in lists, map or dashboard.'"]
    C -->|"Cancel"| N["Dialog closes; nothing changes"]
    C -->|"Confirm"| A["Asset archived"]
    A --> L["SCR-03 list with success message; asset gone from list, search, map, dashboard"]
    A -.->|"later: old URL opened"| NF["SCR-09 'Asset not found'"]
```
Viewer: no Delete button; a direct request is refused (REQ-AST-06 AC4).

### FLOW-05 — Search & filter (list and map)
Covers: REQ-AST-03, REQ-AST-08, REQ-AST-09, REQ-MAP-02 … 05, BR-04, NFR-04

```mermaid
flowchart TD
    S(["Any user opens Assets (List or Map)"]) --> E{"Any active assets?"}
    E -->|"No"| EM["Empty state: 'No assets yet' (+ 'Add asset' for Admin)"]
    E -->|"Yes"| V["All active assets: paged list / markers coloured by status + legend"]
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
Covers: REQ-USR-03, REQ-USR-04, REQ-USR-05, BR-10, BR-17, BR-18, BR-19

```mermaid
flowchart TD
    S(["Admin opens SCR-08 Users"]) --> L["User list: name, username, role, Active/Inactive"]
    S0(["Viewer opens Users URL"]) -->|"❌"| AD["SCR-09 Access denied"]
    L --> C["Create → DLG-05 empty"]
    C --> CS["Save"]
    CS --> CV{"All fields filled, password ≥ 8, username unique?"}
    CV -->|"❌ No"| CE["Field error; user not created"] --> C
    CV -->|"Yes"| COK["User created as Active"] --> L
    L --> E["Edit → DLG-05 filled"]
    E --> SELF{"Own account?"}
    SELF -->|"Yes"| RO["Role field read-only; no Deactivate"]
    SELF -->|"No"| ED["Name, username, role, new password editable"]
    RO --> ES["Save"]
    ED --> ES
    ES --> EV{"Username unique? Would any active Admin remain?"}
    EV -->|"❌ No"| EE["Error message; nothing changes"] --> E
    EV -->|"Yes"| EOK["Saved; role change applies at next login"] --> L
    L --> D["Deactivate (other user) → DLG-06 confirm"]
    D -->|"Cancel"| L
    D -->|"Confirm"| DV{"At least one active Admin remains?"}
    DV -->|"❌ No (e.g. two Admins deactivate each other)"| DE["Refused with message"] --> L
    DV -->|"Yes"| DOK["User Inactive; cannot log in"] --> L
    L --> RA["Reactivate inactive user"] --> RAOK["User Active; can log in"] --> L
```
No "Delete user" action exists (BR-19). No sign-up on SCR-01 (BR-10).

### FLOW-08 — Switch language
Covers: NFR-02, NFR-04, Q-17, Q-21

```mermaid
flowchart TD
    S(["Any screen, including SCR-01 Login"]) --> D["Default: Arabic, RTL"]
    D --> T["Tap 'English' in top bar / drawer"]
    T --> EN["Same screen reloads in English, LTR: labels, messages, statuses, category names; menu moves to the left"]
    EN --> T2["Tap 'العربية'"] --> D
    EN --> K["Kept the same in both: asset names and notes (shown as entered), asset numbers, dates DD/MM/YYYY"]
```
Unsaved form data during a language switch: see DQ-05.

---

## 3. Design Questions

These are design gaps that the approved requirements do not answer. Each has a proposed default.
None of them changes a business rule. Answers will be recorded here before Step 2 is finished.

| ID | Screen / Flow | Question | Why it matters | Proposed default | Answer | Status |
|---|---|---|---|---|---|---|
| DQ-01 | FLOW-08, all screens | Is the chosen language remembered for the next visit? | NFR-02 says the user can switch; it does not say if the choice is kept. | Remembered on the same device/browser. A new device starts in Arabic. | | Open |
| DQ-02 | SCR-03 | What is the default sort order and page size of the asset list? Can the user change the sort? | REQ-AST-03 requires paging but no order. | Newest registration first, 20 per page. No user sorting. | | Open |
| DQ-03 | SCR-02 | Should the dashboard show only numbers, or numbers with simple bars? Can the user click a count to open the filtered list? | "Simple dashboard"; a click-through would be a new feature. | Number cards plus simple bars for category and status. No click-through. | | Open |
| DQ-04 | SCR-06 | Can the Admin type latitude/longitude by hand, or only pick on the map? | REQ-MAP-01 describes map picking only; field staff may already have coordinates. | Map picking and "My location" only; coordinates shown read-only. | | Open |
| DQ-05 | SCR-06, FLOW-08 | If the Admin leaves the asset form (or switches language) with unsaved changes, should the system warn them? | Avoids losing typed data; not in the requirements. | Show a "Discard changes?" confirmation. | | Open |
| DQ-06 | FLOW-07 | When an Admin deactivates a user who is logged in, does that user's open session end at once? | BR-19 says "cannot log in"; REQ-USR-04 says role changes apply "at next login". | The deactivated user is logged out at their next action. Role changes apply at next login (as approved). | | Open |
| DQ-07 | FLOW-01 | Should a session end automatically after a period of no activity? | Security on shared/mobile devices; not in requirements. | No business rule now; the technical value is decided in Phase 03 (ADR). | | Open |
| DQ-08 | DLG-06 | Should deactivation and reactivation ask for confirmation? | Confirmation is required for delete (REQ-AST-06) but not stated for users. | Confirm on deactivate (DLG-06); no confirmation on reactivate. | | Open |
| DQ-09 | SCR-06, FLOW-02 | What happens if the Admin opens Add Asset and no categories exist? | The category is required (BR-13), so the asset cannot be saved and the form would be a dead end. | Show the message "Add a category first" with a link to the Categories screen. | | Open (sent to the Business Owner with DQ-01..08 on 2026-12-10) |
