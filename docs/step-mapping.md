# Step mapping (DRAFT, before -> after)

Grounded in `lab/a02.tsx`, `a03.tsx`, `a04.tsx` as of commit 53a08e0. A01, A05, A06 keep their steps. In every lab, today's `Remember` and `Quiz` steps become one Finish page (Remember -> Quiz -> Done), so the step count is content steps + 1 (A02: 8 -> 5, A03: 7 -> 5, A04: 8 -> 6).

## Where each old block goes (all labs)
| Old block | New place |
|---|---|
| `Head.what` ("What we are doing") | Goal (visible, under the step title). If it has more than 2 sentences: first sentence = Goal, the rest stays word for word in "Why does this matter?" (content format: `what: { goal, rest }`). |
| `Head.why`, `Head.analogy` | collapsed "Why does this matter?" (why first, then analogy). |
| `<Term>` | first item of collapsed "Word help"; the glossary terms of the step follow it. |
| activity (sliders, Plot, SpecPlot, Metric, Table, Play) | visible on open, no "Do it" button. Slow work gets a Run button; `Play` stays a play button. |
| `<See>` | visible "What you see" line directly under the block it describes (several per step allowed; text unchanged, still dynamic). |
| `<Formula>` | the one marked `primary` is large and visible; the others go in the "More formulas" expander. |
| `Warn` / `Good` / `Bad` | visible, next to the block they judge. |
| `Plot` | gets a new one-line description (NEW(text), EN+UR). |

Merged steps: parts are stacked in old order, each part keeps its own sliders and keys (`v_a02_fs1`, `v_a02_fs2`, ...), so saved slider values survive. One Goal per step; each part's why/analogy/Term stay in the collapsed sections under a small part heading (old step title).

## A02: 6 -> 4 content steps
| Old | New step | Notes |
|---|---|---|
| S1 What is a sample? | **N1 Sample and Nyquist** (part `sample`) | Head.what has 4 sentences. Goal for N1 = S2's `what` (2 sentences, see S2). S1's `what` (all 4 sentences, unchanged), `why`, `analogy` -> "Why does this matter?". Term "Sample rate (fs)" -> Word help. fs slider + Plot + Formula (`fs = ... one dot every ...`, primary for this part) + See -> visible. |
| S2 Nyquist: the speed limit | **N1** (part `nyquist`) | `what` (2 sentences) = Goal. `why` -> Why. Term "Frequency (f)" -> Word help. fs + f sliders, Nyquist Formula, Plot, Warn/Good, See -> visible. |
| S3 Make and play a 5000 Hz tone | **N2 Make and play a 5000 Hz tone** | Unchanged as a step. `what` (1 sentence) = Goal; `why` -> Why. Play, time Plot, See, SpecPlot, See -> visible. |
| S4 Keep every N-th sample (naive) | **N3 Naive vs filtered** (part `naive`) | `what` sentence 1 ("We throw samples away ...") = Goal; sentence 2 ("No filter. ...") stays in Why. `why`, `analogy` -> Why. Term "Alias" -> Word help. N slider, Play, SpecPlot, both alias Formulas, See -> visible; the `new fs` Formula is primary, alias formula in expander. |
| S5 The filtered way | **N3** (part `filtered`) | `what` + `why` -> Why (under the part heading). Play, SpecPlot, `level at 3000 Hz` Formula, See -> visible directly after the naive part. |
| S6 Side by side and the alias formula, first half | **N3** (part `side-by-side`) | Cols (two SpecPlot + Play), Table, `difference` Formula, See (dB explanation) -> visible. Its `what`/`why` are shown whole in N4 (below). |
| S6 second half ("Try the alias formula": h5, two sliders, k/alias Formula, Warn/Good, See) | **N4 The alias formula** | `Head.what` of S6 ("We put the naive and the filtered result side by side, then play with the alias formula yourself.") is one sentence and cannot be split without rewriting, so it is N4's Goal as is; `why` -> Why. Formula (`k = round...`, `alias = ...`) is primary and large. |

A02 after: N1 Sample and Nyquist, N2 Make and play, N3 Naive vs filtered, N4 The alias formula, Finish. S1 and S2 order, S3, S4, S5, S6 order unchanged, so nothing is reordered.

## A03: 5 -> 4 content steps (merge S3 + S4)
Idea: S3 computes data size from the four header numbers; S4 compares that data size ("from the formula") with the real file size. One idea: predict the size, then check it. S2 + S4 would put S4 before S3's formula, so it is not used.
| Old | New step | Notes |
|---|---|---|
| S1 Sound is a list of numbers | **N1** (same) | `what` 2 sentences = Goal; why -> Why; Term "PCM" -> Word help; FileNote, slider, Table, stem Plot, See -> visible. |
| S2 The WAV header | **N2** (same) | Goal = `what` (2 sentences); Metrics, the four-item `<ul>`, See -> visible. |
| S3 Duration, bytes per 20 ms, data size | **N3 Predict the sizes and check the file** (part `formulas`) | `Head` is inside S3 (not DoIt-wrapped): same mapping. `what` (1 sentence) = N3's Goal. Term "Frame (audio)" -> Word help. The four formula + See pairs (duration, samples in 20 ms, bytes in 20 ms, data size) are all shown at once: "Show the next formula" and the "Press the button to see the first formula." box are a gate, not slow work, so both go (like "Do it"; baseline lines for them are documented chrome). `data size` is the primary formula; the other three go in the expander with their See lines. |
| S4 Compare with the real file size | **N3** (part `compare`) | `what` (2 sentences) and `why` -> Why under the part heading. FileNote, `file size / data size / header` Formula, Good/Warn, h5 + chunk Table, caption, See -> visible below the formulas. |
| S5 Play with rate, channels and bits | **N4** | `what` = Goal; why + analogy -> Why; three option sliders, two Formulas (first primary, second in expander), See -> visible. |

A03 after: N1 numbers, N2 header, N3 sizes (predict + check), N4 play with rate/channels/bits, Finish.

## A04: 6 -> 5 content steps (merge S3 + S4)
Idea: encode one sample, then decode the same byte back. S4 already reads S3's slider (`v_a04_sample`).
| Old | New step | Notes |
|---|---|---|
| S1 Why only 8 bits? | **N1** (same) | `what` (2 sentences) = Goal; why + analogy -> Why; slider, Metrics, Formula, See -> visible. |
| S2 The mu-law curve | **N2** (same) | `what` (2 sentences) = Goal; why + analogy -> Why; Term "mu (µ)" -> Word help; slider, Plot, Formula (primary), See -> visible. |
| S3 Encode one sample | **N3 Encode and decode one sample** (part `encode`) | `what` (2 sentences) = Goal; why -> Why; Term "Sign, exponent, mantissa" -> Word help; slider, the 7-line encode Formula (primary), three Metrics, See -> visible. |
| S4 Decode it back | **N3** (part `decode`) | `what`/`why` -> Why under the part heading. Decode Formula (4 lines + error) and See -> visible below the encode part. The caption "We use the sample from the last step: ${v}. (Go Back to change it.)" is wrong once the steps are merged ("last step", "Back"). Needs one NEW(text) replacement (e.g. "We use the sample chosen above: ${v}."), registered in docs/new-text.md; the original line is listed there as replaced, with the reason. |
| S5 Compare with the G.711 reference | **N4** | `what` (1 sentence) = Goal; why -> Why; Formula, Good/Bad, Plot, See -> visible. |
| S6 Listen: original vs round trip | **N5** | `what` = Goal; why -> Why; the "I cannot find voice_8k" Warn + go-to-My-voice link stay visible; two Play, Formula, Plot, See -> visible. |

A04 after: N1 why 8 bits, N2 curve, N3 encode and decode, N4 compare 256 bytes, N5 listen, Finish.

## Unchanged labs
A01 (4 content steps), A05 (5), A06 (5): same steps; only the generic changes (no Do it, Goal / Why / Word help layout, Finish page). Their `Remember` + `Quiz` also fold into Finish.

## Side effects of merging (for the builder)
- `COURSE` step counts: A02 8 -> 5, A03 7 -> 5, A04 8 -> 6 (derive from content).
- Saved progress (`<LAB>_step`, `prog_<LAB>.visited`) uses old indexes: `lib/migrate.ts` v3 maps them (A02 old 0..7 -> new 0,0,1,2,2,3,4,4. A03 old 0..6 -> 0,1,2,2,3,4,4. A04 old 0..7 -> 0,1,2,2,3,4,5,5; `visited` is mapped the same way and de-duplicated), drops `done_*` flags, keeps `v_*` and `quizv2_*`.
- Quiz questions, Remember points, labTask text: unchanged.
- The test crawler used `data-doit`; it must be rewritten for steps without Do it (content check is lesson-level from phase 3, decisions.md item 20).
