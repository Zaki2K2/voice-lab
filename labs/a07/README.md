# RTP: audio as packets

Workbook pp. 12, 13; Session 14.

## Course task

Load a capture with scapy, print sequence gaps and timestamp steps ≠ 160.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python rtp_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

payload type: 0 | SSRC: 0x1a2b3c4d | packets: 29
seq gap: 412 -> 414 (1 missing)
timestamp step 320 at seq 414 (marker=0)        <- the lost packet
timestamp step 4160 at seq 420 (marker=1)       <- silence, not loss
seq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)
seq 426: arrived 5 ms after previous, expected 20    <- the next one 'catches up'
expected 30, received 29, lost 1

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).
