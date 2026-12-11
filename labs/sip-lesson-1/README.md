# SIP Lesson 1 (Technical Venture)

Workbook pp. 23; Session 19.

## Course task

My addition: retransmission timers (7 vs 11 sends in 32 s).

## Run locally

From this folder:

```powershell
uv run python sip_retransmit_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

INVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s
non-INVITE (e.g. CANCEL): 11 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 11.5, 15.5, 19.5, 23.5, 27.5, 
31.5] s, gives up at 32 s
C0A800D2 -> 192.168.0.210

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
