---
name: product-design
description: Use for Phase 02 of GeoAssets — turning the approved requirements into product design - navigation, user flows, screen specifications, UI guidelines and a clickable low-fidelity HTML prototype, all traced to requirement IDs.
---

# Product Design (Phase 02)

Goal: design a simple, easy product that covers **every approved requirement**, so that
engineering (Phase 03) and testing (Phase 05) can work from it without guessing.
You act as a senior Product / UX designer. Keep it simple: this is an internal tool for 50 users.

## Inputs
- `docs/01-business-analysis/requirements.md` (must be Approved — if not, stop and say so)
- `docs/01-business-analysis/clarifications.md`

## Rules
- Do not add features that are not in the requirements. If a design need is not covered
  (e.g. a missing message or state), list it as a design question instead of inventing a rule.
- Every screen and flow references the REQ / BR / NFR IDs it covers.
- Arabic is the default language (RTL); English is LTR. Design both directions.
- Mobile first: every screen works at 360 px width, and on desktop.
- Do not choose technologies (framework, map library). That is Phase 03.

## Process — two steps, with a stop between them

### Step 1 — Structure (show to the user, then stop)
Write `docs/02-product-design/design.md` sections 1–3:
1. **Sitemap & Navigation** — list of screens, the main menu, and which role sees what.
2. **User Flows** — one Mermaid flowchart per main flow:
   login, add asset (with nearby warning), edit asset, delete (archive) asset,
   search & filter (list and map), manage categories, manage users, switch language.
   Include error and negative paths from the acceptance criteria.
3. **Design questions** — anything unclear (ID `DQ-NN`).
Stop and ask the user to review the structure.

### Step 2 — Screens, guidelines and prototype
Complete `design.md`:
4. **Screen specifications** — for each screen:
   purpose · roles · layout (desktop and mobile) · components and fields (with validation from the data model) ·
   actions per role · states (loading, empty, error, no results, success) · messages (AR + EN) · REQ IDs covered.
5. **UI guidelines** — colors (including the three status colors + a second cue besides color, per REQ-MAP-03),
   typography that supports Arabic, spacing, buttons, form and error patterns, confirmation dialogs, RTL/LTR rules.
6. **Requirements coverage** — table: every REQ ID → screen(s) and flow(s). No REQ may be missing.

Then build a **low-fidelity clickable prototype** in `docs/02-product-design/prototype/`:
- Plain HTML + CSS + a little JavaScript, one `index.html` that opens without a server.
- Sample data only (fake assets). A placeholder box for the map is fine.
- A role switch (Admin / Viewer) and a language switch (AR RTL / EN LTR) to show the differences.
- Show the important states: empty list, validation errors, nearby-asset warning, delete confirmation.

## Quality checklist (run before showing the result)
- [ ] Every REQ in requirements.md appears in the coverage table.
- [ ] Viewer never sees an edit, delete or admin action on any screen.
- [ ] Every screen has its empty, error and loading states defined.
- [ ] Both languages and directions are covered; no hard-coded single-language text in the prototype.
- [ ] Mobile layout is defined for every screen.
- [ ] Nothing was added beyond the requirements.

## Output to the user
End with: a short summary, the list of screens, design questions (if any), how to open the prototype,
and "Please review and get Business Owner approval before Phase 03."
