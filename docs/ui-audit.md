# UI audit (Phase 0, read-only)

## Tech stack
- Next.js 16.5.1, **App Router**, React 19, **TypeScript** (strict), npm (package-lock.json).
- Styling: one hand-written `app/globals.css` (40 lines, no Tailwind, no CSS modules, no tokens beyond 9 CSS variables). Light theme only.
- Libraries: none for UI, animation or charts. Charts are custom SVG (`components/Plot.tsx`). Icons are emoji.
- Tests: none existed. Lint: none configured (`next lint` is gone in Next 16).
- Hosting: Vercel (`vercel.json` = `{"framework":"nextjs"}`); the legacy Streamlit/Python files (`app.py`, `lessons/`, `src/`, `L1`–`L9`) are ignored by `.vercelignore` and must not be changed.

## Route map
| Route | Shows | Main components |
|---|---|---|
| `/` | Welcome text, "Start here" box, table of the 6 labs | `app/page.tsx`, `Table` |
| `/setup` | Mic record / file upload, preview, convert to 16 kHz + 8 kHz, status | `app/setup/page.tsx`, `Play`, `convertToSamples` |
| `/glossary` | Search box + 40 term cards | `app/glossary/page.tsx`, `lab/glossary.ts` |
| `/a01` … `/a06` | Lessons (steps + Remember + Quiz) | `components/Lesson.tsx`, `lab/aNN.tsx` |
Lessons: A01 System map (4 content steps), A02 Sampling and Nyquist, A03 PCM and frame maths, A04 mu-law, A05 Loudness, A06 Resampling. Each = N steps + "Remember this" + "Quiz".

## Content model
- Lesson text lives inline in `lab/aNN.tsx` as bilingual tuples `[english, roman-urdu]` (type `L`) passed to `T()` from `lib/state.tsx`. Steps are `{title, Comp}` arrays given to `<Lesson>`; Remember points and quiz items (`q, opts, right, why`) are props of `<Lesson>`.
- Glossary: `lab/glossary.ts` (`TERMS` = `[name, en, ur, example]`).
- Home / Shell / Setup text is inline in their components.
- State: `lib/state.tsx` — language (localStorage `voice-lab-lang`), `useSticky` (in-memory only: step, slider values, quiz answers, "Do it" pressed), recordings (in memory).

## Interactive elements today
- Language radio (sidebar); sidebar links.
- Lesson Back/Next buttons; "Do it" buttons (stay pressed); A01 hop buttons; A03 "Show the next formula" button.
- Sliders (`useSlider`, `useOptionSlider`): A02 ×7, A03 ×5, A04 ×4, A05 ×6, A06 ×2 (native `<input type=range>` with a bold value).
- Audio: native `<audio controls>` via `Play` (A02 ×5, A04 ×2, A05 ×2, A06 ×5).
- Plots: SVG `Plot`/`Bars`/`SpecPlot` (A02 ×8, A03 ×1, A04 ×3, A05 ×6, A06 ×1) — no hover, no text alternative.
- Quiz: radio lists, immediate feedback box, score metric at the end.
- Setup: Record/Stop, file upload, Convert/Save, success/error messages.
- Glossary: search input.

## How audio / plots / Python connect
No server code at all. All DSP is client-side TypeScript in `lib/audio.ts` (FFT, filters, µ-law, WAV writer); recording uses MediaRecorder + `decodeAudioData` + `OfflineAudioContext` (replaces ffmpeg). Python lab scripts are not executed by the site.

## UX problems (ranked by impact)
1. **Progress is lost on reload**: step, quiz answers, sliders live only in memory. No "continue where you left off", no completion status anywhere.
2. **No overview of progress**: sidebar is a flat link list; Home is a plain table; no lesson status.
3. **Lesson steps are walls of text**: "What we are doing / Why / Do it / What you see" are headings + paragraphs with no visual structure.
4. **Quiz**: all 3 questions at once, tiny radio buttons, no keyboard shortcuts, no retry, no summary.
5. **Sliders**: no units, no ticks, tiny thumb, no keyboard hints; value is a bold number.
6. **Plots**: no hover readout, no axis units on some, no accessible text summary; look dated.
7. **Audio**: browser-default players, no A/B comparison; rate/duration only in a caption.
8. **No dark mode, no theme toggle**, low-contrast greys (#5b6475 on tinted boxes), emoji as only icons.
9. **Mobile**: sidebar stacks above content and pushes lessons far down; touch targets under 44 px.
10. **No loading/error states** for "Do it"; no skip link, no visible focus styles, no shortcuts; no `lang` marker on Roman Urdu text.
Setup page: flow (record → preview → convert → ready) is not explained as steps; no input-level meter.

## Content inventory
`docs/content-baseline.json`: key `"<lang>:/<route>"` → array (one entry per lesson step, all "Do it" buttons pressed) of the visible `<main>` text, whitespace-normalised, captured from the pre-upgrade build in English and Roman Urdu (`node scripts/crawl.mjs <out.json>`).
