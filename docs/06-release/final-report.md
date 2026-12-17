# GeoAssets — Final Experience & Efficiency Report (T-42, D-105)

| Item | Value |
|---|---|
| Version | **0.3** — sections 8 and 9 written by the user (2026-12-17, inserted unchanged). 0.2 — Phase 06 results added (2026-12-17, after v1.0.0 was published). 0.1 — draft of the factual parts by the AI (2026-12-17) |
| Author | User (Ahmed), with the AI (Claude) drafting sections 1–7 from the records |
| Sources | `WORKLOG.md` (112 log rows), GitHub Project "GeoAssets" (Estimate / Actual per task), `docs/decisions-log.md` (D-01 … D-112), GitHub Issues (bugs, CRs), `docs/05-testing/test-report.md` |
| Rule | Only the actual experience (D-105). Where the records have no number, the report says so — no estimate is presented as a measurement |

## 1. Result in one table

| Item | Result |
|---|---|
| Lifecycle | Phases 01–05 approved / closed by the BO (D-80, D-98); Phase 06: **v1.0.0 published** 2026-12-17 (D-111); final acceptance after the BO's trial and discussion (D-106, D-112) |
| Scope delivered | F-01 … F-10 (all Must) accepted (D-98); F-11 (Could) deferred (D-75) |
| Quality | **17 bugs** (2 High, 5 Medium, 10 Low): 11 in Phase 04, 5 in Phase 05, 1 in Phase 06 (BUG-17, found by the package check before any release); all fixed, retested and closed by the user; 0 open |
| Tests | .NET 217, web unit 156, E2E 37 (CI); manual TC-70 … TC-83 Passed; visual review 92 pairs; volume 10,000 assets |
| Delivery | [GitHub Release v1.0.0](https://github.com/qaahmedgomaa/geoassets/releases/tag/v1.0.0): self-contained Windows zip (no tools to install), SHA-256 `a82273115dcecd8c4f42063ed2ae2c0e795a09c381beda20e9bdb15b3d252004`, package check 6 / 6 (incl. TC-82), TC-90 Passed on the same zip (Windows Sandbox, D-109); release notes with known limitations |

## 2. Planned vs actual per phase

Phases 01–03 were not planned in minutes and were logged per working session (often "AI-assisted", user and AI
together); 20 of their rows have no time. Phases 04–06 were planned in minutes (`plan.md` section 2, Plan A, total
910 min + 50 buffer for the 2-day time box, BO decision 2026-12-13) and measured from the first minute (manager
review 3).

| Phase | Plan | Actual logged | Notes |
|---|---|---|---|
| 00 Setup (repo, skills) | — | 35 min + 1 untimed row | |
| 01 Business Analysis | — | 150 min + 3 untimed rows; plus waiting for BO answers | Batch 1 rework after manager review (90 min) |
| 02 Product Design | — | 400 min + 6 untimed rows | Incl. user's visual review 1 (90 min) and DC-03 |
| 03 Engineering & planning | — | 625 min + 10 untimed rows | Incl. technology re-study (second reviewer, D-77), re-plan to the time box, tracking set-up |
| 01–03 joint review / approvals | — | 40 min | |
| **04 Implementation** (T-00 … T-28, T-33) | **645 min** (task estimates, AI + review) | **580 min** logged in WORKLOG (all Phase 04 work); **414 min** = sum of the task Actuals on the board | Under the plan in total; 5 tasks over their estimate (section 6) |
| **05 Testing & QA** (T-35 … T-40, T-43) | **225 min** (165 testing + 60 bug fixing) | **≈ 235 min AI + ≥ 164 min user** (150 visual review + 14 exploratory; other manual runs not timed) | ≈ 1.8× the plan (section 6) |
| **06 Release & Delivery** (T-32, T-41, T-42) | **55 min** (AI 25 + human 30: T-32 25, T-41 15, T-42 15) | **≈ 160 min AI** (WORKLOG rows 2026-12-17: 75 + 34 + 25 + 5 + ≈ 20 for this report update) + **user: TC-90 ≈ 16 min** (first app start 13:04 → last screenshot 13:20, from the evidence; download and Sandbox start not timed), BUG-17 retest, publishing and the public hash check **not timed**. Sections 8–9 of this report: not yet written | ≈ 3× the plan for the AI part (section 6). The 75-min row mixes T-32, T-41, T-42, TC-74 and recording D-98 … D-106, so **actuals per task cannot be split** from the records |

Calendar: business input 2026-12-09 → Phases 01–03 on 2026-12-10 and 2026-12-13 → implementation 2026-12-13 18:34 →
Phase 05 2026-12-15 20:02 … 2026-12-16 → BO decisions 2026-12-17 → tag `v1.0.0` 12:40 → draft release 12:52 →
TC-90 13:04–13:20 → **v1.0.0 published 2026-12-17 11:49 UTC** (machine clock in the WORKLOG is UTC+2: 13:49).

## 3. Human, AI, tools and testing time (as far as the data allows)

| Kind | Data available | Value |
|---|---|---|
| AI working time (Phases 04–06) | WORKLOG rows (AI clock) | ≈ 580 + 235 + 160 = **≈ 975 min** |
| Human time, Phases 04–05 | Partly logged | Visual review 150 min, exploratory 14 min; the user's browser checklist (Phase 04), retests, reviews and manual TC runs **were not timed** |
| Phases 01–03 (human + AI together) | WORKLOG sessions | ≈ **1,250 min** logged, plus 20 untimed rows |
| Human time, Phase 06 | Partly logged | TC-90 ≈ 16 min (from the evidence); BUG-17 retest, release publishing, public hash check, BO communication **not timed** |
| Waiting time, Phase 06 | Machine | Package build ≈ 10–15 min and package check ≈ 5 min per run on the development PC; `release.yml` on GitHub ≈ 25 min (12:40 → 12:52 draft incl. tests; not counted) |
| Tool / CI time | GitHub Actions | ≈ 10–11 min per CI run (build + tests + E2E; last 5 runs, 2026-12-16 / 17); about 120 runs — **not counted in the working time** (they run while work continues) |
| AI usage % | Claude usage page, per session, in the WORKLOG "Usage" line | Recorded at start / pause / resume of each session; the Project field "AI usage (%)" was **not filled per task** |
| Plan basis | `plan.md`: AI 275 + human 635 = 910 min | The plan assumed most time is human review; in practice AI time dominated the records and human time was mostly not timed |

## 4. Skills and workflows used

| Skill / workflow | Used in | What it gave |
|---|---|---|
| `business-analysis` | Phase 01 | Question lists for the BO (Q-01 … Q-23), features, requirements with ACs, proposals kept apart |
| `product-design` | Phase 02 | Design system (C-01 … C-37), screens, clickable prototype, design-change control (DC-01 … DC-09) |
| `solution-design` | Phase 03 | Context questions, ADR-01 … ADR-14 with options and verified facts, plan with critical path and cuts |
| `implementation` | Phase 04 | One task at a time, tests first, definition of done |
| `qa-testing` | Phases 04–05 | TC catalogue, evidence rules, Feature gate, visual review, system gate |
| `project-tracking` | All | Issues, sub-issues, Project fields, statuses (Fixed → Retest → closed by the tester) |
| `release` | Phase 06 | Readiness, package, clean-machine check, release notes |
| `ci.yml`, `live-osm.yml`, `release.yml` | 04–06 | CI on every push; nightly live-tile check; release package with checks |
| Scripts | 04–06 | `create-issues.ps1` (tracker), C1 / C2 review scripts, visual-review page, `capture-screens.js`, `check-package.ps1` |

## 5. Method changes made from the real experience (recorded decisions)

| Change | Why | Record |
|---|---|---|
| Skills fixed at the cause (generic skills, project facts only in CLAUDE.md / docs) | Manager review 3 | WORKLOG 2026-12-13 |
| Bug evidence with screenshots in the repo, embedded by permalink | Reviewable bugs | D-78 |
| `Refs #N` only; bugs closed by the tester after retest | Manager review 3 | CLAUDE.md |
| A check that found a bug stays Failed until the bug's retest passes | Honest test status | D-94 |
| Review of Phase 04 tasks = the user's own checks (browser checklist, C1 / C2 scripts, closed retests) | One clear review rule | D-95 |
| Live map tiles blocked in the CI gate; separate nightly live-tile job | Flaky E2E from an external service | D-90, D-92 |
| Impact analysis (screenshots, files, cost, risk, WCAG) before each design-change decision | Decide DCs on evidence | DC-06 … DC-09 issues |
| Reproduce a bug on the reporter's browser version before fixing | BUG-12 did not reproduce on a newer Chromium | BUG-12 #74 |
| Commit and push after every task; resume point in the WORKLOG | Safe pause / resume across sessions | WORKLOG "Resume point" |
| Package check script for secrets, personal data and test data | BO requirement D-104; found the local `data` folder being published (BUG-17) | T-32 |
| The check itself is tested: run on a folder with planted bad files (all 6 checks must fail) after narrowing its patterns | A check that only passes proves little; the first patterns gave false alarms on third-party files | `package-check.md` |
| **Test what we ship:** the release package is built by CI from the tag; TC-90 runs on the draft release's zip; the published zip is checked by SHA-256 against the tested one | One build, tested and published unchanged | D-108, D-111 |
| Regression scope from an impact analysis (what changed since the last pass) instead of repeating every manual test | Only the package build changed after Phase 05 | D-110 |

## 6. Rework causes and estimate overruns

| Item | Plan | Actual | Cause |
|---|---|---|---|
| T-22 | 30 | 45 | Map cluster-count problem; the user was asked at 1.5× before the extra work (D-88) |
| T-23 | 15 | 31 | Popup placement problems found in the real-browser check (page scroll, popup past the map); **went over 1.5× without stopping to ask** (recorded in the WORKLOG) |
| T-27 | 35 | 45 | CI gate for live map tiles (D-92) added work; AI part re-estimated to ≈ 30 with the user |
| T-39 bug fixing | 60 | 141 | BUG-12 needed a second fix after it was reproduced on Chrome 138; five bugs from the visual review |
| T-43 manual + visual review | 45 | 150 (user) | 92 screen pairs reviewed by a person |
| T-40 report | 20 | 50 | Evidence per AC (139 ACs) and gate per Feature |
| Phase 06 (T-32, T-41, T-42) | 55 (AI 25) | ≈ 160 AI | Package scripts and CI release workflow were built in this phase (the plan counted only running them); BUG-17 fix and retest; package check tuned for third-party false alarms (two extra runs of ≈ 5 min); a large SDK (35,456 files) made every build / check / zip slow; the low-memory stop of one rebuild; release order changed twice by decisions (D-107, D-108) |
| Phases 01–03 | — | — | Rework after three manager reviews and a second reviewer (stack re-studied from business questions, D-77) |

The rule "stop and ask when a task takes more than 1.5× its estimate" (CLAUDE.md rule 5) was applied for T-22 (D-88),
but **not** for T-23 (recorded at the time), not for T-39 / T-40 in Phase 05, and not for T-32 in Phase 06: the
overrun was reported afterwards, not before.

## 7. AI mistakes and how they were found

| # | Mistake | Found by | Fixed |
|---|---|---|---|
| 1 | Technology options first studied without asking the business questions behind them (users, deployment, database and map licences) | Second reviewer | Lesson D-77: open assumptions listed for the BO (`context.md` 10) |
| 2 | Scrypt parameters that would have failed at run time | Review (Phase 03) | Corrected before code |
| 3 | Own test expectations wrong a few times (fake clock moved after login; wrong upload field; "w_o" in "new_one") | Failing tests | Tests fixed (no product defect) |
| 4 | Advice "run npm.cmd by full path" — child tools still used Node 16 | The user | Corrected |
| 5 | BUG-12 first "fixed" with cache-busting; the fix did not work on the user's Chrome 138 | User retest with Network evidence | Reproduced on Chromium 138; guarded page reload; test asserts a new request |
| 6 | BUG-12 not reproduced at first (tested on a newer browser) | User | Rule: reproduce on the reporter's version |
| 7 | Visual-review summary counts wrong (60 / 24 / 8 instead of 58 / 28 / 6) | AI re-check against the user's table | Corrected |
| 8 | Wrong WORKLOG times (once a range, once a duration of 25 min instead of 8) | AI re-check against commit times | Corrected, marked "corrected" |
| 9 | Over-claims in drafts (known-issues note, an unchecked statement in a DC analysis, a distance, the skipped-test reason, "5 of 36" map runs) | AI self-check before or right after posting | Corrected in place |
| 10 | A stray tracker command on an issue (no effect: it was already Done) | AI | Noted in the WORKLOG |
| 11 | Running the package check while the zip was written (zip failed) | Build error | Re-run in order |
| 12 | Wrong "Found in phase" value and a wrong AI-usage field once | AI | Corrected |
| 13 | Package check patterns too broad: false alarms on third-party text (translations of "Password", ArcGIS `/home/…` page paths, a licence author's e-mail, plain numbers); then `Select-String` matched the SDK folder `Home/` because it ignores case by default | Running the check on the real package | Patterns narrowed and named, path check case-sensitive; self-test on planted bad files |
| 14 | A login probe printed session tokens of a throwaway local test instance to the AI's console (not written to any file) | AI | The temporary probe was deleted after the run; the instance was stopped and its data was a scratch copy; noted in the WORKLOG |
| 15 | WORKLOG time range guessed for one row (13:25–13:24, "0 min") | AI, while writing this report | Corrected from the evidence and commit times (≈ 13:20–13:25, 5 min) |
| 16 | One WORKLOG row (75 min) mixed five pieces of work, so per-task actuals for T-32 / T-41 / T-42 cannot be given | AI, while writing this report | Not recoverable; reported here instead of an invented split |

How mistakes were caught: the user's own testing on their browser (most important: BUG-12, the visual review),
failing tests, the reviewers, automated checks on the real output (the package check found BUG-17), and the AI
re-checking its claims against the source (code, commit times, files, the downloaded zip's hash).

## 8. ما تعلمته من التجربة

<div dir="rtl">

**الذكاء الاصطناعي يحتاج من يراجعه ويوجهه.**
أكثر لحظة شعرت فيها بذلك كانت في مرحلة الـ Technical specs. الـ AI بنى اختياراته التقنية على أساس مشروع سابق للشركة: "الشركة تعمل بـ React، إذن نعمل بـ React". ولم ينبهني إلى أن هذا ليس مقياساً كافياً، وأن القرار الصحيح يبدأ بسؤال الـ Business Owner وجمع المعلومات: النظام لمن، وأين سيعمل، وما القيود. اكتشفت هذا في المناقشة مع م. جودة، وهو درس مهم: الـ AI لا يسأل الأسئلة الصحيحة دائماً من نفسه.

**الـ Skills تتحسن بالتجربة نفسها.**
الـ Skills التي بنيتها كانت مفيدة جداً في تنظيم العمل: الـ AI كان يتوقف ويسألني في القرارات المهمة (الـ CSP، ومحرك الخريطة، وتجاوز الوقت)، والتستات كانت تُكتب قبل الكود، وكل شيء كان يُسجَّل على الـ Tracker. لكنها لم تكن كاملة من البداية. كل مراجعة كانت تكشف ثغرة:

- skill الـ Business Analysis لم يكن فيه Features في البداية.
- skill الـ Tracking كان يستخدم Closes #N، وهذا كان سيقفل الـ Bugs قبل أن يختبرها أحد.
- skill الـ Solution design لم يكن يطلب أسئلة للـ BO قبل القرارات التقنية.
- skill الـ QA أضفنا له قاعدة "ما لم يُنفَّذ = Not run وليس Passed"، والصور كـ Evidence.

وفي كل مرة كنا نصلح الـ Skill نفسه، وليس المشروع فقط، حتى لا يتكرر الخطأ.

**كـ QA: الاختبار ليس مرحلة واحدة.**
أهم شيء سآخذه معي لعملي: الاختبار يحدث في مراحل مختلفة، وكلها مهمة: اختبار متطلبات البزنس، واختبار التصميم (المراجعة البصرية للـ Prototype)، وكتابة الـ Test cases قبل الـ Implementation. كلما اكتُشف الخطأ مبكراً، كان إصلاحه أسهل وأرخص.

**حدود الاستهلاك جزء من التخطيط.**
حصة الاستخدام أوقفت العمل أكثر من مرة، واضطررنا للانتظار. تعلمت أنها ليست تفصيلة جانبية، بل قيد حقيقي يجب حسابه مثل الوقت.

</div>

## 9. ما سأفعله بصورة مختلفة في مشروع جديد

<div dir="rtl">

1. أبدأ بجمع المعلومات من الـ Business Owner: المطلوب، واللغات والتقنيات المناسبة لهذا المشروع تحديداً، وليس قياساً على مشروع سابق.
2. أجعل المشروع يعمل من البداية كما سيعمل في الإنتاج. في هذا المشروع استخدمنا SQLite وتركنا Oracle "مصمماً له" لما بعد. في المرة القادمة سأبني على بيئة الإنتاج الحقيقية من البداية.
3. أخطط مع الـ AI للوقت والاستهلاك معاً: كم سننجز، وفي كم وقت، وبكم توكنز، قبل البدء.
4. أقرأ كل رد مهم من الـ AI خطوة بخطوة حتى أكون فاهماً لكل قرار، ولا أعتمد على أن الـ AI "يعرف".

</div>
