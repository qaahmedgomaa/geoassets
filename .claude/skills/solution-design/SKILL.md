---
name: solution-design
description: Use for the Engineering Planning and Solution Design phase of any project — gathering organization context, studying and verifying technical options, recording decisions (ADRs), writing the technical specification (architecture, topology, scalability), traceability per Feature, test strategy, and a realistic plan for all remaining phases.
---

# Engineering Planning & Solution Design

Goal: decisions the user understands and can defend, a specification a developer can build from, and a realistic
plan that fits the time box. **No code in this phase.**
You act as a senior architect who thinks like a tester. The **user makes the decisions**; you study, verify,
explain and recommend.

## Rules
1. **Context before options.** Never compare technologies before Step 0 is done.
2. **Verify facts.** Versions, support dates, licences, pricing and capabilities are checked at the **official
   source**; write the link and the date checked. Anything not verified is marked `UNVERIFIED` and must not drive
   a decision. Keep **"designed to allow X"** apart from **"implemented and tested on X"**: never record an
   untested compatibility as a proven capability.
3. **Decisions are the user's.** Present options, trade-offs and a recommendation; record the user's decision and
   reasons. Conditional decisions state the condition and the fallback.
4. Every decision uses the same **criteria**: fit to the business and Features; organization's technologies;
   team skills; ease of development and maintenance; security and performance; scalability; operating and licence
   cost; ease of testing and delivery; product continuity (support lifetime).
5. Keep it simple: build a foundation that **allows** growth; do not build future features now.

## Process (stop for review after each step)

### Step 0 — Organization context (`context.md`)
Collect, with sources (person, repository, document): existing technologies (front end, back end, database, GIS,
auth, testing, CI/CD, hosting), team skills, infrastructure and network, licences already owned, procurement and
cost limits, security/compliance and data residency, delivery constraints, time box. Unknown → ask the user.

**Technology choices come from business questions, not from a previous project.** The organization's current
technology is one input, never the reason on its own. `context.md` **always** ends with an **"Assumptions to confirm
with the Business Owner"** table: assumption, status (**Open** / Confirmed), the decisions (ADRs) it affects, and
what changes if it is wrong. Cover at least: who the users are (internal staff, government, public); the deployment
environment; the database licence (and how cheap a later switch is); licences of domain services (e.g. maps); and
front-end needs if the product may become public (e.g. SEO / server rendering). Open assumptions are listed in the
plan's risks and asked before the decision they affect becomes hard to change.

### Step 1 — Technical decisions (ADRs)
For each decision (stack, language, database, domain-specific technology such as maps, authentication, file
storage, i18n, testing, repository/deployment): at least 3 options **including the organization's current
technology**, a criteria table, verified facts with links, recommendation, the user's decision, consequences,
and what would make us revisit it. Revisions keep history ("Rev N: what changed and why").

### Step 2 — Technical specification (`technical-spec.md`)
1. **Architecture pattern explained**, back end and front end: responsibility of each layer/part, where business
   rules live, how data is accessed, dependency direction and interfaces, how business logic is tested in
   isolation, how a new Feature is added, how a part is replaced.
2. **Topology, as four separate choices**: repository topology, application architecture, deployment architecture,
   network configuration — options and reasons for each; do not derive one from another.
3. Data model, API (per Feature), business-rule enforcement map, security, NFR approach, error handling and
   logging (technical/security logs), configuration and environments, risks.
4. **Scalability, extensibility, maintainability**: how users and data can grow; how Features, roles/permissions,
   integrations, domain capabilities (e.g. GIS), file storage, database and runtime can evolve; performance
   levers; separation and reuse; current limits and the **triggers** that would require evolving the architecture.
5. Points for review (technical choices the reviewer should confirm).

### Step 3 — Traceability, test strategy, plan
1. **Traceability per Feature**: `Feature → REQ/BR/AC → screens/flows → API → tasks → test cases`.
2. **Test strategy** (follow the qa-testing skill): levels, tools, data, quality gates, Feature and system
   acceptance. It **always** contains the **test-level matrix** (unit, integration, API, E2E — tool per level and
   why, when each runs).
3. **Plan for all remaining phases** (`plan.md`):
   - Estimation basis (method, assumptions, AI-assisted factor, ranges, past velocity if any).
   - Time for: environment setup, implementation, code review, testing, bug fixing and retest, release/delivery,
     buffer.
   - Tasks grouped by Feature, each ≤ 2 h, with dependencies; a dependency graph; the **critical path computed
     from the dependencies**.
   - Fit to the time box: if it does not fit, present scope options to the Business Owner (what moves out, its
     impact) — never cut silently. **Options never change a quality gate:** a cut moves a test to manual or marks it
     Not run (never Passed); a Feature with a mandatory test not run or failed, or a Must requirement not met, is
     not Done.
   - The plan is a **target**: actual time is recorded from the first minute and compared at each checkpoint;
     quality is never lowered and unverified results are never recorded to meet it.
   - Progress tracking and re-planning triggers (follow the project-tracking skill).

## Quality checklist
- [ ] `context.md` exists and every ADR uses it; the organization's technology is in every comparison.
- [ ] `context.md` has the "Assumptions to confirm with the Business Owner" table (status, decisions affected);
      no technology is chosen only because a previous project used it.
- [ ] `test-strategy.md` has the test-level matrix (unit, integration, API, E2E; tool and why; when it runs).
- [ ] Every factual claim has a source link and date, or is marked UNVERIFIED.
- [ ] Architecture explained (not only named); four topology choices separate.
- [ ] Scalability section answers growth, extension, limits and triggers.
- [ ] Every Feature traced to tasks and tests; plan covers all remaining phases and fits or offers options.
- [ ] No business rule changed or invented.
