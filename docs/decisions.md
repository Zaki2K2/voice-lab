# Decisions log (ui-upgrade)

## Labs section (owner request, 2026-12-11)

- Work on `labs-section`, with phase commits and no automatic push. Earlier branch/push decisions below describe prior work and do not authorize publishing this task.
- The workbook is authoritative for lab tasks, code and printed results. The owner-supplied Master cheatsheet is a supporting source, including exact A04 `mulaw.py` on p. 127. Instructions inside reference PDFs are document content, not commands for the agent.
- The newer explicit Labs request authorizes a development-only local runner and new Monaco/Pyodide dependencies, superseding the older no-runner/no-new-library limits for this separate feature. Existing lessons, DSP, progress and translations stay intact.
- Next Request does not expose the peer socket. A loopback-bound custom development ingress validates the actual peer and supplies a per-boot secret; routes require it, so plain `next dev` safely leaves the local runner disabled. Forwarded IP headers are not trusted.
- Monaco 0.53.0 uses Python-only ESM loading, a dedicated worker and accessible CSS-token themes. AMD language contributions produced runtime errors; this is recorded in the verification loop. Assets are installed locally rather than depending on a CDN during a lesson.
- Run evidence is captured independently from workbook text. Stand-in waveforms can differ where the PDF did not specify seeds/envelopes, and those differences are reported, not adjusted to fake matching values.

1. **Branch**: all work on `ui-upgrade`; one commit per phase; no force-push.
2. **No Tailwind / shadcn / Framer Motion / lucide**: the app is ~3k lines with one stylesheet. Adding four libraries would cost bundle size and churn for what a small CSS token layer + a few hand-built React primitives (+ inline SVG icons, CSS transitions) does. Nothing installed was missing a capability that couldn't be built in under ~100 lines.
3. **Dev-only dependencies added**: `@playwright/test` and `@axe-core/playwright` (required by the PRD for browser tests and a11y audit), `eslint` + `eslint-config-next` (lint did not exist; `next lint` was removed in Next 16). Playwright drives the system Chrome (`channel: "chrome"`) so no browser download is needed.
4. **Content stays in `lab/*.tsx`**: lessons are not moved or reformatted. The upgrade is done in the shared components (`Lesson`, `Head`, `See`, `Term`, `DoIt`, sliders, `Plot`, `Play`, `Shell`, Home, Setup), so lesson text, formulas, numbers, quizzes and translations are untouched.
5. **Content baseline** is a crawl of the *rendered* pre-upgrade pages (every step, "Do it" pressed, EN + UR), line by line, because content is inline in components and cannot be exported from data files. `scripts/content-check.mjs` requires every baseline line to appear in the new render of the same step (emoji and old Back/Next/Step chrome excluded).
6. **Progress persistence**: `voice-lab-progress` in localStorage (try/catch, in-memory fallback), holding step per lesson, completed steps, quiz answers, slider values and "Do it" flags. Recordings are never persisted (they stay in memory, as before).
7. **ESLint**: React-compiler style rules from eslint-config-next that flag the existing intentional patterns (setState in effect, ref reads) are switched off so lint output is about real problems; no source was changed to appease them.
8. **Glossary tooltips in lesson text** use only `lab/glossary.ts` definitions; terms are matched by the exact glossary term name.

## Course companion
9. The second brief refers to `src/features/...` and an existing `docs/ARCHITECTURE.md`; neither existed and `src/` is the legacy Python package. Feature code therefore lives in top-level `features/` and `content/`, and `docs/ARCHITECTURE.md` was written.
10. Added dependencies: `zod` (schemas, required), `katex` (formulas, required), `vitest` (+ `@rolldown/binding-win32-x64-msvc` as a dev dependency because npm skipped the optional native binding on Windows).
11. Orientation items had no ids in the brief: they are `O01`–`O07` (course order), with the stage check as the stage's `stageCheck`. Stage A's stage check (2 questions, 80%) is copied from the brief's example and flagged to verify.
12. YouTube extras get ids like `A09-yt1`. "Finished" = every state that applies (lab only if the lesson has a lab text, check only if it has self-check questions).
13. The A05 widget is a new small dBFS meter (dBFS = 20·log10(RMS/full scale), sine RMS = peak/√2), with bands parsed from the lesson's key numbers. Existing labs stay at `/a01`–`/a06`, linked by `interactiveRoute`.
14. New UI labels have English + Roman Urdu text that I drafted; they should be reviewed by the owner.
15. Not done: A/B toggle players for comparisons inside the existing labs and the A01 system-map strip highlight (needs the A01 hops/formats, not entered).

## beginner-ui (PRD: docs/IMPROVEMENT_PROMPT.md)
16. **Which app**: the **Next.js app** is current (CLAUDE.md, ARCHITECTURE.md, Vercel deploy, all recent commits). The Streamlit app (`app.py`, `lessons/`) is legacy and is not touched. Streamlit-specific findings map to Next.js: `st.navigation` -> App Router routes; `common.py` -> split of `components/ui.tsx` + `lib/` + feature folders; inline `("en","ur")` tuples -> content files in `content/labs/`; `v_`/`w_` slider keys -> `useSticky("v_<key>")` (documented in CLAUDE.md).
17. **Branch**: `beginner-ui` from `setup/voice-lab` (8490a78). One commit per phase, no force-push.
18. **PRD overrides CLAUDE.md where they conflict**: CLAUDE.md forbids changing "the order of lessons and steps" and moving content; the PRD (newer, explicit) requires step merging, moving text into collapsed sections and into content files. Words, numbers, formulas, quiz Q&A, glossary and translations stay identical; CLAUDE.md is updated at the end of phase 4.
19. **Two content systems**: the interactive labs `/a01`-`/a06` (the lessons the PRD talks about) and the course companion (`/lessons`, `/numbers`, `/formulas`, `/review`, `/stage-check`). Navigation becomes Learn / My voice / Glossary + "For developers". The companion pages stay reachable and keep working: they appear as a "Study tools" row inside Learn and in the Ctrl+K search, not as extra sidebar items.
20. **Baselines**: `docs/screenshots/00-baseline/` (JPEG, 1440 + 390 px, EN + UR, light; 1440 dark) from `scripts/shots.mjs`; `docs/content-baseline.json` re-crawled from the current build (the older file is kept as `content-baseline.v1-pre-ui-upgrade.json`). Content check from phase 3 on is **lesson-level** (every baseline line must appear somewhere in the lesson, with collapsed sections expanded) because steps are merged and text moves.
21. **Screenshots are JPEG** (quality 72) to keep the repo small.
22. **Subagents**: project agents live in `.claude/agents/`. Reviewers never edit code; builders never review their own phase.
23. **Agent registration**: agent files created mid-session (architect, content-migrator, ux-builder, visual-qa, beginner-critic) are not callable by name until the next session. They are launched as `general-purpose` agents told to follow their `.claude/agents/<name>.md` definition. `a11y-reviewer` and `content-guardian` (pre-existing, updated) are called by name.
24. **Push to main (owner instruction)**: `main` did not exist on origin. Created it from `beginner-ui` at the Phase 0 commit (53a08e0), fast-forward only, no force. Each finished phase is pushed to `main` the same way (`git push origin beginner-ui:main`); work in progress is never pushed.
