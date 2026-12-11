# Loop log (beginner-ui)

Format per phase: goal, acceptance checks, then one entry per iteration (issues found / fixed / screenshots folder).

## Phase 0: baselines and setup
- Goal: know the stack, record baselines.
- Done: stack = Next.js (docs/decisions.md 16-22); `docs/screenshots/00-baseline/` (95 JPEG); `docs/content-baseline.json` (EN+UR crawl of every page and lesson step); agents created in `.claude/agents/`.

## Phase 1: quick wins
- Goal: a beginner sees something interactive on every step without pressing a button, finds Back/Next and any step quickly, reads a narrow column, and can read plots without red/green.
- Acceptance checks:
  - P1-1 no "Do it" button in any lab step and interactive content visible on step open (grep: no `data-doit` / `DoIt` in `lab/` or `components/`; Playwright: on every step of A01-A06 a slider, plot, table or player is visible without a click, except explicitly slow tasks).
  - P1-2 Back/Next at top and bottom (top ones carry data-back-top / data-next-top, footer keeps data-back / data-next), numbered step dots clickable and keyboard operable, "Step x of N" text visible.
  - P1-3 text column max-width <= 70ch (Playwright: computed width of the text column <= 70ch at 1440).
  - P1-4 plots use a blue/orange palette with distinct dash patterns and markers in light and dark, and each plot has a one-line description (EN + UR) under it.
  - P1-5 npm run lint, typecheck, build, playwright pass.
  - P1-6 content check clean except documented colour-word edits.
- Iterations: (none yet)

## Phase 2: navigation and progress
- Goal: three destinations plus "For developers", a Learn roadmap that shows progress and continues where the learner stopped, progress that survives reloads, and a confirmed Reset.
- Acceptance checks:
  - P2-1 sidebar has exactly Learn, My voice, Glossary and a collapsed "For developers"; routes `/`, `/my-voice`, `/glossary`, `/developers` return 200; `/setup` redirects to `/my-voice`.
  - P2-2 Learn shows one card per lab A01-A06 with number, title, step count, step dots and a status (not started / in progress / done); the Study tools links /lessons /numbers /formulas /review are present and work.
  - P2-3 after visiting A03 step 2 and reloading, "Continue" opens `/a03` on that step (Playwright).
  - P2-4 language toggle is at the top of the sidebar and the choice survives a reload.
  - P2-5 "Reset progress" asks for confirmation; Cancel keeps data, Confirm clears `voice-lab-progress` (language and theme kept).
  - P2-6 first visit with no recording shows the My voice card before A01; no lab is locked.
  - P2-7 `lib/migrate.ts` v2 -> v3 unit tests pass (fixtures v1, v2, corrupt).
  - P2-8 lint, typecheck, build, playwright, unit tests pass; content check clean.

## Phase 3: lesson screen and finish page
- Goal: goal-first lesson layout, collapsed Why/Word help, one large formula, side-by-side plot on wide screens, a Finish page, and merged steps per docs/step-mapping.md.
- Acceptance checks:
  - P3-1 every step shows header "A0N · title", "Step x of N · title", then Goal, then the activity; "Why does this matter?" and "Word help" are collapsed `<details>` by default.
  - P3-2 no visible text block (outside collapsed sections) has more than two sentences (script counts sentences per `p`/callout).
  - P3-3 step counts: A02 5, A03 5, A04 6 (incl. Finish), A01/A05/A06 unchanged + Finish; `COURSE` derived, no hand-typed counts (grep).
  - P3-4 Finish page: Remember (3-5 points) -> Quiz -> Done marks the lab complete and offers "Next lesson"; "Check with the real lab script" is collapsed.
  - P3-5 at 1440 and 1200 px plot and controls sit beside the text; at 1024 and below they stack (screenshot + bounding boxes).
  - P3-6 each step has one large formula and the rest inside an expander.
  - P3-7 lesson-level content check: every baseline line present with collapsed sections opened; every NEW(text) listed in docs/new-text.md.
  - P3-8 Back/Next visible without scrolling at 1440x900.
  - P3-9 old saved progress (v2 fixture) lands on the right new step.
  - P3-10 lint, typecheck, build, playwright pass.

## Phase 4: content split and structure
- Goal: lesson text lives in `content/labs/aNN.ts`, shared code is split by responsibility, one file per page, tests and README match.
- Acceptance checks:
  - P4-1 `content/labs/a01..a06.ts` exist; grep finds no `T("` / bilingual tuple literals in `lab/*.tsx`.
  - P4-2 lint boundary rules from docs/ARCHITECTURE.md fail on a test import of `react` in `content/labs` (verified once, then reverted).
  - P4-3 `components/ui.tsx` and `lib/state.tsx` are replaced by the files in "Target structure"; no file > 250 lines in `components/lab-ui`, `components/lesson`, `lib/store`.
  - P4-4 rendered text of every lab is unchanged vs docs/content-baseline.json (content check lesson-level, 0 missing).
  - P4-5 unit tests for content shape and migrate pass; Playwright walkthrough visits every step of every lab in EN and UR.
  - P4-6 slider-state workaround (`v_` keys via useSticky) documented once (code comment in `controls.tsx` + CLAUDE.md).
  - P4-7 README explains install/run and contains no "Echo bot"; CLAUDE.md updated (PRD overrides, decisions.md 18).
  - P4-8 `git ls-files` shows no generated or voice-derived files (L4/ffmpeg_enc.*, L*/*.wav except L1/test_tone_440hz.wav, *.ulaw, *.raw, samples/); files still on disk; .gitignore covers them.
  - P4-9 nothing uploads audio (grep for fetch/XHR/sendBeacon with recording data; no API routes).
  - P4-10 lint, typecheck, build, playwright, unit tests pass.

## Phase 5: polish
- Goal: inline glossary popovers everywhere, My voice wizard with status chip, full language switch, mobile layout, keyboard and accessibility.
- Acceptance checks:
  - P5-1 glossary terms in lesson text open a popover on hover, focus and tap with the existing definition in the current language; `/glossary` search filters.
  - P5-2 `/my-voice` is a 3-step wizard (Record or upload -> Listen back with waveform, duration, level check -> Done with one Save); a "Recording ready" chip shows in the sidebar and on lesson cards once saved.
  - P5-3 in Roman Urdu mode no English UI string remains except those listed in docs/missing-translations.md (Playwright text sweep of every route vs the list).
  - P5-4 no horizontal scroll at 390 px on every route (extends tests/a11y.spec.ts); A01's 8 buttons form a 2x4 grid; wide tables become stacked cards below 768 px.
  - P5-5 axe: serious/critical = 0 on every route in light and dark; every control reachable by Tab, visible focus, icon buttons labelled.
  - P5-6 reduced-motion respected; touch targets >= 44 px.
  - P5-7 final content-guardian: every baseline string, formula, number present; docs/new-text.md and docs/missing-translations.md complete.
  - P5-8 lint, typecheck, build, playwright, unit tests pass; no console errors.

## Phase 1 iteration log
### Iteration 1 (screenshots: docs/screenshots/phase1/iter1/, pruned at commit)
Builder: P1-1..P1-4 implemented; lint/typecheck/build/196 Playwright/content-check (3367 lines, 0 missing) pass.
Reviewers: visual-qa 0 blockers / 3 majors; beginner-critic 0 / 5; a11y-reviewer 0 / 2; content-guardian 0 / 0 (5 minors).
Majors found (merged): (1) "Lab task" card is expanded + tall on step 1, looks like a heading with no body, pushes the activity below the fold; (2) A01 card shows a developer `TODO(content)` placeholder to learners; (3) formula/code boxes clipped on the right with no scroll cue; (4) missing-recording warning is the first thing in the activity; (5) step-dot "done" state has no accessible name; (6) focus does not move to the new step after Next/Back; (7) mobile/desktop first screen shows only text, activity below the fold -> **deferred to Phase 3** (Why/analogy collapse + side-by-side layout); added as acceptance check P3-viewport.
Minors queued: new aria strings missing in docs/new-text.md; #999 hard-coded in a03; dot border contrast; html lang; SlowAction disabled-vs-aria-disabled; spectrum alias marker barely visible; plot description size/spacing; dark-mode speech band contrast; "Step x of N" squeezed against Back; shots.mjs step-1 naming; crawl must open <details>.


## Labs ? source recovery / extraction phase
### Iteration 1
PLAN: 19 workbook labs, exact code/results and page citations. BUILD: pdf-extractor general-purpose agent followed `.claude/agents/pdf-extractor.md`; master supplement p.127 identified by independent content-guardian. VERIFY: full40 pages extracted, figures6/10/13/15 opened by root; metadata19 checked; 3?6 cited knowledge points per lab. Screenshot source folder: `docs/screenshots/labs/extract/1/` (PDF figure renders copied from source). CRITIQUE: independent guardian found3majors: answer reveal bypass, drawing output label, helper source drift. FIX: output reveal gate, no drawing execution claim, source regenerated with attributed master supplement.
### Iteration 2
VERIFY: guardian matched23 editor scripts to runnable files and closed3majors; no invented educational facts. Screenshot folder `docs/screenshots/labs/extract/2/` (source review renders). EXIT:0blockers/0majors. Minor Optional SIP checklist repeats expected output; queued polish.

## Labs ? runner phase
### Iteration 1
PLAN/BUILD: runner-engineer general-purpose agent definition `.claude/agents/runner-engineer.md`. Monaco local assets, streaming uv process, per-lab temp copies and Pyodide worker. VERIFY: real edited API run, A03 browser fallback. CRITIQUE: independent security-reviewer role (content-guardian agent) checked ingress, origin, traversal, output cap and timeout.0blockers/0majors; Unicode header/noHost edge cases fixed. Screenshots `docs/screenshots/labs/runner/1/`.
### Iteration 2
VERIFY: security unit tests4/4; actual HTTP invalid requests rejected403/400/404/413; >1MiB stdout killed; sleep90 killed at60s. Screenshots `docs/screenshots/labs/runner/2/`; fallback matrix in progress. Optional abort-during-copy minor being fixed.

## Labs ? run phase
### Iteration 1
PLAN/BUILD: lab-runner general-purpose agent definition `.claude/agents/lab-runner.md`; exact workbook scripts plus explicitly marked helpers, generators and readmes. VERIFY: all16 workbook scripts ran, master mulaw supplement ran; outputs and comparisons at `labs/<code>/output/`. Source/environment limitations in `docs/blockers.md` do not stop remaining work. Screenshots `docs/screenshots/labs/run/1/` (artifact views to follow UI). Independent guardian audited provenance and generated capture design.

## Labs ? UI phase
### Iteration 1
PLAN/BUILD: root followed `.claude/agents/ux-builder-labs.md`, with content schema available. Separate /labs overview and19 URLs, Labs sidebar group, special activities, persisted progress. VERIFY: initial build/typecheck/lint succeeded, first desktop screenshots inspected by root; full240 screenshot matrix in `docs/screenshots/labs/ui/1/` underway. CRITIQUE: independent visual-qa/beginner-critic/a11y-reviewer roles via pdf-extractor (reviews only UI, not its content). Found solution-bearing Knowledge and fact-card reveal bypass; fixed by explicit reveal gates. Duplicate A12 self-check block removed. Existing regression test's broad text locator matched new collapsed sidebar item; scoped it to main, preserving the intended assertion.
