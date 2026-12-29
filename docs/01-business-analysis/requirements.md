# GeoAssets — Requirements Specification (Phase 01)

| Item | Value |
|---|---|
| Version | 1.6 |
| Date | 2026-12-13 |
| Sources | `docs/00-input/business-requirements.md`, `docs/01-business-analysis/clarifications.md` (Q-01 … Q-22, A-09, A-10); `docs/02-product-design/design.md` DQ-04 (v1.1), DQ-10 (v1.3); `docs/decisions-log.md` D-43, D-47 … D-49 (v1.4); `features.md` v1.0 |
| Status | **Approved** v1.0 — Business Owner, 2026-12-10 (see section 11). **v1.2 … v1.5 changes (DR-10, CR-01 … CR-04) approved** — Manager (Business Owner of this assignment), 2026-12-13 (D-80). |

### Version history
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | First draft, based on Q-01 … Q-12. Ten `ASSUMPTION`s (A-01 … A-10) from Round 2 questions. |
| 1.0 | 2026-12-10 | Business Owner answered Round 2 (Q-13 … Q-22, A-09, A-10). All assumptions confirmed and turned into rules. New rules: asset names may repeat, category names unique per language, Admin cannot change own role, at least one active Admin, nearby check excludes the asset being edited, Arabic default language, performance numbers are targets. |
| 1.0 | 2026-12-10 | Status changed to **Approved**: the Business Owner reviewed the final version and replied «كمل» ("continue"). No content change. |
| 1.1 | 2026-12-10 | REQ-MAP-01 AC3 changed: "My location" (GPS) is an optional enhancement (priority **Could**), and the location is picked on the map only, with no manual coordinate entry. Source: Phase 02 design question DQ-04, Business Owner decision of 2026-12-10. The rest of REQ-MAP-01 stays **Must**. |
| 1.2 | 2026-12-10 | REQ-AST-02 AC2 reworded: the asset number is not shown on the Add form (assigned on save) and is shown read-only on the Edit form. Source: Phase 02 design review finding DR-10. This is a design change only; no business rule changed (BR-01 still applies: system-generated, unique, not editable). To be confirmed by the Business Owner in the Phase 02 review. |
| 1.4 | 2026-12-13 | **Manager review and BO decisions of 2026-12-13.** (1) Requirements regrouped **by Feature** (F-01 … F-11, `features.md`); content of every REQ kept. (2) **CR-01:** NFR-05 corrected to "50 user accounts and 10,000 assets as initial volume" — the condition "up to 50 users online at the same time" had no source and is removed. (3) **CR-02:** camera capture (REQ-AST-07 AC5) marked **Could**; "My location" (REQ-MAP-01 AC3) already Could (DQ-04); both grouped in Feature F-11. (4) **CR-03:** new business rule **BR-23** (Arabic search ignores letter variants and diacritics; stored data unchanged; BO decision TQ-11) with REQ-AST-08 AC7–AC8. (5) Boundary-value ACs added from approved limits: REQ-USR-03 AC6, REQ-AST-01 AC6, REQ-AST-03 AC5, REQ-AST-07 AC6, REQ-AST-09 AC5, REQ-CAT-02 AC4, REQ-MAP-06 AC9. (6) New section 7a: business audit trail vs technical and security logs. (7) New section 12: change management and CR register. (8) New open question Q-23 (tatweel). Coverage appendix now maps input → Feature → REQ/BR/NFR. |
| 1.5 | 2026-12-13 | **CR-04 (manager's final notes, D-75):** F-11 (REQ-AST-07 AC5, REQ-MAP-01 AC3) is **out of approved scope — Deferred**. The acceptance criteria stay here, marked Deferred, for a later release; nothing else changes. |
| 1.6 | 2026-12-29 | CR-05 recorded (DGA Platforms Code look, no behaviour change) — section 12.2. |
| 1.3 | 2026-12-10 | New business rule BR-22: usernames are case-insensitive (Admin, admin and ADMIN are the same username); uniqueness ignores letter case on create and edit; login accepts any letter case; passwords stay case-sensitive. Acceptance criteria updated: REQ-USR-01 (AC6, AC7), REQ-USR-03 (AC2), REQ-USR-04 (AC5, AC7). Data model 4.3 updated. Source: Phase 02 design question DQ-10 (from design review DR-14), **Business Owner decision** of 2026-12-10. |

---

## 1. Overview
GeoAssets is a simple web application for an organization that manages public facilities.
It registers field assets (street lights, trees, signs, ...) with their geographic location, photo and current condition.
Users find assets through a list and an interactive map, with search and filters, and see a simple dashboard.
The initial volume is 50 user accounts and 10,000 assets (NFR-05), in Saudi Arabia, in Arabic (default) and English, on desktop and mobile browsers.
Export, import, extra reports, status history (business audit trail) and archive management are out of scope.
The system is organized in **11 Features** (F-01 … F-11, `features.md`); section 5 lists the requirements per Feature.

---

## 2. Users & Roles

| Role | Description | Permissions (summary) |
|---|---|---|
| Admin (مدير النظام) | Manages the data and the users of the system. There can be several Admins. (Q-18) | Full access: manage assets, categories and user accounts; view list, map, search, filters and dashboard. Cannot change their own role or deactivate their own account. (Q-18) |
| Viewer (مستخدم الاستعراض) | Looks up assets in the field or the office. | Read-only: view assets, categories, list, map, search, filters and dashboard. Cannot change any data. (Q-08) |

Notes:
- There is no self-registration. Only an Admin creates accounts. (Q-07)
- Every user must log in. There is no anonymous access. (NFR-07)
- The system always has at least one active Admin. (Q-22, BR-18)

---

## 3. Permissions Matrix

| Action | Admin | Viewer | REQ |
|---|---|---|---|
| Log in / log out | ✅ | ✅ | REQ-USR-01, REQ-USR-02 |
| Switch language (AR/EN) | ✅ | ✅ | NFR-02 |
| View asset list | ✅ | ✅ | REQ-AST-03 |
| View asset details | ✅ | ✅ | REQ-AST-04 |
| Search assets (name / number) | ✅ | ✅ | REQ-AST-08 |
| Filter assets (category, status, date range) | ✅ | ✅ | REQ-AST-09 |
| View assets on map | ✅ | ✅ | REQ-MAP-02 … REQ-MAP-05 |
| View dashboard | ✅ | ✅ | REQ-DSH-01 … REQ-DSH-03 |
| Add asset | ✅ | ❌ | REQ-AST-01 |
| Edit asset (incl. status, location, image) | ✅ | ❌ | REQ-AST-05, REQ-AST-07 |
| Delete (archive) asset | ✅ | ❌ | REQ-AST-06 |
| View categories | ✅ | ✅ | REQ-CAT-01 |
| Add / edit / delete category | ✅ | ❌ | REQ-CAT-02 … REQ-CAT-04 |
| View user list | ✅ | ❌ | REQ-USR-03 |
| Create / edit / deactivate / reactivate **another** user | ✅ | ❌ | REQ-USR-03 … REQ-USR-05 |
| Change **own** role or deactivate **own** account | ❌ | ❌ | REQ-USR-04, REQ-USR-05, BR-17 |

---

## 4. Data Model (business view)

### 4.1 Asset

| Field | Description | Type | Required | Rules |
|---|---|---|---|---|
| Asset number | Unique identifier of the asset | Text / number | Yes (system) | Generated by the system. Unique. Not editable. No required format. (Q-01, BR-01) |
| Name | Asset name | Text | Yes | Max 100 characters. Free text, any language. Duplicates are allowed. (Q-13, Q-17, BR-20) |
| Category | Type of asset | Reference to Category | Yes | Exactly one category. (Q-13, BR-13) |
| Status | Current condition | List | Yes | One of: Good (بحالة جيدة), Needs maintenance (يحتاج إلى صيانة), Out of service (خارج الخدمة). Only the current value is kept. (BR-02, BR-06) |
| Location | Geographic point | Latitude / longitude | Yes | Picked on the map. Must be inside the borders of Saudi Arabia. (Q-13, Q-15, BR-16) |
| Image | Photo of the asset | Image file | No | Max 1 image. JPG or PNG, max 5 MB. (Q-02, Q-16, BR-03) |
| Notes | Free comments | Text | No | Max 1,000 characters. Free text, any language. (Q-13, Q-17) |
| Registration date | When the asset was registered | Date | Yes (system) | Set by the system on creation. Not editable. (Q-14, BR-14) |
| Archived | Deleted flag | Yes/No | Yes (system) | Set to Yes when an Admin deletes the asset. (Q-03, BR-04) |

### 4.2 Category

| Field | Description | Type | Required | Rules |
|---|---|---|---|---|
| Name (Arabic) | Category name in Arabic | Text | Yes | Unique among Arabic category names. Max 50 characters. (Q-17, BR-15) |
| Name (English) | Category name in English | Text | Yes | Unique among English category names. Max 50 characters. (Q-17, BR-15) |

### 4.3 User

| Field | Description | Type | Required | Rules |
|---|---|---|---|---|
| Full name | Display name | Text | Yes | Max 100 characters. |
| Username | Login name | Text | Yes | Unique, ignoring letter case ("Admin" = "admin" = "ADMIN"). Stored as entered. (BR-22) |
| Password | Login secret | Text | Yes | Min 8 characters. Case-sensitive. Stored hashed, never shown. (NFR-07, BR-22) |
| Role | Access level | List | Yes | Admin or Viewer. An Admin cannot change their own role. (Q-18, BR-17) |
| Active | Can the user log in | Yes/No | Yes | Default Yes. A user is deactivated, never deleted. (Q-18, BR-19) |

> Note: the limits on category names (50), user full name (100) and password (min 8) are design values for the data model, not business decisions. They can be adjusted in Phase 02/03 without changing any business rule.

---

## 5. Functional Requirements by Feature

Each requirement belongs to one Feature (`features.md` has the Feature register, user value, dependencies and the
full link list). Requirement IDs and texts are unchanged from v1.3, except the ACs listed in the v1.4 change log.
Shared business rules are listed under every Feature that uses them.

### 5.1 F-01 — Sign-in and session
Rules: BR-10, BR-19, BR-22. Details: [`features.md` F-01](features.md#f-01).

#### REQ-USR-01 — Log in
*As a user, I want to log in with my username and password, so that only authorized people use the system.*
- **AC1** Given an active user with valid credentials, When they log in, Then they see the home page allowed for their role.
- **AC2** Given a user opens the login page for the first time, Then the page is shown in Arabic (right-to-left), with an option to switch to English. (Q-21, NFR-02)
- **AC3 (negative)** Given a wrong username or password, When the user logs in, Then the system shows "Invalid username or password" and does not say which one is wrong.
- **AC4 (negative)** Given a deactivated user, When they log in with correct credentials, Then login is refused. (BR-19)
- **AC5 (negative)** Given a user who is not logged in, When they open any page URL directly, Then they are sent to the login page.
- **AC6** Given an active user with username "admin", When they log in as "ADMIN" or "Admin" with the correct password, Then login succeeds as the same user. (BR-22)
- **AC7 (negative)** Given a user whose password is "Riyadh2026", When they log in with "riyadh2026" (different letter case), Then login is refused with "Invalid username or password". (BR-22)
- Priority: **Must**

#### REQ-USR-02 — Log out
*As a user, I want to log out, so that nobody else uses my session on a shared device.*
- **AC1** Given a logged-in user, When they click Log out, Then the session ends and the login page is shown.
- **AC2 (negative)** Given a user who logged out, When they press the browser Back button, Then no protected data is shown and they must log in again.
- Priority: **Must**

### 5.2 F-02 — User management
Rules: BR-10, BR-12, BR-17, BR-18, BR-19, BR-22. Details: [`features.md` F-02](features.md#f-02).

#### REQ-USR-03 — Create user account
*As an Admin, I want to create user accounts with a role, so that staff can use the system without self-registration.* (Q-07, Q-18)
- **AC1** Given an Admin on the Users page, When they enter full name, unique username, password (≥ 8 characters) and role (Admin or Viewer), and save, Then the user is created as Active and appears in the user list.
- **AC2 (negative)** Given a username that already exists, including in a different letter case (e.g. "Admin" when "admin" exists), When the Admin saves, Then the system shows an error and does not create the user. (BR-22)
- **AC3 (negative)** Given a missing required field or a password shorter than 8 characters, When the Admin saves, Then the system shows a field error and does not save.
- **AC4 (negative)** Given a Viewer, When they try to open the Users page or call its action directly, Then access is denied.
- **AC5 (negative)** Given the login page, When any visitor looks for a "Sign up" option, Then none exists. (BR-10)
- **AC6 (boundary)** Given a password of exactly 8 characters, Then the user is created; with 7 characters, Then a field error is shown. Given a full name of exactly 100 characters, Then it is saved; with 101, Then a field error is shown. (data model 4.3)
- Priority: **Must**

#### REQ-USR-04 — Edit user account
*As an Admin, I want to edit another user's name and role and reset their password, so that accounts stay correct.* (Q-18)
- **AC1** Given another user who is a Viewer, When the Admin changes the role to Admin and saves, Then the user gets Admin permissions at their next login.
- **AC2** Given two active Admins A and B, When A changes B's role to Viewer, Then the change is saved (A is still an active Admin).
- **AC3** Given an existing user, When the Admin sets a new password, Then the user can log in only with the new password.
- **AC4 (negative)** Given an Admin edits their own account, Then the role field is read-only, and a direct request to change their own role is refused. (BR-17)
- **AC5 (negative)** Given the Admin edits a username to one that already exists for another user, including in a different letter case (e.g. "VIEWER" when "viewer" exists), When they save, Then an error is shown and nothing changes. (BR-22)
- **AC6 (negative)** Given any role change that would leave no active Admin, When it is saved, Then it is refused with a message. (BR-18)
- **AC7** Given user "fahad", When the Admin changes only the letter case of that user's own username to "Fahad", Then it is saved (it is the same username, not a duplicate). (BR-22)
- Priority: **Must**

#### REQ-USR-05 — Deactivate / reactivate user
*As an Admin, I want to deactivate another user, so that people who leave cannot access the data.* (Q-18)
- **AC1** Given another active user, When the Admin deactivates them, Then the user cannot log in and is marked Inactive in the list.
- **AC2** Given an inactive user, When the Admin reactivates them, Then the user can log in again.
- **AC3 (negative)** Given an Admin, When they try to deactivate their own account (from the screen or by a direct request), Then the action is refused with a message. (BR-17)
- **AC4 (negative)** Given exactly two active Admins A and B, When A deactivates B and B deactivates A at the same time, Then only the first saved change succeeds and the second is refused, so one active Admin remains. (BR-18)
- **AC5** There is no hard delete of user accounts. (Q-18)
- Priority: **Must**

### 5.3 F-03 — Asset categories
Rules: BR-11, BR-12, BR-15. Details: [`features.md` F-03](features.md#f-03).

#### REQ-CAT-01 — View categories
*As a user, I want to see the list of categories, so that I understand how assets are classified.*
- **AC1** Given categories exist, When a user opens the Categories page (or a filter list), Then each category shows its name in the current interface language.
- **AC2 (negative)** Given a Viewer on the Categories page, Then no Add / Edit / Delete actions are shown, and direct requests are denied.
- Priority: **Must**

#### REQ-CAT-02 — Add category
*As an Admin, I want to add a category (e.g. street lights, trees, signs), so that new asset types can be registered.*
- **AC1** Given an Admin enters an Arabic name and an English name that are not used by another category in the same language, and saves, Then the category is created and is available in the asset form and filters.
- **AC2 (negative)** Given an Arabic name that already exists as an Arabic category name, When the Admin saves, Then an error is shown and nothing is saved. Same for an English name that already exists as an English name. (BR-15)
- **AC3 (negative)** Given a missing Arabic or English name, Then a field error is shown.
- **AC4 (boundary)** Given an Arabic or English name of exactly 50 characters, Then it is saved; with 51 characters, Then a field error is shown. (data model 4.2)
- Priority: **Must**

#### REQ-CAT-03 — Edit category
*As an Admin, I want to rename a category, so that names stay correct.*
- **AC1** Given a category, When the Admin changes its names and saves, Then the new names are shown everywhere, including on existing assets.
- **AC2 (negative)** Given a new name that is already used by another category in the same language, Then an error is shown and nothing changes. (BR-15)
- Priority: **Must**

#### REQ-CAT-04 — Delete category
*As an Admin, I want to delete a category that is not used, so that the list stays clean.* (Q-09)
- **AC1** Given a category with no assets (active or archived), When the Admin confirms Delete, Then the category is removed.
- **AC2 (negative)** Given a category linked to at least one asset, including an archived one, When the Admin tries to delete it, Then the system refuses and shows a message that the category is in use. (BR-11)
- Priority: **Must**

### 5.4 F-04 — Asset records (add, edit, archive)
Rules: BR-01, BR-02, BR-04, BR-05, BR-06, BR-12, BR-13, BR-14, BR-16, BR-20, BR-21. Details: [`features.md` F-04](features.md#f-04).

#### REQ-AST-01 — Add asset
*As an Admin, I want to register a new asset with its data and location, so that the asset inventory is complete.*
- **AC1** Given an Admin on the Add Asset form, When they enter name, category, status, pick a location on the map, optionally add an image and notes, and save, Then the asset is saved, gets a new asset number and today's registration date, and appears in the list, on the map and in the dashboard counts.
- **AC2** Given an active asset named "Light Pole", When the Admin saves another asset with the same name, Then it is saved (names may repeat). (BR-20)
- **AC3 (negative)** Given a missing name, category, status or location, When the Admin saves, Then the system shows a field error and does not save. (Q-13)
- **AC4 (negative)** Given a name longer than 100 characters or notes longer than 1,000 characters, When the Admin saves, Then the system shows a field error and does not save. (Q-13)
- **AC5 (negative)** Given a Viewer, When they look for an Add Asset button or call the add action directly, Then it is not shown and the action is denied.
- **AC6 (boundary)** Given a name of exactly 100 characters and notes of exactly 1,000 characters, When the Admin saves, Then the asset is saved; Given a name of 101 or notes of 1,001 characters, Then a field error is shown. (BR-13)
- Priority: **Must**

#### REQ-AST-02 — Automatic asset number
*As an Admin, I want the system to generate the asset number, so that numbers are unique without manual effort.* (Q-01)
- **AC1** Given a new asset is saved, Then it receives an asset number that no other asset (active or archived) has.
- **AC2 (negative)** Given the Add form, Then the asset number is not shown and cannot be entered (it is assigned when the asset is saved). Given the Edit form, Then the asset number is shown read-only and cannot be changed. (DR-10)
- Priority: **Must**

#### REQ-AST-05 — Edit asset
*As an Admin, I want to edit an asset, so that its data and condition stay up to date.*
- **AC1** Given an active asset, When the Admin changes name, category, status, location, image or notes and saves, Then the new values are shown in the list, details, map and dashboard.
- **AC2** Given the Admin changes the status, Then only the new status is kept; no history is stored. (Q-04, BR-06)
- **AC3** Given the Admin changes location or category, Then the nearby check of REQ-MAP-06 runs before saving. (Q-20, BR-21)
- **AC4 (negative)** Given the Admin clears a required field or breaks a length limit, When they save, Then a field error is shown and nothing changes.
- **AC5 (negative)** Given the Edit form, Then asset number and registration date are read-only. (BR-01, BR-14)
- **AC6 (negative)** Given a Viewer, Then no Edit option is shown and the edit action is denied.
- Priority: **Must**

#### REQ-AST-06 — Delete (archive) asset
*As an Admin, I want to delete an asset that no longer exists, so that it disappears from daily use without losing the record.* (Q-03)
- **AC1** Given an active asset, When the Admin clicks Delete, Then the system asks for confirmation.
- **AC2** Given the Admin confirms, Then the asset is archived and no longer appears in the list, search results, map, dashboard counts or nearby check. (BR-04)
- **AC3** Given the Admin cancels the confirmation, Then nothing changes.
- **AC4 (negative)** Given a Viewer, Then no Delete option is shown and the action is denied.
- **AC5** There is no screen to view or restore archived assets. (BR-05)
- Priority: **Must**

#### REQ-MAP-01 — Pick location when registering
*As an Admin, I want to pick the asset location on a map, so that the position is accurate.*
- **AC1** Given the Add or Edit Asset form, When the Admin clicks/taps a point on the map, Then a marker is placed and its latitude/longitude are filled in.
- **AC2** Given the Admin moves the marker, Then the coordinates update.
- **AC3 (optional — priority Could)** On a mobile browser, the form may offer a "My location" button that places the marker at the device's GPS position (if the user allows location access). This is an optional enhancement, not mandatory (Feature F-11). The location is always picked on the map; coordinates cannot be typed by hand. (DQ-04)
- **AC4 (negative)** Given a point outside the borders of Saudi Arabia, When the Admin saves, Then an error is shown and the asset is not saved. (Q-15, BR-16)
- Priority: **Must** (AC3 "My location": **Could**, DQ-04)

### 5.5 F-05 — Asset photo
Rules: BR-03, BR-12. Details: [`features.md` F-05](features.md#f-05).

#### REQ-AST-07 — Asset image
*As an Admin, I want to attach one photo to an asset, so that field staff can recognize it.* (Q-02, Q-16)
- **AC1** Given a JPG or PNG file of 5 MB or less, When the Admin uploads it, Then it is saved and shown on the asset details.
- **AC2** Given an asset with an image, When the Admin uploads a new one, Then it replaces the old one (still max 1 image). (BR-03)
- **AC3** Given an asset with an image, When the Admin removes it, Then the asset has no image.
- **AC4 (negative)** Given a file larger than 5 MB or of another type (e.g. PDF, GIF), When the Admin uploads it, Then an error is shown and the file is not saved.
- **AC5 (optional — priority Could, F-11, CR-02)** On a mobile browser, the form may let the Admin take the photo directly with the phone camera. This is an optional enhancement. Choosing an existing JPG/PNG file (AC1) is always available.
- **AC6 (boundary)** Given a JPG of exactly 5 MB, When the Admin uploads it, Then it is accepted; Given a file just over 5 MB, Then it is refused as in AC4. (BR-03)
- Priority: **Must** (AC5 camera capture: **Could**, CR-02)

### 5.6 F-06 — Nearby-asset warning
Rules: BR-04, BR-07, BR-08, BR-09, BR-21. Details: [`features.md` F-06](features.md#f-06).

#### REQ-MAP-06 — Warn about nearby assets
*As an Admin, I want to be warned when an asset of the same category exists close by, so that I don't register the same asset twice.* (Q-05, Q-06, Q-20)
- **AC1** Given an active asset of category "Trees" at point P, When the Admin saves a new "Trees" asset 10 m or less from P, Then a warning lists the nearby asset(s) (number, name, distance) and offers "Save anyway" and "Cancel".
- **AC2** Given the warning, When the Admin chooses "Save anyway", Then the asset is saved. When they choose "Cancel", Then they return to the form with the data kept. (BR-09)
- **AC3 (negative)** Given the nearby asset is 11 m away, Then no warning is shown. (BR-07)
- **AC4 (negative)** Given the nearby asset is in a different category, Then no warning is shown. (BR-08)
- **AC5 (negative)** Given the nearby asset is archived, Then no warning is shown. (BR-21)
- **AC6** Given the Admin edits an asset and changes its location or category, Then the same check runs against other active assets. (BR-21)
- **AC7 (negative)** Given the Admin edits an asset and moves it 3 m from its old position, with no other asset of the same category within 10 m, Then no warning is shown (the asset being edited is not compared with itself). (BR-21)
- **AC8 (negative)** Given the Admin edits only the name, status, image or notes, Then the check does not run.
- **AC9 (boundary)** Given a same-category active asset exactly 10.0 m away, Then the warning is shown; at 10.1 m, Then no warning is shown. (BR-07)
- Priority: **Must**

### 5.7 F-07 — Asset list, details, search and filters
Rules: BR-02, BR-04, BR-14, BR-20, BR-23. Details: [`features.md` F-07](features.md#f-07).

#### REQ-AST-03 — Asset list
*As a user, I want to see a list of active assets, so that I can browse the inventory.*
- **AC1** Given active assets exist, When a user opens the asset list, Then each row shows asset number, name, category, status and registration date (DD/MM/YYYY).
- **AC2** Given 10,000 active assets, When the list opens, Then it is paged and the first page meets the target in NFR-06.
- **AC3 (negative)** Given an archived asset, Then it does not appear in the list. (BR-04)
- **AC4** Given no active assets, Then the list shows an empty-state message.
- **AC5 (boundary)** Given exactly 20 active assets, Then the list has one page; given 21, Then it has two pages and the newest registered asset is first. (DQ-02)
- Priority: **Must**

#### REQ-AST-04 — Asset details
*As a user, I want to see all data of one asset, so that I know its condition and place.*
- **AC1** Given an active asset, When a user opens it from the list or map, Then they see asset number, name, category, status, location (on a small map), image (if any), notes and registration date.
- **AC2** Given an asset without an image, Then a placeholder is shown instead of a broken image.
- **AC3 (negative)** Given the URL of an archived asset, When any user opens it, Then the system shows "Asset not found".
- Priority: **Must**

#### REQ-AST-08 — Search assets
*As a user, I want to search by asset name or number, so that I find a specific asset quickly.* (Q-10)
- **AC1** Given an asset named "Light Pole 12", When a user searches "pole", Then the asset is in the results (partial, case-insensitive match).
- **AC2** Given several active assets with the same name, When a user searches that name, Then all of them are in the results. (BR-20)
- **AC3** Given an asset number, When a user searches the exact number, Then that asset is in the results.
- **AC4** Search results are shown both in the list and on the map. (REQ-MAP-05)
- **AC5 (negative)** Given a text that matches nothing, Then a "No results" message is shown.
- **AC6 (negative)** Given an archived asset whose name matches, Then it is not in the results. (BR-04)
- **AC7** Given an asset named "أشجار الحديقة", When a user searches "اشجار" or "حديقه", Then the asset is in the results; given "مبنى", a search for "مبني" finds it; given "شَجَرَة" (with diacritics), a search for "شجرة" finds it. (BR-23)
- **AC8** Given such a search, Then the asset name is shown exactly as it was entered (letters and diacritics unchanged). (BR-23)
- Priority: **Must**

#### REQ-AST-09 — Filter assets
*As a user, I want to filter by category, status and registration date range, so that I focus on the assets I need.* (Q-10)
- **AC1** Given filters Category = Trees and Status = Needs maintenance, When applied, Then only active assets matching both are shown, in the list and on the map.
- **AC2** Given a date range 01/11/2026–30/11/2026, Then only assets registered on those dates (inclusive, Riyadh time) are shown. (Q-19)
- **AC3** Search and filters can be combined. A "Clear filters" action returns to all active assets.
- **AC4 (negative)** Given a "from" date later than the "to" date, Then the system shows a validation message and does not apply the filter.
- **AC5 (boundary)** Given the range 01/11/2026–30/11/2026, Then assets registered on 01/11/2026 and on 30/11/2026 are shown, and an asset registered on 01/12/2026 is not; given "from" = "to", Then the assets of that one day are shown. (Q-19)
- Priority: **Must**

### 5.8 F-08 — Interactive map view
Rules: BR-02, BR-04, BR-12, BR-23. Details: [`features.md` F-08](features.md#f-08).

#### REQ-MAP-02 — Show all assets on map
*As a user, I want to see all active assets on a map, so that I understand where they are.*
- **AC1** Given active assets, When a user opens the Map page, Then each active asset is shown as a marker at its location, with the initial view covering Saudi Arabia. (NFR-04)
- **AC2** Given 10,000 active assets, Then the map meets the target in NFR-06 and stays usable (e.g. nearby markers grouped when zoomed out).
- **AC3 (negative)** Given an archived asset, Then it is not shown on the map. (BR-04)
- Priority: **Must**

#### REQ-MAP-03 — Distinguish assets by status
*As a user, I want markers to look different per status, so that I see problems at a glance.*
- **AC1** Given assets with the three statuses, Then each status has its own marker color and a legend explains the colors.
- **AC2** The distinction does not rely on color only (e.g. icon shape or label), for color-blind users.
- Priority: **Must**

#### REQ-MAP-04 — Show asset data on selection
*As a user, I want to click a marker and see the asset's data, so that I don't leave the map.*
- **AC1** Given a marker, When a user clicks/taps it, Then a popup shows asset number, name, category, status, thumbnail (if any) and a link to the full details.
- **AC2 (negative)** Given a Viewer, Then the popup shows no Edit or Delete actions.
- Priority: **Must**

#### REQ-MAP-05 — Search and filter on map
*As a user, I want search and filters to apply to the map, so that I see only relevant assets.* (Q-10)
- **AC1** Given a search text or filters (REQ-AST-08, REQ-AST-09), When applied, Then the map shows only the matching assets, the same set as the list.
- **AC2 (negative)** Given no matches, Then the map shows no markers and a "No results" message.
- Priority: **Must**

### 5.9 F-09 — Dashboard
Rules: BR-02, BR-04. Details: [`features.md` F-09](features.md#f-09).

#### REQ-DSH-01 — Total assets
*As a user, I want to see the total number of assets, so that I know the size of the inventory.*
- **AC1** Given 120 active and 5 archived assets, When a user opens the dashboard, Then the total shows 120.
- **AC2** Given no assets, Then the total shows 0 (no error).
- Priority: **Must**

#### REQ-DSH-02 — Assets by category
*As a user, I want to see the number of assets per category, so that I know the inventory composition.*
- **AC1** Given active assets in several categories, Then the dashboard shows each category (name in the current language) with its count of active assets; the counts add up to the total.
- **AC2** Given a category with no active assets, Then it is shown with 0.
- **AC3 (negative)** Archived assets are not counted. (BR-04)
- Priority: **Must**

#### REQ-DSH-03 — Assets by status
*As a user, I want to see the number of assets per status, so that I know how many need attention.*
- **AC1** Given active assets, Then the dashboard shows the count for Good, Needs maintenance and Out of service; the counts add up to the total.
- **AC2 (negative)** Archived assets are not counted. (BR-04)
- Priority: **Must**

### 5.10 F-10 — Bilingual interface and Saudi context
No separate functional REQ: this Feature delivers **NFR-02** (Arabic default, English, RTL/LTR, language remembered on
the device — DQ-01) and **NFR-04** (map start view on Saudi Arabia, Gregorian DD/MM/YYYY, Asia/Riyadh) on every screen.
Acceptance criteria: `features.md` F-10. Related: REQ-USR-01 AC2 (first visit in Arabic).

### 5.11 F-11 — Field-capture helpers (Could — optional enhancements) — **Deferred, out of approved scope (CR-04, D-75)**
Groups the optional mobile helpers the owner called enhancements: **REQ-AST-07 AC5** (take the photo with the phone
camera, CR-02) and **REQ-MAP-01 AC3** ("My location" GPS button, DQ-04). Both are **Could**: the Must Features F-04
and F-05 are complete without them (map picking and file choice always work).

---

## 6. Business Rules

Each rule lists its Features in `features.md` (section "Business rules → Features").

| ID | Rule | Source |
|---|---|---|
| BR-01 | The asset number is generated by the system, is unique across all assets (active and archived), and cannot be changed. | Q-01 |
| BR-02 | Asset status is exactly one of: Good, Needs maintenance, Out of service. | Input |
| BR-03 | An asset has at most one image. The image is optional. Allowed: JPG or PNG, max 5 MB. | Q-02, Q-16 |
| BR-04 | Deleting an asset archives it. Archived assets are excluded from the list, search, filters, map, dashboard and nearby check. | Q-03, Q-20 |
| BR-05 | There is no function to view or restore archived assets. | Q-03 |
| BR-06 | Only the current status is stored. No status history is kept. | Q-04 |
| BR-07 | Two assets are "nearby" when the distance between them is 10 meters or less. | Q-05 |
| BR-08 | The nearby check compares only assets of the same category. | Q-06 |
| BR-09 | A nearby asset gives a warning only. The Admin can complete the registration. | Q-06 |
| BR-10 | User accounts are created and managed only by an Admin. There is no self-registration. | Q-07 |
| BR-11 | A category linked to any asset, including archived assets, cannot be deleted. | Q-09 |
| BR-12 | A Viewer cannot create, change or delete any data (assets, categories, users). | Input, Q-08 |
| BR-13 | Every asset belongs to exactly one category. Name, category, status and location are mandatory; name ≤ 100 characters, notes ≤ 1,000 characters. | Input, Q-13 |
| BR-14 | The registration date is set by the system when the asset is created and cannot be changed. | Q-14 |
| BR-15 | Category names are unique within the same language: no two Arabic names are the same, and no two English names are the same. Both names are required. | Q-17 |
| BR-16 | An asset location must be inside the borders of Saudi Arabia. | Q-15 |
| BR-17 | An Admin cannot change their own role and cannot deactivate their own account. | Q-18 |
| BR-18 | No operation may leave the system without at least one active Admin. | Q-22 |
| BR-19 | User accounts are deactivated, never deleted. A deactivated user cannot log in. | Q-18 |
| BR-20 | Asset names may be duplicated. | Q-17 |
| BR-21 | The nearby check runs when an asset is added, and when an asset's location or category is changed. It compares only active assets and excludes the asset being edited. | Q-20 |
| BR-22 | Usernames are case-insensitive: Admin, admin and ADMIN are the same username. Uniqueness is checked ignoring letter case on create and edit, and login accepts any letter case. Passwords stay case-sensitive. | DQ-10 |
| BR-23 | Searching asset names ignores Arabic letter variants (أ / إ / آ / ا, ة / ه, ى / ي) and Arabic diacritics. This applies to search only: stored and displayed data is unchanged. | TQ-11 (BO decision, 2026-12-13, D-43) |

---

## 7. Non-Functional Requirements

| ID | Requirement | Verification | Source |
|---|---|---|---|
| NFR-01 | The system is a web application used through a browser, with no installation. Supported: the latest stable versions of Chrome, Edge, Safari and Firefox. | Run main flows on each browser. | Input, A-09 |
| NFR-02 | The user interface is available in Arabic and English. **Arabic is the default language**; the user can switch to English at any time. Arabic uses right-to-left layout; English uses left-to-right. All labels, messages, statuses and category names appear in the selected language. Asset names and notes are shown as entered. | Open the app fresh (Arabic shown); switch language on every screen; check no untranslated text and correct direction. | Input, Q-17, Q-21 |
| NFR-03 | The system works on desktop and mobile browsers. Screens adapt to widths from 360 px to 1920 px without horizontal scrolling. | Test at 360, 768, 1366, 1920 px. | Input |
| NFR-04 | Saudi context: the map's initial view covers Saudi Arabia; dates use the Gregorian calendar, format DD/MM/YYYY; times use the Asia/Riyadh time zone. | Check map start view and date display. | Input, Q-19 |
| NFR-05 | Capacity: **50 user accounts and 10,000 assets as initial volume.** (No figure for simultaneous users is given in the input; none is assumed.) | Seed 50 user accounts and 10,000 assets; all Features work with this data, and NFR-06 is measured with it. | Input («من المتوقع أن يخدم النظام في البداية 50 مستخدمًا و10,000 أصل»), CR-01 |
| NFR-06 | Performance **targets** with 10,000 assets: the asset list (first page), map and dashboard load within 3 seconds; search/filter results appear within 2 seconds. These are targets, not absolute guarantees for every environment or internet speed. They are verified under suitable test conditions that are documented with the results (data volume, device, browser, network speed, server setup) in Phase 05. | Measure with seeded data under the documented test conditions. | Input, A-10 |
| NFR-07 | Security: all pages and actions require login; role permissions and the rules BR-17 and BR-18 are enforced on the server (not only by hiding buttons); passwords are stored hashed; traffic uses HTTPS; uploaded files are checked for type and size; security-relevant events are written to technical and security logs (section 7a). | Call Admin actions as Viewer and anonymously; inspect stored passwords; check that security events are logged. | Input ("data protection and user permissions") |
| NFR-08 | Data protection: no data is public. Only the minimum personal data is stored (full name, username, role, active flag). | Review data model; access without login is refused. | Input |
| NFR-09 | Usability: simple and easy. Main functions (list, map, dashboard, add asset) are reachable from the main menu in one click. Every error message says what is wrong and how to fix it. | Review screens in Phase 02 and test in Phase 05. | Input |
| NFR-10 | The map service and technology must cover Saudi Arabia and respect licensing and cost limits. The choice is made in Phase 03 (ADR). | ADR review. | Q-11 |

### 7a. Business audit trail vs technical and security logs

| | Business audit trail | Technical and security logs |
|---|---|---|
| What | Business history the owner wants to keep and see: e.g. who changed an asset's status, from what to what, and when; earlier values of a record | Operational records needed to run and secure any system: logins and failed logins, logouts and session ends, refused requests (no permission, CSRF), user-administration actions (create, role change, deactivate, reactivate — actor and target), errors, start-up and configuration problems |
| Who uses it | Business users (Admin, BO) | Operations / IT and security staff only; never shown in the app |
| In scope? | **No.** Only the current status is kept and no history is required (Q-04, BR-06). It is listed as a future proposal (`proposals.md` PRO-02). | **Yes, always** — part of the security requirement NFR-07 ("data protection and user permissions"). Content and format are engineering decisions (technical spec); they never contain passwords or secrets. Retention follows the organization's policy (TQ-07). |
| Business rule impact | Would need new rules and screens (CR) | None — no business data is changed or shown |

---

## 8. Assumptions
**There are no open assumptions.** All assumptions of version 0.1 were confirmed by the Business Owner on 2026-12-10
and are now normal rules. The table keeps the link from each former assumption to where it now lives.

| Former ID | Decision (confirmed) | Source | Now in |
|---|---|---|---|
| A-01 | Mandatory fields and length limits | Q-13 | BR-13, data model 4.1, REQ-AST-01 |
| A-02 | Registration date set by the system, not editable | Q-14 | BR-14, REQ-AST-05 |
| A-03 | Location inside Saudi Arabia | Q-15 | BR-16, REQ-MAP-01 |
| A-04 | Image JPG/PNG, max 5 MB | Q-16 | BR-03, REQ-AST-07 |
| A-05 | Bilingual category names, unique per language; asset name/notes single free text; asset names may repeat | Q-17 | BR-15, BR-20, data model 4.1–4.2, REQ-CAT-02, REQ-CAT-03 |
| A-06 | User management; no self-change of role or own deactivation; no hard delete | Q-18 | BR-17, BR-19, REQ-USR-03 … REQ-USR-05 |
| A-07 | Gregorian, DD/MM/YYYY, Asia/Riyadh | Q-19 | NFR-04 |
| A-08 | Nearby check on edit, active assets only, excluding the edited asset | Q-20 | BR-21, REQ-MAP-06 |
| A-09 | Latest stable browser versions | BO item (10) | NFR-01 |
| A-10 | Performance numbers as targets under documented test conditions | BO item (9) | NFR-06 |
| — | Arabic default language | Q-21 | NFR-02, REQ-USR-01 |
| — | At least one active Admin | Q-22 | BR-18, REQ-USR-04, REQ-USR-05 |

---

## 9. Out of Scope
- Export to Excel, import, and reports other than the dashboard. (Q-12)
- Viewing, managing or restoring archived assets. (Q-03)
- Business audit trail: status change history, previous values, "who changed what" screens. (Q-04) — Technical and security logs are **not** affected (section 7a).
- Self-registration and password self-service ("forgot password"). (Q-07, Q-18)
- Hard delete of user accounts. (Q-18)
- More than one image per asset. (Q-02)
- Offline use, native mobile apps.
- Process automation, governance and hooks (project rule in `CLAUDE.md`).

---

## 10. Open Questions

| ID | Topic | Status |
|---|---|---|
| Q-11 | Map / GIS technology | Technical decision, moved to Phase 03 (ADR). Does not block Phase 02. |
| Q-23 | Arabic search (BR-23) | **Open — BO.** Should search also ignore the Arabic tatweel / kashida (ـ), e.g. find "شـــجرة" with "شجرة"? BR-23 as decided names letter variants and diacritics only. **Proposed default: yes** (it is a stretching mark, not a letter). Also in `clarifications.md`. |

All other business questions (Q-01 … Q-22) are answered.

---

## 11. Approval

| Item | Value |
|---|---|
| Status | **Approved** |
| Version | 1.4 |
| Date | 2026-12-13 |
| Approver (Business Owner) | Business Owner |
| Approval date | 2026-12-10 |
| Comments | After reviewing the final Phase 01 outputs (version 1.0), the Business Owner replied «كمل» ("continue"). |

Note: on 2026-12-10 the Business Owner first approved all business decisions and assumptions (clarifications Q-01 … Q-22, A-09, A-10).
On the same day, after reviewing this final version 1.0, the Business Owner approved Phase 01 as a whole by replying «كمل» ("continue").
Phase 02 (Product Design) may start.

Version 1.1 (2026-12-10): REQ-MAP-01 AC3 was changed by a Business Owner decision during Phase 02 (DQ-04). The Business Owner made this decision, so the Approved status stays; the change is listed in the version history.

Version 1.2 (2026-12-10): REQ-AST-02 AC2 was reworded after the Phase 02 design review (DR-10). It changes only where the number is shown, not any business rule. The Business Owner confirms it during the Phase 02 review.

Version 1.4 (2026-12-13): regrouped by Feature; CR-01 (NFR-05 correction), CR-02 (camera capture Could) and CR-03 (BR-23, a BO decision). CR-03 is a BO decision; CR-01 and CR-02 come from the manager's review and are **confirmed by the BO in the joint review** (section 12).

Version 1.3 (2026-12-10): new business rule BR-22 (usernames case-insensitive, passwords case-sensitive), decided by the Business Owner in answer to Phase 02 design question DQ-10. The Business Owner made this decision, so the Approved status stays; the change is listed in the version history.

---

## 12. Change management

Any change to approved business input, requirements, rules or priorities after approval is a **Change Request**
(`CR-NN`). Design-only changes during implementation are design changes (`DC-NN`, product-design skill).

### 12.1 Process
| Step | What happens | Output |
|---|---|---|
| 1 Record | Who asked, when, what, why; link to the message | CR row (12.2), GitHub issue "Change Request" |
| 2 Impact analysis | From the traceability matrix, list **every** affected item: Features, REQ, BR, AC, NFR, screens / flows / components, technical spec and ADRs, tasks, test cases, traceability rows, plan (extra hours). Include Features already **implemented, in test or Done** | Impact list + effort in the CR |
| 3 Approval | The BO sees the impact and cost and approves or rejects. Changes that touch the time box need BO approval of the scope option | Decision in `decisions-log.md` |
| 4 Update documents | Every affected document gets a new version and a change-log line citing the CR | Versioned documents |
| 5 Re-open Features | Affected Features that are In Progress, In Test or **Done** go back to In Progress (code change needed) or In Test (test-only change); tasks and test cases are added or changed and linked to the CR | Tracker updated; history kept in the issue timeline |
| 6 Retest and close | Changed parts retested, regression run on related Features (traceability matrix); the CR is closed only when all pass, with evidence | CR status Verified |

CR statuses: Proposed → Impact analysed → Approved / Rejected → Implemented → Verified.
A rejected CR stays in the register with its reason. A CR found after release is handled the same way and goes into
the next release's notes.

### 12.2 Change request register

| CR | Date | Requested by | Change | Impact (documents) | Plan impact | Status |
|---|---|---|---|---|---|---|
| CR-01 | 2026-12-13 | Manager review (via user, D-47) | NFR-05 = "50 user accounts and 10,000 assets as initial volume"; remove "50 users online at the same time" (no source) | requirements NFR-05, overview, coverage; test-strategy (Load level and TC-74 load part removed); ADR-08 (autocannon removed); tasks T-28 (load script removed); technical-spec 6.1; traceability NFR-05; technical-decisions licence table; REVIEW-GUIDE | Less work (load script removed); re-plan in Phase 03 | Implemented in documents — **BO confirmation pending** |
| CR-02 | 2026-12-13 | Manager review (via user, D-48) | Camera capture (REQ-AST-07 AC5) = Could; with "My location" (REQ-MAP-01 AC3, already Could by DQ-04) grouped in Feature F-11 | requirements REQ-AST-07; features F-05, F-11; design.md SCR-06 image row; technical-spec BR-03 row; tasks T-29 (both helpers, Could); test-strategy TC-78 (camera removed) and TC-85 (both helpers); traceability REQ-AST-07, REQ-MAP-01 | Camera moves from Must to the Could task T-29 | Implemented in documents — **BO confirmation pending** |
| CR-03 | 2026-12-13 | BO (TQ-11, D-43) | New BR-23: Arabic search ignores letter variants and diacritics; stored data unchanged | requirements BR-23, REQ-AST-08 AC7–AC8; features F-07, F-08; technical-spec 2.4 / 3.5 (already designed as the TQ-11 default); TC-89; traceability | None (already planned as the default in T-15) | Approved (BO) — implemented in documents; tatweel → Q-23 |
| CR-04 | 2026-12-13 | Manager's final notes (via user, D-75) | **F-11 out of approved scope — Deferred** (camera capture REQ-AST-07 AC5, "My location" REQ-MAP-01 AC3); F-04 and F-05 stay complete without it | features F-11; requirements 5.11; plan.md (already not built); traceability F-11; test-strategy TC-85 not in this delivery; tracker #11, #54 | None (T-29 was not in Plan A) | **Decided — Deferred** |
| CR-05 | 2026-12-29 | BO, after v1.0.0 (via user, D-113) | **UI → DGA "Platforms Code" design system.** First Approach A (look only, D-114); **superseded by Approach B (D-120): rebuild the UI with Platforms Code components and page patterns** (B1 DGA-listed package or B2 own components from official specs — decided after a spike). All screens AR / EN, 360–1920 px, light mode, WCAG 2.1 AA; no government banner, registration number or logo; **no behaviour change** (features, flows, rules, texts, IDs). Official DGA sources only | design-system → 3.0, design.md layouts, prototype + gallery, all web components and pages, unit / E2E / visual tests, release notes, licences; ADR-01 / ADR-10 if B1; F-01 … F-10 re-opened; impact rev 2 in [#84](https://github.com/qaahmedgomaa/geoassets/issues/84) | Not in the time box; estimate ≈ 1,050–1,480 min AI (B1) or ≈ 1,300–1,860 (B2) + user reviews (#84) | **Impact analysed (rev 2)** — spike of the DGA package running; open: breadcrumb / top nav under "no behaviour change", terms of use (D-119), BO to see the effort |

---

## Appendix A — Coverage of the business input

| Business input statement | Feature | Covered by |
|---|---|---|
| Simple system to inventory field assets, record data and location, track condition | F-04, F-07, F-08 | REQ-AST-01 … REQ-AST-09, REQ-MAP-01 |
| Admin: manage assets and categories, view all data and indicators | F-03, F-04, F-09 | REQ-AST-01, -05, -06, REQ-CAT-01 … -04, REQ-DSH-01 … -03, BR-12 |
| Viewer: view, search, see on map, no editing | F-07, F-08, F-09 | REQ-AST-03, -04, -08, -09, REQ-MAP-02 … -05, BR-12; dashboard (Q-08) |
| System must allow registering and managing assets | F-04 | REQ-AST-01, -05, -06 |
| Asset fields: number, name, category, status, location, image, notes, registration date | F-04, F-05 | Data model 4.1, REQ-AST-01, -02, -07, BR-01, BR-13, BR-14 |
| Statuses: good, needs maintenance, out of service | F-04, F-08, F-09 | BR-02, REQ-MAP-03, REQ-DSH-03 |
| Admin can add, edit, delete assets | F-04 | REQ-AST-01, REQ-AST-05, REQ-AST-06, BR-04 |
| Manage asset categories (lights, trees, signs) | F-03 | REQ-CAT-01 … REQ-CAT-04, BR-11, BR-15 |
| Map: set location when registering | F-04 (F-11 Could) | REQ-MAP-01, BR-16 |
| Map: show all assets | F-08 | REQ-MAP-02 |
| Map: distinguish by status | F-08 | REQ-MAP-03 |
| Map: show asset data on selection | F-08 | REQ-MAP-04 |
| Map: search and filter | F-07, F-08 | REQ-AST-08, REQ-AST-09, REQ-MAP-05 |
| Map: detect nearby assets to avoid duplicates | F-06 | REQ-MAP-06, BR-07, BR-08, BR-09, BR-21 |
| Dashboard: total, by category, by status | F-09 | REQ-DSH-01, -02, -03 |
| Web application | all (NFR-01) | NFR-01 |
| Arabic and English | F-10 | NFR-02 |
| Desktop and mobile through browser | all (NFR-03) | NFR-03 |
| Used in Saudi Arabia | F-10, F-04 | NFR-04, NFR-10, BR-16 |
| 50 users (accounts), 10,000 assets — initial volume | all (NFR-05, NFR-06) | NFR-05, NFR-06 |
| Simple, easy experience | all (NFR-09) | NFR-09 |
| Data protection and user permissions | F-01, F-02 (+ NFR-07/08 in all) | NFR-07, NFR-08, Permissions matrix, REQ-USR-01 … -05, BR-17, BR-18, BR-22 |

## Appendix B — Coverage of Business Owner decisions

| Decision | Covered by |
|---|---|
| Q-01 Asset number auto, unique, not editable | BR-01, REQ-AST-02 (AC2 wording v1.2, DR-10) |
| Q-02 One optional image | BR-03, REQ-AST-07 |
| Q-03 Delete = archive, hidden everywhere, no archive UI | BR-04, BR-05, REQ-AST-06 |
| Q-04 Current status only | BR-06, REQ-AST-05 |
| Q-05 Nearby = 10 m or less | BR-07, REQ-MAP-06 |
| Q-06 Warning only, same category | BR-08, BR-09, REQ-MAP-06 |
| Q-07 Admin manages users, no self-registration | BR-10, REQ-USR-03 … -05 |
| Q-08 Viewer sees dashboard, read-only | BR-12, Permissions matrix |
| Q-09 Category with any asset cannot be deleted | BR-11, REQ-CAT-04 |
| Q-10 Search by name/number; filter by category, status, date range; list and map | REQ-AST-08, REQ-AST-09, REQ-MAP-05 |
| Q-11 Map technology chosen by the team | NFR-10 (ADR in Phase 03) |
| DQ-04 (Phase 02) Location picked on the map only; "My location" optional | REQ-MAP-01 AC1, AC3 (Could) |
| DQ-10 (Phase 02) Usernames case-insensitive; passwords case-sensitive | BR-22, REQ-USR-01 AC6–AC7, REQ-USR-03 AC2, REQ-USR-04 AC5, AC7, data model 4.3 |
| Q-12 No export/import/extra reports | Out of Scope |
| Q-13 Mandatory fields and limits | BR-13, REQ-AST-01 |
| Q-14 Registration date by system | BR-14 |
| Q-15 Location inside Saudi Arabia | BR-16, REQ-MAP-01 |
| Q-16 JPG/PNG, max 5 MB | BR-03, REQ-AST-07 |
| Q-17 Bilingual categories unique per language; asset names may repeat | BR-15, BR-20, REQ-CAT-02, REQ-CAT-03, REQ-AST-01 |
| Q-18 User management; no self role change / self deactivation | BR-17, BR-19, REQ-USR-04, REQ-USR-05 |
| Q-19 Gregorian, DD/MM/YYYY, Riyadh time | NFR-04, REQ-AST-09 |
| Q-20 Nearby check on edit, excludes edited asset | BR-21, REQ-MAP-06, REQ-AST-05 |
| Q-21 Arabic default language | NFR-02, REQ-USR-01 |
| Q-22 At least one active Admin | BR-18, REQ-USR-04, REQ-USR-05 |
| A-09 Latest stable browsers | NFR-01 |
| A-10 Performance targets under documented conditions | NFR-06 |
| TQ-11 (2026-12-13, D-43) Arabic search ignores letter variants and diacritics; stored data unchanged | BR-23, REQ-AST-08 AC7–AC8 (CR-03) |
| Manager review (2026-12-13, D-47, D-48) NFR-05 wording; camera capture Could | NFR-05 (CR-01); REQ-AST-07 AC5, F-11 (CR-02) |
