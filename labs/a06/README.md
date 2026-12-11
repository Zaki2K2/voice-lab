# Resampling

Workbook pp. 11; Session 13.

## Course task

Make both mislabel bugs on purpose, measure them, fix both.

## Run locally

From this folder:

```powershell
uv run python measure_files.py
```

```powershell
uv run python resample_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

File
Label
Samples
Duration
Main tone
Original
8,000 Hz
16,000
2.00 s
440 Hz
Bug 1 (8k labelled 16k)
16,000 Hz
16,000
1.00 s
880 Hz (octave up)
Bug 2 (16k labelled 8k)
8,000 Hz
32,000
4.00 s
220 Hz (octave down)
Fix 1 (correct label)
8,000 Hz
16,000
2.00 s
440 Hz
Fix 2 (correct resample)
16,000 Hz
32,000
2.00 s
440 Hz

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
