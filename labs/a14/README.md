# UDP, loss, jitter, latency

Workbook pp. 31, 32; Session 23.

## Course task

Compute jitter from your A07 timestamps with the RFC 3550 formula.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python buffer_sim.py
```

```powershell
uv run python jitter_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

seq 425: D = +120 units (+15.0 ms) -> J = 7.5 units (0.94 ms)
seq 426: D = -120 units (-15.0 ms) -> J = 14.5 units (1.82 ms)
final jitter: 12.0 timestamp units = 1.50 ms

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).
