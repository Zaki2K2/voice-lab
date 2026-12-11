# Loudness: dBFS, RMS, clipping

Workbook pp. 9, 10; Session 12.

## Course task

dBFS of every 20 ms, plot, mark speech/silence, count full-scale samples.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python loudness_lab.py
```

```powershell
uv run python measure_recording.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Section
Typical RMS per 20
ms
Max peak
Samples at full scale
Silence (quiet room)
−66 dBFS
≈ −54
0
Clear talker (−19 overall)
−24 (median frame)
≈ −6
0
Quiet talker (−35 overall)
−40 (median frame)
≈ −22
0
Clipped talker
−23.5 (looks normal!)
0.0
676 (132 runs of ≥ 3)

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).
