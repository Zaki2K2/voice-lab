# Architecture

Next.js 16 App Router, TypeScript, plain CSS tokens, no backend. Everything runs in the browser; Vercel serves static pages.

## Separate workbook Labs (2026-12-11)

The owner's Labs request adds `/labs` and `/labs/[code]` without changing the existing lessons or course companion. `content/workbook/index.ts` is lightweight navigation metadata; `content/workbook/labs.ts` is source-cited plain data extracted from the 40-page workbook. The supplied master cheatsheet supplements the missing A04 implementation (p. 127) and the A13 practice capture description. Workbook results and captured execution evidence remain distinct.

`features/workbook/` owns the overview, template, special activities, SVG answer keys, editor and runner. It reuses `useT`, `useSticky` and existing CSS tokens. Progress keys start with `workbook_`; lesson progress and recording storage are unchanged. The home page reads Labs progress separately.

Production still executes no server-side learner code. Only `npm run dev` starts `scripts/dev-local.mjs`, bound to loopback; it authenticates the real socket peer with a per-boot internal header. Runner routes additionally check development mode, local Host and same Origin. Python executes with local owner permissions in `labs/<code>/.runs/<uuid>/`, never over originals, with argument arrays, timeout and output cap. This is not an OS sandbox. Pyodide runs eligible files in disposable browser workers on deployed pages. Monaco and Python runtime assets are lazy-loaded on Labs pages and installed into ignored `public/vendor/` by postinstall.

`labs/<code>/output/run.json` provides captured evidence and comparisons at page-build time; files intended for the page live in `public/lab-results/`. These committed inputs/results are synthetic, labelled stand-ins; original recordings and L1–L9 remain untouched. Rebuild to publish refreshed captured evidence. See `docs/lab-execution-report.md`, `docs/labs-security-review.md` and `docs/loop-log.md`.

```
app/            routes only (thin): /, /setup, /glossary, /a01…/a06 (interactive labs),
                /lessons, /lessons/[id], /numbers, /formulas, /review, /stage-check/[stage]
components/     design system (ds.tsx), lesson building blocks (ui.tsx), Lesson player, Shell, Plot
lab/            existing interactive lessons A01–A06 and the glossary (unchanged text)
lib/            audio DSP, store (state.tsx), migrate.ts (versioned progress store)
content/        course-companion DATA: zod schema, stages, one file per lesson. Plain data only.
features/       course companion logic and UI
  progress/     pure rules for the 4 learning states (watched → understood → lab done → check passed)
  review/       pure spaced-repetition schedule (again → 1 → 3 → 7 → 14 days) + UI + store hook
  search/       pure search + Ctrl+K palette
  course/       course map, lesson page, sheets, stage-check, KaTeX wrapper, dBFS meter widget
tests/          Playwright (*.spec.ts) and unit tests (tests/unit, vitest)
```

## Boundary rules (enforced by `npm run lint`)
- `content/` imports nothing from the app (only zod/types).
- Pure feature logic (`features/progress`, `features/review/schedule.ts`, `features/search/search.ts`) imports no React, Next or components, so it is unit-testable.
- `src/`, `L1`–`L9`, `lessons/` are the legacy Python project and are not part of the site.

## Data flow
`content/*` (validated at import by zod) → `features/*` UI. User data (notes, questions, answers, progress, review cards) is stored via `useSticky` in localStorage `voice-lab-progress` (version stamped by `lib/migrate.ts`, current 2). Keys: `p4_<id>`, `notes_<id>`, `sc_<id>`, `questions_<id>`, `review_cards`. A state that lost its requirement (notes deleted, answers reset) is cleared by `reconcile`.

## Existing labs
`/a01`…`/a06` keep their own step player and content. Each course lesson links to its lab via `interactiveRoute`; A05 also embeds the `dbfs-meter` widget (`widget: "dbfs-meter"`).

## Target structure (beginner-ui)
Built over phases 2-5 (see docs/loop-log.md). Items marked (now) already exist.

### Routes (one file per page, real URLs)
| Route | Page | Notes |
|---|---|---|
| `/` | Learn: roadmap cards, Continue, "Study tools" row | links to `/lessons`, `/numbers`, `/formulas`, `/review` (companion pages stay at their URLs and in Ctrl+K; no extra sidebar items; decisions.md 19) |
| `/a01`...`/a06` | labs | unchanged URLs; each page only renders `lab/aNN.tsx` |
| `/my-voice` | recording wizard (Record/upload -> Listen back -> Done) | `/setup` becomes a redirect to `/my-voice` (`redirects()` in next.config, permanent) so old links and tests keep working |
| `/glossary` | searchable glossary | (now) |
| `/developers` | "For developers", collapsed entry at the bottom of the sidebar | the Streamlit script table and "Run all real lab scripts" have no Next.js equivalent (no API routes, no script runner); the page holds only what exists (repo/run commands from README, content-check/test commands). No invented tools. |
| `/lessons`, `/lessons/[id]`, `/numbers`, `/formulas`, `/review`, `/stage-check/[stage]` | course companion | (now) |

Sidebar = Learn / My voice / Glossary, then "For developers". Language toggle on top, theme next to it.

### Splitting `components/ui.tsx` (312 lines, 5 responsibilities)
```
components/lab-ui/            lesson building blocks used by lab/aNN.tsx (barrel: index.ts)
  text.tsx        Rich (glossary popovers), See, Term/WordHelp item, Warn/Good/Bad, H4
  formula.tsx     Formula (flash on change), FormulaExpander
  layout.tsx      Cols, Table (stacked cards on mobile), Metric
  controls.tsx    SliderView, SliderOpt, useSlider, useOptionSlider, RunButton (slow work only)
  Play.tsx        audio player (wavBytes -> blob URL)
  voice.tsx       useVoice, MissingRecording, link to /my-voice
components/lesson/            from Lesson.tsx (251 lines)
  LessonPlayer.tsx  step state, keyboard arrows, progress recording
  Stepper.tsx       numbered dots (buttons), "Step x of N"
  StepNav.tsx       Back/Next (top: data-back-top/data-next-top; bottom: data-back/data-next)
  StepFrame.tsx     Goal, activity slot, "Why does this matter?", "Word help"
  FinishPage.tsx    Remember -> Quiz -> Done -> Next lesson
  Quiz.tsx, LabTaskCard.tsx
```
`DoIt` is deleted in phase 1 (nothing imports it afterwards). `components/ds.tsx` and `Plot.tsx` stay; `Plot` gets palette tokens and the description line.

### Splitting `lib/state.tsx` (171 lines)
```
lib/store/storage.ts      safeStorage (never throws)
lib/store/StoreProvider.tsx   Providers: lang, theme, vals, toasts
lib/store/hooks.ts        useStore, useSticky, useLang
lib/progress.ts           PURE: LabProgress type, labState(vals, lab), courseFraction, continueTarget; no React
lib/course.ts             COURSE derived from content/labs/* (steps = content steps + 1); no hand-kept counts
lib/i18n.ts               useT (kept for the transition), useUi(key, vars), resolve Txt/Dyn (lib/content.ts)
lib/recording.tsx         in-memory Rec context (never persisted), separate provider so slider writes do not re-render players
lib/audio.ts, lib/util.ts unchanged (DSP identical)
features/my-voice/        wizard UI + conversion calls (convertToSamples stays in lib/audio.ts)
```
Script-runner equivalent: none in the Next app; `/developers` is static (see Routes).

### Progress store versioning (`lib/migrate.ts`)
localStorage `voice-lab-progress` is one JSON object with `__v`. Current `STORE_VERSION = 2` (v1 had no marker, same shape).
- **v3** (phase 3, with step merging; also covers Reset/Continue):
  - `<LAB>_step` and `prog_<LAB>.visited` remapped with the old->new index tables in docs/step-mapping.md; `prog_<LAB>.total` rewritten to the new step count.
  - `done_*` (old "Do it" flags) deleted.
  - Kept as is: `v_*` slider values, `quizv2_<LAB>`, `p4_/notes_/sc_/questions_/review_cards`.
  - New keys: `prog_<LAB>.completed: boolean` (Done button pressed), `last_lab` (id of last opened lab, for Continue).
- `migrate()` runs v1 -> v2 -> v3 in order, never throws, leaves objects with `__v` greater than the current version untouched, and has unit tests with fixture objects for v1, v2 and a corrupt value. "Reset progress" (with confirmation) clears the key; `voice-lab-lang` and `voice-lab-theme` are separate keys and survive it.

### Lint boundary rules to add (eslint.config.mjs)
1. `content/labs/**`: imports nothing except `./types` (type imports). Patterns: forbid `**` except `./types`; plus the existing `content/**` rule (no `@/*`, `react`, `next/*`).
2. `content/ui.ts`: same rule.
3. `lib/progress.ts`, `lib/course.ts`, `lib/content.ts`, `lib/migrate.ts`: no `react`, `next/*`, `@/components/*`, `@/app/*` (pure, unit-testable).
4. `components/lab-ui/**` and `components/lesson/**` may not import `@/app/*` or `@/features/*`.
5. `lab/*.tsx` may import `@/content/labs/*` and `@/components/lab-ui`, not each other. After phase 4, a grep check forbids `T("` / `T(["` string literals in `lab/`.
6. `npm run lint` script gets `content` and `features` (already) and `scripts`-free scope unchanged.
Unit tests (vitest): content shape (docs/content-format.md rule 6), migrate fixtures, progress selectors.
