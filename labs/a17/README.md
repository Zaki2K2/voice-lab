# WebRTC vs WebSocket

Workbook pp. 39; Session 26.

## Course task

Answer "why not WebRTC?" in under 150 words.

## Run locally

From this folder:

```powershell
uv run python a17_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

raw audio: 160 B, base64: 216 B (+35%), JSON message: 260 B
per second (50 msgs): raw 64 kbps, as JSON text 104.0 kbps
answer words: 127 (limit 150)

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
