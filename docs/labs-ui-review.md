# Labs UI review

Independent review of root's Labs UI by the general-purpose `pdf_extractor` agent, applying `.claude/agents/visual-qa.md`, `beginner-critic.md`, and `a11y-reviewer.md`. This review excludes the workbook content extracted by this reviewer. No application source was edited by the reviewer.

## Iteration 1

Target: development app `http://localhost:3200`. Evidence: `docs/screenshots/labs/review/1/`, plus selected root matrix screenshots in `docs/screenshots/labs/ui/1/`.

### Findings

1. **Major — solution visibility (fixed during review; final recapture pending).** A12 initially exposed solved puzzles through the always-visible knowledge and saved-comparison panels even while the puzzle answer buttons remained unrevealed. A15 similarly exposed the fact card. Root added explicit reveals for knowledge, fact card, saved comparisons, and labelled source pages. Duplicate generic A12 puzzle answers were removed. Evidence before comparison fix: `review/1/a12-390-en-light.jpg`, `review/1/a12-390-ur-dark.jpg`. Source: `features/workbook/page.tsx:36`, `features/workbook/page.tsx:48`, `features/workbook/special.tsx:20`.

2. **Major — Monaco dark comment contrast (fix in progress).** Axe reports default editor comments `#608b4e` on `#1e1e1e` at 4.2:1, below 4.5:1. Seen on A15 at 390 px Roman Urdu dark and 1440 px Roman Urdu dark. Root is replacing the default editor palette with accessible design-system colors. Full node targets and ratios: `review/1/review.json`.

3. **Major — invalid custom Monaco token color (fix in progress).** The subsequent custom-theme change passes shorthand `fff` to Monaco, which rejects it with `Illegal value for token color: fff`. Expand CSS shorthand hexadecimal colors before configuring token rules. Stack: `review/1/focused.json`; source `features/workbook/runner-editor.tsx`.

4. **Minor — long mobile reading path.** At 390 px the runner follows all reading and activity sections. A12 requires substantial scrolling to get from its puzzle cards to `Run`. A link from the puzzle section to the runner would make the next action easier to find. The existing stacked layout is usable and does not overflow. Evidence: `review/1/a12-390-en-light.jpg`.

5. **Minor — diagram labels become small in the desktop half column.** A01's 600-unit SVG fits a roughly 450 px column, reducing its 14-unit text to around 10–11 px. A09 at the wider 1024 px stacked layout is easier to read. Consider an enlarge action while preserving the accessible SVG descriptions. Evidence: `review/1/a01-1440-en-light.jpg`, `review/1/a09-1024-en-dark.jpg`.

6. **Major — AMD Monaco language-contribution error (fix in progress).** Isolated A05 load captures `Property description must be an object: undefined` at `defineProperty`, then `vs/language/css/monaco.contribution.js:1:133` and the AMD loader. The editor remains in `Loading…`. This is reproducible independently of HMR and was sent to root/runner-engineer. Full stack: `review/1/a05-error-stack.json`; screenshot `review/1/a05-error-stack.jpg` (viewed). The engineer is switching to the Python-only ESM editor build.

### Checks performed

- Thirteen selected route/viewport/language/theme combinations rendered: 390 EN light (A12, A13, A17), 390 UR dark (A12, A15), 1024 EN dark (A02, A09), 1024 UR light (overview, A10), 1440 EN light (A01, A09, A11), 1440 UR dark (A15).
- No page-level horizontal overflow in those 13 combinations.
- Axe: only serious findings were the two default-Monaco dark-comment contrast cases noted above; other sampled combinations had zero reported violations.
- A10 Max-Forwards header opens its annotation with Enter.
- A12 written answer survives reload.
- A17 word counter updates from typing.
- A12 keyboard-reveal assertion in `review.json` is a **reviewer locator error**, not a product failure: the answer and explanation share a span, and the original exact-text locator did not match that combined text. The accessibility snapshot showed the answer visible after Enter. A scoped focused check is being run.
- Initial dev runs also recorded `Property description must be an object: undefined`. Isolated capture attributed this to Monaco's unrelated CSS-language AMD contribution (finding 6).

### Screenshots actually viewed

Root matrix: `overview-1440-en-light.jpg`, `a02-1440-en-dark.jpg`, `a12-1440-en-light.jpg`, `a17-1440-en-light.jpg`.

Reviewer captures: `a12-390-en-light.jpg`, `a13-390-en-light.jpg`, `a17-390-en-light.jpg`, `a12-390-ur-dark.jpg`, `overview-1024-ur-light.jpg`, `a01-1440-en-light.jpg`, `a09-1024-en-dark.jpg`, `a11-1440-en-light.jpg`, `a15-390-ur-dark.jpg`, `a02-1024-en-dark.jpg`.

The A01, A09 and A11 captures contain the revealed system map, normal and early-media ladders, and busy and cancelled ladders: all five SVG diagrams were visually inspected. Direct SVG crops and the live runner are being captured separately after the editor theme fix. No claim is made that unviewed screenshots passed visual inspection.

## Iteration 2 — fixes verified

Evidence: `docs/screenshots/labs/review/2/fixes.json` and `focused.json`.

**Exit: zero blockers and zero majors in the independently reviewed UI scope.** Findings 1, 2, 3 and 6 are resolved. The engineer replaced the AMD bundle with Python-only ESM and expanded hexadecimal CSS tokens for Monaco's custom accessible palette. This review does not replace root's full build, test, content and security checks.

- Fresh isolated A05 load: no page errors.
- A12 at 390 EN light: knowledge and comparison panels stay hidden until explicit reveal. The four puzzle answers start hidden. Enter reveals a selected answer; Hide answers hides it again.
- A15 at 390 UR dark and 1440 UR dark: fact card and knowledge remain hidden; editor loaded successfully; axe reports zero violations.
- A02 at 1440 EN dark: editor loaded successfully; axe reports zero violations.
- All four final samples have no page-level horizontal overflow and no page errors.
- A12 local code executed successfully through the browser Run button and produced the SDP/DTMF output. The live screenshot was opened and inspected.
- All five answer diagrams were captured directly, opened and inspected. They render as SVG with readable flow labels at desktop size; the small-label minor remains.

Final screenshots **actually viewed**: `review/2/a12-390-en-light.jpg`, `review/2/a15-390-ur-dark.jpg`, `review/2/a02-1440-en-dark.jpg`, `review/2/a15-1440-ur-dark.jpg`, `review/2/a12-runner-live.png`, `review/2/a01-diagram-1.png`, `review/2/a09-diagram-1.png`, `review/2/a09-diagram-2.png`, `review/2/a11-diagram-1.png`, `review/2/a11-diagram-2.png`.

Remaining minors: finding 4 (long mobile reading path before runner) and finding 5 (small diagram labels in desktop half columns). No application source was edited by this reviewer.
