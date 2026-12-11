# µ-law and A-law

Workbook pp. 8; Session 11.

## Course task

Write the encoder/decoder, round-trip a WAV, compare with ffmpeg pcm_mulaw.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python measure_decoder.py
```

```powershell
uv run python mulaw.py
```

```powershell
uv run python workbook_commands.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Check
Result
Decoder vs ffmpeg, all 256 bytes
Identical ✔
Encoder vs ffmpeg on a 3 s test file
(24,000 samples)
99.26% identical; 177 bytes differ, every one by
exactly 1 step ✔ (allowed)
Silence
encode(0) = 0xFF; A-law silence from ffmpeg = 0xD5
✔
Step sizes
smallest 8, largest 1,024 ✔
Decoder range
−32,124 … +32,124
Levels inside ±1%
57 (µ-law) vs 3 (plain 8-bit) ✔
Curve
1% → 22.8%, 10% → 59.1% ✔
Mis-decode maths
80,000 bytes → 40,000 samples → 5.0 s ✔

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

`mulaw.py` is exact code from the user-supplied Master cheatsheet p.127, a supporting source rather than workbook code.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).
