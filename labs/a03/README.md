# Quantisation, PCM, frame maths

Workbook pp. 7; Session 10.

## Course task

Read a WAV header; compute duration and bytes per 20 ms; check against file size.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python wav_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

rate: 8000 channels: 1 sample width: 2 frames: 16000
bytes per second: 16000
duration (s): 2.0
bytes per 20 ms: 320
data bytes: 32000 + 44 header = 32044 | real file size: 32044
1000 -> E8 03 | -2 -> FE FF

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).
