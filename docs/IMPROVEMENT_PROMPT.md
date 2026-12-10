# PRD: Voice Lab: Beginner-first UI and Structure Improvements

(Saved from the owner's message so every subagent can read it. Source of truth for the `beginner-ui` branch.)

You are improving the Voice Lab learning app. A code review found that the content is solid but the UI asks a beginner to do too much: read four blocks of text, click "Do it", and only then see anything. Job: show less, show it sooner, make the path through the app obvious, and clean up the structure so it can grow into a course for other learners.

Work autonomously. Do not ask for permission. Use subagents, the workflow in section 5, and the improvement loop in section 6. Stop only for the stop conditions in section 9.

## 0. First: find out what you are working on
The review was written against the Streamlit version (app.py, lessons/, common.py). The app may have been converted to Next.js. Check the repo; apply every finding to the current app (Streamlit idea -> same idea in current stack, e.g. routes and feature folders in Next.js). Record the decision in docs/decisions.md. Read CLAUDE.md, docs/ARCHITECTURE.md and .claude/agents/ and follow them.

## 1. Hard rules
- Do not change the meaning of any lesson content: explanations, analogies, formulas, numbers, quiz questions/answers, glossary definitions and both translations stay correct and complete.
- You may move text (e.g. "Why" and the analogy into collapsed sections), merge steps that teach the same idea, and choose which existing sentence becomes the one-line "Goal".
- You may not invent new explanations, facts, numbers or questions. If a merged step needs a new connecting sentence, write at most one short neutral sentence, mark it NEW(text) in the content file, and list it in the final report.
- No maths or DSP changes. Lab scripts in L1-L9 and the audio/plot calculations stay exactly as they are (moving files is fine; content identical).
- Everything that works today keeps working: every lesson, slider, plot, audio player, quiz and the recording flow.
- Git safety: work on branch `beginner-ui`. Commit after each phase. Never force-push. Never commit .env or secrets.
- No hallucinated UI claims: no browser extension is connected. Use Playwright (headless) to render and screenshot pages, and look at the screenshots. Never say something "looks right" unless you have looked at a screenshot of it.

## 2. Review findings (source of truth)
Structure: (1) common.py mixes UI widgets, audio helpers, script running and checks -> split by responsibility (Next.js: feature modules and lib/ files). (2) Lesson text is inline ("English","Roman Urdu") tuples inside code -> one content file per lesson; code only for plots, numbers and widgets. (3) Setup, Home and status table live outside the lessons -> one file per page; real URL per page. (4) Slider state uses a v_/w_ key workaround -> keep only if still needed; document it in one place (code comment + CLAUDE.md). (5) Test scripts not in repo -> add tests (walkthrough of every lesson). (6) README still calls L2 an "Echo bot" and doesn't mention the app -> rewrite around "how to run the app". (7) Generated outputs are committed, including L4/ffmpeg_enc.* made from the owner's voice -> git-ignore generated and voice-derived files (4.8).

Beginner UX: too much reading before anything happens (3-5 text blocks per step, longer in Roman Urdu), the interesting part hidden behind "Do it"; "Do it" is a gate, not an action (most steps compute in ms, every button has the same label, stays "pressed"); Next hard to find (only at bottom), no way to jump to a step; no sense of progress across lessons, no "continue where you left off", progress resets on reload; language only half-switches (widget labels, menu headings, some Setup text, table headers stay English); layout/accessibility (lines too long on wide screens; A01's row of 8 buttons and 4-5 column tables break on phones; plots use red/green only; plots have no text description).

## 3. Owner decisions (already made; do not ask)
- Audience: other learners. Hide developer tools from learners: a collapsed "For developers" section at the bottom of the sidebar (script status table, "Run all real lab scripts", raw script output).
- Progress saved between visits (localStorage in Next.js), versioned format, and a "Reset progress" button with confirmation.
- Voice-derived files in L4 (and any other file made from the owner's recording): `git rm --cached`, add to .gitignore, never delete from disk.

## 4. Target design
4.1 Navigation: three destinations: Learn (roadmap, default), My voice (recording wizard), Glossary; then "For developers" (collapsed). Language toggle at the top of the sidebar, remembered between visits. Every page has its own URL.
4.2 Learn (home): roadmap of lesson cards: number, title, step count, estimated minutes ("about"), step dots, status (not started / in progress / done check). "Continue" button jumps to the exact lesson and step. First visit with no recording: friendly card sends learner to "My voice" before A01 (nothing locked).
4.3 Lesson screen: header "A02 · title", step dots, Back/Next at top; "Step 3 of 5 · title"; Goal: one sentence (reuse existing "What we are doing" text); then the activity (controls + plot, already drawn with defaults, buttons only for slow work and audio playback; slow buttons show running state and result time and can be re-run); one "What you see" line; one large formula (KaTeX), others in an expander; collapsed "Why does this matter?" (Why + analogy) and "Word help" (glossary terms used in the step). Navigation top and bottom plus clickable dots. Text column max ~70 chars; at >=1200px plot and controls beside the text; below that stacked. At most two short sentences per visible block; longer existing text goes into collapsed sections (moved, not rewritten).
4.4 Finish page replaces the last 3 steps: Remember (3-5 points) -> Quiz -> "Done" button marking the lesson complete and offering "Next lesson". "Check with the real lab script" = small collapsed option; per-line explanations become one table.
4.5 Fewer steps: A02 from 6 to about 4 (sample + Nyquist; make and play; naive vs filtered; formula). A03 and A04 one step fewer each where two steps clearly cover one idea. Keep all original content. Write before->after step mapping in docs/step-mapping.md.
4.6 Glossary inline: glossary terms in lesson text get a popover/tooltip with the existing definition in the current language. Glossary page stays, searchable.
4.7 My voice: three-step wizard: Record (or upload) -> Listen back (waveform + player, duration, level check) -> Done (single Save). Keep conversion logic. Status chip "Recording ready" in the sidebar and on lesson cards.
4.8 Privacy/hygiene: .gitignore all generated outputs (WAV, PNG, .ulaw, .raw under L*/ except tracked inputs like L1/test_tone_440hz.wav), samples/, voice-derived files. `git rm --cached` already-committed generated/voice-derived files; do not delete from disk. Sidebar note "Your recording never leaves your computer" must stay true; check nothing uploads audio.
4.9 Language: every visible string switches (menus, headings, widget labels, slider labels, table headers, buttons, My voice text, empty states, errors). UI strings in one translation file. If a Roman Urdu translation is missing, show English and list it in docs/missing-translations.md. Do not machine-translate silently; short Roman Urdu UI labels you write are marked NEW(text) for review.
4.10 Accessibility/mobile: plots blue and orange (not red/green) plus different line styles and markers; one-line text description under each plot; stack columns below 768px; no horizontal scroll at 390px; A01's 8-button row -> 2x4 grid on mobile; wide tables -> stacked cards on mobile; keyboard: every control reachable, visible focus, icon buttons labelled.

## 5. Subagents and workflow
Agents in .claude/agents/: architect, content-migrator, ux-builder, visual-qa, beginner-critic, content-guardian, a11y-reviewer. Independent work runs as parallel subagents; dependent work in sequence. No agent reviews its own work. Every phase ends with visual-qa -> beginner-critic -> a11y-reviewer -> content-guardian, then the builder fixes what they found.

## 6. Improvement loop (per phase)
1 PLAN (architect writes phase goal + acceptance checks into docs/loop-log.md) -> 2 BUILD -> 3 VERIFY (tests + build/lint + Playwright screenshots at widths 1440, 1024, 768, 390; English and Roman Urdu; light and dark) -> 4 CRITIQUE (each reviewer returns numbered issues: blocker / major / minor) -> 5 FIX (all blockers and majors) -> 6 REPEAT from 3. Exit: 0 blockers and 0 majors from every reviewer and acceptance checks pass, or 5 iterations (log what remains and move on). Log each iteration in docs/loop-log.md; screenshots in docs/screenshots/<phase>/<iteration>/. Before Phase 1: baseline screenshots in docs/screenshots/00-baseline/ and content baseline in docs/content-baseline.json.

## 7. Phases (in order)
1. Quick wins: remove the "Do it" gate (buttons only for slow work and playback); Next/Back at top and bottom; clickable step dots; text width limit; plot colours and descriptions.
2. Navigation and progress: three destinations + "For developers"; Learn roadmap; "Continue where you left off"; progress saved between visits; Reset progress.
3. Lesson screen and finish page: goal-first layout, collapsed Why/analogy/word help, side-by-side plot on wide screens, large single formula, finish page, step merging (docs/step-mapping.md).
4. Content split and structure: text into one content file per lesson; split common.py equivalent; one file per page with real URLs; document slider-state workaround; tests in repo; README rewrite; .gitignore + untrack generated and voice-derived files.
5. Polish: inline glossary popovers, My voice wizard with status chip, full language switch, mobile layout (A01 grid, stacked tables), keyboard and accessibility.
Commit at the end of each phase.

## 8. Acceptance checks
- A beginner sees something interactive on every step without pressing a button first (except slow tasks).
- No visible text block longer than two short sentences; longer text is in collapsed sections.
- Next and Back visible without scrolling on 1440x900; step dots jump correctly.
- Learn page shows progress for every lesson and a working "Continue"; progress survives a reload.
- Language switch changes every visible string (or it is listed in docs/missing-translations.md).
- No horizontal scroll at 390px; A01 grid and tables work on mobile.
- Plots use blue/orange + line styles, each with a text description.
- Developer tools hidden from learners in a collapsed section.
- Lesson text lives in content files, not in code; common.py equivalent is split.
- Tests in the repo walk through every lesson and step and pass.
- README explains how to install and run the app; no "Echo bot" text left.
- Generated and voice-derived files are untracked and ignored, and still on disk.
- content-guardian: every baseline string, formula and number still present (moved is fine); all NEW(text) items listed.
- Build/lint/type-check passes with no errors in the console/log.

## 9. Stop conditions (only these)
A change would delete the owner's recordings, content or lab results from disk. A needed secret, key or tool is missing and cannot be installed. The app cannot start for a reason that needs a product decision. Write the problem to docs/blockers.md, finish everything else, then report.

## 10. Final report
Which app (Streamlit / Next.js) and why; phase by phase: what changed, iterations used, before/after screenshot folders; acceptance checklist pass/fail; docs/step-mapping.md summary; every NEW(text) item and missing translation; files untracked from git (still on disk); remaining minor issues from docs/loop-log.md; commands to run the app and the tests.
