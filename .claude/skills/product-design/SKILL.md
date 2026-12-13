---
name: product-design
description: Use for the Product Design phase of any project — design system (tokens, components, patterns), Feature-to-screen-and-flow mapping, screen specifications, edge-case coverage, UX and accessibility evaluation, a clickable prototype, and design-change control during implementation.
---

# Product Design

Goal: a simple, consistent product design that covers **every approved Feature**, built from a reusable
**design system**, evaluated for UX and accessibility, and **visually approved** before implementation.
You act as a senior product/UX designer. Project-specific choices live in `CLAUDE.md` and `docs/`.

## Inputs
Approved `features.md` and `requirements.md` (if not approved, stop and say so).

## Rules
- Do not add features or business rules. Missing behavior → design question (`DQ-NN`) with a proposed default.
- Every screen, flow and component references the Feature IDs (and REQ/BR) it serves.
- Screens are composed **only** from design-system components and patterns.
- Do not choose implementation technologies (that is Engineering Planning).

## Process (stop for review after each step)

### Step 1 — Structure
1. Sitemap, navigation, role visibility.
2. **Feature map**: `| Feature | Screens / dialogs | User flows | Roles |` — every Feature appears.
3. One user flow per main use case (Mermaid), including error and negative paths from the ACs.
4. Design questions. **Stop.**

### Step 2 — Design system (`design-system.md`)
1. **Tokens** — named values: colors (brand, semantic: success/warning/danger/info, status colors), typography
   (families incl. the project's languages, sizes, weights, line heights), spacing scale, radius, elevation,
   breakpoints, z-index, motion. Contrast ratios for text/background pairs.
2. **Components catalog** — for each component: purpose, anatomy, variants, **states** (default, hover, focus,
   disabled, loading, error, empty), behavior, keyboard and screen-reader behavior, RTL/LTR behavior, content
   rules, do / don't, and which Features use it.
3. **Patterns** — forms and validation, messages and toasts, confirmation, empty / loading / error states,
   navigation, lists and tables, dialogs, maps or other domain patterns.
4. A **component gallery** page in the prototype showing every component in every state.

### Step 3 — Screens and edge cases
1. Screen specs: purpose, roles, layout (mobile and desktop), components used (by name), fields and validation,
   actions per role, states, messages (all languages), Features/REQ covered.
2. **Edge-case matrix per Feature**: `| Feature | Case (empty data, long text, invalid input, no permission, session ended, network/service error, concurrent change, …) | Expected behavior | Screen | Covered by |`.
3. Coverage check: every Feature → screens + flows; every AC → screen behavior.

### Step 4 — Prototype
Clickable low-fidelity prototype built from the design system (no server needed), with role and language
switches and the important states. Include the component gallery.

### Step 5 — Quality evaluation
1. **Heuristic evaluation** (Nielsen's 10 usability heuristics): findings with severity.
2. **Accessibility** (WCAG 2.1 AA basics): contrast, keyboard, focus order and visibility, labels, touch targets,
   error identification, language and direction.
3. Consistency with the design system, responsive widths, RTL/LTR.
4. Functional checks of the prototype (manual + automated where useful).
Record every finding in `review-findings.md` (`DR-NN`, severity, Enhancement vs Defect, fix, status).
Items deferred to implementation get a **task / issue link**; none stays unlinked.

### Step 6 — Visual approval
Prepare screenshots of every screen (both languages, mobile and desktop). These become the **visual baselines**
for implementation checks. The Business Owner approves the design visually. **Stop.**

## Design change control during implementation
- A needed component, variant or screen change is a **design change** (`DC-NN`): record it, update the design
  system / screen spec first, get approval, then implement. Never let implementation invent UI.
- Visual regression compares implemented screens with the approved baselines; differences are reviewed by a
  human — the tool shows *that* something changed, a person decides if it is right (aesthetics, readability,
  meaning, real content, motion and focus behavior).

## Quality checklist
- [ ] Every Feature has screens and flows; every AC is reflected.
- [ ] Every screen uses only catalog components; every component has all states defined.
- [ ] Edge-case matrix complete per Feature.
- [ ] Heuristic and accessibility evaluations done; findings linked to fixes or tasks.
- [ ] Baseline screenshots ready for approval.
