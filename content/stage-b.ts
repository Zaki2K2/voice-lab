import type { Lesson } from "./schema";

export type StageBLesson = {
  id: string;
  title: string;
  terms: [term: string, definition: string][];
  theory: string[];
  practice: string;
  expected: string;
  goal: string;
  performance: string;
  quiz: Lesson["selfCheck"];
  fieldwork: string;
  code: string;
};

export const STAGE_B: StageBLesson[] = [
  {
    id: "b01",
    title: "Voice API and call control",
    terms: [
      ["API", "A set of rules that lets one program ask another program for information or an action."],
      ["Webhook", "An HTTP message a service sends your app when something happens, such as an incoming call."],
      ["Call leg", "One connection in a phone call. Your app uses a call control ID to tell the phone service which connection to act on."],
    ],
    theory: [
      "Telnyx Voice API sends call events to your webhook. Your application responds with commands when it needs to act. TeXML describes a call flow in XML. Voice API gives your code ongoing control for dynamic conversations.",
      "A call_control_id identifies a call leg and targets commands. The connection_id identifies the Voice API application. client_state carries Base64-encoded application state. A stable command_id helps deduplicate retried commands. Store bearer credentials in server-side environment variables.",
    ],
    practice: "Run the example, then change the event to call.hangup. Confirm that the same call ID is logged and only call.initiated is labeled parked.",
    expected: "call.initiated: call-42\nCall is parked",
    goal: "Trace an incoming call from webhook event to call-control command.",
    performance: "Count parked events by call ID. The starter should log one parked event, and replacing it with a hangup should reduce that count to zero.",
    quiz: [
      {
        question: "Which identifier targets an answer command?",
        options: ["Use call_control_id from the event payload.","Use connection_id from the event payload.","Use the command_id from the last request."],
        answer: 0,
        why: "Use call_control_id from the event payload.",
      },
      {
        question: "How many parked messages should a hangup event produce?",
        options: ["One","Zero","Two"],
        answer: 1,
        why: "Only call.initiated enters the parked branch.",
      },
    ],
    fieldwork: "With a Telnyx test number and a signed HTTPS webhook, log event types and call IDs. Leave the call ringing and confirm call.initiated arrives.",
    code: `event = {
    "event_type": "call.initiated",
    "payload": {"call_control_id": "call-42"},
}
event_type = event["event_type"]
call_id = event["payload"]["call_control_id"]
print(f"{event_type}: {call_id}")
if event_type == "call.initiated":
    print("Call is parked")`,
  },
  {
    id: "b02",
    title: "Parked calls and webhook hygiene",
    terms: [
      ["Parked call", "An incoming call that is waiting for your application to answer it. The caller may still hear ringing."],
      ["HTTP 200", "A success response that tells the sender your server received and accepted its request."],
      ["Signature verification", "A check that a message came from the expected sender and that its content has stayed intact."],
      ["Idempotency", "Making a repeated request have the same effect as one request. For example, two deliveries of the same event should queue one answer command."],
    ],
    theory: [
      "A parked call waits for your answer command. Use that window to prepare a greeting or look up the caller. Webhook notifications such as call.answered and streaming.started can arrive in either order.",
      "Verify the Ed25519 signature against the exact raw request bytes and check timestamp freshness before trusting a webhook. Acknowledge valid deliveries quickly and defer slow work. Use a durable deduplication mechanism and stable command IDs across retries. Send a Python object through an HTTP client's JSON parameter and await the request.",
    ],
    practice: "The example models deliveries after a signature check. Repeat evt-1 and add a new verified ID. Watch how many answer jobs are queued.",
    expected: "Queued answer commands: ['evt-1']",
    goal: "Acknowledge verified webhooks quickly and queue one answer command per event.",
    performance: "Count answer jobs for verified, duplicate, and rejected deliveries. A repeated verified ID should leave the job count unchanged.",
    quiz: [
      {
        question: "Why return HTTP 200 before doing a slow lookup?",
        options: ["To make the provider send call.answered first.","To avoid delivery retries while the lookup runs.","To let the handler skip verifying the signature."],
        answer: 1,
        why: "A quick acknowledgement avoids unnecessary delivery retries. The lookup and answer can run separately.",
      },
      {
        question: "Two deliveries share a verified event ID. How many answer jobs should they queue?",
        options: ["Two","Zero","One"],
        answer: 2,
        why: "Deduplicate by event ID before queuing the answer.",
      },
    ],
    fieldwork: "In your test webhook, use provider signature verification on the raw body, queue preparation, and answer with a media stream URL. Record the lifecycle events.",
    code: `deliveries = [("evt-1", True), ("evt-1", True), ("evt-2", False)]
seen = set()
answer_jobs = []

for event_id, verified in deliveries:
    if verified and event_id not in seen:
        seen.add(event_id)
        answer_jobs.append(event_id)

print("Queued answer commands:", answer_jobs)`,
  },
  {
    id: "b03",
    title: "WebSocket media and PCMU",
    terms: [
      ["WebSocket", "A connection that stays open so both sides can send messages as they become available."],
      ["Codec", "A rule for turning audio into bytes and back again. PCMU, also called G.711 µ-law, is a phone audio codec."],
      ["Sample rate", "How often sound is measured. At 8 kHz there are 8,000 samples per second."],
      ["Base64", "A way to represent bytes as text so audio bytes can travel inside a JSON message."],
    ],
    theory: [
      "A media WebSocket carries connected, start, media, and stop events. Read the encoding, sample rate, and channels from the start event. Separate inbound caller audio from outbound playback using the track field, and parse sequence numbers numerically when ordering recorded frames.",
      "Each Base64 payload carries raw encoded audio. At 8 kHz, mono PCMU uses one byte per sample, so 160 bytes represent 20 ms. Decode PCMU to signed 16-bit PCM before writing a WAV. Configure bidirectional RTP and a matching codec when sending raw audio back.",
    ],
    practice: "Run and play or download frame.wav. Change the frame multiplier from 160 to 800 and verify the duration becomes 100 ms.",
    expected: "160 PCMU bytes, 20 ms\nGenerated frame.wav",
    goal: "Decode inbound PCMU frames and calculate their audio duration.",
    performance: "Compare decoded WAV duration with payload length divided by the sample rate. Check 160 and 800 bytes at 8 kHz.",
    quiz: [
      {
        question: "Why read the start event before interpreting audio?",
        options: ["It tells you which language the caller speaks.","It replaces the need to Base64-decode the payload.","It tells you the encoding, sample rate, and channel count."],
        answer: 2,
        why: "Its media format determines how to decode bytes and how many samples represent a second.",
      },
      {
        question: "How much audio do 800 bytes of mono PCMU represent at 8 kHz?",
        options: ["100 ms","20 ms","800 ms"],
        answer: 0,
        why: "At one byte per sample, 800 / 8000 seconds is 100 ms.",
      },
    ],
    fieldwork: "Capture inbound media from your test call, decode it to WAV, and compare its duration and sound with the caller-side recording.",
    code: `import base64
import struct
import wave

start = {"media_format": {"encoding": "PCMU", "sample_rate": 8000, "channels": 1}}
media = {"payload": base64.b64encode(bytes([0xCE]) * 160)}
media_format = start["media_format"]
assert media_format["encoding"] == "PCMU" and media_format["channels"] == 1
payload = base64.b64decode(media["payload"], validate=True)

def decode_mulaw(byte):
    value = byte ^ 0xFF
    magnitude = (((value & 15) << 3) + 132) << ((value >> 4) & 7)
    return 132 - magnitude if value & 128 else magnitude - 132

rate = media_format["sample_rate"]
with wave.open("frame.wav", "wb") as output:
    output.setparams((1, 2, rate, 0, "NONE", "not compressed"))
    output.writeframes(b"".join(struct.pack("<h", decode_mulaw(b)) for b in payload))

print(f"{len(payload)} PCMU bytes, {len(payload) / rate * 1000:g} ms")
print("Generated frame.wav")`,
  },
  {
    id: "b04",
    title: "Build a delayed echo bot",
    terms: [
      ["Async task", "Work that can pause while it waits, giving other tasks a chance to run. The echo can wait while the receiver keeps reading."],
      ["Queue", "A waiting line for data. The receiver puts frames in and the sender takes the oldest waiting frame out."],
      ["Monotonic clock", "A timer for elapsed time that keeps moving forward even when the computer's displayed clock changes."],
    ],
    theory: [
      "A receiver that sleeps before replying stops reading the socket during the delay. A separate sender task can wait for each due time while the receiver keeps putting frames into an asyncio queue.",
      "Schedule deadlines with a monotonic clock so wall-clock adjustments cannot move playback. Keep references to your tasks and cancel and await the sender when a live stream stops or disconnects.",
    ],
    practice: "Run the echo and observe that receiving finishes before the first send. Change the delay to 0.5 seconds and compare the timestamps.",
    expected: "Receive frame 1, 2, and 3 first. Send each frame roughly 1 second after its own arrival.",
    goal: "Use separate receive and send tasks to keep delayed playback from blocking the socket.",
    performance: "Subtract each receive timestamp from its send timestamp. Compare the three delays before and after changing the target to 0.5 seconds.",
    quiz: [
      {
        question: "What happens if the receive loop sleeps for every frame?",
        options: ["Unread audio builds up and increases the echo delay.","The socket automatically drops its oldest frame.","The delay stays fixed because each sleep resets the clock."],
        answer: 0,
        why: "Unread audio builds up and the echo falls further behind.",
      },
      {
        question: "A frame arrives at 0.2 s with a 0.5 s echo delay. When should it be sent?",
        options: ["0.5 s","0.7 s","1.2 s"],
        answer: 1,
        why: "Add the delay to that frame's monotonic arrival time.",
      },
    ],
    fieldwork: "Connect separate receive and send tasks to your test WebSocket and listen for a stable one-second echo.",
    code: `import asyncio
import time

async def main():
    queue = asyncio.Queue(maxsize=10)
    start = time.monotonic()

    async def receive():
        for frame in range(1, 4):
            due = time.monotonic() + 1.0
            await queue.put((frame, due))
            print(f"receive {frame} at {time.monotonic() - start:.2f}s")
            await asyncio.sleep(0.02)
        await queue.put(None)

    async def send():
        while (item := await queue.get()) is not None:
            frame, due = item
            await asyncio.sleep(max(0, due - time.monotonic()))
            print(f"send {frame} at {time.monotonic() - start:.2f}s")

    async with asyncio.TaskGroup() as tasks:
        tasks.create_task(receive())
        tasks.create_task(send())

if __name__ == "__main__":
    import sys
    if sys.platform == "emscripten":
        workbook_task = asyncio.ensure_future(main())
    else:
        asyncio.run(main())`,
  },
  {
    id: "b05",
    title: "Streaming speech-to-text",
    terms: [
      ["STT", "Speech-to-text, the process of turning spoken audio into written words."],
      ["Interim and final transcripts", "An interim transcript is a guess that may change. A final transcript is a settled piece of what the caller said."],
      ["Utterance", "A stretch of speech that belongs to one turn, such as a request to book an appointment."],
      ["Endpointing", "Using a pause in speech to decide when the caller has finished a turn."],
    ],
    theory: [
      "A streaming recognizer receives binary audio and needs its encoding and sample rate. For raw 8 kHz PCMU, configure the recognizer for mono µ-law at 8 kHz.",
      "Interims are revisable guesses. Append stable final segments and flush the whole utterance on speech_final or UtteranceEnd. Endpointing trades quicker replies for a greater chance of ending a turn during a natural pause. Word error rate divides substitutions, deletions, and insertions by the number of reference words.",
    ],
    practice: "Change the interim text, then insert another final segment before UtteranceEnd. Confirm that only final segments enter the completed turn.",
    expected: "Interim: book a clean\nTurn: book a cleaning on Friday",
    goal: "Assemble final transcript segments into a complete caller turn.",
    performance: "Count final segments in the completed turn. Changing interim text should affect the interim log only.",
    quiz: [
      {
        question: "Why can one is_final result be too short to send to the LLM?",
        options: ["An is_final result always indicates silence.","A caller turn can contain several final segments.","An is_final result contains only interim text."],
        answer: 1,
        why: "A recognizer can return several stable segments during a single caller turn.",
      },
      {
        question: "Which text should reach the model when UtteranceEnd follows two final segments?",
        options: ["The last interim text","Only the second final segment","Both final segments in order"],
        answer: 2,
        why: "Keep stable segments in order and close the turn at UtteranceEnd.",
      },
    ],
    fieldwork: "Connect a streaming recognizer to your media receiver. Compare its transcript with a known reference and test how it handles names or jargon.",
    code: `events = [
    {"text": "book a clean", "is_final": False},
    {"text": "book a cleaning", "is_final": True},
    {"text": "on Friday", "is_final": True},
    {"type": "UtteranceEnd"},
]
segments = []
for event in events:
    text = event.get("text", "")
    if text and event.get("is_final"):
        segments.append(text)
    elif text:
        print("Interim:", text)
    if event.get("speech_final") or event.get("type") == "UtteranceEnd":
        if segments:
            print("Turn:", " ".join(segments))
            segments.clear()`,
  },
  {
    id: "b06",
    title: "Streaming the LLM",
    terms: [
      ["LLM", "A large language model. In this agent, it reads the caller's words and the conversation history to generate a reply."],
      ["Token", "A piece of text the model reads or generates. A token can be a whole word, part of a word, or punctuation."],
      ["Streaming", "Receiving parts of a response as they become available, so the next step can start before the full reply arrives."],
      ["TTFT", "Time to first token. In this lab, it measures how long the app waits for the first piece of usable reply text."],
    ],
    theory: [
      "Streaming lets the application pass text to synthesis while the rest of the answer is still being generated. Measure time to first token (TTFT) at the first non-empty text chunk and total generation time at stream completion.",
      "Keep caller and assistant messages in your application because chat requests are stateless. Bound the history and ask for short, spoken replies. Inspect finish reasons such as stop, length, and tool_calls before deciding how to continue.",
    ],
    practice: "Change the first empty chunk's timestamp from 30 ms to 80 ms and verify that TTFT stays at 120 ms. Then make that chunk contain text and compare.",
    expected: "TTFT: 120 ms\nTotal: 310 ms\nAssistant: We open at nine.",
    goal: "Stream a model reply and measure the first usable text separately from completion.",
    performance: "Record time to first text and total generation time. Move an empty event, then turn it into text, and see which measurement changes.",
    quiz: [
      {
        question: "What is the difference between TTFT and total time?",
        options: ["TTFT ends when generation finishes. Total time ends at the first text.","TTFT and total time both end at the first event, including empty events.","TTFT ends at the first usable text. Total time ends when generation finishes."],
        answer: 2,
        why: "TTFT measures the first usable text. Total time also includes generation of the remaining text.",
      },
      {
        question: "An empty event arrives at 80 ms and the first text at 120 ms. What is TTFT?",
        options: ["80 ms","120 ms","200 ms"],
        answer: 1,
        why: "An empty event contributes no usable text.",
      },
    ],
    fieldwork: "Stream a real model response for each completed turn. Measure TTFT, total time, and token usage when available as conversation history grows.",
    code: `messages = [
    {"role": "system", "content": "Answer in one short sentence."},
    {"role": "user", "content": "When do you open?"},
]
chunks = [(30, ""), (120, "We open"), (220, " at nine."), (310, "")]
text_chunks = [(ms, text) for ms, text in chunks if text]
reply = "".join(text for _, text in text_chunks)
messages.append({"role": "assistant", "content": reply})
print(f"TTFT: {text_chunks[0][0]} ms")
print(f"Total: {chunks[-1][0]} ms")
print("Assistant:", messages[-1]["content"])`,
  },
  {
    id: "b07",
    title: "The tool-calling loop",
    terms: [
      ["Tool call", "A request from the model for your application to run a specific function, such as looking up opening hours."],
      ["Arguments", "The inputs to a function. In the hours example, the weekday is an argument."],
      ["JSON Schema", "A description of the expected fields and allowed values in JSON data."],
      ["Timeout", "The maximum time the app will wait for an operation before treating it as failed."],
    ],
    theory: [
      "Describe tools with a function name and JSON Schema. Assemble streamed argument fragments before parsing. Validate the arguments and use an allow-listed function. Return a tool-role message with the original tool_call_id, then request a follow-up response.",
      "Bound the number of tool rounds. Give external lookups a timeout, return structured errors on failure, and log which tool ran. A tool result supplies the evidence behind a spoken claim.",
    ],
    practice: "Switch Saturday to Monday, try an invalid weekday, and change the function name to an unknown tool. Compare the results and confirm the call ID is preserved.",
    expected: 'The tool returns {"day": "Saturday", "hours": "Closed"} with tool_call_id call-1.',
    goal: "Validate a tool request, execute it, and return a result tied to its call ID.",
    performance: "Compare successful results, invalid arguments, and unknown tools. Check that every result stays associated with the original call ID.",
    quiz: [
      {
        question: "Who actually runs the lookup?",
        options: ["The application validates and executes the tool.","The model executes the tool against the business data.","The phone provider executes the lookup when it receives audio."],
        answer: 0,
        why: "Your application validates and executes the requested tool, then gives the result to the model.",
      },
      {
        question: "What links a tool result to the request that produced it?",
        options: ["The weekday","The function name","The tool call ID"],
        answer: 2,
        why: "The call ID distinguishes requests even when they invoke the same function.",
      },
    ],
    fieldwork: "Connect the validated loop to a business-hours data source. Trigger a timeout and confirm the model can explain that the hours could not be verified.",
    code: `import json

days = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")

def get_opening_hours(day):
    return {"day": day, "hours": "Closed" if day in days[-2:] else "09:00–17:00"}

tools = {"get_opening_hours": get_opening_hours}
name = "get_opening_hours"
fragments = ['{"day": "', 'Saturday"}']
try:
    args = json.loads("".join(fragments))
    if not isinstance(args, dict) or args.keys() != {"day"} or args["day"] not in days:
        raise ValueError("Expected one valid day")
    result = tools[name](**args)
except (ValueError, KeyError):
    result = {"error": "Invalid tool name or arguments"}

print({"role": "tool", "tool_call_id": "call-1", "content": json.dumps(result)})`,
  },
  {
    id: "b08",
    title: "Streaming text-to-speech",
    terms: [
      ["TTS", "Text-to-speech, the process of generating spoken audio from written words."],
      ["Sentence buffer", "A holding area that joins small pieces of text until there is a complete sentence to send for speech."],
      ["TTFA", "Time to first audio. It measures the wait between sending text for synthesis and receiving the first audio chunk."],
    ],
    theory: [
      "Aggregate LLM fragments into sentences before passing them to TTS. Keep spaces between fragments and flush unpunctuated text at the end. A production splitter also handles abbreviations such as Dr.",
      "Reuse a synthesis socket during the call when supported and group each reply under its own context ID. Request raw 8 kHz µ-law or convert synthesis output before playback. TTFA measures the time from sending text to receiving the first audio chunk. Extra buffering in both the app and provider increases this delay.",
    ],
    practice: "Add a third sentence across two fragments. Then remove its final punctuation and confirm the final flush still emits it.",
    expected: "Send to TTS: Hello there.\nSend to TTS: How can I help?\nSend to TTS: Just ask",
    goal: "Buffer streamed fragments into speakable text and flush the final phrase.",
    performance: "Count the phrases sent to synthesis and check their order. Verify the final unpunctuated phrase still appears after the flush.",
    quiz: [
      {
        question: "Why buffer text before synthesis?",
        options: ["Buffering makes every audio chunk exactly 20 ms.","A full phrase gives the synthesizer context for timing and intonation.","Buffering guarantees the model will finish faster."],
        answer: 1,
        why: "Complete sentences give the synthesizer more context for timing and intonation.",
      },
      {
        question: "The stream ends with text that has no final punctuation. What should the buffer do?",
        options: ["Flush the remaining text","Discard the remaining text","Wait indefinitely for punctuation"],
        answer: 0,
        why: "Flush at the end of the stream so the final phrase is spoken.",
      },
    ],
    fieldwork: "Stream sentences to a TTS provider, request matching phone audio, and log the first audio timestamp.",
    code: `import re

chunks = ["Hello", " there.", " How can I", " help? Just ask"]
buffer = ""
for chunk in chunks:
    buffer += chunk
    while (match := re.search(r"[.!?]", buffer)):
        end = match.end()
        print("Send to TTS:", buffer[:end].strip())
        buffer = buffer[end:]

if buffer.strip():
    print("Send to TTS:", buffer.strip())`,
  },
  {
    id: "b09",
    title: "Real-time playback pacing",
    terms: [
      ["Audio frame", "A small block of audio. In this lab, a frame holds 20 milliseconds of sound."],
      ["Pacing", "Sending audio frames at the rate the caller hears them, such as one frame every 20 milliseconds."],
      ["Real-time factor", "The time needed to generate audio divided by its playback time. Generating one second of audio in half a second gives a factor of 0.5."],
    ],
    theory: [
      "At 8 kHz PCMU, send one 160-byte frame every 20 ms. Sending all frames immediately moves the backlog into the provider playback buffer, making interruptions harder to coordinate.",
      "Use monotonic deadlines and advance them by the frame duration. After an idle gap, reset the schedule to avoid a catch-up burst. Real-time factor is generation time divided by generated audio duration. An average below 1 lets synthesis keep ahead of playback.",
    ],
    practice: "Set interrupt_at to 4 to let all frames play, then try 3. Compare the send times across the idle gap and count the discarded frames.",
    expected: "Frame 0 at 0 ms\nFrame 1 at 20 ms\nClear playback, discarded 2 local frames",
    goal: "Pace phone audio frames and clear queued playback on interruption.",
    performance: "Compare the send timestamps and discarded-frame counts across interruption points. Check that pacing resumes correctly across the idle gap.",
    quiz: [
      {
        question: "Why track absolute deadlines instead of sleeping 20 ms after every send?",
        options: ["Absolute deadlines make the codec encode faster.","Absolute deadlines eliminate buffering at the provider.","Absolute deadlines prevent processing overhead from accumulating into drift."],
        answer: 2,
        why: "Send and scheduling overhead otherwise accumulate on top of every sleep.",
      },
      {
        question: "Which queues should you clear when the caller interrupts playback?",
        options: ["Only the local queue","Both local and provider playback queues","Only the provider playback queue"],
        answer: 1,
        why: "Either queue can hold audio from the interrupted reply.",
      },
    ],
    fieldwork: "Measure pacing on live playback and clear both your local queue and the provider queue when the caller interrupts.",
    code: `from collections import deque

audio = bytes([0xFF]) * 640
frames = deque(audio[i:i + 160] for i in range(0, len(audio), 160))
available_at = [0, 0, 95, 95]  # Simulated monotonic milliseconds
interrupt_at = 2
deadline = 0
for index, arrival in enumerate(available_at):
    if index == interrupt_at:
        print(f"Clear playback, discarded {len(frames)} local frames")
        frames.clear()
        break
    deadline = max(deadline, arrival)
    print(f"Frame {index} at {deadline} ms")
    frames.popleft()
    deadline += 20`,
  },
  {
    id: "b10",
    title: "Build the full cascade",
    terms: [
      ["Cascade", "A series of steps where the output of one feeds the next. The caller's audio becomes text, the text becomes a reply, and the reply becomes audio."],
      ["Latency", "How long a step takes or how long the caller waits for a reply. Each stage can add to the total wait."],
      ["Frame alignment", "Combining incoming audio chunks into frames of the required size. Bytes left over from one chunk can start the next frame."],
    ],
    theory: [
      "The receive task forwards phone audio to STT. The listener puts finalized utterances on the turn queue. The brain consumes each turn and handles the LLM, tools, and TTS. The sender takes 160-byte frames from the audio queue and paces them back to the phone.",
      "Carry bytes left over from short TTS chunks into the next chunk. At reply end, pad the final short frame with PCMU silence (0xFF). Timestamp speech end, turn close, first LLM text, first sentence, first TTS audio, and first frame sent with a common clock.",
    ],
    practice: "Change the synthetic TTS chunk sizes. Verify that full frames move through the simulated cascade and any remaining bytes are padded. Then increase the tool-turn delay and compare the latency breakdown.",
    expected: "Caller turn: Are you open?\nPlayback frame lengths: [160, 160]\nServer total: 1301 ms\nCaller-side remainder: 179 ms",
    goal: "Connect the full cascade and compare server timing with caller-side timing.",
    performance: "Compare server and caller-side time for the same turn. Increase the tool delay and record which part of the timing breakdown changes.",
    quiz: [
      {
        question: "How do you estimate the latency outside your server?",
        options: ["Subtract server time from caller-side time for the same turn.","Subtract TTFT from total model generation time.","Use server time as the full caller-side latency."],
        answer: 0,
        why: "Subtract the server-measured interval from the caller-side interval for the same turn. Treat the remainder as an estimate.",
      },
      {
        question: "Caller-side latency is 1,480 ms and server time is 1,301 ms. What is the estimated remainder?",
        options: ["130 ms","2,781 ms","179 ms"],
        answer: 2,
        why: "1,480 ? 1,301 = 179 ms outside the server-measured interval.",
      },
    ],
    fieldwork: "Run ordinary and tool turns through your test number. Record caller-side timing and compare it with the six server timestamps.",
    code: `import asyncio

async def main():
    media = asyncio.Queue(maxsize=4)
    turns = asyncio.Queue(maxsize=2)
    audio = asyncio.Queue(maxsize=4)

    async def receive():
        await media.put(b"synthetic caller audio")

    async def listen():
        await media.get()
        await turns.put("Are you open?")

    async def brain():
        print("Caller turn:", await turns.get())
        pending = b""
        for chunk in (bytes([0xCE]) * 100, bytes([0xCE]) * 200):
            pending += chunk
            while len(pending) >= 160:
                await audio.put(pending[:160])
                pending = pending[160:]
        if pending:
            await audio.put(pending.ljust(160, b"\\xff"))
        await audio.put(None)

    async def send():
        lengths = []
        while (frame := await audio.get()) is not None:
            lengths.append(len(frame))
        print("Playback frame lengths:", lengths)

    async with asyncio.TaskGroup() as tasks:
        for stage in (receive, listen, brain, send):
            tasks.create_task(stage())

    tool_turn_delay = 0
    intervals = [440, 420 + tool_turn_delay, 230, 210, 1]
    labels = ["Endpointing", "First LLM text", "First sentence", "First audio", "Sender"]
    for label, interval in zip(labels, intervals):
        print(f"{label}: {interval} ms")
    server_total = sum(intervals)
    print(f"Server total: {server_total} ms")
    print(f"Caller-side remainder: {1480 + tool_turn_delay - server_total} ms")

if __name__ == "__main__":
    import sys
    if sys.platform == "emscripten":
        workbook_task = asyncio.ensure_future(main())
    else:
        asyncio.run(main())`,
  },
  {
    id: "b11",
    title: "Debug the hand-built agent",
    terms: [
      ["Barge-in", "When the caller starts speaking while the agent is still talking."],
      ["Backpressure", "What happens when one step receives work faster than it can process it. A growing queue is one sign."],
      ["Event loop", "The part of an async program that lets ready tasks take turns running. Blocking it can delay every task."],
      ["Provider coupling", "Depending on a specific service's message format in many parts of your code. A small adapter keeps those details in one place."],
    ],
    theory: [
      "Barge-in must cancel generation and synthesis, flush local audio, clear provider playback, and trim history to confirmed spoken content. Tag queued audio by reply so late arrivals from a canceled reply cannot resume playback.",
      "Bound queues and monitor lag to spot backpressure. Move blocking work off the async event loop. Keep provider-specific messages at the edges and use shared internal types so that changing a recognizer does not require rewriting the whole pipeline.",
    ],
    practice: "Remove the reply ID check and observe stale audio being accepted. Restore the check and reduce processing time to 15 ms per frame. Explain the change in lag.",
    expected: "Simulated backlog: 500 ms\nIgnore stale reply 1\nPlay reply 2",
    goal: "Diagnose growing frame backlog and prevent stale replies from reaching playback.",
    performance: "Compare backlog at 15 ms and 25 ms of work per 20 ms frame. Verify that stale reply audio is rejected after an interruption.",
    quiz: [
      {
        question: "What should conversation history contain after an interruption?",
        options: ["Keep the entire generated response, including unsent audio.","Keep the part of the response confirmed as spoken.","Erase every earlier completed assistant response."],
        answer: 1,
        why: "Keep the portion of the assistant response confirmed as spoken, using available playback acknowledgements or timing.",
      },
      {
        question: "What happens to backlog when each 20 ms frame takes 15 ms to process?",
        options: ["The queue can catch up.","Backlog grows by 5 ms per frame.","Backlog grows by 15 ms per frame."],
        answer: 0,
        why: "Processing takes less time than the arrival interval, leaving time to drain pending work.",
      },
    ],
    fieldwork: "Audit your cascade for all four failure modes. Try an interruption during generation, during synthesis, and after audio enters the provider queue.",
    code: `incoming_ms = 20
processing_ms = 30
frames = 50
lag_ms = max(0, (processing_ms - incoming_ms) * frames)
print(f"Simulated backlog: {lag_ms} ms")

active_reply = 2  # Caller interrupted reply 1
late_audio = [(1, b"old audio"), (2, b"new audio")]
for reply_id, payload in late_audio:
    if reply_id != active_reply:
        print(f"Ignore stale reply {reply_id}")
        continue
    print(f"Play reply {reply_id}")`,
  },
];
