# NAT, STUN, TURN, ICE

Workbook pp. 33, 34, 35; Session 24.

## Course task

M4 prompts: candidate order + prefs, NAT that forces TURN, one-way audio in 2 sentences.

## Run locally

From this folder:

```powershell
uv run python ice_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Candidates, best first:
  a=candidate:1 1 UDP 2130706431 192.168.1.20 40000 typ host
  a=candidate:1 1 UDP 1694498815 203.0.113.5 61000 typ srflx
  a=candidate:1 1 UDP 16777215 198.51.100.7 50000 typ relay
 
Far side sends to Maya's STUN (srflx) address during ICE checks:
  full cone  -> works
  restricted -> works
  symmetric  -> dropped -> needs TURN relay

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
