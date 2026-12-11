# WebSocket handshake and framing

Workbook pp. 36, 37, 38; Session 25.

## Course task

websockets echo server + client, compression off; capture; find the 101; check masks.

## Run locally

From this folder:

```powershell
uv run python generate_raw.py
```

```powershell
uv run python generate_standin_capture.py
```

```powershell
uv run python generate_ws_capture.py
```

```powershell
uv run python analyze_standin.py
```

```powershell
uv run python decode.py
```

```powershell
uv run python ws_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

  1  54664 ->  8765  54664 → 8765 [SYN]
  2   8765 -> 54664  8765 → 54664 [SYN, ACK]
  3  54664 ->  8765  54664 → 8765 [ACK]
  4  54664 ->  8765  GET / HTTP/1.1 
  5   8765 -> 54664  8765 → 54664 [ACK]
  6   8765 -> 54664  HTTP/1.1 101 Switching Protocols 
  7  54664 ->  8765  54664 → 8765 [ACK]
  8  54664 ->  8765  WebSocket Text [FIN] [MASKED]
  9   8765 -> 54664  WebSocket Text [FIN] 
 10  54664 ->  8765  WebSocket Binary [FIN] [MASKED]
 11   8765 -> 54664  WebSocket Binary [FIN] 
 12  54664 ->  8765  WebSocket Ping [FIN] [MASKED]
 13  54664 ->  8765  WebSocket Connection Close [FIN] [MASKED]
 14   8765 -> 54664  8765 → 54664 [ACK]
 15   8765 -> 54664  WebSocket Pong [FIN] 
 16   8765 -> 54664  WebSocket Connection Close [FIN] 
 17   8765 -> 54664  8765 → 54664 [FIN, ACK]
 18  54664 ->  8765  54664 → 8765 [ACK]
 19  54664 ->  8765  54664 → 8765 [FIN, ACK]
 20   8765 -> 54664  8765 → 54664 [ACK]

RFC 6455 example: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
my capture      : PG/9ywJfV4CJo3OKjyUiLx8cQFw= (server sent PG/9ywJfV4CJo3OKjyUiLx8cQFw=)
frame 8: 818567a2c1c42fc7ada808 -> FIN=1 opcode=1 masked=1 key=67a2c1c4 payload=b'Hello'
frame 9: 810548656c6c6f -> FIN=1 opcode=1 masked=0 key=- payload=b'Hello'
frame 13: 88829d95196c9e7d -> FIN=1 opcode=8 masked=1 key=9d95196c payload=b'\x03\xe8'
frame 16: 880203e8 -> FIN=1 opcode=8 masked=0 key=- payload=b'\x03\xe8'
lesson's masking key: 37 fa 21 3d 37

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).

## Limitations

- generate_ws_capture.py: No HTTP/WebSocket packets captured: capture unavailable; echo script still ran.

- Live loopback capture returned 0 packets despite the echo exchange executing. ws.pcap is instead explicitly generated from the workbook 20-frame transcript; live packet timings/keys have not been verified.
- Live loopback capture returned 0 packets despite the echo exchange executing. ws.pcap is instead explicitly generated from the workbook 20-frame transcript; live packet timings/keys have not been verified.
