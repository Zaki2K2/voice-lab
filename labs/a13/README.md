# Reading a real call in a capture

Workbook pp. 29, 30; Session 22.

## Course task

L1 checkpoint part 2: capture your own test call and annotate it.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python analyze.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Practice capture run ✔

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).

## Limitations

- Live Telnyx test call: Do this yourself using workbook p.29 steps. Practice capture analysis ran locally.
- Practice capture follows the user-supplied master cheatsheet pp.221–225. Workbook pp.29–30 prints the analysis code without a numeric result table, so no workbook numeric comparison is invented.
- Practice capture follows the user-supplied master cheatsheet pp.221–225. Workbook pp.29–30 prints the analysis code without a numeric result table, so no workbook numeric comparison is invented.
