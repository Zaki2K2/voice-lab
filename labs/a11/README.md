# SIP failures, codes and ports

Workbook pp. 24, 25, 26; Session 20.

## Course task

Draw the busy and cancelled ladders with every ACK and both CANCEL responses.

## Run locally

From this folder:

```powershell
uv run python sip_codes_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

100 Trying: provisional (not final, more coming)
183 Session Progress: provisional (not final, more coming)
200 OK: success (final)
407 Proxy Authentication Required: client error (final)
486 Busy Here: client error (final)
487 Request Terminated: client error (final)
488 Not Acceptable Here: client error (final)
603 Decline: global failure (final)
Proxy-Authorization: Digest username="alice", realm="sip.example.com",
  nonce="84a4cc6f3082121f32b42a2187831a9e", uri="sip:bob@example.com", response="917a4fa131f0e
e5e9cadea6b7d01b7b0"
password appears in header: False

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
