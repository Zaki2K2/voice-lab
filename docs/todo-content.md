# TODO(content) placeholders hidden from learners

Developer placeholders are never shown in the learner UI. Each one that is hidden is recorded here so it is not lost.
`docs/content-exceptions.json` lists the matching baseline line with the value `null` (intentionally removed from the learner UI); `scripts/content-check.mjs` accepts only those.

| Where | Exact placeholder text | What is needed |
|---|---|---|
| A01 "Lab task" card (`labTask.todo` in `lab/a01.tsx`). The "Actual lab task" half (its heading `Actual lab task` / `Asal lab ka kaam` and the placeholder) is not rendered; the "What we have done" half still is | `TODO(content): the original lab task for A01 is not in the repo (L1/ only holds system_map.png and test_tone_440hz.wav). Paste the task text.` | The original A01 lab task text, in English and Roman Urdu, as `labTask.task` in `lab/a01.tsx`. |
