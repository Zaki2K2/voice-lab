# Voice Lab — CLAUDE.md

## Purpose
An interactive course (Next.js, runs fully in the browser, deployed on Vercel) that teaches voice-AI audio fundamentals through step-by-step lessons: system map (A01), sampling/Nyquist (A02), PCM/frame maths (A03), mu-law (A04), loudness (A05), resampling (A06). English and Roman Urdu. All DSP runs client-side.

## Commands
```
npm install
npm run dev            # http://localhost:3000
npm run build && npm start -- -p 3100
npm run lint           # eslint app components lib lab
npm run typecheck      # tsc --noEmit
npm test               # Playwright (uses system Chrome, starts `next start -p 3100`; run `npm run build` first)
node scripts/crawl.mjs out.json && node scripts/content-check.mjs out.json   # content check (server on :3100)
```
`tests/screenshots.spec.ts` writes `docs/screenshots/*`; `tests/a11y.spec.ts` runs axe (serious/critical must be 0) and the no-sideways-overflow check at 360/768/1024/1440.

## Folders
- `app/` routes: `/`, `/setup`, `/glossary`, `/a01`…`/a06` (each page just renders `lab/aNN.tsx`); `globals.css` = tokens + all styles (light/dark via `data-theme`).
- `components/ds.tsx` design-system primitives; `components/ui.tsx` lesson building blocks (Head, See, Term, Formula, Play, DoIt, sliders, Table…); `components/Lesson.tsx` lesson player + quiz; `components/Shell.tsx` top bar, sidebar, shortcuts; `components/Plot.tsx` SVG charts.
- `lab/` lesson content (`aNN.tsx`, bilingual tuples `[en, ur]`) and `glossary.ts`.
- `lib/audio.ts` DSP (do not change), `lib/state.tsx` language/theme/progress store, `lib/util.ts`.
- Legacy Python (`app.py`, `lessons/`, `src/`, `L1`–`L9`) is ignored by Vercel and must not be touched.
- `docs/`: `ui-audit.md`, `decisions.md`, `content-baseline.json`, `screenshots/`.

## Content rules (word for word)
UI only. Improve layout, visuals, interaction, motion, accessibility, responsiveness and usability. Do not change: lesson text meaning, explanations, formulas, numbers, quiz questions/answers, glossary definitions, or any translations (English / Roman Urdu) that already exist; the audio/DSP logic or the Python lab scripts in L1/–L9/; API routes' behaviour or data files. You may restructure how existing content is displayed, but the words and values must stay the same.
**Step merging is allowed** when every piece of content is preserved (text, formulas, numbers, quiz Q&A, both translations; it may move into a merged step or a collapsed section) and `docs/step-mapping.md` (old step -> new step) is updated in the same change. Keep `COURSE` in `lib/state.tsx` and the progress migration in `lib/migrate.ts` in sync with the new step counts. Any connecting sentence you have to add is at most one short neutral sentence, marked `NEW(text)` and listed in `docs/new-text.md`.
No hallucination: use only content that already exists in the repo. If a UI slot needs content that does not exist, leave a marked placeholder `TODO(content): …` and list it in the final report.
Keep both languages; if a string has no translation show English and list it.

## Design system
- Tokens are CSS variables in `app/globals.css` (`--accent`, `--ok`, `--warn`, `--err`, `--surface`, spacing `--s-1..7`, radius `--r-1..3`, motion `--t-fast/med/slow`). Dark theme overrides under `:root[data-theme="dark"]`. Never hard-code colours in components; plots use `--c-*`/`--plot-*`.
- Colour meaning: accent = current/active, green = correct/pass, amber = warning, red = fail/clipping/alias. Always pair colour with an icon or text.
- Primitives live in `components/ds.tsx`: Button, IconButton, Badge, Kbd, Card, Progress, ProgressRing, Skeleton, Callout, EmptyState, ErrorState, Boundary, Tooltip, Dialog, Tabs, Toasts, Icon (inline SVG, no icon library).
- Motion: 150–300 ms (`--t-*`), nothing over 600 ms, no autoplay, all disabled by `prefers-reduced-motion` (global rule at the end of globals.css).
- A11y: body ≥ 16 px, text contrast ≥ 4.5:1, visible `:focus-visible`, touch targets ≥ 44 px, ARIA labels on icon buttons/sliders/plots, skip link, `lang="ur-Latn"` on Roman Urdu content.
- No Tailwind/shadcn/animation libs by design (see `docs/decisions.md`).

## Conventions
- Components PascalCase; one lesson per `lab/aNN.tsx`; client components start with `"use client"`.
- Text always goes through `useT()`: `T("English", "Roman Urdu")` or `T([en, ur])`.
- Persisted state: `useSticky(key, default)` (saved to localStorage `voice-lab-progress`). Lesson progress keys: `prog_A0N`, `A0N_step`, `quizv2_A0N`. Theme `voice-lab-theme`, language `voice-lab-lang`. Recordings are never persisted.
- Add a lesson step: write a `function SxBody()` + `function Sx()` using `<Head what why analogy/>` and `<DoIt k="unique-key">…</DoIt>` in `lab/aNN.tsx`, add it to the `steps` array of `<Lesson>`. Keep `COURSE` in `lib/state.tsx` (step counts) in sync.
- The test crawler relies on `data-doit`, `data-next`, `data-check`, `data-nextq`, `data-quiz`.

## Workflow (subagents in `.claude/agents/`)
Independent work runs in parallel subagents; dependent work in sequence. Every implementation phase ends with qa-visual-tester → a11y-reviewer → content-guardian, and fixes what they find. An agent never reviews its own work.

## Definition of done
build + lint + typecheck pass · Playwright (pages, lessons, shortcuts) passes · screenshots reviewed · `content-check` reports 0 missing · axe serious/critical = 0 · no console errors.

## Course companion (Voltek)
Content model: `content/schema.ts` (zod), `content/stages.ts`, `content/lessons/<ID>.ts`, registered in `content/index.ts`. Features in `features/` (see `docs/ARCHITECTURE.md`). How to add/fill a lesson: `docs/HOW_TO_ADD_A_LESSON.md`.
Rules: never invent lesson text, numbers, notes or self-check questions; empty stays empty with a friendly state and `TODO(content)`. Never store course videos/transcripts. Unit tests: `npm run test:unit`. Boundaries are lint rules (content = plain data; pure logic has no UI imports).
Routes: `/lessons`, `/lessons/[id]`, `/numbers`, `/formulas`, `/review`, `/stage-check/[stage]`; Ctrl+K search. Playwright: `tests/learning.spec.ts` (screenshots in `docs/screenshots/learning/`).
