# The system map

Workbook pp. 4; Session 7.

## Course task

Redraw the map from memory: every hop, the format on each arrow, the video that teaches it.

## Run locally

From this folder:

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Microphone
caller's phone
1
ADC
8,000 samples/s
2
Codec
µ-law, 1 byte
3
RTP packets
20 ms chunks
4
Telnyx
phone provider
5
WebSocket
Telnyx → server
6
Your server
µ-law → PCM16
7
STT
speech → text
8
LLM
text → tokens
9
TTS
tokens → audio
10
analog voltage
samples (numbers)
µ-law bytes
RTP over carrier
base64 in JSON
16-bit PCM
PCM stream
text "Tuesday"
tokens
Caller says "Tuesday"
ROAD BACK: TTS audio → µ-law → 20 ms chunks at real-time pace → Telnyx → caller
(Real-time playback pacing)
Hops 1–3: sound → bytes        Hops 4–6: network        Hops 7–10: your code + AI
Answer key: the system map (from Session 07).

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
