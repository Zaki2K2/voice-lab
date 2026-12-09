# Architecture

Next.js 16 App Router, TypeScript, plain CSS tokens, no backend. Everything runs in the browser; Vercel serves static pages.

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
