# SDP offer/answer, hold, DTMF

Workbook pp. 27, 28; Session 21.

## Course task

Three offer/answer puzzles: answer m= line + direction, or the SIP code.

## Run locally

From this folder:

```powershell
uv run python sdp_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Lesson:   m=audio 30000 RTP/AVP 0 101  a=sendrecv  (codec PCMU)
Mismatch: 488 Not Acceptable Here
Puzzle 1: m=audio 30000 RTP/AVP 8 0 101  a=sendrecv  (codec PCMA)
Puzzle 2: m=audio 30000 RTP/AVP 9 0  a=sendrecv  (codec G722)
Puzzle 3: m=audio 30000 RTP/AVP 0 8 101  a=recvonly  (codec PCMU)
key 5 -> event 5
05 0a 00 a0 E=0 duration=160 samples (20 ms)
05 0a 01 40 E=0 duration=320 samples (40 ms)
05 0a 01 e0 E=0 duration=480 samples (60 ms)
05 8a 02 80 E=1 duration=640 samples (80 ms)
05 8a 02 80 E=1 duration=640 samples (80 ms)
05 8a 02 80 E=1 duration=640 samples (80 ms)

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
