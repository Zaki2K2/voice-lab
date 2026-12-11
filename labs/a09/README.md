# SIP: the call ladder

Workbook pp. 16, 17, 18; Session 16.

## Course task

Draw the full ladder and the 183 version; mark where RTP starts.

## Run locally

From this folder:

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Caller side
carrier's edge server
Callee
your SIP endpoint
time
INVITE
SDP offer
"I'd like to start a call"
100 Trying
got it; stop resending (UDP)
180 Ringing
caller plays LOCAL ringing
♪ local ringing tone
200 OK
SDP answer
picked up: FINAL answer
ACK
confirms the 200 OK
RTP starts here →
THE CONVERSATION (RTP)
⇄ RTP both ways, 50 packets/s each, outside SIP
BYE
either side can hang up
200 OK
both stop sending RTP
7 SIP messages
around 1 audio stream
(INVITE→200→ACK = 3-way)
Answer key: the full ladder.
Answer key: the 183 (early media) ladder.
Caller side
carrier's edge server
Callee
your SIP endpoint
time
INVITE
SDP offer
100 Trying
183 Session Progress
SDP answer (early)
answer arrives EARLY
RTP may start here →
EARLY MEDIA window
caller stops local ringing and LISTENS
if callee sends nothing → DEAD AIR (the 6 s)
good: real ringtone / announcement as RTP
200 OK
final answer
ACK
THE CONVERSATION (RTP)
… BYE / 200 OK as before
Answer key: the 183 (early media) ladder.

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
