"""Rebuild source-backed workbook content (run with uv run --with pymupdf python)."""
import json
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parents[1]
doc = pymupdf.open(ROOT / "docs/source/stage-a-lab-workbook.pdf")
P = {i + 1: p.get_text().strip() for i, p in enumerate(doc)}

META = [
    ("setup", "Lab setup: uv, tools and secrets", 6, "setup", [3], ["uv", "Python 3.12", "numpy", "ffmpeg", "SoX", "tshark", "sngrep"]),
    ("a01", "The system map", 7, "drawing", [4], ["Pen and paper"]),
    ("a02", "Sampling and Nyquist", 9, "code", [5, 6], ["numpy", "matplotlib", "ffmpeg"]),
    ("a03", "Quantisation, PCM, frame maths", 10, "code", [7], ["Python wave"]),
    ("a04", "µ-law and A-law", 11, "code", [8], ["numpy", "ffmpeg"]),
    ("a05", "Loudness: dBFS, RMS, clipping", 12, "code", [9, 10], ["numpy", "matplotlib"]),
    ("a06", "Resampling", 13, "code", [11], ["numpy", "soxr"]),
    ("a07", "RTP: audio as packets", 14, "code", [12, 13], ["scapy"]),
    ("a08", "Codecs", 15, "code", [14, 15], ["ffmpeg"]),
    ("a09", "SIP: the call ladder", 16, "drawing", [16, 17, 18], ["Pen and paper"]),
    ("a10", "SIP headers line by line", 18, "code", [19, 20, 21, 22], ["Python (optional)"]),
    ("sip-lesson-1", "SIP Lesson 1 (Technical Venture)", 19, "code", [23], ["Python"]),
    ("a11", "SIP failures, codes and ports", 20, "code", [24, 25, 26], ["Pen and paper", "Python"]),
    ("a12", "SDP offer/answer, hold, DTMF", 21, "questions", [27, 28], ["Python (optional)"]),
    ("a13", "Reading a real call in a capture", 22, "capture", [29, 30], ["sngrep", "Wireshark/tshark", "softphone"]),
    ("a14", "UDP, loss, jitter, latency", 23, "code", [31, 32], ["scapy"]),
    ("a15", "NAT, STUN, TURN, ICE", 24, "questions", [33, 34, 35], ["Python (optional)"]),
    ("a16", "WebSocket handshake and framing", 25, "code", [36, 37, 38], ["websockets", "Wireshark/tshark"]),
    ("a17", "WebRTC vs WebSocket", 26, "writing", [39], []),
]

def group(code):
    if code == "setup": return "Setup"
    if code in [f"a{i:02}" for i in range(1, 7)]: return "Sound and audio A01–A06"
    if code in ["a07", "a08"]: return "Packets and codecs A07–A08"
    if code in ["a09", "a10", "sip-lesson-1", "a11", "a12"]: return "SIP and SDP A09–A12"
    if code in ["a13", "a14", "a15"]: return "Captures and networks A13–A15"
    return "Web transport A16–A17"

index = [{"code": c, "number": n, "name": name, "group": group(c), "session": s, "kind": k, "tools": tools}
         for n, (c, name, s, k, pages, tools) in enumerate(META, 1)]
(ROOT / "content/workbook/index.ts").write_text("// Lightweight navigation metadata, transcribed from workbook p. 2.\nexport const WORKBOOK_INDEX = " + json.dumps(index, ensure_ascii=False, indent=2) + " as const;\nexport const WORKBOOK_GROUPS = " + json.dumps(list(dict.fromkeys(x['group'] for x in index)), ensure_ascii=False) + " as const;\n", encoding="utf-8")

def cited(page, *texts): return [{"text": t, "page": page} for t in texts]

# Short passages transcribed from the PDF; page numbers remain attached to each point.
EXTRA = {}

EXTRA["setup"] = dict(
    why=cited(3, "Next video: The system map — follows one spoken word across every hop you're about to learn."),
    steps=cited(3, "Set up voice-lab (uv, Python 3.12, numpy).", "Pass all five tool checks (Python + numpy, ffmpeg, SoX, tshark, sngrep).", "Confirm that git check-ignore names your .env file."),
    knowledge=cited(3, "Set up voice-lab (uv, Python 3.12, numpy).", "Pass all five tool checks (Python + numpy, ffmpeg, SoX, tshark, sngrep).", "Confirm that git check-ignore names your .env file."),
    notes=cited(40, "sngrep: Linux/macOS or WSL only", "Wireshark installer (includes tshark, Npcap)")
)
EXTRA["a01"] = dict(
    why=cited(4, "Keep the drawing next to you for the rest of the course."),
    steps=cited(4, "Close the video and redraw the map from memory.", "Include every hop, the data format on each arrow, and the title of the video that teaches it.", "Check it against the card.", "Keep the drawing next to you for the rest of the course."),
    knowledge=cited(4, "Hops 1–3: sound → bytes", "Hops 4–6: network", "Hops 7–10: your code + AI", "ROAD BACK: TTS audio → µ-law → 20 ms chunks at real-time pace → Telnyx → caller (Real-time playback pacing)")
)
EXTRA["a02"] = dict(
    why=cited(5, 'Why every 6th sample: 48,000 ÷ 6 = 8,000. Dropping samples with no filter is exactly "sampling without an anti-alias filter".'),
    steps=cited(5, "generate a 5,000 Hz tone at 48 kHz", "bring it down to 8 kHz twice — once by keeping every 6th sample, once with ffmpeg's filtered resampler", "plot both spectra and find the 3,000 Hz alias in only one of them."),
    knowledge=cited(6, "Keep every 6th sample (no filter): 3,000 Hz", "Full-strength alias — same loudness as the original tone", "Essentially silence: the 5 kHz tone was removed before downsampling (~190 dB below the alias); only a tiny click at the very first samples", "5,000 Hz is above 8 kHz's Nyquist frequency (4,000 Hz), so the anti-alias filter removes it completely."),
    notes=cited(5, "Run it with uv run python sampling_lab.py inside your voice-lab project (Session 06), after uv add numpy matplotlib.")
)
EXTRA["a03"] = dict(
    why=cited(7, "Every number in the video checks out: 16,000 bytes/s, 320 bytes per 20 ms, and the file size equals data + 44-byte header."),
    steps=cited(7, "open a WAV with Python's wave module", "read its rate, channels, sample width and frame count", "compute its duration and bytes per 20 ms", "check both against the file's real size."),
    knowledge=cited(7, "bytes per second: 16000", "duration (s): 2.0", "bytes per 20 ms: 320", "data bytes: 32000 + 44 header = 32044 | real file size: 32044", "1000 -> E8 03 | -2 -> FE FF"),
    notes=cited(7, "No test file? Make one: sox -n -r 8000 -b 16 -c 1 test.wav synth 2 sine 440 (Session 06 tool), or with numpy as in my run.", "Note: if a WAV has extra chunks, the header is bigger than 44 bytes and the size check will differ by those extra bytes.")
)
EXTRA["a04"] = dict(
    why=cited(8, "Your decoder should match ffmpeg on all 256 bytes; a few encoded bytes may land one step apart, and G.711 allows that."),
    steps=cited(8, "write the encoder and decoder", "round-trip a WAV file", "compare your bytes with ffmpeg's pcm_mulaw encoder."),
    knowledge=cited(8, "Decoder vs ffmpeg, all 256 bytes: Identical ✔", "99.26% identical; 177 bytes differ, every one by exactly 1 step ✔ (allowed)", "encode(0) = 0xFF; A-law silence from ffmpeg = 0xD5 ✔", "Step sizes: smallest 8, largest 1,024 ✔", "Decoder range: −32,124 … +32,124", "Mis-decode maths: 80,000 bytes → 40,000 samples → 5.0 s ✔")
)
EXTRA["a05"] = dict(
    why=cited(10, "The clipped section's RMS looks like normal speech, but its peak keeps hitting 0 dBFS."),
    steps=cited(9, "compute the dBFS of every 20 ms of a test-call recording", "plot it", "mark speech and silence on the plot", "count how many samples hit full scale."),
    knowledge=cited(10, "Silence (quiet room): −66 dBFS", "Clear talker (−19 overall): −24 (median frame)", "Quiet talker (−35 overall): −40 (median frame)", "Clipped talker: −23.5 (looks normal!)", "676 (132 runs of ≥ 3)", "The median 20 ms frame is lower than the section's overall RMS because pauses between syllables pull it down."),
    notes=cited(9, "I don't have a Voltek test-call recording, so I built a synthetic 10 s call at 8 kHz: quiet room at −66 dBFS, a clear talker at −19, a quiet talker at −35, and a talker at a normal level whose loud bursts clip.") + cited(10, "If your recording is µ-law, decode it first with Session 11's decoder.")
)
EXTRA["a06"] = dict(
    why=cited(11, "Measure each duration, hear each pitch, then fix both with one correct resample and one correct label."),
    steps=cited(11, "take an 8 kHz recording", "read its raw samples as 16 kHz", "resample it to 16 kHz and label the result 8", "Measure each duration, hear each pitch", "fix both with one correct resample and one correct label."),
    knowledge=cited(11, "Bug 1 (8k labelled 16k): 1.00 s; 880 Hz (octave up)", "Bug 2 (16k labelled 8k): 4.00 s; 220 Hz (octave down)", "Fix 1 (correct label): 2.00 s; 440 Hz", "Fix 2 (correct resample): 2.00 s; 440 Hz", "Diagnosis check: bug 1 = 1 ÷ 2 = 0.5 (declared at twice the true rate); bug 2 = 4 ÷ 2 = 2 (declared at half)."),
    notes=cited(11, "Use your own 8 kHz recording instead of the tone if you have one; then listen to each file.")
)
EXTRA["a07"] = dict(
    why=cited(12, "seq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)"),
    steps=cited(12, "load the sample test-call capture with scapy", "decode its RTP packets", "print every gap in the sequence numbers and every timestamp step that isn't 160."),
    knowledge=cited(12, "seq gap: 412 -> 414 (1 missing)", "timestamp step 320 at seq 414 (marker=0)        <- the lost packet", "timestamp step 4160 at seq 420 (marker=1)       <- silence, not loss", "seq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)", "expected 30, received 29, lost 1"),
    notes=cited(12, "I don't have Voltek's sample capture, so I made a small one with scapy: 30 packets of PCMU, with 413 lost, a 500 ms pause (marker set after it) and one packet arriving 15 ms late.", "If your capture has other UDP traffic (e.g. SIP, RTCP), filter by the RTP port first.")
)
EXTRA["a08"] = dict(
    why=cited(14, "Compare the four file sizes and spectrograms and mark where each one's band stops."),
    steps=cited(14, "encode one clip as G.711, G.722 and Opus with ffmpeg", "decode the course sample", "Compare the four file sizes and spectrograms and mark where each one's band stops."),
    knowledge=cited(14, "G.711 µ-law: 40,000 B; 64 kbps ✔; 3.7 kHz", "G.722: 40,000 B; 64 kbps ✔; 7.6 kHz", "Same size as G.711, twice the band", "Opus 32 kbps: 23,090 B; ~32 kbps + Ogg overhead; 15.1 kHz", "Nearly full band at half the bits") + cited(15, 'Bright vertical blocks above 4 kHz are the "s"/"f" hiss: gone in G.711, partly kept by G.722, kept by Opus.'),
    notes=cited(14, "I don't have the course's G.729 sample, so that column is left for you.", "ffmpeg can't encode G.729, so decode the course sample.") + cited(15, "Note: ffmpeg's own tools report G.722's true 16,000 Hz rate. The 8,000 \"clock\" problem appears in RTP timestamps and SDP, not in this file.")
)
EXTRA["a09"] = dict(
    why=cited(16, "draw the full ladder from memory, then the 183 version, and mark exactly where RTP starts in each."),
    steps=cited(16, 'Take a blank page. Draw two vertical lines. Label left: Caller side (carrier edge); right: Callee (your SIP endpoint). Write "time ↓".', "Arrow 1 (→): INVITE, and write SDP offer under it.", 'Arrow 2 (←): 100 Trying. Note: "stop resending".', 'Arrow 3 (←): 180 Ringing. Note on the left: "local ringing tone".', "Arrow 4 (←): 200 OK, write SDP answer under it.", "Arrow 5 (→): ACK. Put a red dot: RTP STARTS here.", "Draw a shaded block: RTP both ways, 50 packets/s, outside SIP.", 'Arrow 6 (→): BYE. Arrow 7 (←): 200 OK. Note: "RTP stops".', "Add brackets: 3 transactions (INVITE…200, ACK, BYE…200) and 1 dialog (200 OK → BYE).", 'Second drawing: same start, but replace 180 with 183 Session Progress + SDP answer. Mark RTP STARTS (early media) at the 183. Shade the window up to 200 OK and write "dead air if no audio sent". Then 200 OK, ACK, conversation.', "Check against Figures 1, 2 and 4. Fix anything you missed and keep the drawing with your system map (Session 07)."),
    knowledge=cited(17, "7 (INVITE, 100, 180, 200, ACK, BYE, 200)", "INVITE (offer); 200 OK or 183 (answer)", "Right around the ACK, once both sides have the answer", "183 with SDP answer, but callee sent no audio until 200 OK", "Send real ringing as early media, or send a plain 180 with no answer", "No — the ACK for a 200 OK is its own transaction")
)
EXTRA["a10"] = dict(
    why=cited(20, "A short script that parses the INVITE, prints the meaning of each header, checks the magic cookie and Content-Length, then simulates the 481 bug."),
    steps=cited(19, "take a fresh INVITE", "write one sentence per header saying what it tells you.") + cited(20, "checks the magic cookie and Content-Length, then simulates the 481 bug."),
    knowledge=cited(20, "The body is SDP, i.e. an audio offer.", "The body is exactly 158 bytes, which also marks where the message ends on TCP.", "Later requests in this call (like the callee's BYE) should go straight to 203.0.113.10:5060 unless a proxy Record-Routes.") + cited(22, "BYE with To from INVITE -> 481 Call/Transaction Does Not Exist", "BYE with To from 200 OK -> 200 OK")
)
EXTRA["sip-lesson-1"] = dict(
    why=cited(23, "Simulates when a UA resends over UDP, and decodes the IP hidden in the branch."),
    steps=cited(23, "Run with python sip_retransmit_lab.py", "INVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s", "C0A800D2 -> 192.168.0.210"),
    knowledge=cited(23, "INVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s", "non-INVITE (e.g. CANCEL): 11 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 11.5, 15.5, 19.5, 23.5, 27.5, 31.5] s, gives up at 32 s", "C0A800D2 -> 192.168.0.210")
)
EXTRA["a11"] = dict(
    why=cited(24, "Names a response by family and shows that a digest response doesn't contain the password."),
    steps=cited(24, "draw both ladders from memory, with every ACK and both responses to the CANCEL.", "Did you ACK the 486? (Yes — every final response to an INVITE.)", "Is there a provisional before the CANCEL? (Must be.)", "Two responses after CANCEL: 200 OK for the CANCEL, 487 for the INVITE.", "Is the ACK for the 487, not the 200 OK of the CANCEL? (CANCEL's 200 is never ACKed — only INVITE final responses are.)", "Run with python sip_codes_lab.py"),
    knowledge=cited(24, "Did you ACK the 486? (Yes — every final response to an INVITE.)", "Is there a provisional before the CANCEL? (Must be.)", "Two responses after CANCEL: 200 OK for the CANCEL, 487 for the INVITE.", "CANCEL's 200 is never ACKed — only INVITE final responses are.") + cited(25, "password appears in header: False")
)
EXTRA["a12"] = dict(
    why=cited(27, "For each, write the answer's m= line and direction, or the SIP code if the call fails."),
    steps=cited(27, "Try them before reading the answers.", "For each, write the answer's m= line and direction, or the SIP code if the call fails.", "Run with python sdp_lab.py"),
    knowledge=cited(27, "All shared; keep offer order, so 8 first", "Opus and 101 dropped; 9 is first shared (rtpmap G722/8000, but 16 kHz audio)", "Hold: sendonly offer → recvonly answer; callee stops sending", "The lesson's mismatch: nothing in common") + cited(28, "Check: 0x02 0x80 = 640 samples = 80 ms at 8 kHz; byte 2 = 0x8a = end bit (0x80) + volume 10."),
    notes=cited(27, "The lesson doesn't print its puzzles, so here are three of mine covering the same skills (answer port 30000).")
)
EXTRA["a13"] = dict(
    why=cited(29, "L1 checkpoint part 2: capture your own test call and annotate it."),
    steps=cited(29, "Start a capture with sngrep saving to a file: sngrep -r -O mycall.pcap (-r keeps RTP, -O writes the file). On Linux/macOS you may need sudo.", "Call your Telnyx test number from a softphone (plain UDP, as the warning says). Talk for ~30 s, hang up.", "Annotate: the Call-ID, the ladder, the codec and ports (offer m= vs answer m=), and each stream's loss and max delta."),
    knowledge=cited(29, "Call-ID: sngrep raw panel / INVITE", "Offer m= / port: INVITE body", "Answer m= / port: 200 OK body", "Predicted codec: first shared PT", "Stream 1: codec, pkts, lost, max delta: Wireshark RTP Streams"),
    notes=cited(29, "Windows note (my addition): sngrep doesn't run natively on Windows — use WSL, or capture in Wireshark (filter sip || rtp) and use Telephony → VoIP Calls → Flow Sequence for the ladder.", "Without real RTP, you can practise on my generated capture with the commands below.")
)
EXTRA["a14"] = dict(
    why=cited(31, "The lost packet (412→414) and the silence at 420 gave D = 0: no jitter, as predicted."),
    steps=cited(31, "take the timestamps you parsed in A07", "add arrival times", "compute jitter with the RFC 3550 formula."),
    knowledge=cited(31, "Seq 425 arrived 15 ms late (D = +120 units) → J jumps only to 0.94 ms (1/16 rule).", "Seq 426 arrived 15 ms early, catching up (D = −120) → |D| counts too → J 1.82 ms (the max).", "The lost packet (412→414) and the silence at 420 gave D = 0: no jitter, as predicted.", "Checked against Wireshark (tshark RTP Streams on the same file): max jitter 1.816 ms = my 14.5 units / 8 = 1.82 ms. ✔"),
    notes=cited(31, "Done on the same test_call.pcap from Session 14 (PCMU, 29 packets, one lost at 413, a 520 ms silence at 420, one packet 15 ms late at 425).", "Sizing: jitter ~2 ms here → a 20–40 ms buffer is plenty (a common rule of thumb is a few times the jitter, plus margin for spikes — my addition).")
)
EXTRA["a15"] = dict(
    why=cited(33, "Its own outgoing audio still arrives because it is sending to a public address, so only one direction works."),
    steps=cited(33, "Prompt 1: the 4 candidate types in priority order, with preferences", "Prompt 2: which NAT forces TURN?", "Prompt 3: explain one-way audio in 2 sentences") + cited(34, "Checking it in Python (my addition)"),
    knowledge=cited(35, "NAT: rewrites private address:port to public address:port", "STUN: tells you your public (server-reflexive) address; never relays", "TURN: relays media; works almost everywhere; costs latency + bandwidth", "ICE: gather → exchange → check → nominate", "order: host > prflx > srflx > relay", "NAT: symmetric (on both ends) forces TURN")
)
EXTRA["a16"] = dict(
    why=cited(37, "Every client frame masked with a different key; every server frame unmasked — exactly the rule."),
    steps=cited(36, "run a websockets echo server and client locally with compression off", "capture in Wireshark", "find the 101", "check which frames are masked."),
    knowledge=cited(37, "Every client frame masked with a different key; every server frame unmasked — exactly the rule.") + cited(38, '81 85 67a2c1c4 2fc7ada808: 0x81 = FIN + opcode 1 (text); 0x85 = mask bit + length 5; then key; then masked "Hello".', '81 05 48656c6c6f: server\'s reply, no mask bit, plain "Hello" — readable, as in the mystery.', "88 02 03e8: close frame, code 0x03e8 = 1000 (normal closure)."),
    notes=cited(38, 'On Windows: pip install websockets, run the script; in Wireshark capture on "Adapter for loopback traffic capture" (Npcap) with filter tcp.port == 8765, then Decode As → HTTP if needed.')
)
EXTRA["a17"] = dict(
    why=cited(39, "Our path is Telnyx to our bot server, two data-center machines with public addresses, so there is no NAT to traverse and nothing for ICE to do."),
    steps=cited(39, 'Answer "why not WebRTC?" in under 150 words.', "Self-check against the four points", "Overhead and word-count check (my addition)"),
    knowledge=cited(39, "Peer stack: ICE + DTLS + SRTP + own signalling", "Server-to-server, public endpoints, no NAT", "One WSS on 443, JSON + base64, Telnyx native", "Cost: TCP HOL; WebRTC wins for browsers/mobile on lossy nets", "raw audio: 160 B, base64: 216 B (+35%), JSON message: 260 B", "per second (50 msgs): raw 64 kbps, as JSON text 104.0 kbps")
)

SPECIAL = {}
SPECIAL["a01"] = {"diagrams": [{"id": "system-map", "title": "Answer key: the system map (from Session 07).", "page": 4, "nodes": [
    {"name": name, "detail": detail, "format": fmt} for name, detail, fmt in [
        ("Microphone", "caller's phone", "analog voltage"), ("ADC", "8,000 samples/s", "samples (numbers)"),
        ("Codec", "µ-law, 1 byte", "µ-law bytes"), ("RTP packets", "20 ms chunks", "RTP over carrier"),
        ("Telnyx", "phone provider", "base64 in JSON"), ("WebSocket", "Telnyx → server", "16-bit PCM"),
        ("Your server", "µ-law → PCM16", "PCM stream"), ("STT", "speech → text", 'text "Tuesday"'),
        ("LLM", "text → tokens", "tokens"), ("TTS", "tokens → audio", "")]]}]}

def msg(direction, label, note=""): return {"direction": direction, "label": label, "note": note}
SPECIAL["a09"] = {"diagrams": [
    {"id": "normal", "title": "Answer key: the full ladder.", "page": 18, "messages": [
        msg("right", "INVITE", "SDP offer"), msg("left", "100 Trying", "got it; stop resending (UDP)"),
        msg("left", "180 Ringing", "caller plays LOCAL ringing"), msg("left", "200 OK", "SDP answer"),
        msg("right", "ACK", "RTP starts here →"), msg("both", "THE CONVERSATION (RTP)", "RTP both ways, 50 packets/s each, outside SIP"),
        msg("right", "BYE", "either side can hang up"), msg("left", "200 OK", "both stop sending RTP")]},
    {"id": "early-media", "title": "Answer key: the 183 (early media) ladder.", "page": 18, "messages": [
        msg("right", "INVITE", "SDP offer"), msg("left", "100 Trying"), msg("left", "183 Session Progress", "SDP answer (early); RTP may start here →"),
        msg("both", "EARLY MEDIA window", "caller stops local ringing and LISTENS; if callee sends nothing → DEAD AIR (the 6 s)"),
        msg("left", "200 OK", "final answer"), msg("right", "ACK"), msg("both", "THE CONVERSATION (RTP)", "… BYE / 200 OK as before")]}
]}
SPECIAL["a11"] = {"diagrams": [
    {"id": "busy", "title": "Answer key: the busy ladder.", "page": 25, "messages": [msg("right", "INVITE + SDP"), msg("left", "100 Trying"), msg("left", "486 Busy Here", "final response"), msg("right", "ACK", "every final response to INVITE"), msg("both", "No RTP ever flows")]},
    {"id": "cancelled", "title": "Answer key: the cancelled ladder.", "page": 26, "messages": [msg("right", "INVITE (CSeq 1 INVITE)"), msg("left", "100 Trying"), msg("left", "180 Ringing", "a provisional arrived →"), msg("right", "CANCEL (CSeq 1 CANCEL)", "caller gives up"), msg("left", "200 OK (to the CANCEL)", "#1: for the CANCEL"), msg("left", "487 Request Terminated", "#2: for the INVITE"), msg("right", "ACK (to the 487)")]}
]}

annotations = [
    ("Request line", "This is an INVITE (start a call) going right now to +15555550123 at pbx.example.com, using SIP 2.0."),
    ("Via", "It came over UDP from edge.carrier.example.com port 5060, responses go back there, and branch z9hG4bK7f3a91c2 names this transaction."),
    ("Max-Forwards", "It may pass through 70 more hops before being rejected as a loop."),
    ("From", "The caller is +15555550100 at carrier.example.com, and 8d21f0 is the caller's half of the dialog."),
    ("To", "The callee is +15555550123 at pbx.example.com, and there is no To tag yet because nobody has answered."),
    ("Call-ID", "a84b4c76e66710@edge.carrier.example.com is the single ID every message in this call will carry."),
    ("CSeq", 'This is the caller\'s request number 1, an INVITE, so responses saying "1 INVITE" belong to it.'),
    ("Contact", "Later requests in this call (like the callee's BYE) should go straight to 203.0.113.10:5060 unless a proxy Record-Routes."),
    ("Content-Type", "The body is SDP, i.e. an audio offer."),
    ("Content-Length", "The body is exactly 158 bytes, which also marks where the message ends on TCP.")
]
invite = P[19].split("INVITE sip:", 1)[1]
invite = "INVITE sip:" + invite
SPECIAL["a10"] = {"invite": invite, "headers": [{"header": h, "line": invite.splitlines()[i], "annotation": a, "page": 20} for i, (h, a) in enumerate(annotations)]}
SPECIAL["a12"] = {"puzzles": [
    {"offer": "m=audio 20000 RTP/AVP 8 0 101, sendrecv", "supports": "PCMU, PCMA, telephone-event", "answer": "m=audio 30000 RTP/AVP 8 0 101, sendrecv → PCMA", "why": "All shared; keep offer order, so 8 first", "page": 27},
    {"offer": "m=audio 20000 RTP/AVP 111 9 0 101 (111 = opus/48000/2), sendrecv", "supports": "G.722, PCMU (no DTMF)", "answer": "m=audio 30000 RTP/AVP 9 0, sendrecv → G.722", "why": "Opus and 101 dropped; 9 is first shared (rtpmap G722/8000, but 16 kHz audio)", "page": 27},
    {"offer": "m=audio 20000 RTP/AVP 0 8 101, sendonly (a re-INVITE)", "supports": "PCMA, PCMU, telephone-event", "answer": "m=audio 30000 RTP/AVP 0 8 101, recvonly → PCMU", "why": "Hold: sendonly offer → recvonly answer; callee stops sending", "page": 27},
    {"offer": "m=audio 20000 RTP/AVP 18", "supports": "PCMU, PCMA", "answer": "488 Not Acceptable Here", "why": "The lesson's mismatch: nothing in common", "page": 27},
]}
SPECIAL["a13"] = {"annotationRows": [{"item": item, "hint": hint, "initial": initial} for item, hint, initial in [
    ("Call-ID", "sngrep raw panel / INVITE", ""), ("Ladder", "sngrep Enter", "INVITE, 100, 180, 200, ACK ... BYE, 200"),
    ("Offer m= / port", "INVITE body", ""), ("Answer m= / port", "200 OK body", ""), ("Predicted codec", "first shared PT", ""),
    ("Stream 1: codec, pkts, lost, max delta", "Wireshark RTP Streams", ""), ("Stream 2: codec, pkts, lost, max delta", "Wireshark RTP Streams", ""),
    ("Verdict", "Analyze", "clean / lost / late / silence")
]]}
SPECIAL["a15"] = {"factCard": [{"term": term, "text": text, "page": 35} for term, text in [
    ("NAT", "rewrites private address:port to public address:port"), ("STUN", "tells you your public (server-reflexive) address; never relays"),
    ("TURN", "relays media; works almost everywhere; costs latency + bandwidth"), ("ICE", "gather → exchange → check → nominate"),
    ("order", "host > prflx > srflx > relay"), ("NAT", "symmetric (on both ends) forces TURN"), ("1-way", "look for a private address in the offer")
]]}
model_answer = P[39].split("My answer (127 words — counted by the script)\n", 1)[1].split("\nSelf-check against the four points", 1)[0]
SPECIAL["a17"] = {"modelAnswer": " ".join(model_answer.splitlines())}
SPECIAL["a04"] = {"commands": [
    "ffmpeg -i in.wav -c:a pcm_mulaw -f mulaw ff.ul",
    "ffmpeg -f mulaw -ar 8000 -ac 1 -i all.ul -f s16le all.raw",
]}
SPECIAL["a08"] = {"commands": [
    "ffmpeg -i clip_48k.wav -ar 8000 -ac 1 -c:a pcm_mulaw -f mulaw g711.ul",
    "ffmpeg -i clip_48k.wav -ar 16000 -ac 1 -c:a g722 -f g722 g722.g722",
    "ffmpeg -i clip_48k.wav -ac 1 -c:a libopus -b:a 32k -application voip opus.ogg",
    "ffmpeg -i course_sample_g729.<ext> -ar 8000 g729_decoded.wav",
    "ffmpeg -f mulaw -ar 8000 -ac 1 -i g711.ul -ar 48000 dec_g711.wav",
    "ffmpeg -f g722 -i g722.g722 -ar 48000 dec_g722.wav",
    "ffmpeg -i opus.ogg -ar 48000 dec_opus.wav",
    "sox dec_g711.wav -n spectrogram -o g711.png",
]}
SPECIAL["a13"]["commands"] = [
    'sngrep -I afternoon.pcap -N -r -O onecall.pcap "8b6d02a4f1"',
    'tshark -r afternoon.pcap -Y \'sip.Call-ID == "8b6d02a4f1@192.168.1.50"\'',
    "tshark -r afternoon.pcap -q -z rtp,streams", "python analyze.py afternoon.pcap",
]

SELF = {}
SELF["a01"] = [{"question": "Redraw the map from memory: every hop, the format on each arrow, the video that teaches it.", "answer": "Answer key: the system map (from Session 07).", "page": 4, "diagram": "system-map"}]
SELF["a09"] = [{"question": q, "answer": a, "page": 17} for q, a in [
    ("How many SIP messages in the basic ladder?", "7 (INVITE, 100, 180, 200, ACK, BYE, 200)"),
    ("Which messages carry SDP?", "INVITE (offer); 200 OK or 183 (answer)"),
    ("Where does RTP start normally?", "Right around the ACK, once both sides have the answer"),
    ("Where does RTP start with early media?", "At the 183"),
    ("Who plays the ringing tone after a 180?", "The caller's side, locally"),
    ("Why 6 s of silence?", "183 with SDP answer, but callee sent no audio until 200 OK"),
    ("Two fixes?", "Send real ringing as early media, or send a plain 180 with no answer"),
    ("What does 100 Trying do over UDP?", "Tells the caller to stop resending the INVITE"),
    ("CANCEL vs BYE?", "CANCEL = unanswered INVITE; BYE = call already up"),
    ("What does OPTIONS do?", "Alive? / capabilities; used as a keepalive"),
    ("Put a call on hold?", "re-INVITE (or UPDATE)"),
    ("Transaction vs dialog?", "One request + its responses vs the whole call relationship (200 OK → BYE)"),
    ("Is the ACK part of the INVITE transaction?", "No — the ACK for a 200 OK is its own transaction"),
]]
SELF["a11"] = [{"question": q, "answer": a, "page": 24} for q, a in [
    ("Did you ACK the 486?", "Yes — every final response to an INVITE."),
    ("Is there a provisional before the CANCEL?", "Must be."),
    ("Two responses after CANCEL", "200 OK for the CANCEL, 487 for the INVITE."),
    ("Is the ACK for the 487, not the 200 OK of the CANCEL?", "CANCEL's 200 is never ACKed — only INVITE final responses are."),
]]
SELF["a12"] = [{"question": p["offer"] + " | " + p["supports"], "answer": p["answer"] + " — " + p["why"], "page": 27} for p in SPECIAL["a12"]["puzzles"]]
SELF["a15"] = [
    {"question": "Prompt 1: the 4 candidate types in priority order, with preferences", "answer": "host: 126 — Own interface address; peer-reflexive (prflx): 110 — Learned from a connectivity check; server-reflexive (srflx): 100 — STUN Binding reply; relay: 0 — TURN allocation", "page": 33},
    {"question": "Prompt 2: which NAT forces TURN?", "answer": "Symmetric NAT: it picks a new public port for every destination, so the server-reflexive port from STUN is useless to the peer; with symmetric NAT on both ends every direct check fails and only the relay pair works.", "page": 33},
    {"question": "Prompt 3: explain one-way audio in 2 sentences", "answer": "The side behind NAT put its private address (e.g. c=IN IP4 192.168.1.20) in the SDP offer, so the far side sends RTP to an address that leads nowhere on the internet and those packets vanish. Its own outgoing audio still arrives because it is sending to a public address, so only one direction works.", "page": 33},
]
SELF["a17"] = [{"question": 'Answer "why not WebRTC?" in under 150 words.', "answer": SPECIAL["a17"]["modelAnswer"], "page": 39}]

OUTPUT = {
    "setup": "Steps + commands",
    "a01": P[4].split("Answer key: the system map (from Session 07).", 1)[1].strip(),
    "a02": P[6].split("My actual result\n", 1)[1].split("\nFigure 7.", 1)[0],
    "a03": P[7].split("My actual output\n", 1)[1].split("\nResult", 1)[0],
    "a04": P[8].split("My results\n", 1)[1],
    "a05": P[10].split("My results\n", 1)[1].split("\nThe median", 1)[0],
    "a06": P[11].split("My results\n", 1)[1].split("\nDiagnosis check", 1)[0],
    "a07": P[12].split("My output\n", 1)[1],
    "a08": P[14].split("My results (5-second clip)\n", 1)[1],
    "a09": P[18].split("\nPage 18\n", 1)[1],
    "a10": P[21].split("Output (I ran it):\n", 1)[1] + "\n" + P[22].split("\nPage 22\n", 1)[1],
    "sip-lesson-1": P[23].split("Output (I ran it):\n", 1)[1],
    "a11": P[25].split("Output (I ran it):\n", 1)[1].split("\nAnswer key:", 1)[0],
    "a12": P[28].split("Output (I ran it):\n", 1)[1].split("\nCheck:", 1)[0],
    "a13": "Practice capture run ✔",
    "a14": P[31].split("Output (I ran it):\n", 1)[1].split("\nChecked against", 1)[0],
    "a15": P[34].split("Output (I ran it):\n", 1)[1].split("\nThe A15 fact card.", 1)[0],
    "a16": P[36].split("Result:\n", 1)[1] + "\n\n" + P[37].split("RFC 6455 example: s3p", 1)[1].join(["RFC 6455 example: s3p", ""]),
    "a17": P[39].split("raw audio: 160 B,", 1)[1].join(["raw audio: 160 B,", ""]),
}

INSTALL = {"setup": ["winget install astral-sh.uv", "uv add numpy matplotlib soxr scapy websockets", "winget install ffmpeg", "winget install sox", "git check-ignore .env"], "a02": ["uv add numpy matplotlib"], "a04": ["winget install ffmpeg"], "a05": ["uv add numpy matplotlib"], "a06": ["uv add numpy soxr"], "a07": ["uv add scapy"], "a08": ["winget install ffmpeg"], "a14": ["uv add scapy"], "a16": ["pip install websockets"]}

script_manifest_path = ROOT / "labs/scripts-manifest.json"
manifest = json.loads(script_manifest_path.read_text(encoding="utf-8")) if script_manifest_path.exists() else []
labs = []
for n, (code, name, session, kind, pages, tools) in enumerate(META, 1):
    start = P[pages[0]]
    task = " ".join(start.split("Course task\n", 1)[1].split("\nTools", 1)[0].splitlines())
    status = start.split("\nStatus\n", 1)[1].splitlines()[0]
    scripts = [{"filename": s["filename"], "code": (ROOT / "labs" / code / s["filename"]).read_text(encoding="utf-8"), "page": s["page"], "fixes": s["fixes"]} for s in manifest if s["code"] == code]
    helpers = {
        "setup": [("tool_checks.py", 3, "NEW(text) Live checks for the workbook's five tools and git check-ignore .env; install tips come from p. 40.")],
        "a04": [("workbook_commands.py", 8, "NEW(text) Python runner wrapper for the workbook's ffmpeg commands; the workbook does not print a Python encoder/decoder."), ("mulaw.py", 8, "NEW(text) Master cheatsheet supplement: mulaw.py copied from Master Study Notes p. 127; the workbook task is on p. 8."), ("measure_decoder.py", 8, "NEW(text) Measurement harness for the master cheatsheet encoder/decoder and workbook p. 8 comparison task.")],
        "a05": [("measure_recording.py", 10, "NEW(text) Runnable harness for the workbook's measurement functions and per-frame plot; the original usage stays commented.")],
        "a08": [("workbook_commands.py", 14, "NEW(text) Python runner wrapper for the workbook's ffmpeg commands."), ("measure_codecs.py", 14, "NEW(text) Measurement helper for output sizes, decoded spectra and bandwidth comparisons.")],
    }
    for filename, page, explanation in helpers.get(code, []):
        path = ROOT / "labs" / code / filename
        if path.exists():
            scripts.append({"filename": filename, "code": path.read_text(encoding="utf-8"), "page": page, "fixes": [explanation]})
    for script in scripts:
        script["provenance"] = "supplementary" if any("NEW(text)" in f for f in script["fixes"]) else "workbook"
        script["browserCompatible"] = script["filename"] in ["wav_lab.py", "loudness_lab.py", "measure_recording.py", "sip_headers_lab.py", "sip_retransmit_lab.py", "sip_codes_lab.py", "sdp_lab.py", "buffer_sim.py", "ice_lab.py", "decode.py", "a17_lab.py"]
    lab = dict(code=code, number=n, name=name, group=group(code), session=session, kind=kind, tools=tools, pages=pages, task=task,
               workbookStatus=status, why=[], steps=[], scripts=scripts, workbookOutput=OUTPUT[code], knowledge=[], selfChecks=SELF.get(code, []),
               notes=[], installCommands=INSTALL.get(code, []), browserCompatible=any(s["browserCompatible"] for s in scripts),
               modeReason=", ".join(tools), sourcePages=[{"page": p, "text": P[p]} for p in pages])
    lab.update(EXTRA[code])
    for filename, page, explanation in helpers.get(code, []):
        if (ROOT / "labs" / code / filename).exists():
            lab["notes"].append({"text": explanation, "page": page})
    if code in SPECIAL: lab["special"] = SPECIAL[code]
    labs.append(lab)

(ROOT / "content/workbook/labs.ts").write_text("// Source: docs/source/stage-a-lab-workbook.pdf. Rebuild: scripts/extract-workbook-content.py\nimport type { WorkbookLab } from './types';\n\nexport const WORKBOOK_LABS: WorkbookLab[] = " + json.dumps(labs, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(f"Extracted {len(labs)} labs, {sum(len(l['scripts']) for l in labs)} Python scripts (workbook originals and explicitly labelled supplementary helpers).")

