# Labs language review

New Labs controls, status, filters, progress, editor actions, output tabs, answer reveals and activity labels use `useT` with English and Roman Urdu.

Intentionally English source material: workbook titles, tasks, code, commands, tools, script filenames, explanations, citations, answers, SVG answer-key labels, original console output and numeric-comparison evidence. No source translation was supplied. These appear with `lang="en"` where prose is rendered, and remain unchanged in Roman Urdu mode as the owner requested.

Untranslated technical details for review: API validation/error strings, Python exception traces, captured artifact descriptions and machine-generated difference explanations. These are implementation/execution details rather than UI navigation labels. Monaco's built-in interface and diagnostic messages use its English locale; surrounding controls are bilingual.

Roman Urdu UI wording was drafted during this implementation and should be reviewed by the owner. Existing translations were preserved.
