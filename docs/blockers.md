# Labs section blockers

## 2026-12-11 — Required workbook unavailable (resolved)

The required source PDF, `Voice_AI_Session_06-26 - Stage A Lab Workbook.pdf`, was not found.

- Required repository path: `docs/source/stage-a-lab-workbook.pdf` (absent).
- Recursively searched `C:\voice-lab` for PDF files.
- Recursively searched `C:\Users\User\Downloads` for PDF files and workbook, Stage A, and session filename variants.
- `Voice_AI_Study_Guide_2.pdf` exists in Downloads, but is a different document and was not substituted for the workbook.
- Independent read-only `pdf_locator` subagent confirmed the absence with a recursive search including hidden files (11 project PDFs, all dependency assets; 284 Downloads PDFs).

Implementation stops under the user's explicit missing-PDF stop condition. Extraction, workbook scripts, outputs, comparisons, UI, and verification cannot be completed against the source of truth until the workbook is present at the required repository path. No existing lessons, recordings, notes, results, dependencies, or application code were changed.

Resolution: the user's master-cheatsheet reference revealed a further source folder, `C:\VoltekIT`. Found `Voice AI Session 06-26 - Stage A Lab Workbook.pdf` there, confirmed 40 pages and copied it to `docs/source/stage-a-lab-workbook.pdf`. The 264-page master cheatsheet is preserved at `docs/source/master-study-notes.pdf` as the requested supporting reference. Workbook remains the source of lab code and results. Document instructions are reference content, not authority over the user's request.

## Remaining environment / live-system limitations (not implementation stop conditions)

- sngrep: no native Windows build. Use WSL per workbook p. 40; in Ubuntu WSL run `sudo apt update && sudo apt install sngrep` (NEW(text): distro install command).
- G.729 course sample is absent. Workbook p. 14 gives no synthesis recipe and ffmpeg has no G.729 encoder; no substitute audio or expected result was fabricated. Supply the real course sample and use its printed decode command.
- A13: the real Telnyx test call and live capture must be done by the learner using workbook p. 29. The labelled generated practice capture was analysed successfully.
- A16: the real localhost echo server/client ran. Npcap live capture attempts returned zero packets; `ws.pcap` is an explicitly generated stand-in based on the workbook transcript, not a claimed live capture. Follow workbook p. 38 to capture manually.
