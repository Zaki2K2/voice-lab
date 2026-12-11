# Labs implementation

Branch: `labs-section`. Existing lessons, progress keys, glossary, recordings and L1–L9 remain intact.

Source of truth: `docs/source/stage-a-lab-workbook.pdf` (40 pages). Supporting reference required by owner: `docs/source/master-study-notes.pdf` (264 pages). Figures on workbook pages 6, 10, 13 and 15 rendered and inspected by root. PDF text extracted with PyMuPDF; only PDF line-wrap repairs permitted to workbook code.

Phases: (1) Extract 19 labs and source citations; (2) Local streaming runner, editor and browser fallback; (3) Run scripts and label stand-ins; (4) UI and special activities; (5) progress, translations, accessibility and responsive polish.

Independent work runs through pdf_extractor, runner_engineer and lab_runner general-purpose subagents with role definitions in `.claude/agents/`; root serves as ux-builder after the content contract exists. Review agents do not review their own implementation. Phase commits stage only completed phase files. No force push, no secrets, no `.env`.

Review cycle: PLAN → BUILD → VERIFY → independent CRITIQUE → FIX → repeat VERIFY; exit with zero blockers/majors or log remaining issues after five iterations. Verify build, lint, typecheck, unit and browser tests, axe, and inspected screenshots at 1440/1024/390 in both languages and themes.
