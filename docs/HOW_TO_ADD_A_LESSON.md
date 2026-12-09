# How to add or fill in a lesson (about 5 minutes)

All course-companion content lives in `content/lessons/<ID>.ts`, one file per lesson. The lesson page, course map, key-number sheet, formula sheet, search and stage check are all built from these files. You only write data; nothing else needs editing.

## Fill in an existing lesson
1. Open `content/lessons/A05.ts` (the fully filled example) and the file of your lesson, e.g. `A07.ts`.
2. Add the fields you know. Every field is optional except `id`, `stageId`, `title`, `source`:
   - `duration: "5:19"`, `courseUrl: "https://…"` (shows the "Open in course" button)
   - `teaches`, `youCan`, `lab`, `labFolder: "L5"`
   - `chapters: [{ time: "0:24", title: "…", myNotes: "…" }]` (notes can also be typed in the browser)
   - `formulas: [{ label: "dBFS", tex: "\\mathrm{dBFS}=20\\log_{10}(…)" }]` (KaTeX)
   - `keyNumbers: [{ value: "20 ms", meaning: "analysis window" }]`
   - `selfCheck: [{ question, options: ["a","b","c"], answer: 1, why: "…" }]` (`answer` = index in `options`; write these yourself)
3. Save. `npm run dev` updates the page. Leave a field out if you do not know it: the page shows a friendly "Not written yet" state. Never paste course material (videos, transcripts, stage-check questions): write your own words.

## Add a new lesson
1. Copy any file in `content/lessons/` to `content/lessons/A18.ts`, change `id`, `title`, `stageId`.
2. In `content/index.ts` add `import A18 from "./lessons/A18";` and add `A18` to the `RAW` list.
3. In `content/stages.ts` add `"A18"` to the stage's `lessons` list (this sets the course order).
4. `npm run test:unit` validates the data (zod). A wrong value fails with a clear message.

## Optional YouTube videos
Use `source: "youtube"`, `channel: "…"` and `supports: ["A09"]`; ids look like `A09-yt1`.

## Where your browser data goes
Chapter notes, questions, self-check answers, progress and review cards are saved in this browser (`localStorage`). Use the export buttons to copy notes/questions into the content files, and Review → Export JSON as a backup.
