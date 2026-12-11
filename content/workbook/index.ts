// Lightweight navigation metadata, transcribed from workbook p. 2.
export const WORKBOOK_INDEX = [
  {
    "code": "setup",
    "number": 1,
    "name": "Lab setup: uv, tools and secrets",
    "group": "Setup",
    "session": 6,
    "kind": "setup",
    "tools": [
      "uv",
      "Python 3.12",
      "numpy",
      "ffmpeg",
      "SoX",
      "tshark",
      "sngrep"
    ]
  },
  {
    "code": "a01",
    "number": 2,
    "name": "The system map",
    "group": "Sound and audio A01–A06",
    "session": 7,
    "kind": "drawing",
    "tools": [
      "Pen and paper"
    ]
  },
  {
    "code": "a02",
    "number": 3,
    "name": "Sampling and Nyquist",
    "group": "Sound and audio A01–A06",
    "session": 9,
    "kind": "code",
    "tools": [
      "numpy",
      "matplotlib",
      "ffmpeg"
    ]
  },
  {
    "code": "a03",
    "number": 4,
    "name": "Quantisation, PCM, frame maths",
    "group": "Sound and audio A01–A06",
    "session": 10,
    "kind": "code",
    "tools": [
      "Python wave"
    ]
  },
  {
    "code": "a04",
    "number": 5,
    "name": "µ-law and A-law",
    "group": "Sound and audio A01–A06",
    "session": 11,
    "kind": "code",
    "tools": [
      "numpy",
      "ffmpeg"
    ]
  },
  {
    "code": "a05",
    "number": 6,
    "name": "Loudness: dBFS, RMS, clipping",
    "group": "Sound and audio A01–A06",
    "session": 12,
    "kind": "code",
    "tools": [
      "numpy",
      "matplotlib"
    ]
  },
  {
    "code": "a06",
    "number": 7,
    "name": "Resampling",
    "group": "Sound and audio A01–A06",
    "session": 13,
    "kind": "code",
    "tools": [
      "numpy",
      "soxr"
    ]
  },
  {
    "code": "a07",
    "number": 8,
    "name": "RTP: audio as packets",
    "group": "Packets and codecs A07–A08",
    "session": 14,
    "kind": "code",
    "tools": [
      "scapy"
    ]
  },
  {
    "code": "a08",
    "number": 9,
    "name": "Codecs",
    "group": "Packets and codecs A07–A08",
    "session": 15,
    "kind": "code",
    "tools": [
      "ffmpeg"
    ]
  },
  {
    "code": "a09",
    "number": 10,
    "name": "SIP: the call ladder",
    "group": "SIP and SDP A09–A12",
    "session": 16,
    "kind": "drawing",
    "tools": [
      "Pen and paper"
    ]
  },
  {
    "code": "a10",
    "number": 11,
    "name": "SIP headers line by line",
    "group": "SIP and SDP A09–A12",
    "session": 18,
    "kind": "code",
    "tools": [
      "Python (optional)"
    ]
  },
  {
    "code": "sip-lesson-1",
    "number": 12,
    "name": "SIP Lesson 1 (Technical Venture)",
    "group": "SIP and SDP A09–A12",
    "session": 19,
    "kind": "code",
    "tools": [
      "Python"
    ]
  },
  {
    "code": "a11",
    "number": 13,
    "name": "SIP failures, codes and ports",
    "group": "SIP and SDP A09–A12",
    "session": 20,
    "kind": "code",
    "tools": [
      "Pen and paper",
      "Python"
    ]
  },
  {
    "code": "a12",
    "number": 14,
    "name": "SDP offer/answer, hold, DTMF",
    "group": "SIP and SDP A09–A12",
    "session": 21,
    "kind": "questions",
    "tools": [
      "Python (optional)"
    ]
  },
  {
    "code": "a13",
    "number": 15,
    "name": "Reading a real call in a capture",
    "group": "Captures and networks A13–A15",
    "session": 22,
    "kind": "capture",
    "tools": [
      "sngrep",
      "Wireshark/tshark",
      "softphone"
    ]
  },
  {
    "code": "a14",
    "number": 16,
    "name": "UDP, loss, jitter, latency",
    "group": "Captures and networks A13–A15",
    "session": 23,
    "kind": "code",
    "tools": [
      "scapy"
    ]
  },
  {
    "code": "a15",
    "number": 17,
    "name": "NAT, STUN, TURN, ICE",
    "group": "Captures and networks A13–A15",
    "session": 24,
    "kind": "questions",
    "tools": [
      "Python (optional)"
    ]
  },
  {
    "code": "a16",
    "number": 18,
    "name": "WebSocket handshake and framing",
    "group": "Web transport A16–A17",
    "session": 25,
    "kind": "code",
    "tools": [
      "websockets",
      "Wireshark/tshark"
    ]
  },
  {
    "code": "a17",
    "number": 19,
    "name": "WebRTC vs WebSocket",
    "group": "Web transport A16–A17",
    "session": 26,
    "kind": "writing",
    "tools": []
  }
] as const;
export const WORKBOOK_GROUPS = ["Setup", "Sound and audio A01–A06", "Packets and codecs A07–A08", "SIP and SDP A09–A12", "Captures and networks A13–A15", "Web transport A16–A17"] as const;
