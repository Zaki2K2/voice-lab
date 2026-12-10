/** The system map from the A01 study notes (Session 07): ten hops, the format on each arrow, and which lessons teach each hop. Plain data. */
export type Hop = { apis: string[]; similar: string[]; n: number; name: string; group: "sound" | "network" | "code"; format: string; what: string; lessons: string[] };
export type Extra = { id: string; name: string; what: string; after: number; lessons: string[] };

export const GROUPS = {
  sound: { title: "Hops 1–3: sound → bytes" },
  network: { title: "Hops 4–6: across the network" },
  code: { title: "Hops 7–10: your code + the AI" },
} as const;

const BASE: Omit<Hop, "apis" | "similar">[] = [
  { n: 1, name: "Microphone", group: "sound", format: "analog voltage", what: "The caller's voice pushes air against it; out comes a smooth, continuous voltage that rises and falls with the sound.", lessons: [] },
  { n: 2, name: "ADC (analog-to-digital converter)", group: "sound", format: "samples (numbers)", what: "Measures that voltage 8,000 times a second = sampling. Each measurement is rounded to a whole number from a fixed set of levels = quantisation.", lessons: ["A02", "A03"] },
  { n: 3, name: "Codec", group: "sound", format: "µ-law bytes (1 byte per sample)", what: "Squeezes each number into a single byte using a curve called µ-law.", lessons: ["A04", "A08"] },
  { n: 4, name: "RTP packets", group: "network", format: "µ-law inside RTP packets (20 ms chunks)", what: "Cuts the bytes into 20 ms chunks and wraps each in an RTP packet. Packets cross the phone carrier's network.", lessons: ["A07"] },
  { n: 5, name: "Telnyx", group: "network", format: "µ-law inside RTP", what: "The phone provider the agents run on. Answers the call and hands the audio to your software.", lessons: [] },
  { n: 6, name: "WebSocket", group: "network", format: "µ-law as base64 inside JSON", what: "One long-lived connection from Telnyx to your server. The µ-law bytes now travel as base64 text inside JSON messages.", lessons: ["A16", "A17"] },
  { n: 7, name: "Your server", group: "code", format: "16-bit PCM", what: "Decodes the base64 and turns µ-law back into 16-bit PCM, the plain list of numbers speech models expect.", lessons: [] },
  { n: 8, name: "STT (speech-to-text)", group: "code", format: "text \"Tuesday\"", what: "Listens to the PCM stream and sends back text: the word \"Tuesday\".", lessons: [] },
  { n: 9, name: "LLM", group: "code", format: "tokens", what: "Reads the text plus the conversation so far, streams back a reply as tokens (small pieces of words).", lessons: [] },
  { n: 10, name: "TTS (text-to-speech)", group: "code", format: "audio again", what: "Turns tokens into audio as soon as the first sentence is ready.", lessons: [] },
];

export const ROAD_BACK = "Reply converted to µ-law, sent in 20 ms chunks at exactly real-time pace; Telnyx carries it to the caller's phone.";

/** Side roads and call-setup topics that branch off the main path */
export const EXTRAS: Extra[] = [
  { id: "loud", name: "Side road: Loudness", what: "Measures how loud a signal really is.", after: 3, lessons: ["A05"] },
  { id: "resample", name: "Side road: Resampling", what: "Changes a signal from one sample rate to another. (soxr, ffmpeg)", after: 3, lessons: ["A06"] },
  { id: "sip", name: "SIP (before audio)", what: "Rings the line and sets up the call.", after: 4, lessons: ["A09", "A10", "A11", "A12", "A13"] },
  { id: "net", name: "Network problems", what: "Packets can arrive late, out of order, or not at all. Media must also get past home and office routers.", after: 4, lessons: ["A14", "A15"] },
];

/** The notes say Sessions 00–04 called hops 8–10 the cascade */
export const CASCADE_LESSONS = ["O01", "O02", "O03", "O04", "O05"];

/** APIs/tools the study notes name for each hop, and the similar options they list. Model names are as of spring 2025 per the notes: check current options. */
const DETAIL: Record<number, { apis: string[]; similar: string[] }> = {
  1: { apis: ["The caller's phone"], similar: [] },
  2: { apis: ["Phone hardware", "Lab tools: Python wave module + numpy, ffmpeg, SoX (generate and edit test audio)"], similar: [] },
  3: { apis: ["G.711 µ-law (PCMU)", "Lab: numpy encoder/decoder, checked against ffmpeg pcm_mulaw"], similar: ["A-law (PCMA), used in Europe and most other countries"] },
  4: { apis: ["RTP", "SIP + SDP for call setup", "Inspect with tshark / Wireshark and sngrep"], similar: [] },
  5: { apis: ["Telnyx phone number (test number) and its media stream; streams PCMU at 8 kHz by default"], similar: ["Twilio (PSTN)", "Asterisk (open-source SIP)"] },
  6: { apis: ["WebSocket: one long-lived connection, base64 audio inside JSON messages"], similar: ["WebRTC (Daily, LiveKit)", "FastRTC (Hugging Face)"] },
  7: { apis: ["base64 decode: Buffer.from(x, 'base64') in Node, base64.b64decode in Python", "numpy.frombuffer(b, '<i2') / buf.readInt16LE(i) for PCM16", "soxr.resample(samples, in_rate, out_rate)", "Pipecat"], similar: ["Frameworks and platforms the notes list: Pipecat Flows, Pipecat Cloud, Vapi, LayerCode, FastRTC"] },
  8: { apis: ["A streaming speech-to-text API"], similar: ["Deepgram", "Whisper (via Fal, Fireworks, Groq)", "Gladia"] },
  9: { apis: ["A streaming LLM API with tool calling"], similar: ["GPT-4o, GPT-4.1 / 4.1-mini, GPT-4o-mini", "Gemini 2.0 / 2.5 Flash", "Claude Sonnet (notes: about 300 ms slower first token in Feb 2025 data)", "Open models: Llama 4, Qwen, Llama 3", "Speech-to-speech instead of hops 8–10: OpenAI Realtime API, Gemini Live, Ultravox"] },
  10: { apis: ["A streaming text-to-speech API"], similar: ["Cartesia", "Rime", "ElevenLabs", "PlayAI + Groq"] },
};
export const HOPS: Hop[] = BASE.map((h) => ({ ...h, ...DETAIL[h.n] }));
export const ROAD_BACK_APIS = ["soxr.resample (TTS audio down to 8 kHz)", "µ-law encode", "Send one 20 ms chunk every 20 ms (real-time pacing)"];

/** Who already provides each technology and what you do about it. The first four rows are the owner's table, shared in chat; the rest follow the study notes. */
export const TECH: { tech: string; provided: string; todo: string }[] = [
  { tech: "PSTN connectivity", provided: "Telnyx", todo: "Configure" },
  { tech: "SIP signalling", provided: "Telnyx", todo: "Understand and debug" },
  { tech: "RTP packet handling", provided: "Telnyx, media transports", todo: "Understand" },
  { tech: "Audio encoding/decoding", provided: "Libraries, Pipecat", todo: "Configure and verify" },
  { tech: "Resampling between 8 / 16 / 24 kHz", provided: "soxr (Pipecat handles it too)", todo: "Declare the right rates in config; check the rate at each hop" },
  { tech: "WebSocket leg (Telnyx → your server)", provided: "Telnyx media stream", todo: "Receive the base64 µ-law JSON messages and decode them" },
  { tech: "STT / LLM / TTS", provided: "Streaming provider APIs", todo: "Choose, connect and measure latency" },
];
