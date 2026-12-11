# Independent Labs content review

Reviewer: general-purpose `content_guardian`, following `.claude/agents/content-guardian.md`; implementation owned by other agents. Reviewed source/data and UI code, not rendered screenshots. Application-wide build/crawl and visual review remain separate verification steps.

## Iteration 1 — 2026-12-11

Source: 40-page workbook at `docs/source/stage-a-lab-workbook.pdf`, its extracted text, and the 264-page master cheatsheet supplied by the owner. Read the content generator, extracted content data, script extraction algorithm, manifest, representative script/generator files, execution evidence, and `features/workbook/page.tsx`.

### Findings

1. **Major — answer-key reveal bypass.** `features/workbook/page.tsx` defaults the Output section to the Workbook result tab and immediately displays `lab.workbookOutput`. For A01 and A09 this field contains the full map/ladder answer keys, so dedicated reveal buttons do not actually keep answers hidden. Gate drawing answer-key output behind explicit reveal controls as well. Treat opening raw source pages containing answers as an explicit reveal and persist that action.
2. **Major — drawing activity mislabelled as captured output.** A01/A09 evidence contains a generated explanatory string and no code execution, but `page.tsx` labels any evidence as captured on this machine during this job. For no-code drawing activities display an explicit non-execution state without the captured-output claim.
3. **Major pending synchronization — helper editor source drift.** A04 and A08 `workbook_commands.py` helpers changed during implementation after extraction into `content/workbook/labs.ts` (repeat-run `-y` addition). Regenerate content after helper stabilization; all editor source must match the actual files/evidence. Original workbook scripts were not implicated in this check.
4. **Minor — A04 source availability can be improved.** The owner-required master cheatsheet actually contains the tested `mulaw.py` implementation on PDF page 127 (Session 11 local page 5). Current A04 execution says handwritten encoder/decoder source is unavailable because it is not printed in the workbook. Add it as a clearly attributed master-cheatsheet supplement if the newer source authorization is used; do not attribute it to workbook p. 8 or call it invented implementation.
5. **Minor — Optional SIP steps include expected results rather than implementation actions.** The second and third checklist items repeat send-times/IP outputs. Source-cited implementation actions derived from that script would make the checklist clearer without changing answers.

### Checks completed

- Exactly 19 lab entries, number/order and session associations match workbook index p. 2.
- Each lab has 3–6 knowledge points and all knowledge/steps/why points carry valid workbook page citations.
- Checked cited prose against its page text; non-verbatim points are combinations of printed table labels/values, with no new numeric claims found in those points.
- Workbook-result fields retain printed PDF text. A10 joins output across pp. 21–22; A16 joins capture output on p. 36 and decoding output on p. 37. A13 uses its printed status because the workbook gives no numeric analysis output there.
- Exactly 16 workbook Python scripts identified from Courier text. Extraction repairs only wrapped continuations and records repairs in per-lab NOTES. The editor contains supplementary helpers with explicit `NEW(text)` provenance/notes.
- Independently opened rendered workbook pages 4 and 18 to compare map/ladder source data with figures. Review renders saved as `docs/source/review-page-4.png`, `review-page-18.png`; pages 25/26 also rendered for follow-up inspection.
- A07 stand-in generator plans 30 PCMU packets, removes sequence 413, pauses 500 ms before 420, sets the marker there, delays 425 by 15 ms and lets 426 catch up, matching workbook pp. 12/31.
- `git diff --name-only -- lab lib/audio.ts lib/state.tsx L1 … L9` was empty at review time. Existing lesson/DSP/progress content remains unchanged.

No invented educational facts found in the extracted workbook content reviewed. This is not final acceptance until the majors above are fixed and independently rechecked.

## Iteration 2 — source recheck

- Major 1 closed in source: the Workbook result output for drawing/question/writing activities now requires its own persisted `workbook-output` reveal action. Diagram/individual-answer reveals remain separate.
- Major 2 closed in source: `hasExecuted` excludes drawing labs, so A01/A09 now display the explicit no-code-run message instead of a machine-captured-output claim.
- Major 3 closed: comparison of every editor script string against its file under `labs/<code>/` found zero mismatches after regeneration (23 scripts at this recheck).
- A04 master source improvement completed: exact `mulaw.py` from master PDF p. 127 is included as an explicitly attributed supplement, with a measurement harness to compare it with ffmpeg. Its source is not attributed to the workbook.

No content blockers or majors remain from this review. Rendered screenshot/interaction verification is still required separately. Optional SIP checklist wording remains a minor usability issue; opening raw source pages containing answer keys should also persist a reveal action for complete progress tracking.
