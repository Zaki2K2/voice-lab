# SIP headers line by line

Workbook pp. 19, 20, 21, 22; Session 18.

## Course task

Annotate a fresh INVITE: one sentence per header.

## Run locally

From this folder:

```powershell
uv run python sip_headers_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Request line: INVITE sip:+15555550123@pbx.example.com SIP/2.0
Via            | path so far; responses retrace it. branch = this transaction
Max-Forwards   | hops left; at 0 -> 483 Too Many Hops (loop guard)
From           | logical caller; its tag = caller's half of the dialog
To             | logical callee; no tag yet - callee adds it in 180/200
Call-ID        | one unique string for the whole call
CSeq           | order of requests; matches each response to its request
Contact        | direct address for later requests in this call (e.g. BYE)
Content-Type   | what the body is (here an SDP offer)
Content-Length | body size in bytes; marks message end over TCP
branch has magic cookie: True
Content-Length ok: True
To tag in INVITE: None
BYE with To from INVITE -> 481 Call/Transaction Does Not Exist
BYE with To from 200 OK -> 200 OK

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
