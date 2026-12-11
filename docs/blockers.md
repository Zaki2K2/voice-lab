# Labs section blockers

## 2026-12-11 — Required workbook unavailable

The required source PDF, `Voice_AI_Session_06-26 - Stage A Lab Workbook.pdf`, was not found.

- Required repository path: `docs/source/stage-a-lab-workbook.pdf` (absent).
- Recursively searched `C:\voice-lab` for PDF files.
- Recursively searched `C:\Users\User\Downloads` for PDF files and workbook, Stage A, and session filename variants.
- `Voice_AI_Study_Guide_2.pdf` exists in Downloads, but is a different document and was not substituted for the workbook.
- Independent read-only `pdf_locator` subagent confirmed the absence with a recursive search including hidden files (11 project PDFs, all dependency assets; 284 Downloads PDFs).

Implementation stops under the user's explicit missing-PDF stop condition. Extraction, workbook scripts, outputs, comparisons, UI, and verification cannot be completed against the source of truth until the workbook is present at the required repository path. No existing lessons, recordings, notes, results, dependencies, or application code were changed.
