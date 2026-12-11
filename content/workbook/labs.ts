// Source: docs/source/stage-a-lab-workbook.pdf. Rebuild: scripts/extract-workbook-content.py
import type { WorkbookLab } from './types';

export const WORKBOOK_LABS: WorkbookLab[] = [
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
    ],
    "pages": [
      3
    ],
    "task": "Set up voice-lab, pass all five tool checks, confirm git check-ignore names .env.",
    "workbookStatus": "Steps + commands",
    "why": [
      {
        "text": "Next video: The system map — follows one spoken word across every hop you're about to learn.",
        "page": 3
      }
    ],
    "steps": [
      {
        "text": "Set up voice-lab (uv, Python 3.12, numpy).",
        "page": 3
      },
      {
        "text": "Pass all five tool checks (Python + numpy, ffmpeg, SoX, tshark, sngrep).",
        "page": 3
      },
      {
        "text": "Confirm that git check-ignore names your .env file.",
        "page": 3
      }
    ],
    "scripts": [
      {
        "filename": "tool_checks.py",
        "code": "# NEW(text): live implementation of the workbook p.3 tool checks; install tips p.40.\nimport importlib, shutil, subprocess, sys\nchecks=[('Python + numpy',[sys.executable,'-c','import numpy; print(numpy.__version__)'],'winget install astral-sh.uv; uv add numpy'),\n ('ffmpeg',['ffmpeg','-version'],'winget install ffmpeg'),\n ('SoX',['sox','--version'],'winget install sox'),\n ('tshark',['tshark','--version'],'Wireshark installer (includes tshark, Npcap)'),\n ('sngrep',['sngrep','-V'],'Linux/macOS or WSL only'),\n ('git check-ignore .env',['git','check-ignore','.env'],'Confirm .env is ignored in the project .gitignore (p.3)')]\nfrom pathlib import Path\nimport os\nfor exe in (Path(os.environ.get('LOCALAPPDATA',''))/'Microsoft'/'WinGet'/'Packages').glob('ChrisBagwell.SoX*/sox-*/sox.exe'):\n    os.environ['PATH']=str(exe.parent)+os.pathsep+os.environ.get('PATH','')\nroot=Path(__file__).resolve()\nwhile root.name!='labs' and root!=root.parent:root=root.parent\nroot=root.parent\nfor name,args,tip in checks:\n    try:\n        r=subprocess.run(args,cwd=root,capture_output=True,text=True,timeout=15)\n        ok=r.returncode==0;detail=(r.stdout or r.stderr).strip().splitlines()\n        print(f'{\"PASS\" if ok else \"FAIL\"} {name}: {detail[0] if detail else \"no output\"}')\n        if not ok:print('  Install tip:',tip)\n    except (OSError,subprocess.TimeoutExpired) as e:\n        print(f'FAIL {name}: {e}'); print('  Install tip:',tip)\n",
        "page": 3,
        "fixes": [
          "NEW(text) Live checks for the workbook's five tools and git check-ignore .env; install tips come from p. 40."
        ],
        "provenance": "supplementary",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "Steps + commands",
    "knowledge": [
      {
        "text": "Set up voice-lab (uv, Python 3.12, numpy).",
        "page": 3
      },
      {
        "text": "Pass all five tool checks (Python + numpy, ffmpeg, SoX, tshark, sngrep).",
        "page": 3
      },
      {
        "text": "Confirm that git check-ignore names your .env file.",
        "page": 3
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "sngrep: Linux/macOS or WSL only",
        "page": 40
      },
      {
        "text": "Wireshark installer (includes tshark, Npcap)",
        "page": 40
      },
      {
        "text": "NEW(text) Live checks for the workbook's five tools and git check-ignore .env; install tips come from p. 40.",
        "page": 3
      }
    ],
    "installCommands": [
      "winget install astral-sh.uv",
      "uv add numpy matplotlib soxr scapy websockets",
      "winget install ffmpeg",
      "winget install sox",
      "git check-ignore .env"
    ],
    "browserCompatible": false,
    "modeReason": "uv, Python 3.12, numpy, ffmpeg, SoX, tshark, sngrep",
    "sourcePages": [
      {
        "page": 3,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 3\nLab 1 · Setup — Lab setup: uv, tools and secrets\nCourse task\nSet up voice-lab, pass all five tool checks, confirm git check-ignore names .env.\nTools\nuv, Python 3.12, numpy, ffmpeg, SoX, tshark, sngrep\nTheory\nVoice AI Session 06 notes\nStatus\nSteps + commands\n1\nSet up voice-lab (uv, Python 3.12, numpy).\n2\nPass all five tool checks (Python + numpy, ffmpeg, SoX, tshark, sngrep).\n3\nConfirm that git check-ignore names your .env file.\nNext video: The system map — follows one spoken word across every hop you're about\nto learn.\nThis video\nLab setup\nNext\nThe system map\nLater\nReading a real\ncall in a capture\nLater\nTelnyx Call\nControl webhooks\nLab\nEcho bot answers\nfirst call (L2)\nVideos and labs this one points to (order of the last three as mentioned)\nFigure 8. Where this video sits among the course videos and labs it mentions."
      }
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
    ],
    "pages": [
      4
    ],
    "task": "Redraw the map from memory: every hop, the format on each arrow, the video that teaches it.",
    "workbookStatus": "Answer key included",
    "why": [
      {
        "text": "Keep the drawing next to you for the rest of the course.",
        "page": 4
      }
    ],
    "steps": [
      {
        "text": "Close the video and redraw the map from memory.",
        "page": 4
      },
      {
        "text": "Include every hop, the data format on each arrow, and the title of the video that teaches it.",
        "page": 4
      },
      {
        "text": "Check it against the card.",
        "page": 4
      },
      {
        "text": "Keep the drawing next to you for the rest of the course.",
        "page": 4
      }
    ],
    "scripts": [],
    "workbookOutput": "Microphone\ncaller's phone\n1\nADC\n8,000 samples/s\n2\nCodec\nµ-law, 1 byte\n3\nRTP packets\n20 ms chunks\n4\nTelnyx\nphone provider\n5\nWebSocket\nTelnyx → server\n6\nYour server\nµ-law → PCM16\n7\nSTT\nspeech → text\n8\nLLM\ntext → tokens\n9\nTTS\ntokens → audio\n10\nanalog voltage\nsamples (numbers)\nµ-law bytes\nRTP over carrier\nbase64 in JSON\n16-bit PCM\nPCM stream\ntext \"Tuesday\"\ntokens\nCaller says \"Tuesday\"\nROAD BACK: TTS audio → µ-law → 20 ms chunks at real-time pace → Telnyx → caller\n(Real-time playback pacing)\nHops 1–3: sound → bytes        Hops 4–6: network        Hops 7–10: your code + AI\nAnswer key: the system map (from Session 07).",
    "knowledge": [
      {
        "text": "Hops 1–3: sound → bytes",
        "page": 4
      },
      {
        "text": "Hops 4–6: network",
        "page": 4
      },
      {
        "text": "Hops 7–10: your code + AI",
        "page": 4
      },
      {
        "text": "ROAD BACK: TTS audio → µ-law → 20 ms chunks at real-time pace → Telnyx → caller (Real-time playback pacing)",
        "page": 4
      }
    ],
    "selfChecks": [
      {
        "question": "Redraw the map from memory: every hop, the format on each arrow, the video that teaches it.",
        "answer": "Answer key: the system map (from Session 07).",
        "page": 4,
        "diagram": "system-map"
      }
    ],
    "notes": [],
    "installCommands": [],
    "browserCompatible": false,
    "modeReason": "Pen and paper",
    "sourcePages": [
      {
        "page": 4,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 4\nLab 2 · A01 — The system map\nCourse task\nRedraw the map from memory: every hop, the format on each arrow, the video\nthat teaches it.\nTools\nPen and paper\nTheory\nVoice AI Session 07 notes\nStatus\nAnswer key included\n1\nClose the video and redraw the map from memory.\n2\nInclude every hop, the data format on each arrow, and the title of the video\nthat teaches it.\n3\nCheck it against the card.\n4\nKeep the drawing next to you for the rest of the course.\nAnswer key: the system map (from Session 07).\nMicrophone\ncaller's phone\n1\nADC\n8,000 samples/s\n2\nCodec\nµ-law, 1 byte\n3\nRTP packets\n20 ms chunks\n4\nTelnyx\nphone provider\n5\nWebSocket\nTelnyx → server\n6\nYour server\nµ-law → PCM16\n7\nSTT\nspeech → text\n8\nLLM\ntext → tokens\n9\nTTS\ntokens → audio\n10\nanalog voltage\nsamples (numbers)\nµ-law bytes\nRTP over carrier\nbase64 in JSON\n16-bit PCM\nPCM stream\ntext \"Tuesday\"\ntokens\nCaller says \"Tuesday\"\nROAD BACK: TTS audio → µ-law → 20 ms chunks at real-time pace → Telnyx → caller\n(Real-time playback pacing)\nHops 1–3: sound → bytes        Hops 4–6: network        Hops 7–10: your code + AI\nAnswer key: the system map (from Session 07)."
      }
    ],
    "special": {
      "diagrams": [
        {
          "id": "system-map",
          "title": "Answer key: the system map (from Session 07).",
          "page": 4,
          "nodes": [
            {
              "name": "Microphone",
              "detail": "caller's phone",
              "format": "analog voltage"
            },
            {
              "name": "ADC",
              "detail": "8,000 samples/s",
              "format": "samples (numbers)"
            },
            {
              "name": "Codec",
              "detail": "µ-law, 1 byte",
              "format": "µ-law bytes"
            },
            {
              "name": "RTP packets",
              "detail": "20 ms chunks",
              "format": "RTP over carrier"
            },
            {
              "name": "Telnyx",
              "detail": "phone provider",
              "format": "base64 in JSON"
            },
            {
              "name": "WebSocket",
              "detail": "Telnyx → server",
              "format": "16-bit PCM"
            },
            {
              "name": "Your server",
              "detail": "µ-law → PCM16",
              "format": "PCM stream"
            },
            {
              "name": "STT",
              "detail": "speech → text",
              "format": "text \"Tuesday\""
            },
            {
              "name": "LLM",
              "detail": "text → tokens",
              "format": "tokens"
            },
            {
              "name": "TTS",
              "detail": "tokens → audio",
              "format": ""
            }
          ]
        }
      ]
    }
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
    ],
    "pages": [
      5,
      6
    ],
    "task": "5 kHz tone at 48 kHz → 8 kHz two ways; find the 3 kHz alias in only one.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "Why every 6th sample: 48,000 ÷ 6 = 8,000. Dropping samples with no filter is exactly \"sampling without an anti-alias filter\".",
        "page": 5
      }
    ],
    "steps": [
      {
        "text": "generate a 5,000 Hz tone at 48 kHz",
        "page": 5
      },
      {
        "text": "bring it down to 8 kHz twice — once by keeping every 6th sample, once with ffmpeg's filtered resampler",
        "page": 5
      },
      {
        "text": "plot both spectra and find the 3,000 Hz alias in only one of them.",
        "page": 5
      }
    ],
    "scripts": [
      {
        "filename": "sampling_lab.py",
        "code": "# sampling_lab.py - 5 kHz tone, 48 kHz -> 8 kHz two ways\nimport numpy as np, wave, subprocess\nimport matplotlib.pyplot as plt\n \ndef save(path, x, fs):            # write 16-bit mono WAV\n    with wave.open(path, 'wb') as w:\n        w.setnchannels(1); w.setsampwidth(2); w.setframerate(fs)\n        w.writeframes((x * 32767).astype(np.int16).tobytes())\n \ndef load(path):\n    with wave.open(path, 'rb') as w:\n        return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768\n \nfs = 48000\nt = np.arange(fs) / fs                   # 1 second\ntone = 0.5 * np.sin(2 * np.pi * 5000 * t)\nsave('tone_48k.wav', tone, fs)\n \nnaive = tone[::6]                        # keep every 6th sample, NO filter\nsubprocess.run(['ffmpeg', '-y', '-i', 'tone_48k.wav', '-ar', '8000', 'ffmpeg_8k.wav'])\nfiltered = load('ffmpeg_8k.wav')         # ffmpeg filters, then resamples\n \nfor i, (name, x) in enumerate([('every 6th', naive), ('ffmpeg', filtered)]):\n    spec = np.abs(np.fft.rfft(x * np.hanning(len(x))))\n    freqs = np.fft.rfftfreq(len(x), 1 / 8000)\n    plt.subplot(1, 2, i + 1)\n    plt.plot(freqs, 20 * np.log10(spec + 1e-12)); plt.title(name)\n    plt.xlabel('Hz')\nplt.show()\n",
        "page": 5,
        "fixes": [],
        "provenance": "workbook",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "Method\nStrongest\nfrequency\nResult\nKeep every 6th sample (no\nfilter)\n3,000 Hz\nFull-strength alias — same loudness as the\noriginal tone\nffmpeg filtered resampler\nnone\nEssentially silence: the 5 kHz tone was removed\nbefore downsampling (~190 dB below the\nalias); only a tiny click at the very first samples",
    "knowledge": [
      {
        "text": "Keep every 6th sample (no filter): 3,000 Hz",
        "page": 6
      },
      {
        "text": "Full-strength alias — same loudness as the original tone",
        "page": 6
      },
      {
        "text": "Essentially silence: the 5 kHz tone was removed before downsampling (~190 dB below the alias); only a tiny click at the very first samples",
        "page": 6
      },
      {
        "text": "5,000 Hz is above 8 kHz's Nyquist frequency (4,000 Hz), so the anti-alias filter removes it completely.",
        "page": 6
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "Run it with uv run python sampling_lab.py inside your voice-lab project (Session 06), after uv add numpy matplotlib.",
        "page": 5
      }
    ],
    "installCommands": [
      "uv add numpy matplotlib"
    ],
    "browserCompatible": false,
    "modeReason": "numpy, matplotlib, ffmpeg",
    "sourcePages": [
      {
        "page": 5,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 5\nLab 3 · A02 — Sampling and Nyquist\nCourse task\n5 kHz tone at 48 kHz → 8 kHz two ways; find the 3 kHz alias in only one.\nTools\nnumpy, matplotlib, ffmpeg\nTheory\nVoice AI Session 09 notes\nStatus\nRun ✔\nTask from the video: generate a 5,000 Hz tone at 48 kHz, bring it down to 8 kHz twice\n— once by keeping every 6th sample, once with ffmpeg's filtered resampler —\nplot both spectra and find the 3,000 Hz alias in only one of them.\nWhy every 6th sample: 48,000 ÷ 6 = 8,000. Dropping samples with no filter is exactly \"sampling\nwithout an anti-alias filter\".\nSimple code (my version — file name: sampling_lab.py)\n# sampling_lab.py - 5 kHz tone, 48 kHz -> 8 kHz two ways\nimport numpy as np, wave, subprocess\nimport matplotlib.pyplot as plt\n \ndef save(path, x, fs):            # write 16-bit mono WAV\n    with wave.open(path, 'wb') as w:\n        w.setnchannels(1); w.setsampwidth(2); w.setframerate(fs)\n        w.writeframes((x * 32767).astype(np.int16).tobytes())\n \ndef load(path):\n    with wave.open(path, 'rb') as w:\n        return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768\n \nfs = 48000\nt = np.arange(fs) / fs                   # 1 second\ntone = 0.5 * np.sin(2 * np.pi * 5000 * t)\nsave('tone_48k.wav', tone, fs)\n \nnaive = tone[::6]                        # keep every 6th sample, NO filter\nsubprocess.run(['ffmpeg', '-y', '-i', 'tone_48k.wav', '-ar', '8000', 'ffmpeg_8k.wav'])\nfiltered = load('ffmpeg_8k.wav')         # ffmpeg filters, then resamples\n \nfor i, (name, x) in enumerate([('every 6th', naive), ('ffmpeg', filtered)]):\n    spec = np.abs(np.fft.rfft(x * np.hanning(len(x))))\n    freqs = np.fft.rfftfreq(len(x), 1 / 8000)\n    plt.subplot(1, 2, i + 1)\n    plt.plot(freqs, 20 * np.log10(spec + 1e-12)); plt.title(name)\n    plt.xlabel('Hz')\nplt.show()\nRun it with uv run python sampling_lab.py inside your voice-lab project (Session 06), after uv\nadd numpy matplotlib. ffmpeg-only version of the filtered step: ffmpeg -i tone_48k.wav -ar\n8000 ffmpeg_8k.wav."
      },
      {
        "page": 6,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 6\nMy actual result\nMethod\nStrongest\nfrequency\nResult\nKeep every 6th sample (no\nfilter)\n3,000 Hz\nFull-strength alias — same loudness as the\noriginal tone\nffmpeg filtered resampler\nnone\nEssentially silence: the 5 kHz tone was removed\nbefore downsampling (~190 dB below the\nalias); only a tiny click at the very first samples\nFigure 7. Real lab output: the 3,000 Hz alias appears only in the unfiltered version.\nWhy the filtered file is silent\n5,000 Hz is above 8 kHz's Nyquist frequency (4,000 Hz), so the anti-alias filter removes\nit completely. The correct answer to \"play a 5 kHz tone on a phone line\" is nothing, not\na 3 kHz tone. (My explanation.)"
      }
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
    ],
    "pages": [
      7
    ],
    "task": "Read a WAV header; compute duration and bytes per 20 ms; check against file size.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "Every number in the video checks out: 16,000 bytes/s, 320 bytes per 20 ms, and the file size equals data + 44-byte header.",
        "page": 7
      }
    ],
    "steps": [
      {
        "text": "open a WAV with Python's wave module",
        "page": 7
      },
      {
        "text": "read its rate, channels, sample width and frame count",
        "page": 7
      },
      {
        "text": "compute its duration and bytes per 20 ms",
        "page": 7
      },
      {
        "text": "check both against the file's real size.",
        "page": 7
      }
    ],
    "scripts": [
      {
        "filename": "wav_lab.py",
        "code": "# wav_lab.py - read a WAV header and check the frame maths\nimport wave, os\n \npath = 'test.wav'                 # any WAV file\nwith wave.open(path, 'rb') as w:\n    rate = w.getframerate()       # samples per second\n    ch = w.getnchannels()         # 1 = mono\n    width = w.getsampwidth()      # bytes per sample (2 = 16-bit)\n    frames = w.getnframes()       # samples per channel\n \nbytes_per_sec = rate * width * ch\ndata_bytes = frames * width * ch\nduration = data_bytes / bytes_per_sec\nper_20ms = int(rate * 0.02) * width * ch\n \nprint('rate', rate, 'channels', ch, 'width', width, 'frames', frames)\nprint('duration (s):', duration)\nprint('bytes per 20 ms:', per_20ms)\nprint('data + 44 header =', data_bytes + 44, '| real size =', os.path.getsize(path))\n",
        "page": 7,
        "fixes": [],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "rate: 8000 channels: 1 sample width: 2 frames: 16000\nbytes per second: 16000\nduration (s): 2.0\nbytes per 20 ms: 320\ndata bytes: 32000 + 44 header = 32044 | real file size: 32044\n1000 -> E8 03 | -2 -> FE FF",
    "knowledge": [
      {
        "text": "bytes per second: 16000",
        "page": 7
      },
      {
        "text": "duration (s): 2.0",
        "page": 7
      },
      {
        "text": "bytes per 20 ms: 320",
        "page": 7
      },
      {
        "text": "data bytes: 32000 + 44 header = 32044 | real file size: 32044",
        "page": 7
      },
      {
        "text": "1000 -> E8 03 | -2 -> FE FF",
        "page": 7
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "No test file? Make one: sox -n -r 8000 -b 16 -c 1 test.wav synth 2 sine 440 (Session 06 tool), or with numpy as in my run.",
        "page": 7
      },
      {
        "text": "Note: if a WAV has extra chunks, the header is bigger than 44 bytes and the size check will differ by those extra bytes.",
        "page": 7
      }
    ],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "Python wave",
    "sourcePages": [
      {
        "page": 7,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 7\nLab 4 · A03 — Quantisation, PCM, frame maths\nCourse task\nRead a WAV header; compute duration and bytes per 20 ms; check against file\nsize.\nTools\nPython wave\nTheory\nVoice AI Session 10 notes\nStatus\nRun ✔\nTask: open a WAV with Python's wave module, read its rate, channels, sample width\nand frame count, compute its duration and bytes per 20 ms, and check both against\nthe file's real size.\nSimple code (my version — file name: wav_lab.py)\n# wav_lab.py - read a WAV header and check the frame maths\nimport wave, os\n \npath = 'test.wav'                 # any WAV file\nwith wave.open(path, 'rb') as w:\n    rate = w.getframerate()       # samples per second\n    ch = w.getnchannels()         # 1 = mono\n    width = w.getsampwidth()      # bytes per sample (2 = 16-bit)\n    frames = w.getnframes()       # samples per channel\n \nbytes_per_sec = rate * width * ch\ndata_bytes = frames * width * ch\nduration = data_bytes / bytes_per_sec\nper_20ms = int(rate * 0.02) * width * ch\n \nprint('rate', rate, 'channels', ch, 'width', width, 'frames', frames)\nprint('duration (s):', duration)\nprint('bytes per 20 ms:', per_20ms)\nprint('data + 44 header =', data_bytes + 44, '| real size =', os.path.getsize(path))\nNo test file? Make one: sox -n -r 8000 -b 16 -c 1 test.wav synth 2 sine 440 (Session 06\ntool), or with numpy as in my run. Note: if a WAV has extra chunks, the header is bigger than 44\nbytes and the size check will differ by those extra bytes.\nMy actual output\nrate: 8000 channels: 1 sample width: 2 frames: 16000\nbytes per second: 16000\nduration (s): 2.0\nbytes per 20 ms: 320\ndata bytes: 32000 + 44 header = 32044 | real file size: 32044\n1000 -> E8 03 | -2 -> FE FF\nResult\nEvery number in the video checks out: 16,000 bytes/s, 320 bytes per 20 ms, and the file\nsize equals data + 44-byte header."
      }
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
    ],
    "pages": [
      8
    ],
    "task": "Write the encoder/decoder, round-trip a WAV, compare with ffmpeg pcm_mulaw.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "Your decoder should match ffmpeg on all 256 bytes; a few encoded bytes may land one step apart, and G.711 allows that.",
        "page": 8
      }
    ],
    "steps": [
      {
        "text": "write the encoder and decoder",
        "page": 8
      },
      {
        "text": "round-trip a WAV file",
        "page": 8
      },
      {
        "text": "compare your bytes with ffmpeg's pcm_mulaw encoder.",
        "page": 8
      }
    ],
    "scripts": [
      {
        "filename": "workbook_commands.py",
        "code": "# NEW(text): Python wrapper for the verbatim ffmpeg commands printed on workbook p. 8.\n# The workbook does not print encoder/decoder Python source; none is attributed to it.\nimport subprocess\nfor args in [\n ['ffmpeg','-i','in.wav','-c:a','pcm_mulaw','-f','mulaw','ff.ul'],\n ['ffmpeg','-f','mulaw','-ar','8000','-ac','1','-i','all.ul','-f','s16le','all.raw'],\n]:\n    print(' '.join(args),flush=True)\n    # NEW(text): -y allows repeated runs in this isolated lab folder.\n    subprocess.run([args[0],'-y',*args[1:]],check=True,stdin=subprocess.DEVNULL)\n",
        "page": 8,
        "fixes": [
          "NEW(text) Python runner wrapper for the workbook's ffmpeg commands; the workbook does not print a Python encoder/decoder."
        ],
        "provenance": "supplementary",
        "browserCompatible": false
      },
      {
        "filename": "mulaw.py",
        "code": "# mulaw.py - G.711 u-law encoder and decoder in numpy\nimport numpy as np\n \ndef encode(pcm16):\n    x = pcm16.astype(np.int32) >> 2            # drop 2 bits -> 14-bit\n    sign = (x < 0).astype(np.int32)            # note the sign\n    mag = np.minimum(np.abs(x), 8158) + 33     # clip size, add bias 33\n    seg = np.floor(np.log2(mag)).astype(np.int32) - 5   # segment 0..7\n    step = (mag >> (seg + 1)) & 0x0F           # 4-bit step\n    byte = (sign << 7) | (seg << 4) | step     # pack\n    return (~byte & 0xFF).astype(np.uint8)     # flip every bit\n \ndef decode(ulaw):\n    u = ~ulaw.astype(np.int32) & 0xFF          # undo the flip\n    seg = (u >> 4) & 0x07\n    mag = (((u & 0x0F) << 3) + 0x84) << seg    # rebuild size (16-bit scale)\n    mag = mag - 0x84                           # remove the bias\n    return np.where(u & 0x80, -mag, mag).astype(np.int16)\n \nTABLE = decode(np.arange(256, dtype=np.uint8))  # decode all 256 bytes once\ndef decode_fast(ulaw):\n    return TABLE[ulaw]                          # one lookup per sample\n",
        "page": 8,
        "fixes": [
          "NEW(text) Master cheatsheet supplement: mulaw.py copied from Master Study Notes p. 127; the workbook task is on p. 8."
        ],
        "provenance": "supplementary",
        "browserCompatible": false
      },
      {
        "filename": "measure_decoder.py",
        "code": "# NEW(text): inspect ffmpeg-decoded all-256-byte output for workbook p.8 numeric checks.\n# Encoder/decoder source: user-supplied Master cheatsheet p.127 (mulaw.py).\nimport numpy as np\nimport wave\nfrom mulaw import encode,decode\nfrom pathlib import Path\nx=np.frombuffer(Path('all.raw').read_bytes(),'<i2')\nprint('ffmpeg decoded bytes:',len(x),'range:',int(min(x)),int(max(x)))\nlevels=np.unique(x.astype(int));steps=np.diff(levels);steps=steps[steps>0]\nprint('Decoded step sizes:',int(min(steps)),int(max(steps)))\nprint('Levels inside +/-1%:',int(sum(abs(levels)<=32768*.01)))\nencoded=Path('ff.ul').read_bytes()\nprint('Encoded 3-second PCMU size:',len(encoded),'B')\nours=decode(np.arange(256,dtype=np.uint8))\nprint('Master decoder vs ffmpeg all 256 bytes identical:',np.array_equal(ours,x))\nwith wave.open('in.wav','rb') as w:\n    rate=w.getframerate();pcm=np.frombuffer(w.readframes(w.getnframes()),'<i2')\nours_encoded=encode(pcm);ff=np.frombuffer(encoded,dtype=np.uint8)\ndiff=abs(ours_encoded.astype(int)-ff.astype(int));n=int(sum(diff!=0))\nprint(f'Encoder identical: {100*(len(ff)-n)/len(ff):.2f}%; {n} bytes differ; largest step {max(diff)}')\nprint(f'encode(0): 0x{int(encode(np.array([0],dtype=np.int16))[0]):02X}')\nwith wave.open('roundtrip.wav','wb') as w:\n    w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(decode(ours_encoded).astype('<i2').tobytes())\n",
        "page": 8,
        "fixes": [
          "NEW(text) Measurement harness for the master cheatsheet encoder/decoder and workbook p. 8 comparison task."
        ],
        "provenance": "supplementary",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "Check\nResult\nDecoder vs ffmpeg, all 256 bytes\nIdentical ✔\nEncoder vs ffmpeg on a 3 s test file\n(24,000 samples)\n99.26% identical; 177 bytes differ, every one by\nexactly 1 step ✔ (allowed)\nSilence\nencode(0) = 0xFF; A-law silence from ffmpeg = 0xD5\n✔\nStep sizes\nsmallest 8, largest 1,024 ✔\nDecoder range\n−32,124 … +32,124\nLevels inside ±1%\n57 (µ-law) vs 3 (plain 8-bit) ✔\nCurve\n1% → 22.8%, 10% → 59.1% ✔\nMis-decode maths\n80,000 bytes → 40,000 samples → 5.0 s ✔",
    "knowledge": [
      {
        "text": "Decoder vs ffmpeg, all 256 bytes: Identical ✔",
        "page": 8
      },
      {
        "text": "99.26% identical; 177 bytes differ, every one by exactly 1 step ✔ (allowed)",
        "page": 8
      },
      {
        "text": "encode(0) = 0xFF; A-law silence from ffmpeg = 0xD5 ✔",
        "page": 8
      },
      {
        "text": "Step sizes: smallest 8, largest 1,024 ✔",
        "page": 8
      },
      {
        "text": "Decoder range: −32,124 … +32,124",
        "page": 8
      },
      {
        "text": "Mis-decode maths: 80,000 bytes → 40,000 samples → 5.0 s ✔",
        "page": 8
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "NEW(text) Python runner wrapper for the workbook's ffmpeg commands; the workbook does not print a Python encoder/decoder.",
        "page": 8
      },
      {
        "text": "NEW(text) Master cheatsheet supplement: mulaw.py copied from Master Study Notes p. 127; the workbook task is on p. 8.",
        "page": 8
      },
      {
        "text": "NEW(text) Measurement harness for the master cheatsheet encoder/decoder and workbook p. 8 comparison task.",
        "page": 8
      }
    ],
    "installCommands": [
      "winget install ffmpeg"
    ],
    "browserCompatible": false,
    "modeReason": "numpy, ffmpeg",
    "sourcePages": [
      {
        "page": 8,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 8\nLab 5 · A04 — µ-law and A-law\nCourse task\nWrite the encoder/decoder, round-trip a WAV, compare with ffmpeg pcm_mulaw.\nTools\nnumpy, ffmpeg\nTheory\nVoice AI Session 11 notes\nStatus\nRun ✔\nTask: write the encoder and decoder, round-trip a WAV file, compare your bytes with\nffmpeg's pcm_mulaw encoder. Your decoder should match ffmpeg on all 256\nbytes; a few encoded bytes may land one step apart, and G.711 allows that.\nffmpeg commands (my additions)\n# encode a 16-bit WAV to raw u-law bytes\nffmpeg -i in.wav -c:a pcm_mulaw -f mulaw ff.ul\n# decode all 256 possible bytes to 16-bit PCM to compare with your table\nffmpeg -f mulaw -ar 8000 -ac 1 -i all.ul -f s16le all.raw\nMy results\nCheck\nResult\nDecoder vs ffmpeg, all 256 bytes\nIdentical ✔\nEncoder vs ffmpeg on a 3 s test file\n(24,000 samples)\n99.26% identical; 177 bytes differ, every one by\nexactly 1 step ✔ (allowed)\nSilence\nencode(0) = 0xFF; A-law silence from ffmpeg = 0xD5\n✔\nStep sizes\nsmallest 8, largest 1,024 ✔\nDecoder range\n−32,124 … +32,124\nLevels inside ±1%\n57 (µ-law) vs 3 (plain 8-bit) ✔\nCurve\n1% → 22.8%, 10% → 59.1% ✔\nMis-decode maths\n80,000 bytes → 40,000 samples → 5.0 s ✔"
      }
    ],
    "special": {
      "commands": [
        "ffmpeg -i in.wav -c:a pcm_mulaw -f mulaw ff.ul",
        "ffmpeg -f mulaw -ar 8000 -ac 1 -i all.ul -f s16le all.raw"
      ]
    }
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
    ],
    "pages": [
      9,
      10
    ],
    "task": "dBFS of every 20 ms, plot, mark speech/silence, count full-scale samples.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "The clipped section's RMS looks like normal speech, but its peak keeps hitting 0 dBFS.",
        "page": 10
      }
    ],
    "steps": [
      {
        "text": "compute the dBFS of every 20 ms of a test-call recording",
        "page": 9
      },
      {
        "text": "plot it",
        "page": 9
      },
      {
        "text": "mark speech and silence on the plot",
        "page": 9
      },
      {
        "text": "count how many samples hit full scale.",
        "page": 9
      }
    ],
    "scripts": [
      {
        "filename": "loudness_lab.py",
        "code": "# loudness_lab.py - per-20 ms dBFS, peak and clipping for a recording\nimport numpy as np, wave\nFULL = 32768                      # full scale for 16-bit PCM\n \ndef load(path):\n    with wave.open(path, 'rb') as w:\n        rate = w.getframerate()\n        x = np.frombuffer(w.readframes(w.getnframes()), '<i2')\n    return x, rate\n \ndef dbfs(v):\n    return 20 * np.log10(np.maximum(v, 1e-9) / FULL)\n \ndef frames(x, rate, ms=20):\n    n = int(rate * ms / 1000)                 # 160 samples at 8 kHz\n    k = len(x) // n\n    return x[:k * n].reshape(k, n).astype(np.float64)\n \ndef measure(x, rate):\n    f = frames(x, rate)\n    rms = np.sqrt(np.mean(f ** 2, axis=1))    # square, mean, root\n    peak = np.max(np.abs(f), axis=1)\n    return dbfs(rms), dbfs(peak)\n \ndef clip_report(x):\n    at_full = (x == 32767) | (x == -32768)\n    runs, run = 0, 0\n    for hit in at_full:                       # runs of >= 3 identical max values\n        run = run + 1 if hit else 0\n        if run == 3: runs += 1\n    return int(at_full.sum()), runs\n \n# usage:\n# x, rate = load('test_call.wav')\n# rms_db, peak_db = measure(x, rate)   # one value per 20 ms\n# print(clip_report(x))                # (samples at full scale, clip runs)\n",
        "page": 9,
        "fixes": [],
        "provenance": "workbook",
        "browserCompatible": true
      },
      {
        "filename": "measure_recording.py",
        "code": "# NEW(text): runnable harness for commented usage on workbook p. 9 and plot on p. 10.\nfrom loudness_lab import load, measure, clip_report, dbfs\nimport numpy as np\nimport matplotlib.pyplot as plt\nx,rate=load('test_call.wav'); rms_db,peak_db=measure(x,rate)\nprint('Stand-in: generated, not the course file')\nfor i,name in enumerate(['Silence (quiet room)','Clear talker','Quiet talker','Clipped talker']):\n    section=x[i*20000:(i+1)*20000]; rms,peak=measure(section,rate)\n    print(f'{name}: overall {dbfs(np.sqrt(np.mean(section.astype(float)**2))):.1f} dBFS; median frame {np.median(rms):.1f}; max peak {max(peak):.1f}; full-scale samples/runs {clip_report(section)}')\nplt.plot(np.arange(len(rms_db))*0.02,rms_db,label='20 ms RMS')\nplt.plot(np.arange(len(peak_db))*0.02,peak_db,label='20 ms peak')\nfor i,name in enumerate(['Silence','Clear','Quiet','Clipped']): plt.text(i*2.5+0.1,-10,name)\nplt.xlabel('Seconds');plt.ylabel('dBFS');plt.legend();plt.tight_layout();plt.savefig('loudness.png')\n",
        "page": 10,
        "fixes": [
          "NEW(text) Runnable harness for the workbook's measurement functions and per-frame plot; the original usage stays commented."
        ],
        "provenance": "supplementary",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "Section\nTypical RMS per 20\nms\nMax peak\nSamples at full scale\nSilence (quiet room)\n−66 dBFS\n≈ −54\n0\nClear talker (−19 overall)\n−24 (median frame)\n≈ −6\n0\nQuiet talker (−35 overall)\n−40 (median frame)\n≈ −22\n0\nClipped talker\n−23.5 (looks normal!)\n0.0\n676 (132 runs of ≥ 3)",
    "knowledge": [
      {
        "text": "Silence (quiet room): −66 dBFS",
        "page": 10
      },
      {
        "text": "Clear talker (−19 overall): −24 (median frame)",
        "page": 10
      },
      {
        "text": "Quiet talker (−35 overall): −40 (median frame)",
        "page": 10
      },
      {
        "text": "Clipped talker: −23.5 (looks normal!)",
        "page": 10
      },
      {
        "text": "676 (132 runs of ≥ 3)",
        "page": 10
      },
      {
        "text": "The median 20 ms frame is lower than the section's overall RMS because pauses between syllables pull it down.",
        "page": 10
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "I don't have a Voltek test-call recording, so I built a synthetic 10 s call at 8 kHz: quiet room at −66 dBFS, a clear talker at −19, a quiet talker at −35, and a talker at a normal level whose loud bursts clip.",
        "page": 9
      },
      {
        "text": "If your recording is µ-law, decode it first with Session 11's decoder.",
        "page": 10
      },
      {
        "text": "NEW(text) Runnable harness for the workbook's measurement functions and per-frame plot; the original usage stays commented.",
        "page": 10
      }
    ],
    "installCommands": [
      "uv add numpy matplotlib"
    ],
    "browserCompatible": true,
    "modeReason": "numpy, matplotlib",
    "sourcePages": [
      {
        "page": 9,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 9\nLab 6 · A05 — Loudness: dBFS, RMS, clipping\nCourse task\ndBFS of every 20 ms, plot, mark speech/silence, count full-scale samples.\nTools\nnumpy, matplotlib\nTheory\nVoice AI Session 12 notes\nStatus\nRun ✔\nTask: compute the dBFS of every 20 ms of a test-call recording, plot it, mark speech\nand silence on the plot, and count how many samples hit full scale.\nI don't have a Voltek test-call recording, so I built a synthetic 10 s call at 8 kHz: quiet room at\n−66 dBFS, a clear talker at −19, a quiet talker at −35, and a talker at a normal level whose loud\nbursts clip.\nCode (my version, tested — file name: loudness_lab.py)\n# loudness_lab.py - per-20 ms dBFS, peak and clipping for a recording\nimport numpy as np, wave\nFULL = 32768                      # full scale for 16-bit PCM\n \ndef load(path):\n    with wave.open(path, 'rb') as w:\n        rate = w.getframerate()\n        x = np.frombuffer(w.readframes(w.getnframes()), '<i2')\n    return x, rate\n \ndef dbfs(v):\n    return 20 * np.log10(np.maximum(v, 1e-9) / FULL)\n \ndef frames(x, rate, ms=20):\n    n = int(rate * ms / 1000)                 # 160 samples at 8 kHz\n    k = len(x) // n\n    return x[:k * n].reshape(k, n).astype(np.float64)\n \ndef measure(x, rate):\n    f = frames(x, rate)\n    rms = np.sqrt(np.mean(f ** 2, axis=1))    # square, mean, root\n    peak = np.max(np.abs(f), axis=1)\n    return dbfs(rms), dbfs(peak)\n \ndef clip_report(x):\n    at_full = (x == 32767) | (x == -32768)\n    runs, run = 0, 0\n    for hit in at_full:                       # runs of >= 3 identical max values\n        run = run + 1 if hit else 0\n        if run == 3: runs += 1\n    return int(at_full.sum()), runs\n \n# usage:\n# x, rate = load('test_call.wav')\n# rms_db, peak_db = measure(x, rate)   # one value per 20 ms\n# print(clip_report(x))                # (samples at full scale, clip runs)"
      },
      {
        "page": 10,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 10\nPlot with matplotlib: plt.plot(np.arange(len(rms_db)) * 0.02, rms_db). If your recording is\nµ-law, decode it first with Session 11's decoder.\nMy results\nSection\nTypical RMS per 20\nms\nMax peak\nSamples at full scale\nSilence (quiet room)\n−66 dBFS\n≈ −54\n0\nClear talker (−19 overall)\n−24 (median frame)\n≈ −6\n0\nQuiet talker (−35 overall)\n−40 (median frame)\n≈ −22\n0\nClipped talker\n−23.5 (looks normal!)\n0.0\n676 (132 runs of ≥ 3)\nThe median 20 ms frame is lower than the section's overall RMS because pauses between\nsyllables pull it down. The overall RMS of the clear and quiet sections is −19 and −35 by\nconstruction.\nFigure 7. My lab plot: per-20 ms RMS and peak with speech and silence marked. The clipped section's RMS\nlooks like normal speech, but its peak keeps hitting 0 dBFS."
      }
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
    ],
    "pages": [
      11
    ],
    "task": "Make both mislabel bugs on purpose, measure them, fix both.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "Measure each duration, hear each pitch, then fix both with one correct resample and one correct label.",
        "page": 11
      }
    ],
    "steps": [
      {
        "text": "take an 8 kHz recording",
        "page": 11
      },
      {
        "text": "read its raw samples as 16 kHz",
        "page": 11
      },
      {
        "text": "resample it to 16 kHz and label the result 8",
        "page": 11
      },
      {
        "text": "Measure each duration, hear each pitch",
        "page": 11
      },
      {
        "text": "fix both with one correct resample and one correct label.",
        "page": 11
      }
    ],
    "scripts": [
      {
        "filename": "resample_lab.py",
        "code": "# resample_lab.py - make both mislabel bugs on purpose, then fix them\nimport numpy as np, wave, soxr\n \ndef save(path, x, rate):          # write 16-bit mono WAV with a rate LABEL\n    with wave.open(path, 'wb') as w:\n        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)\n        w.writeframes(x.astype('<i2').tobytes())\n \nrate = 8000                         # a 2 s, 8 kHz 'recording' (440 Hz tone)\nt = np.arange(2 * rate) / rate\nx8 = (0.3 * np.sin(2 * np.pi * 440 * t) * 32767).astype(np.int16)\n \nsave('bug1_chipmunk.wav', x8, 16000)          # bug 1: 8k samples labelled 16k\nx16 = soxr.resample(x8.astype(np.float32), 8000, 16000).astype(np.int16)\nsave('bug2_slow.wav', x16, 8000)               # bug 2: 16k samples labelled 8k\n \nsave('fix1_label.wav', x8, 8000)               # fix 1: correct label\nsave('fix2_resample.wav', x16, 16000)          # fix 2: correct resample + label\n",
        "page": 11,
        "fixes": [],
        "provenance": "workbook",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "File\nLabel\nSamples\nDuration\nMain tone\nOriginal\n8,000 Hz\n16,000\n2.00 s\n440 Hz\nBug 1 (8k labelled 16k)\n16,000 Hz\n16,000\n1.00 s\n880 Hz (octave up)\nBug 2 (16k labelled 8k)\n8,000 Hz\n32,000\n4.00 s\n220 Hz (octave down)\nFix 1 (correct label)\n8,000 Hz\n16,000\n2.00 s\n440 Hz\nFix 2 (correct resample)\n16,000 Hz\n32,000\n2.00 s\n440 Hz",
    "knowledge": [
      {
        "text": "Bug 1 (8k labelled 16k): 1.00 s; 880 Hz (octave up)",
        "page": 11
      },
      {
        "text": "Bug 2 (16k labelled 8k): 4.00 s; 220 Hz (octave down)",
        "page": 11
      },
      {
        "text": "Fix 1 (correct label): 2.00 s; 440 Hz",
        "page": 11
      },
      {
        "text": "Fix 2 (correct resample): 2.00 s; 440 Hz",
        "page": 11
      },
      {
        "text": "Diagnosis check: bug 1 = 1 ÷ 2 = 0.5 (declared at twice the true rate); bug 2 = 4 ÷ 2 = 2 (declared at half).",
        "page": 11
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "Use your own 8 kHz recording instead of the tone if you have one; then listen to each file.",
        "page": 11
      }
    ],
    "installCommands": [
      "uv add numpy soxr"
    ],
    "browserCompatible": false,
    "modeReason": "numpy, soxr",
    "sourcePages": [
      {
        "page": 11,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 11\nLab 7 · A06 — Resampling\nCourse task\nMake both mislabel bugs on purpose, measure them, fix both.\nTools\nnumpy, soxr\nTheory\nVoice AI Session 13 notes\nStatus\nRun ✔\nTask: take an 8 kHz recording and make both bugs on purpose: (1) read its raw samples\nas 16 kHz; (2) resample it to 16 kHz and label the result 8. Measure each duration, hear\neach pitch, then fix both with one correct resample and one correct label.\nCode (my version, tested — file name: resample_lab.py)\n# resample_lab.py - make both mislabel bugs on purpose, then fix them\nimport numpy as np, wave, soxr\n \ndef save(path, x, rate):          # write 16-bit mono WAV with a rate LABEL\n    with wave.open(path, 'wb') as w:\n        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)\n        w.writeframes(x.astype('<i2').tobytes())\n \nrate = 8000                         # a 2 s, 8 kHz 'recording' (440 Hz tone)\nt = np.arange(2 * rate) / rate\nx8 = (0.3 * np.sin(2 * np.pi * 440 * t) * 32767).astype(np.int16)\n \nsave('bug1_chipmunk.wav', x8, 16000)          # bug 1: 8k samples labelled 16k\nx16 = soxr.resample(x8.astype(np.float32), 8000, 16000).astype(np.int16)\nsave('bug2_slow.wav', x16, 8000)               # bug 2: 16k samples labelled 8k\n \nsave('fix1_label.wav', x8, 8000)               # fix 1: correct label\nsave('fix2_resample.wav', x16, 16000)          # fix 2: correct resample + label\nUse your own 8 kHz recording instead of the tone if you have one; then listen to each file.\nMy results\nFile\nLabel\nSamples\nDuration\nMain tone\nOriginal\n8,000 Hz\n16,000\n2.00 s\n440 Hz\nBug 1 (8k labelled 16k)\n16,000 Hz\n16,000\n1.00 s\n880 Hz (octave up)\nBug 2 (16k labelled 8k)\n8,000 Hz\n32,000\n4.00 s\n220 Hz (octave down)\nFix 1 (correct label)\n8,000 Hz\n16,000\n2.00 s\n440 Hz\nFix 2 (correct resample)\n16,000 Hz\n32,000\n2.00 s\n440 Hz\nDiagnosis check: bug 1 = 1 ÷ 2 = 0.5 (declared at twice the true rate); bug 2 = 4 ÷ 2 = 2\n(declared at half)."
      }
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
    ],
    "pages": [
      12,
      13
    ],
    "task": "Load a capture with scapy, print sequence gaps and timestamp steps ≠ 160.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "seq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)",
        "page": 12
      }
    ],
    "steps": [
      {
        "text": "load the sample test-call capture with scapy",
        "page": 12
      },
      {
        "text": "decode its RTP packets",
        "page": 12
      },
      {
        "text": "print every gap in the sequence numbers and every timestamp step that isn't 160.",
        "page": 12
      }
    ],
    "scripts": [
      {
        "filename": "rtp_lab.py",
        "code": "# rtp_lab.py - parse RTP from a pcap with scapy, print seq and timestamp gaps\nfrom scapy.all import rdpcap, UDP\nfrom scapy.layers.rtp import RTP\n \npkts = [p for p in rdpcap('test_call.pcap') if UDP in p]\nrows = []\nfor p in pkts:\n    rtp = RTP(bytes(p[UDP].payload))          # decode the UDP payload as RTP\n    rows.append((rtp.sequence, rtp.timestamp, float(p.time), rtp.marker))\n \nfor (s1, t1, a1, _), (s2, t2, a2, m2) in zip(rows, rows[1:]):\n    dseq = (s2 - s1) % 65536                  # handles wrap after 65,535\n    dts = (t2 - t1) % 2**32\n    arrive_ms = (a2 - a1) * 1000\n    expect_ms = dts / 8                       # 8,000 Hz clock -> 8 ticks per ms\n    if dseq != 1:\n        print(f'seq gap: {s1} -> {s2} ({dseq - 1} missing)')\n    if dts != 160:\n        print(f'timestamp step {dts} at seq {s2} (marker={m2})')\n    if abs(arrive_ms - expect_ms) > 5:\n        print(f'seq {s2}: arrived {arrive_ms:.0f} ms after previous, expected {expect_ms:.0f}')\n \nexpected = (rows[-1][0] - rows[0][0]) % 65536 + 1\nprint(f'expected {expected}, received {len(rows)}, lost {expected - len(rows)}')\n",
        "page": 12,
        "fixes": [],
        "provenance": "workbook",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "payload type: 0 | SSRC: 0x1a2b3c4d | packets: 29\nseq gap: 412 -> 414 (1 missing)\ntimestamp step 320 at seq 414 (marker=0)        <- the lost packet\ntimestamp step 4160 at seq 420 (marker=1)       <- silence, not loss\nseq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)\nseq 426: arrived 5 ms after previous, expected 20    <- the next one 'catches up'\nexpected 30, received 29, lost 1",
    "knowledge": [
      {
        "text": "seq gap: 412 -> 414 (1 missing)",
        "page": 12
      },
      {
        "text": "timestamp step 320 at seq 414 (marker=0)        <- the lost packet",
        "page": 12
      },
      {
        "text": "timestamp step 4160 at seq 420 (marker=1)       <- silence, not loss",
        "page": 12
      },
      {
        "text": "seq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)",
        "page": 12
      },
      {
        "text": "expected 30, received 29, lost 1",
        "page": 12
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "I don't have Voltek's sample capture, so I made a small one with scapy: 30 packets of PCMU, with 413 lost, a 500 ms pause (marker set after it) and one packet arriving 15 ms late.",
        "page": 12
      },
      {
        "text": "If your capture has other UDP traffic (e.g. SIP, RTCP), filter by the RTP port first.",
        "page": 12
      }
    ],
    "installCommands": [
      "uv add scapy"
    ],
    "browserCompatible": false,
    "modeReason": "scapy",
    "sourcePages": [
      {
        "page": 12,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 12\nLab 8 · A07 — RTP: audio as packets\nCourse task\nLoad a capture with scapy, print sequence gaps and timestamp steps ≠ 160.\nTools\nscapy\nTheory\nVoice AI Session 14 notes\nStatus\nRun ✔\nTask: load the sample test-call capture with scapy, decode its RTP packets, print every\ngap in the sequence numbers and every timestamp step that isn't 160.\nI don't have Voltek's sample capture, so I made a small one with scapy: 30 packets of PCMU, with\n413 lost, a 500 ms pause (marker set after it) and one packet arriving 15 ms late. Use the\ncourse's capture for the real lab.\nCode (my version, tested — file name: rtp_lab.py)\n# rtp_lab.py - parse RTP from a pcap with scapy, print seq and timestamp gaps\nfrom scapy.all import rdpcap, UDP\nfrom scapy.layers.rtp import RTP\n \npkts = [p for p in rdpcap('test_call.pcap') if UDP in p]\nrows = []\nfor p in pkts:\n    rtp = RTP(bytes(p[UDP].payload))          # decode the UDP payload as RTP\n    rows.append((rtp.sequence, rtp.timestamp, float(p.time), rtp.marker))\n \nfor (s1, t1, a1, _), (s2, t2, a2, m2) in zip(rows, rows[1:]):\n    dseq = (s2 - s1) % 65536                  # handles wrap after 65,535\n    dts = (t2 - t1) % 2**32\n    arrive_ms = (a2 - a1) * 1000\n    expect_ms = dts / 8                       # 8,000 Hz clock -> 8 ticks per ms\n    if dseq != 1:\n        print(f'seq gap: {s1} -> {s2} ({dseq - 1} missing)')\n    if dts != 160:\n        print(f'timestamp step {dts} at seq {s2} (marker={m2})')\n    if abs(arrive_ms - expect_ms) > 5:\n        print(f'seq {s2}: arrived {arrive_ms:.0f} ms after previous, expected {expect_ms:.0f}')\n \nexpected = (rows[-1][0] - rows[0][0]) % 65536 + 1\nprint(f'expected {expected}, received {len(rows)}, lost {expected - len(rows)}')\nInstall: uv add scapy. If your capture has other UDP traffic (e.g. SIP, RTCP), filter by the RTP port\nfirst. You can also inspect the same capture in Wireshark/tshark (Session 06).\nMy output\npayload type: 0 | SSRC: 0x1a2b3c4d | packets: 29\nseq gap: 412 -> 414 (1 missing)\ntimestamp step 320 at seq 414 (marker=0)        <- the lost packet\ntimestamp step 4160 at seq 420 (marker=1)       <- silence, not loss\nseq 425: arrived 35 ms after previous, expected 20   <- 15 ms late (jitter)\nseq 426: arrived 5 ms after previous, expected 20    <- the next one 'catches up'\nexpected 30, received 29, lost 1"
      },
      {
        "page": 13,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 13\nFigure 6. My capture: sequence steps (top) and expected vs actual arrival gaps (bottom)."
      }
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
    ],
    "pages": [
      14,
      15
    ],
    "task": "Encode one clip as G.711, G.722, Opus; decode G.729; compare sizes and spectra.",
    "workbookStatus": "Run ✔ (G.729 needs course sample)",
    "why": [
      {
        "text": "Compare the four file sizes and spectrograms and mark where each one's band stops.",
        "page": 14
      }
    ],
    "steps": [
      {
        "text": "encode one clip as G.711, G.722 and Opus with ffmpeg",
        "page": 14
      },
      {
        "text": "decode the course sample",
        "page": 14
      },
      {
        "text": "Compare the four file sizes and spectrograms and mark where each one's band stops.",
        "page": 14
      }
    ],
    "scripts": [
      {
        "filename": "workbook_commands.py",
        "code": "# NEW(text): Python wrapper for the verbatim ffmpeg commands on workbook p.14.\n# G.729 command is intentionally not run: the workbook supplies no sample or encoder.\nimport subprocess\ncommands=[\n ['ffmpeg','-i','clip_48k.wav','-ar','8000','-ac','1','-c:a','pcm_mulaw','-f','mulaw','g711.ul'],\n ['ffmpeg','-i','clip_48k.wav','-ar','16000','-ac','1','-c:a','g722','-f','g722','g722.g722'],\n ['ffmpeg','-i','clip_48k.wav','-ac','1','-c:a','libopus','-b:a','32k','-application','voip','opus.ogg'],\n ['ffmpeg','-f','mulaw','-ar','8000','-ac','1','-i','g711.ul','-ar','48000','dec_g711.wav'],\n ['ffmpeg','-f','g722','-i','g722.g722','-ar','48000','dec_g722.wav'],\n ['ffmpeg','-i','opus.ogg','-ar','48000','dec_opus.wav'],\n]\nfor args in commands:\n    # NEW(text): -y allows repeated runs in this isolated lab folder.\n    print(' '.join(args),flush=True);subprocess.run([args[0],'-y',*args[1:]],check=True,stdin=subprocess.DEVNULL)\n",
        "page": 14,
        "fixes": [
          "NEW(text) Python runner wrapper for the workbook's ffmpeg commands."
        ],
        "provenance": "supplementary",
        "browserCompatible": false
      },
      {
        "filename": "measure_codecs.py",
        "code": "# NEW(text): measurements and plots of actual generated files, following workbook p.14.\nfrom pathlib import Path\nimport numpy as np,wave\nimport matplotlib.pyplot as plt\nfor i,(name,fn) in enumerate([('Original','clip_48k.wav'),('G.711','dec_g711.wav'),('G.722','dec_g722.wav'),('Opus','dec_opus.wav')]):\n    with wave.open(fn,'rb') as w: rate=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)\n    power=abs(np.fft.rfft(x*np.hanning(len(x))))**2;freq=np.fft.rfftfreq(len(x),1/rate)\n    bound=freq[np.searchsorted(np.cumsum(power),sum(power)*0.999)]\n    print(f'{name}: decoded {len(x)/rate:.3f} s; 99.9% energy below {bound/1000:.1f} kHz')\n    plt.subplot(4,1,i+1);plt.specgram(x,NFFT=1024,Fs=rate);plt.ylim(0,18000);plt.title(name)\nfor name in ['clip_48k.wav','g711.ul','g722.g722','opus.ogg']:print(name,Path(name).stat().st_size,'B')\nplt.tight_layout();plt.savefig('codec-spectrograms.png')\nprint('G.729: blocked; course sample absent, ffmpeg cannot encode G.729 (workbook p.14).')\n",
        "page": 14,
        "fixes": [
          "NEW(text) Measurement helper for output sizes, decoded spectra and bandwidth comparisons."
        ],
        "provenance": "supplementary",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "File\nSize\nBit rate\n99.9% of\nenergy below\nWhat happened\nOriginal WAV (48\nkHz, 16-bit)\n480,044 B\n768 kbps\n13.9 kHz\n—\nG.711 µ-law\n40,000 B\n64 kbps ✔\n3.7 kHz\n\"s\"/\"f\" hiss almost gone\nG.722\n40,000 B\n64 kbps ✔\n7.6 kHz\nSame size as G.711, twice\nthe band\nOpus 32 kbps\n23,090 B\n~32 kbps +\nOgg overhead\n15.1 kHz\nNearly full band at half\nthe bits\nG.729\n(course\nsample)\n~8 kbps\nshould stop\nnear 4 kHz\ndecode only in ffmpeg",
    "knowledge": [
      {
        "text": "G.711 µ-law: 40,000 B; 64 kbps ✔; 3.7 kHz",
        "page": 14
      },
      {
        "text": "G.722: 40,000 B; 64 kbps ✔; 7.6 kHz",
        "page": 14
      },
      {
        "text": "Same size as G.711, twice the band",
        "page": 14
      },
      {
        "text": "Opus 32 kbps: 23,090 B; ~32 kbps + Ogg overhead; 15.1 kHz",
        "page": 14
      },
      {
        "text": "Nearly full band at half the bits",
        "page": 14
      },
      {
        "text": "Bright vertical blocks above 4 kHz are the \"s\"/\"f\" hiss: gone in G.711, partly kept by G.722, kept by Opus.",
        "page": 15
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "I don't have the course's G.729 sample, so that column is left for you.",
        "page": 14
      },
      {
        "text": "ffmpeg can't encode G.729, so decode the course sample.",
        "page": 14
      },
      {
        "text": "Note: ffmpeg's own tools report G.722's true 16,000 Hz rate. The 8,000 \"clock\" problem appears in RTP timestamps and SDP, not in this file.",
        "page": 15
      },
      {
        "text": "NEW(text) Python runner wrapper for the workbook's ffmpeg commands.",
        "page": 14
      },
      {
        "text": "NEW(text) Measurement helper for output sizes, decoded spectra and bandwidth comparisons.",
        "page": 14
      }
    ],
    "installCommands": [
      "winget install ffmpeg"
    ],
    "browserCompatible": false,
    "modeReason": "ffmpeg",
    "sourcePages": [
      {
        "page": 14,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 14\nLab 9 · A08 — Codecs\nCourse task\nEncode one clip as G.711, G.722, Opus; decode G.729; compare sizes and\nspectra.\nTools\nffmpeg\nTheory\nVoice AI Session 15 notes\nStatus\nRun ✔ (G.729 needs course sample)\nTask: encode one clip as G.711, G.722 and Opus with ffmpeg. ffmpeg can't encode\nG.729, so decode the course sample. Compare the four file sizes and\nspectrograms and mark where each one's band stops.\nI made a 5 s, 48 kHz test clip with voiced sounds and \"s\"/\"f\"-like hiss from 4 to 14 kHz. I confirmed\nthis ffmpeg has encoders for pcm_mulaw, g722 and libopus, and only a decoder for g729 —\nexactly as the video says. I don't have the course's G.729 sample, so that column is left for you.\nCommands (tested)\n# G.711 u-law: 8 kHz, raw bytes\nffmpeg -i clip_48k.wav -ar 8000 -ac 1 -c:a pcm_mulaw -f mulaw g711.ul\n# G.722: 16 kHz wideband\nffmpeg -i clip_48k.wav -ar 16000 -ac 1 -c:a g722 -f g722 g722.g722\n# Opus: 32 kbps, voice mode\nffmpeg -i clip_48k.wav -ac 1 -c:a libopus -b:a 32k -application voip opus.ogg\n# G.729: decode only (course sample), e.g.\nffmpeg -i course_sample_g729.<ext> -ar 8000 g729_decoded.wav\n# decode the others back to WAV for spectrograms\nffmpeg -f mulaw -ar 8000 -ac 1 -i g711.ul -ar 48000 dec_g711.wav\nffmpeg -f g722 -i g722.g722 -ar 48000 dec_g722.wav\nffmpeg -i opus.ogg -ar 48000 dec_opus.wav\nSpectrogram in Python: plt.specgram(samples, NFFT=1024, Fs=rate). Or with SoX: sox\ndec_g711.wav -n spectrogram -o g711.png.\nMy results (5-second clip)\nFile\nSize\nBit rate\n99.9% of\nenergy below\nWhat happened\nOriginal WAV (48\nkHz, 16-bit)\n480,044 B\n768 kbps\n13.9 kHz\n—\nG.711 µ-law\n40,000 B\n64 kbps ✔\n3.7 kHz\n\"s\"/\"f\" hiss almost gone\nG.722\n40,000 B\n64 kbps ✔\n7.6 kHz\nSame size as G.711, twice\nthe band\nOpus 32 kbps\n23,090 B\n~32 kbps +\nOgg overhead\n15.1 kHz\nNearly full band at half\nthe bits\nG.729\n(course\nsample)\n~8 kbps\nshould stop\nnear 4 kHz\ndecode only in ffmpeg"
      },
      {
        "page": 15,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 15\nFigure 8. My spectrograms. Bright vertical blocks above 4 kHz are the \"s\"/\"f\" hiss: gone in G.711, partly kept\nby G.722, kept by Opus.\nNote: ffmpeg's own tools report G.722's true 16,000 Hz rate. The 8,000 \"clock\" problem appears in\nRTP timestamps and SDP, not in this file."
      }
    ],
    "special": {
      "commands": [
        "ffmpeg -i clip_48k.wav -ar 8000 -ac 1 -c:a pcm_mulaw -f mulaw g711.ul",
        "ffmpeg -i clip_48k.wav -ar 16000 -ac 1 -c:a g722 -f g722 g722.g722",
        "ffmpeg -i clip_48k.wav -ac 1 -c:a libopus -b:a 32k -application voip opus.ogg",
        "ffmpeg -i course_sample_g729.<ext> -ar 8000 g729_decoded.wav",
        "ffmpeg -f mulaw -ar 8000 -ac 1 -i g711.ul -ar 48000 dec_g711.wav",
        "ffmpeg -f g722 -i g722.g722 -ar 48000 dec_g722.wav",
        "ffmpeg -i opus.ogg -ar 48000 dec_opus.wav",
        "sox dec_g711.wav -n spectrogram -o g711.png"
      ]
    }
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
    ],
    "pages": [
      16,
      17,
      18
    ],
    "task": "Draw the full ladder and the 183 version; mark where RTP starts.",
    "workbookStatus": "Answer key included",
    "why": [
      {
        "text": "draw the full ladder from memory, then the 183 version, and mark exactly where RTP starts in each.",
        "page": 16
      }
    ],
    "steps": [
      {
        "text": "Take a blank page. Draw two vertical lines. Label left: Caller side (carrier edge); right: Callee (your SIP endpoint). Write \"time ↓\".",
        "page": 16
      },
      {
        "text": "Arrow 1 (→): INVITE, and write SDP offer under it.",
        "page": 16
      },
      {
        "text": "Arrow 2 (←): 100 Trying. Note: \"stop resending\".",
        "page": 16
      },
      {
        "text": "Arrow 3 (←): 180 Ringing. Note on the left: \"local ringing tone\".",
        "page": 16
      },
      {
        "text": "Arrow 4 (←): 200 OK, write SDP answer under it.",
        "page": 16
      },
      {
        "text": "Arrow 5 (→): ACK. Put a red dot: RTP STARTS here.",
        "page": 16
      },
      {
        "text": "Draw a shaded block: RTP both ways, 50 packets/s, outside SIP.",
        "page": 16
      },
      {
        "text": "Arrow 6 (→): BYE. Arrow 7 (←): 200 OK. Note: \"RTP stops\".",
        "page": 16
      },
      {
        "text": "Add brackets: 3 transactions (INVITE…200, ACK, BYE…200) and 1 dialog (200 OK → BYE).",
        "page": 16
      },
      {
        "text": "Second drawing: same start, but replace 180 with 183 Session Progress + SDP answer. Mark RTP STARTS (early media) at the 183. Shade the window up to 200 OK and write \"dead air if no audio sent\". Then 200 OK, ACK, conversation.",
        "page": 16
      },
      {
        "text": "Check against Figures 1, 2 and 4. Fix anything you missed and keep the drawing with your system map (Session 07).",
        "page": 16
      }
    ],
    "scripts": [],
    "workbookOutput": "Caller side\ncarrier's edge server\nCallee\nyour SIP endpoint\ntime\nINVITE\nSDP offer\n\"I'd like to start a call\"\n100 Trying\ngot it; stop resending (UDP)\n180 Ringing\ncaller plays LOCAL ringing\n♪ local ringing tone\n200 OK\nSDP answer\npicked up: FINAL answer\nACK\nconfirms the 200 OK\nRTP starts here →\nTHE CONVERSATION (RTP)\n⇄ RTP both ways, 50 packets/s each, outside SIP\nBYE\neither side can hang up\n200 OK\nboth stop sending RTP\n7 SIP messages\naround 1 audio stream\n(INVITE→200→ACK = 3-way)\nAnswer key: the full ladder.\nAnswer key: the 183 (early media) ladder.\nCaller side\ncarrier's edge server\nCallee\nyour SIP endpoint\ntime\nINVITE\nSDP offer\n100 Trying\n183 Session Progress\nSDP answer (early)\nanswer arrives EARLY\nRTP may start here →\nEARLY MEDIA window\ncaller stops local ringing and LISTENS\nif callee sends nothing → DEAD AIR (the 6 s)\ngood: real ringtone / announcement as RTP\n200 OK\nfinal answer\nACK\nTHE CONVERSATION (RTP)\n… BYE / 200 OK as before\nAnswer key: the 183 (early media) ladder.",
    "knowledge": [
      {
        "text": "7 (INVITE, 100, 180, 200, ACK, BYE, 200)",
        "page": 17
      },
      {
        "text": "INVITE (offer); 200 OK or 183 (answer)",
        "page": 17
      },
      {
        "text": "Right around the ACK, once both sides have the answer",
        "page": 17
      },
      {
        "text": "183 with SDP answer, but callee sent no audio until 200 OK",
        "page": 17
      },
      {
        "text": "Send real ringing as early media, or send a plain 180 with no answer",
        "page": 17
      },
      {
        "text": "No — the ACK for a 200 OK is its own transaction",
        "page": 17
      }
    ],
    "selfChecks": [
      {
        "question": "How many SIP messages in the basic ladder?",
        "answer": "7 (INVITE, 100, 180, 200, ACK, BYE, 200)",
        "page": 17
      },
      {
        "question": "Which messages carry SDP?",
        "answer": "INVITE (offer); 200 OK or 183 (answer)",
        "page": 17
      },
      {
        "question": "Where does RTP start normally?",
        "answer": "Right around the ACK, once both sides have the answer",
        "page": 17
      },
      {
        "question": "Where does RTP start with early media?",
        "answer": "At the 183",
        "page": 17
      },
      {
        "question": "Who plays the ringing tone after a 180?",
        "answer": "The caller's side, locally",
        "page": 17
      },
      {
        "question": "Why 6 s of silence?",
        "answer": "183 with SDP answer, but callee sent no audio until 200 OK",
        "page": 17
      },
      {
        "question": "Two fixes?",
        "answer": "Send real ringing as early media, or send a plain 180 with no answer",
        "page": 17
      },
      {
        "question": "What does 100 Trying do over UDP?",
        "answer": "Tells the caller to stop resending the INVITE",
        "page": 17
      },
      {
        "question": "CANCEL vs BYE?",
        "answer": "CANCEL = unanswered INVITE; BYE = call already up",
        "page": 17
      },
      {
        "question": "What does OPTIONS do?",
        "answer": "Alive? / capabilities; used as a keepalive",
        "page": 17
      },
      {
        "question": "Put a call on hold?",
        "answer": "re-INVITE (or UPDATE)",
        "page": 17
      },
      {
        "question": "Transaction vs dialog?",
        "answer": "One request + its responses vs the whole call relationship (200 OK → BYE)",
        "page": 17
      },
      {
        "question": "Is the ACK part of the INVITE transaction?",
        "answer": "No — the ACK for a 200 OK is its own transaction",
        "page": 17
      }
    ],
    "notes": [],
    "installCommands": [],
    "browserCompatible": false,
    "modeReason": "Pen and paper",
    "sourcePages": [
      {
        "page": 16,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 16\nLab 10 · A09 — SIP: the call ladder\nCourse task\nDraw the full ladder and the 183 version; mark where RTP starts.\nTools\nPen and paper\nTheory\nVoice AI Session 16 notes\nStatus\nAnswer key included\nTask (video): draw the full ladder from memory, then the 183 version, and mark\nexactly where RTP starts in each.\nStep-by-step guide\n1\nTake a blank page. Draw two vertical lines. Label left: Caller side (carrier edge);\nright: Callee (your SIP endpoint). Write \"time ↓\".\n2\nArrow 1 (→): INVITE, and write SDP offer under it.\n3\nArrow 2 (←): 100 Trying. Note: \"stop resending\".\n4\nArrow 3 (←): 180 Ringing. Note on the left: \"local ringing tone\".\n5\nArrow 4 (←): 200 OK, write SDP answer under it.\n6\nArrow 5 (→): ACK. Put a red dot: RTP STARTS here.\n7\nDraw a shaded block: RTP both ways, 50 packets/s, outside SIP.\n8\nArrow 6 (→): BYE. Arrow 7 (←): 200 OK. Note: \"RTP stops\".\n9\nAdd brackets: 3 transactions (INVITE…200, ACK, BYE…200) and 1 dialog (200 OK →\nBYE).\n10 Second drawing: same start, but replace 180 with 183 Session Progress + SDP\nanswer. Mark RTP STARTS (early media) at the 183. Shade the window up to 200\nOK and write \"dead air if no audio sent\". Then 200 OK, ACK, conversation.\n11 Check against Figures 1, 2 and 4. Fix anything you missed and keep the drawing with\nyour system map (Session 07)."
      },
      {
        "page": 17,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 17\nSelf-test (cover the answers)\nQuestion\nAnswer\nHow many SIP messages in the basic\nladder?\n7 (INVITE, 100, 180, 200, ACK, BYE, 200)\nWhich messages carry SDP?\nINVITE (offer); 200 OK or 183 (answer)\nWhere does RTP start normally?\nRight around the ACK, once both sides have the answer\nWhere does RTP start with early\nmedia?\nAt the 183\nWho plays the ringing tone after a 180?\nThe caller's side, locally\nWhy 6 s of silence?\n183 with SDP answer, but callee sent no audio until 200\nOK\nTwo fixes?\nSend real ringing as early media, or send a plain 180\nwith no answer\nWhat does 100 Trying do over UDP?\nTells the caller to stop resending the INVITE\nCANCEL vs BYE?\nCANCEL = unanswered INVITE; BYE = call already up\nWhat does OPTIONS do?\nAlive? / capabilities; used as a keepalive\nPut a call on hold?\nre-INVITE (or UPDATE)\nTransaction vs dialog?\nOne request + its responses vs the whole call\nrelationship (200 OK → BYE)\nIs the ACK part of the INVITE\ntransaction?\nNo — the ACK for a 200 OK is its own transaction\nAnswer key: the full ladder."
      },
      {
        "page": 18,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 18\nCaller side\ncarrier's edge server\nCallee\nyour SIP endpoint\ntime\nINVITE\nSDP offer\n\"I'd like to start a call\"\n100 Trying\ngot it; stop resending (UDP)\n180 Ringing\ncaller plays LOCAL ringing\n♪ local ringing tone\n200 OK\nSDP answer\npicked up: FINAL answer\nACK\nconfirms the 200 OK\nRTP starts here →\nTHE CONVERSATION (RTP)\n⇄ RTP both ways, 50 packets/s each, outside SIP\nBYE\neither side can hang up\n200 OK\nboth stop sending RTP\n7 SIP messages\naround 1 audio stream\n(INVITE→200→ACK = 3-way)\nAnswer key: the full ladder.\nAnswer key: the 183 (early media) ladder.\nCaller side\ncarrier's edge server\nCallee\nyour SIP endpoint\ntime\nINVITE\nSDP offer\n100 Trying\n183 Session Progress\nSDP answer (early)\nanswer arrives EARLY\nRTP may start here →\nEARLY MEDIA window\ncaller stops local ringing and LISTENS\nif callee sends nothing → DEAD AIR (the 6 s)\ngood: real ringtone / announcement as RTP\n200 OK\nfinal answer\nACK\nTHE CONVERSATION (RTP)\n… BYE / 200 OK as before\nAnswer key: the 183 (early media) ladder."
      }
    ],
    "special": {
      "diagrams": [
        {
          "id": "normal",
          "title": "Answer key: the full ladder.",
          "page": 18,
          "messages": [
            {
              "direction": "right",
              "label": "INVITE",
              "note": "SDP offer"
            },
            {
              "direction": "left",
              "label": "100 Trying",
              "note": "got it; stop resending (UDP)"
            },
            {
              "direction": "left",
              "label": "180 Ringing",
              "note": "caller plays LOCAL ringing"
            },
            {
              "direction": "left",
              "label": "200 OK",
              "note": "SDP answer"
            },
            {
              "direction": "right",
              "label": "ACK",
              "note": "RTP starts here →"
            },
            {
              "direction": "both",
              "label": "THE CONVERSATION (RTP)",
              "note": "RTP both ways, 50 packets/s each, outside SIP"
            },
            {
              "direction": "right",
              "label": "BYE",
              "note": "either side can hang up"
            },
            {
              "direction": "left",
              "label": "200 OK",
              "note": "both stop sending RTP"
            }
          ]
        },
        {
          "id": "early-media",
          "title": "Answer key: the 183 (early media) ladder.",
          "page": 18,
          "messages": [
            {
              "direction": "right",
              "label": "INVITE",
              "note": "SDP offer"
            },
            {
              "direction": "left",
              "label": "100 Trying",
              "note": ""
            },
            {
              "direction": "left",
              "label": "183 Session Progress",
              "note": "SDP answer (early); RTP may start here →"
            },
            {
              "direction": "both",
              "label": "EARLY MEDIA window",
              "note": "caller stops local ringing and LISTENS; if callee sends nothing → DEAD AIR (the 6 s)"
            },
            {
              "direction": "left",
              "label": "200 OK",
              "note": "final answer"
            },
            {
              "direction": "right",
              "label": "ACK",
              "note": ""
            },
            {
              "direction": "both",
              "label": "THE CONVERSATION (RTP)",
              "note": "… BYE / 200 OK as before"
            }
          ]
        }
      ]
    }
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
    ],
    "pages": [
      19,
      20,
      21,
      22
    ],
    "task": "Annotate a fresh INVITE: one sentence per header.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "A short script that parses the INVITE, prints the meaning of each header, checks the magic cookie and Content-Length, then simulates the 481 bug.",
        "page": 20
      }
    ],
    "steps": [
      {
        "text": "take a fresh INVITE",
        "page": 19
      },
      {
        "text": "write one sentence per header saying what it tells you.",
        "page": 19
      },
      {
        "text": "checks the magic cookie and Content-Length, then simulates the 481 bug.",
        "page": 20
      }
    ],
    "scripts": [
      {
        "filename": "sip_headers_lab.py",
        "code": "# sip_headers_lab.py - annotate an INVITE and match a BYE to its dialog\nCRLF = \"\\r\\n\"\nsdp = CRLF.join([\"v=0\", \"o=- 4711 4711 IN IP4 203.0.113.10\", \"s=-\",\n                 \"c=IN IP4 203.0.113.10\", \"t=0 0\", \"m=audio 49170 RTP/AVP 0 8\",\n                 \"a=rtpmap:0 PCMU/8000\", \"a=rtpmap:8 PCMA/8000\", \"a=ptime:20\"]) + CRLF\nheaders = [\n    \"INVITE sip:+15555550123@pbx.example.com SIP/2.0\",\n    \"Via: SIP/2.0/UDP edge.carrier.example.com:5060;branch=z9hG4bK7f3a91c2\",\n    \"Max-Forwards: 70\",\n    \"From: <sip:+15555550100@carrier.example.com>;tag=8d21f0\",\n    \"To: <sip:+15555550123@pbx.example.com>\",\n    \"Call-ID: a84b4c76e66710@edge.carrier.example.com\",\n    \"CSeq: 1 INVITE\",\n    \"Contact: <sip:+15555550100@203.0.113.10:5060>\",\n    \"Content-Type: application/sdp\",\n    f\"Content-Length: {len(sdp.encode())}\",\n]\ninvite = CRLF.join(headers) + CRLF + CRLF + sdp\n \nMEANING = {\n    \"Via\": \"path so far; responses retrace it. branch = this transaction\",\n    \"Max-Forwards\": \"hops left; at 0 -> 483 Too Many Hops (loop guard)\",\n    \"From\": \"logical caller; its tag = caller's half of the dialog\",\n    \"To\": \"logical callee; no tag yet - callee adds it in 180/200\",\n    \"Call-ID\": \"one unique string for the whole call\",\n    \"CSeq\": \"order of requests; matches each response to its request\",\n    \"Contact\": \"direct address for later requests in this call (e.g. BYE)\",\n    \"Content-Type\": \"what the body is (here an SDP offer)\",\n    \"Content-Length\": \"body size in bytes; marks message end over TCP\",\n}\n \ndef parse(msg):\n    head, body = msg.split(CRLF + CRLF, 1)\n    lines = head.split(CRLF)\n    hdrs = {}\n    for l in lines[1:]:\n        name, value = l.split(\":\", 1)\n        hdrs[name.strip()] = value.strip()\n    return lines[0], hdrs, body\n \ndef tag(v):\n    for p in v.split(\";\")[1:]:\n        if p.startswith(\"tag=\"):\n            return p[4:]\n    return None\n \ndef dialog_id(h):\n    return (h[\"Call-ID\"], tag(h[\"From\"]), tag(h[\"To\"]))\n \nstart, h, body = parse(invite)\nprint(\"Request line:\", start)\nfor k, v in h.items():\n    print(f\"{k:15}| {MEANING[k]}\")\nbranch = h[\"Via\"].split(\"branch=\")[1]\nprint(\"branch has magic cookie:\", branch.startswith(\"z9hG4bK\"))\nprint(\"Content-Length ok:\", int(h[\"Content-Length\"]) == len(body.encode()))\nprint(\"To tag in INVITE:\", tag(h[\"To\"]))\n \n# the 200 OK adds the callee's To tag\nto_200 = h[\"To\"] + \";tag=b7e9a2\"\ndialog = (h[\"Call-ID\"], tag(h[\"From\"]), tag(to_200))\nbad_bye = {\"Call-ID\": h[\"Call-ID\"], \"From\": h[\"From\"], \"To\": h[\"To\"]}   # copied from INVITE\ngood_bye = {\"Call-ID\": h[\"Call-ID\"], \"From\": h[\"From\"], \"To\": to_200}  # copied from 200 OK\nfor name, bye in [(\"BYE with To from INVITE\", bad_bye), (\"BYE with To from 200 OK\", good_bye)]:\n    print(name, \"->\", \"200 OK\" if dialog_id(bye) == dialog else \"481 Call/Transaction Does Not Exist\")\n",
        "page": 20,
        "fixes": [
          "p. 21: rejoined wrapped continuation ':'",
          "p. 21: rejoined wrapped continuation ' Exist\")'"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "Request line: INVITE sip:+15555550123@pbx.example.com SIP/2.0\nVia            | path so far; responses retrace it. branch = this transaction\nMax-Forwards   | hops left; at 0 -> 483 Too Many Hops (loop guard)\nFrom           | logical caller; its tag = caller's half of the dialog\nTo             | logical callee; no tag yet - callee adds it in 180/200\nCall-ID        | one unique string for the whole call\nCSeq           | order of requests; matches each response to its request\nContact        | direct address for later requests in this call (e.g. BYE)\nContent-Type   | what the body is (here an SDP offer)\nContent-Length | body size in bytes; marks message end over TCP\nbranch has magic cookie: True\nContent-Length ok: True\nTo tag in INVITE: None\nBYE with To from INVITE -> 481 Call/Transaction Does Not Exist\nBYE with To from 200 OK -> 200 OK",
    "knowledge": [
      {
        "text": "The body is SDP, i.e. an audio offer.",
        "page": 20
      },
      {
        "text": "The body is exactly 158 bytes, which also marks where the message ends on TCP.",
        "page": 20
      },
      {
        "text": "Later requests in this call (like the callee's BYE) should go straight to 203.0.113.10:5060 unless a proxy Record-Routes.",
        "page": 20
      },
      {
        "text": "BYE with To from INVITE -> 481 Call/Transaction Does Not Exist",
        "page": 22
      },
      {
        "text": "BYE with To from 200 OK -> 200 OK",
        "page": 22
      }
    ],
    "selfChecks": [],
    "notes": [],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "Python (optional)",
    "sourcePages": [
      {
        "page": 19,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 19\nLab 11 · A10 — SIP headers line by line\nCourse task\nAnnotate a fresh INVITE: one sentence per header.\nTools\nPython (optional)\nTheory\nVoice AI Session 18 notes\nStatus\nRun ✔\nTask: take a fresh INVITE and write one sentence per header saying what it tells you.\nHere is my own fresh INVITE (example addresses; Content-Length computed from the\nreal body):\nINVITE sip:+15555550123@pbx.example.com SIP/2.0\nVia: SIP/2.0/UDP edge.carrier.example.com:5060;branch=z9hG4bK7f3a91c2\nMax-Forwards: 70\nFrom: <sip:+15555550100@carrier.example.com>;tag=8d21f0\nTo: <sip:+15555550123@pbx.example.com>\nCall-ID: a84b4c76e66710@edge.carrier.example.com\nCSeq: 1 INVITE\nContact: <sip:+15555550100@203.0.113.10:5060>\nContent-Type: application/sdp\nContent-Length: 158\n \nv=0\no=- 4711 4711 IN IP4 203.0.113.10\ns=-\nc=IN IP4 203.0.113.10\nt=0 0\nm=audio 49170 RTP/AVP 0 8\na=rtpmap:0 PCMU/8000\na=rtpmap:8 PCMA/8000\na=ptime:20"
      },
      {
        "page": 20,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 20\nMy annotation (one sentence per header)\nHeader\nWhat it tells you\nRequest line\nThis is an INVITE (start a call) going right now to +15555550123 at\npbx.example.com, using SIP 2.0.\nVia\nIt came over UDP from edge.carrier.example.com port 5060, responses go back\nthere, and branch z9hG4bK7f3a91c2 names this transaction.\nMax-Forwards\nIt may pass through 70 more hops before being rejected as a loop.\nFrom\nThe caller is +15555550100 at carrier.example.com, and 8d21f0 is the caller's\nhalf of the dialog.\nTo\nThe callee is +15555550123 at pbx.example.com, and there is no To tag yet\nbecause nobody has answered.\nCall-ID\na84b4c76e66710@edge.carrier.example.com is the single ID every message in\nthis call will carry.\nCSeq\nThis is the caller's request number 1, an INVITE, so responses saying \"1 INVITE\"\nbelong to it.\nContact\nLater requests in this call (like the callee's BYE) should go straight to\n203.0.113.10:5060 unless a proxy Record-Routes.\nContent-Type\nThe body is SDP, i.e. an audio offer.\nContent-Length\nThe body is exactly 158 bytes, which also marks where the message ends on\nTCP.\nChecking it with Python (my addition)\nA short script that parses the INVITE, prints the meaning of each header, checks the\nmagic cookie and Content-Length, then simulates the 481 bug. Run with uv run\nsip_headers_lab.py or python sip_headers_lab.py:\n# sip_headers_lab.py - annotate an INVITE and match a BYE to its dialog\nCRLF = \"\\r\\n\"\nsdp = CRLF.join([\"v=0\", \"o=- 4711 4711 IN IP4 203.0.113.10\", \"s=-\",\n                 \"c=IN IP4 203.0.113.10\", \"t=0 0\", \"m=audio 49170 RTP/AVP 0 8\",\n                 \"a=rtpmap:0 PCMU/8000\", \"a=rtpmap:8 PCMA/8000\", \"a=ptime:20\"]) + CRLF\nheaders = [\n    \"INVITE sip:+15555550123@pbx.example.com SIP/2.0\",\n    \"Via: SIP/2.0/UDP edge.carrier.example.com:5060;branch=z9hG4bK7f3a91c2\",\n    \"Max-Forwards: 70\",\n    \"From: <sip:+15555550100@carrier.example.com>;tag=8d21f0\",\n    \"To: <sip:+15555550123@pbx.example.com>\",\n    \"Call-ID: a84b4c76e66710@edge.carrier.example.com\",\n    \"CSeq: 1 INVITE\",\n    \"Contact: <sip:+15555550100@203.0.113.10:5060>\",\n    \"Content-Type: application/sdp\",\n    f\"Content-Length: {len(sdp.encode())}\",\n]\ninvite = CRLF.join(headers) + CRLF + CRLF + sdp\n \nMEANING = {\n    \"Via\": \"path so far; responses retrace it. branch = this transaction\",\n    \"Max-Forwards\": \"hops left; at 0 -> 483 Too Many Hops (loop guard)\","
      },
      {
        "page": 21,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 21\n    \"From\": \"logical caller; its tag = caller's half of the dialog\",\n    \"To\": \"logical callee; no tag yet - callee adds it in 180/200\",\n    \"Call-ID\": \"one unique string for the whole call\",\n    \"CSeq\": \"order of requests; matches each response to its request\",\n    \"Contact\": \"direct address for later requests in this call (e.g. BYE)\",\n    \"Content-Type\": \"what the body is (here an SDP offer)\",\n    \"Content-Length\": \"body size in bytes; marks message end over TCP\",\n}\n \ndef parse(msg):\n    head, body = msg.split(CRLF + CRLF, 1)\n    lines = head.split(CRLF)\n    hdrs = {}\n    for l in lines[1:]:\n        name, value = l.split(\":\", 1)\n        hdrs[name.strip()] = value.strip()\n    return lines[0], hdrs, body\n \ndef tag(v):\n    for p in v.split(\";\")[1:]:\n        if p.startswith(\"tag=\"):\n            return p[4:]\n    return None\n \ndef dialog_id(h):\n    return (h[\"Call-ID\"], tag(h[\"From\"]), tag(h[\"To\"]))\n \nstart, h, body = parse(invite)\nprint(\"Request line:\", start)\nfor k, v in h.items():\n    print(f\"{k:15}| {MEANING[k]}\")\nbranch = h[\"Via\"].split(\"branch=\")[1]\nprint(\"branch has magic cookie:\", branch.startswith(\"z9hG4bK\"))\nprint(\"Content-Length ok:\", int(h[\"Content-Length\"]) == len(body.encode()))\nprint(\"To tag in INVITE:\", tag(h[\"To\"]))\n \n# the 200 OK adds the callee's To tag\nto_200 = h[\"To\"] + \";tag=b7e9a2\"\ndialog = (h[\"Call-ID\"], tag(h[\"From\"]), tag(to_200))\nbad_bye = {\"Call-ID\": h[\"Call-ID\"], \"From\": h[\"From\"], \"To\": h[\"To\"]}   # copied from INVITE\ngood_bye = {\"Call-ID\": h[\"Call-ID\"], \"From\": h[\"From\"], \"To\": to_200}  # copied from 200 OK\nfor name, bye in [(\"BYE with To from INVITE\", bad_bye), (\"BYE with To from 200 OK\", good_bye)]\n:\n    print(name, \"->\", \"200 OK\" if dialog_id(bye) == dialog else \"481 Call/Transaction Does Not\n Exist\")\n \nOutput (I ran it):\nRequest line: INVITE sip:+15555550123@pbx.example.com SIP/2.0\nVia            | path so far; responses retrace it. branch = this transaction\nMax-Forwards   | hops left; at 0 -> 483 Too Many Hops (loop guard)\nFrom           | logical caller; its tag = caller's half of the dialog\nTo             | logical callee; no tag yet - callee adds it in 180/200\nCall-ID        | one unique string for the whole call\nCSeq           | order of requests; matches each response to its request\nContact        | direct address for later requests in this call (e.g. BYE)"
      },
      {
        "page": 22,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 22\nContent-Type   | what the body is (here an SDP offer)\nContent-Length | body size in bytes; marks message end over TCP\nbranch has magic cookie: True\nContent-Length ok: True\nTo tag in INVITE: None\nBYE with To from INVITE -> 481 Call/Transaction Does Not Exist\nBYE with To from 200 OK -> 200 OK"
      }
    ],
    "special": {
      "invite": "INVITE sip:+15555550123@pbx.example.com SIP/2.0\nVia: SIP/2.0/UDP edge.carrier.example.com:5060;branch=z9hG4bK7f3a91c2\nMax-Forwards: 70\nFrom: <sip:+15555550100@carrier.example.com>;tag=8d21f0\nTo: <sip:+15555550123@pbx.example.com>\nCall-ID: a84b4c76e66710@edge.carrier.example.com\nCSeq: 1 INVITE\nContact: <sip:+15555550100@203.0.113.10:5060>\nContent-Type: application/sdp\nContent-Length: 158\n \nv=0\no=- 4711 4711 IN IP4 203.0.113.10\ns=-\nc=IN IP4 203.0.113.10\nt=0 0\nm=audio 49170 RTP/AVP 0 8\na=rtpmap:0 PCMU/8000\na=rtpmap:8 PCMA/8000\na=ptime:20",
      "headers": [
        {
          "header": "Request line",
          "line": "INVITE sip:+15555550123@pbx.example.com SIP/2.0",
          "annotation": "This is an INVITE (start a call) going right now to +15555550123 at pbx.example.com, using SIP 2.0.",
          "page": 20
        },
        {
          "header": "Via",
          "line": "Via: SIP/2.0/UDP edge.carrier.example.com:5060;branch=z9hG4bK7f3a91c2",
          "annotation": "It came over UDP from edge.carrier.example.com port 5060, responses go back there, and branch z9hG4bK7f3a91c2 names this transaction.",
          "page": 20
        },
        {
          "header": "Max-Forwards",
          "line": "Max-Forwards: 70",
          "annotation": "It may pass through 70 more hops before being rejected as a loop.",
          "page": 20
        },
        {
          "header": "From",
          "line": "From: <sip:+15555550100@carrier.example.com>;tag=8d21f0",
          "annotation": "The caller is +15555550100 at carrier.example.com, and 8d21f0 is the caller's half of the dialog.",
          "page": 20
        },
        {
          "header": "To",
          "line": "To: <sip:+15555550123@pbx.example.com>",
          "annotation": "The callee is +15555550123 at pbx.example.com, and there is no To tag yet because nobody has answered.",
          "page": 20
        },
        {
          "header": "Call-ID",
          "line": "Call-ID: a84b4c76e66710@edge.carrier.example.com",
          "annotation": "a84b4c76e66710@edge.carrier.example.com is the single ID every message in this call will carry.",
          "page": 20
        },
        {
          "header": "CSeq",
          "line": "CSeq: 1 INVITE",
          "annotation": "This is the caller's request number 1, an INVITE, so responses saying \"1 INVITE\" belong to it.",
          "page": 20
        },
        {
          "header": "Contact",
          "line": "Contact: <sip:+15555550100@203.0.113.10:5060>",
          "annotation": "Later requests in this call (like the callee's BYE) should go straight to 203.0.113.10:5060 unless a proxy Record-Routes.",
          "page": 20
        },
        {
          "header": "Content-Type",
          "line": "Content-Type: application/sdp",
          "annotation": "The body is SDP, i.e. an audio offer.",
          "page": 20
        },
        {
          "header": "Content-Length",
          "line": "Content-Length: 158",
          "annotation": "The body is exactly 158 bytes, which also marks where the message ends on TCP.",
          "page": 20
        }
      ]
    }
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
    ],
    "pages": [
      23
    ],
    "task": "My addition: retransmission timers (7 vs 11 sends in 32 s).",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "Simulates when a UA resends over UDP, and decodes the IP hidden in the branch.",
        "page": 23
      }
    ],
    "steps": [
      {
        "text": "Run with python sip_retransmit_lab.py",
        "page": 23
      },
      {
        "text": "INVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s",
        "page": 23
      },
      {
        "text": "C0A800D2 -> 192.168.0.210",
        "page": 23
      }
    ],
    "scripts": [
      {
        "filename": "sip_retransmit_lab.py",
        "code": "# sip_retransmit_lab.py - when does a UA resend a request over UDP?\nT1, T2 = 0.5, 4.0          # RFC 3261 timer values (seconds)\nGIVE_UP = 64 * T1          # 32 s for both INVITE and non-INVITE\n \ndef send_times(invite=True):\n    t, gap, times = 0.0, T1, []\n    while t <= GIVE_UP:\n        times.append(t)\n        t += gap\n        gap = gap * 2 if invite else min(gap * 2, T2)   # non-INVITE gap stops at 4 s\n    return times\n \nfor name, inv in [(\"INVITE\", True), (\"non-INVITE (e.g. CANCEL)\", False)]:\n    ts = send_times(inv)\n    print(f\"{name}: {len(ts)} sends at {ts} s, gives up at {GIVE_UP:.0f} s\")\n \n# the IP hidden in the video's branch: z9hG4bK C0A800D2 BADF00D ...\nh = \"C0A800D2\"\nprint(\"C0A800D2 ->\", \".\".join(str(int(h[i:i + 2], 16)) for i in range(0, 8, 2)))\n",
        "page": 23,
        "fixes": [],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "INVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s\nnon-INVITE (e.g. CANCEL): 11 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 11.5, 15.5, 19.5, 23.5, 27.5, \n31.5] s, gives up at 32 s\nC0A800D2 -> 192.168.0.210",
    "knowledge": [
      {
        "text": "INVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s",
        "page": 23
      },
      {
        "text": "non-INVITE (e.g. CANCEL): 11 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 11.5, 15.5, 19.5, 23.5, 27.5, 31.5] s, gives up at 32 s",
        "page": 23
      },
      {
        "text": "C0A800D2 -> 192.168.0.210",
        "page": 23
      }
    ],
    "selfChecks": [],
    "notes": [],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "Python",
    "sourcePages": [
      {
        "page": 23,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 23\nLab 12 · Optional — SIP Lesson 1 (Technical\nVenture)\nCourse task\nMy addition: retransmission timers (7 vs 11 sends in 32 s).\nTools\nPython\nTheory\nVoice AI Session 19 notes\nStatus\nRun ✔\nSimulates when a UA resends over UDP, and decodes the IP hidden in the branch. Run\nwith python sip_retransmit_lab.py:\n# sip_retransmit_lab.py - when does a UA resend a request over UDP?\nT1, T2 = 0.5, 4.0          # RFC 3261 timer values (seconds)\nGIVE_UP = 64 * T1          # 32 s for both INVITE and non-INVITE\n \ndef send_times(invite=True):\n    t, gap, times = 0.0, T1, []\n    while t <= GIVE_UP:\n        times.append(t)\n        t += gap\n        gap = gap * 2 if invite else min(gap * 2, T2)   # non-INVITE gap stops at 4 s\n    return times\n \nfor name, inv in [(\"INVITE\", True), (\"non-INVITE (e.g. CANCEL)\", False)]:\n    ts = send_times(inv)\n    print(f\"{name}: {len(ts)} sends at {ts} s, gives up at {GIVE_UP:.0f} s\")\n \n# the IP hidden in the video's branch: z9hG4bK C0A800D2 BADF00D ...\nh = \"C0A800D2\"\nprint(\"C0A800D2 ->\", \".\".join(str(int(h[i:i + 2], 16)) for i in range(0, 8, 2)))\nOutput (I ran it):\nINVITE: 7 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5] s, gives up at 32 s\nnon-INVITE (e.g. CANCEL): 11 sends at [0.0, 0.5, 1.5, 3.5, 7.5, 11.5, 15.5, 19.5, 23.5, 27.5, \n31.5] s, gives up at 32 s\nC0A800D2 -> 192.168.0.210"
      }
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
    ],
    "pages": [
      24,
      25,
      26
    ],
    "task": "Draw the busy and cancelled ladders with every ACK and both CANCEL responses.",
    "workbookStatus": "Answer key + run ✔",
    "why": [
      {
        "text": "Names a response by family and shows that a digest response doesn't contain the password.",
        "page": 24
      }
    ],
    "steps": [
      {
        "text": "draw both ladders from memory, with every ACK and both responses to the CANCEL.",
        "page": 24
      },
      {
        "text": "Did you ACK the 486? (Yes — every final response to an INVITE.)",
        "page": 24
      },
      {
        "text": "Is there a provisional before the CANCEL? (Must be.)",
        "page": 24
      },
      {
        "text": "Two responses after CANCEL: 200 OK for the CANCEL, 487 for the INVITE.",
        "page": 24
      },
      {
        "text": "Is the ACK for the 487, not the 200 OK of the CANCEL? (CANCEL's 200 is never ACKed — only INVITE final responses are.)",
        "page": 24
      },
      {
        "text": "Run with python sip_codes_lab.py",
        "page": 24
      }
    ],
    "scripts": [
      {
        "filename": "sip_codes_lab.py",
        "code": "# sip_codes_lab.py - name a SIP response, and see why digest auth hides the password\nimport hashlib\n \nFAMILY = {1: \"provisional\", 2: \"success\", 3: \"redirect\", 4: \"client error\", 5: \"server error\", 6: \"global failure\"}\nKNOW = {100: \"Trying\", 180: \"Ringing\", 183: \"Session Progress\", 200: \"OK\", 401: \"Unauthorized\",\n        407: \"Proxy Authentication Required\", 404: \"Not Found\", 486: \"Busy Here\",\n        487: \"Request Terminated\", 488: \"Not Acceptable Here\", 603: \"Decline\"}\n \ndef describe(code):\n    final = \"final\" if code >= 200 else \"not final, more coming\"\n    return f\"{code} {KNOW.get(code, '?')}: {FAMILY[code // 100]} ({final})\"\n \nfor c in [100, 183, 200, 407, 486, 487, 488, 603]:\n    print(describe(c))\n \n# Digest auth (RFC 2617 style, no qop): the password never goes on the wire\nmd5 = lambda s: hashlib.md5(s.encode()).hexdigest()\nuser, realm, password = \"alice\", \"sip.example.com\", \"s3cret\"\nnonce = \"84a4cc6f3082121f32b42a2187831a9e\"          # sent by the proxy in the 407\nha1 = md5(f\"{user}:{realm}:{password}\")\nha2 = md5(\"INVITE:sip:bob@example.com\")\nresponse = md5(f\"{ha1}:{nonce}:{ha2}\")\nprint('Proxy-Authorization: Digest username=\"alice\", realm=\"sip.example.com\",')\nprint(f'  nonce=\"{nonce}\", uri=\"sip:bob@example.com\", response=\"{response}\"')\nprint(\"password appears in header:\", password in response)\n",
        "page": 24,
        "fixes": [
          "p. 24: rejoined wrapped continuation ' 6: \"global failure\"}'",
          "p. 24: rejoined wrapped continuation ','"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "100 Trying: provisional (not final, more coming)\n183 Session Progress: provisional (not final, more coming)\n200 OK: success (final)\n407 Proxy Authentication Required: client error (final)\n486 Busy Here: client error (final)\n487 Request Terminated: client error (final)\n488 Not Acceptable Here: client error (final)\n603 Decline: global failure (final)\nProxy-Authorization: Digest username=\"alice\", realm=\"sip.example.com\",\n  nonce=\"84a4cc6f3082121f32b42a2187831a9e\", uri=\"sip:bob@example.com\", response=\"917a4fa131f0e\ne5e9cadea6b7d01b7b0\"\npassword appears in header: False",
    "knowledge": [
      {
        "text": "Did you ACK the 486? (Yes — every final response to an INVITE.)",
        "page": 24
      },
      {
        "text": "Is there a provisional before the CANCEL? (Must be.)",
        "page": 24
      },
      {
        "text": "Two responses after CANCEL: 200 OK for the CANCEL, 487 for the INVITE.",
        "page": 24
      },
      {
        "text": "CANCEL's 200 is never ACKed — only INVITE final responses are.",
        "page": 24
      },
      {
        "text": "password appears in header: False",
        "page": 25
      }
    ],
    "selfChecks": [
      {
        "question": "Did you ACK the 486?",
        "answer": "Yes — every final response to an INVITE.",
        "page": 24
      },
      {
        "question": "Is there a provisional before the CANCEL?",
        "answer": "Must be.",
        "page": 24
      },
      {
        "question": "Two responses after CANCEL",
        "answer": "200 OK for the CANCEL, 487 for the INVITE.",
        "page": 24
      },
      {
        "question": "Is the ACK for the 487, not the 200 OK of the CANCEL?",
        "answer": "CANCEL's 200 is never ACKed — only INVITE final responses are.",
        "page": 24
      }
    ],
    "notes": [],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "Pen and paper, Python",
    "sourcePages": [
      {
        "page": 24,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 24\nLab 13 · A11 — SIP failures, codes and ports\nCourse task\nDraw the busy and cancelled ladders with every ACK and both CANCEL\nresponses.\nTools\nPen and paper, Python\nTheory\nVoice AI Session 20 notes\nStatus\nAnswer key + run ✔\nTask: draw both ladders from memory, with every ACK and both responses to the\nCANCEL. Answer key (text version — compare with Figures 2 and 3):\nBUSY                                  CANCELLED\nCaller            Callee              Caller               Callee\n  |---INVITE------->|                   |---INVITE (CSeq 1)--->|\n  |<--100 Trying----|                   |<--100 Trying---------|\n  |<--486 Busy Here-|                   |<--180 Ringing--------|\n  |---ACK---------->|                   |---CANCEL (CSeq 1)--->|\n     (no RTP)                           |<--200 OK (CANCEL)----|\n                                        |<--487 (INVITE)-------|\n                                        |---ACK (CSeq 1)------>|\nSelf-check\n1\nDid you ACK the 486? (Yes — every final response to an INVITE.)\n2\nIs there a provisional before the CANCEL? (Must be.)\n3\nTwo responses after CANCEL: 200 OK for the CANCEL, 487 for the INVITE.\n4\nIs the ACK for the 487, not the 200 OK of the CANCEL? (CANCEL's 200 is never ACKed\n— only INVITE final responses are.)\nCode check in Python (my addition)\nNames a response by family and shows that a digest response doesn't contain the\npassword. Run with python sip_codes_lab.py:\n# sip_codes_lab.py - name a SIP response, and see why digest auth hides the password\nimport hashlib\n \nFAMILY = {1: \"provisional\", 2: \"success\", 3: \"redirect\", 4: \"client error\", 5: \"server error\",\n 6: \"global failure\"}\nKNOW = {100: \"Trying\", 180: \"Ringing\", 183: \"Session Progress\", 200: \"OK\", 401: \"Unauthorized\"\n,\n        407: \"Proxy Authentication Required\", 404: \"Not Found\", 486: \"Busy Here\",\n        487: \"Request Terminated\", 488: \"Not Acceptable Here\", 603: \"Decline\"}\n \ndef describe(code):\n    final = \"final\" if code >= 200 else \"not final, more coming\"\n    return f\"{code} {KNOW.get(code, '?')}: {FAMILY[code // 100]} ({final})\"\n \nfor c in [100, 183, 200, 407, 486, 487, 488, 603]:\n    print(describe(c))\n \n# Digest auth (RFC 2617 style, no qop): the password never goes on the wire\nmd5 = lambda s: hashlib.md5(s.encode()).hexdigest()"
      },
      {
        "page": 25,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 25\nuser, realm, password = \"alice\", \"sip.example.com\", \"s3cret\"\nnonce = \"84a4cc6f3082121f32b42a2187831a9e\"          # sent by the proxy in the 407\nha1 = md5(f\"{user}:{realm}:{password}\")\nha2 = md5(\"INVITE:sip:bob@example.com\")\nresponse = md5(f\"{ha1}:{nonce}:{ha2}\")\nprint('Proxy-Authorization: Digest username=\"alice\", realm=\"sip.example.com\",')\nprint(f'  nonce=\"{nonce}\", uri=\"sip:bob@example.com\", response=\"{response}\"')\nprint(\"password appears in header:\", password in response)\nOutput (I ran it):\n100 Trying: provisional (not final, more coming)\n183 Session Progress: provisional (not final, more coming)\n200 OK: success (final)\n407 Proxy Authentication Required: client error (final)\n486 Busy Here: client error (final)\n487 Request Terminated: client error (final)\n488 Not Acceptable Here: client error (final)\n603 Decline: global failure (final)\nProxy-Authorization: Digest username=\"alice\", realm=\"sip.example.com\",\n  nonce=\"84a4cc6f3082121f32b42a2187831a9e\", uri=\"sip:bob@example.com\", response=\"917a4fa131f0e\ne5e9cadea6b7d01b7b0\"\npassword appears in header: False\nAnswer key: the busy ladder.\nCaller\nyour stack\nCallee / far side\ntime\nINVITE + SDP\n100 Trying\n486 Busy Here\nfinal response\nACK\nevery final response to INVITE\nNo RTP ever flows\nAnswer key: the busy ladder.\nAnswer key: the cancelled ladder."
      },
      {
        "page": 26,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 26\nCaller\nyour stack\nCallee / far side\ntime\nINVITE  (CSeq 1 INVITE)\n100 Trying\n180 Ringing\na provisional arrived →\nCANCEL  (CSeq 1 CANCEL)\ncaller gives up\n200 OK  (to the CANCEL)\n#1: for the CANCEL\n487 Request Terminated\n#2: for the INVITE\nACK  (to the 487)\nTwo responses to watch: 200 OK for the CANCEL, 487 for the INVITE\n487 = the INVITE was stopped AS REQUESTED, nothing broke\nAnswer key: the cancelled ladder."
      }
    ],
    "special": {
      "diagrams": [
        {
          "id": "busy",
          "title": "Answer key: the busy ladder.",
          "page": 25,
          "messages": [
            {
              "direction": "right",
              "label": "INVITE + SDP",
              "note": ""
            },
            {
              "direction": "left",
              "label": "100 Trying",
              "note": ""
            },
            {
              "direction": "left",
              "label": "486 Busy Here",
              "note": "final response"
            },
            {
              "direction": "right",
              "label": "ACK",
              "note": "every final response to INVITE"
            },
            {
              "direction": "both",
              "label": "No RTP ever flows",
              "note": ""
            }
          ]
        },
        {
          "id": "cancelled",
          "title": "Answer key: the cancelled ladder.",
          "page": 26,
          "messages": [
            {
              "direction": "right",
              "label": "INVITE (CSeq 1 INVITE)",
              "note": ""
            },
            {
              "direction": "left",
              "label": "100 Trying",
              "note": ""
            },
            {
              "direction": "left",
              "label": "180 Ringing",
              "note": "a provisional arrived →"
            },
            {
              "direction": "right",
              "label": "CANCEL (CSeq 1 CANCEL)",
              "note": "caller gives up"
            },
            {
              "direction": "left",
              "label": "200 OK (to the CANCEL)",
              "note": "#1: for the CANCEL"
            },
            {
              "direction": "left",
              "label": "487 Request Terminated",
              "note": "#2: for the INVITE"
            },
            {
              "direction": "right",
              "label": "ACK (to the 487)",
              "note": ""
            }
          ]
        }
      ]
    }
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
    ],
    "pages": [
      27,
      28
    ],
    "task": "Three offer/answer puzzles: answer m= line + direction, or the SIP code.",
    "workbookStatus": "Run ✔",
    "why": [
      {
        "text": "For each, write the answer's m= line and direction, or the SIP code if the call fails.",
        "page": 27
      }
    ],
    "steps": [
      {
        "text": "Try them before reading the answers.",
        "page": 27
      },
      {
        "text": "For each, write the answer's m= line and direction, or the SIP code if the call fails.",
        "page": 27
      },
      {
        "text": "Run with python sdp_lab.py",
        "page": 27
      }
    ],
    "scripts": [
      {
        "filename": "sdp_lab.py",
        "code": "# sdp_lab.py - negotiate an SDP answer, and build RFC 4733 DTMF payloads\nimport struct\n \nSTATIC = {0: \"PCMU/8000\", 8: \"PCMA/8000\", 9: \"G722/8000\", 18: \"G729/8000\"}\nFLIP = {\"sendrecv\": \"sendrecv\", \"sendonly\": \"recvonly\", \"recvonly\": \"sendonly\", \"inactive\": \"inactive\"}\n \ndef answer(offer_pts, offer_map, callee_codecs, direction=\"sendrecv\", port=30000):\n    \"\"\"Keep offered payload types the callee supports, in the OFFER's order.\"\"\"\n    names = {pt: offer_map.get(pt, STATIC.get(pt, \"?\")).split(\"/\")[0] for pt in offer_pts}\n    keep = [pt for pt in offer_pts if names[pt] in callee_codecs]\n    voice = [pt for pt in keep if names[pt] != \"telephone-event\"]\n    if not voice:\n        return \"488 Not Acceptable Here\"\n    return f\"m=audio {port} RTP/AVP {' '.join(map(str, keep))}  a={FLIP[direction]}  (codec {names[voice[0]]})\"\n \ndyn = {101: \"telephone-event/8000\"}\nprint(\"Lesson:  \", answer([0, 8, 101], dyn, {\"PCMU\", \"telephone-event\"}))\nprint(\"Mismatch:\", answer([18], {}, {\"PCMU\", \"PCMA\"}))\nprint(\"Puzzle 1:\", answer([8, 0, 101], dyn, {\"PCMU\", \"PCMA\", \"telephone-event\"}))\nprint(\"Puzzle 2:\", answer([111, 9, 0, 101], {111: \"opus/48000/2\", **dyn}, {\"G722\", \"PCMU\"}))\nprint(\"Puzzle 3:\", answer([0, 8, 101], dyn, {\"PCMA\", \"PCMU\", \"telephone-event\"}, direction=\"sendonly\"))\n \n# RFC 4733 event payload: event(8) | E(1) R(1) volume(6) | duration(16)\ndef dtmf(event, end, volume, duration):\n    return struct.pack(\"!BBH\", event, (end << 7) | volume, duration)\n \nKEYS = {**{str(d): d for d in range(10)}, \"*\": 10, \"#\": 11}\nkey = \"5\"\nprint(f\"key {key} -> event {KEYS[key]}\")\nfor dur, end in [(160, 0), (320, 0), (480, 0), (640, 1), (640, 1), (640, 1)]:\n    p = dtmf(KEYS[key], end, 10, dur)\n    print(p.hex(\" \"), f\"E={end} duration={dur} samples ({dur / 8:.0f} ms)\")\n",
        "page": 27,
        "fixes": [
          "p. 27: rejoined wrapped continuation 'nactive\"}'",
          "p. 28: rejoined wrapped continuation 'ames[voice[0]]})\"'",
          "p. 28: rejoined wrapped continuation 'ndonly\"))'"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "Lesson:   m=audio 30000 RTP/AVP 0 101  a=sendrecv  (codec PCMU)\nMismatch: 488 Not Acceptable Here\nPuzzle 1: m=audio 30000 RTP/AVP 8 0 101  a=sendrecv  (codec PCMA)\nPuzzle 2: m=audio 30000 RTP/AVP 9 0  a=sendrecv  (codec G722)\nPuzzle 3: m=audio 30000 RTP/AVP 0 8 101  a=recvonly  (codec PCMU)\nkey 5 -> event 5\n05 0a 00 a0 E=0 duration=160 samples (20 ms)\n05 0a 01 40 E=0 duration=320 samples (40 ms)\n05 0a 01 e0 E=0 duration=480 samples (60 ms)\n05 8a 02 80 E=1 duration=640 samples (80 ms)\n05 8a 02 80 E=1 duration=640 samples (80 ms)\n05 8a 02 80 E=1 duration=640 samples (80 ms)",
    "knowledge": [
      {
        "text": "All shared; keep offer order, so 8 first",
        "page": 27
      },
      {
        "text": "Opus and 101 dropped; 9 is first shared (rtpmap G722/8000, but 16 kHz audio)",
        "page": 27
      },
      {
        "text": "Hold: sendonly offer → recvonly answer; callee stops sending",
        "page": 27
      },
      {
        "text": "The lesson's mismatch: nothing in common",
        "page": 27
      },
      {
        "text": "Check: 0x02 0x80 = 640 samples = 80 ms at 8 kHz; byte 2 = 0x8a = end bit (0x80) + volume 10.",
        "page": 28
      }
    ],
    "selfChecks": [
      {
        "question": "m=audio 20000 RTP/AVP 8 0 101, sendrecv | PCMU, PCMA, telephone-event",
        "answer": "m=audio 30000 RTP/AVP 8 0 101, sendrecv → PCMA — All shared; keep offer order, so 8 first",
        "page": 27
      },
      {
        "question": "m=audio 20000 RTP/AVP 111 9 0 101 (111 = opus/48000/2), sendrecv | G.722, PCMU (no DTMF)",
        "answer": "m=audio 30000 RTP/AVP 9 0, sendrecv → G.722 — Opus and 101 dropped; 9 is first shared (rtpmap G722/8000, but 16 kHz audio)",
        "page": 27
      },
      {
        "question": "m=audio 20000 RTP/AVP 0 8 101, sendonly (a re-INVITE) | PCMA, PCMU, telephone-event",
        "answer": "m=audio 30000 RTP/AVP 0 8 101, recvonly → PCMU — Hold: sendonly offer → recvonly answer; callee stops sending",
        "page": 27
      },
      {
        "question": "m=audio 20000 RTP/AVP 18 | PCMU, PCMA",
        "answer": "488 Not Acceptable Here — The lesson's mismatch: nothing in common",
        "page": 27
      }
    ],
    "notes": [
      {
        "text": "The lesson doesn't print its puzzles, so here are three of mine covering the same skills (answer port 30000).",
        "page": 27
      }
    ],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "Python (optional)",
    "sourcePages": [
      {
        "page": 27,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 27\nLab 14 · A12 — SDP offer/answer, hold, DTMF\nCourse task\nThree offer/answer puzzles: answer m= line + direction, or the SIP code.\nTools\nPython (optional)\nTheory\nVoice AI Session 21 notes\nStatus\nRun ✔\nFor each, write the answer's m= line and direction, or the SIP code if the call fails.\nThe lesson doesn't print its puzzles, so here are three of mine covering the same skills\n(answer port 30000). Try them before reading the answers.\n#\nOffer\nCallee supports\nYour answer?\n1\nm=audio 20000 RTP/AVP 8 0 101,\nsendrecv\nPCMU, PCMA,\ntelephone-event\n2\nm=audio 20000 RTP/AVP 111 9 0 101\n(111 = opus/48000/2), sendrecv\nG.722, PCMU (no DTMF)\n3\nm=audio 20000 RTP/AVP 0 8 101,\nsendonly (a re-INVITE)\nPCMA, PCMU,\ntelephone-event\n4*\nm=audio 20000 RTP/AVP 18\nPCMU, PCMA\nAnswers\n#\nAnswer\nWhy\n1\nm=audio 30000 RTP/AVP 8 0 101, sendrecv →\nPCMA\nAll shared; keep offer order, so 8 first\n2\nm=audio 30000 RTP/AVP 9 0, sendrecv →\nG.722\nOpus and 101 dropped; 9 is first shared\n(rtpmap G722/8000, but 16 kHz audio)\n3\nm=audio 30000 RTP/AVP 0 8 101, recvonly\n→ PCMU\nHold: sendonly offer → recvonly answer;\ncallee stops sending\n4*\n488 Not Acceptable Here\nThe lesson's mismatch: nothing in common\nChecking the puzzles in Python (my addition)\nA tiny negotiator using the lesson's rules, plus an RFC 4733 payload builder. Run with\npython sdp_lab.py:\n# sdp_lab.py - negotiate an SDP answer, and build RFC 4733 DTMF payloads\nimport struct\n \nSTATIC = {0: \"PCMU/8000\", 8: \"PCMA/8000\", 9: \"G722/8000\", 18: \"G729/8000\"}\nFLIP = {\"sendrecv\": \"sendrecv\", \"sendonly\": \"recvonly\", \"recvonly\": \"sendonly\", \"inactive\": \"i\nnactive\"}\n \ndef answer(offer_pts, offer_map, callee_codecs, direction=\"sendrecv\", port=30000):\n    \"\"\"Keep offered payload types the callee supports, in the OFFER's order.\"\"\"\n    names = {pt: offer_map.get(pt, STATIC.get(pt, \"?\")).split(\"/\")[0] for pt in offer_pts}\n    keep = [pt for pt in offer_pts if names[pt] in callee_codecs]\n    voice = [pt for pt in keep if names[pt] != \"telephone-event\"]"
      },
      {
        "page": 28,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 28\n    if not voice:\n        return \"488 Not Acceptable Here\"\n    return f\"m=audio {port} RTP/AVP {' '.join(map(str, keep))}  a={FLIP[direction]}  (codec {n\names[voice[0]]})\"\n \ndyn = {101: \"telephone-event/8000\"}\nprint(\"Lesson:  \", answer([0, 8, 101], dyn, {\"PCMU\", \"telephone-event\"}))\nprint(\"Mismatch:\", answer([18], {}, {\"PCMU\", \"PCMA\"}))\nprint(\"Puzzle 1:\", answer([8, 0, 101], dyn, {\"PCMU\", \"PCMA\", \"telephone-event\"}))\nprint(\"Puzzle 2:\", answer([111, 9, 0, 101], {111: \"opus/48000/2\", **dyn}, {\"G722\", \"PCMU\"}))\nprint(\"Puzzle 3:\", answer([0, 8, 101], dyn, {\"PCMA\", \"PCMU\", \"telephone-event\"}, direction=\"se\nndonly\"))\n \n# RFC 4733 event payload: event(8) | E(1) R(1) volume(6) | duration(16)\ndef dtmf(event, end, volume, duration):\n    return struct.pack(\"!BBH\", event, (end << 7) | volume, duration)\n \nKEYS = {**{str(d): d for d in range(10)}, \"*\": 10, \"#\": 11}\nkey = \"5\"\nprint(f\"key {key} -> event {KEYS[key]}\")\nfor dur, end in [(160, 0), (320, 0), (480, 0), (640, 1), (640, 1), (640, 1)]:\n    p = dtmf(KEYS[key], end, 10, dur)\n    print(p.hex(\" \"), f\"E={end} duration={dur} samples ({dur / 8:.0f} ms)\")\nOutput (I ran it):\nLesson:   m=audio 30000 RTP/AVP 0 101  a=sendrecv  (codec PCMU)\nMismatch: 488 Not Acceptable Here\nPuzzle 1: m=audio 30000 RTP/AVP 8 0 101  a=sendrecv  (codec PCMA)\nPuzzle 2: m=audio 30000 RTP/AVP 9 0  a=sendrecv  (codec G722)\nPuzzle 3: m=audio 30000 RTP/AVP 0 8 101  a=recvonly  (codec PCMU)\nkey 5 -> event 5\n05 0a 00 a0 E=0 duration=160 samples (20 ms)\n05 0a 01 40 E=0 duration=320 samples (40 ms)\n05 0a 01 e0 E=0 duration=480 samples (60 ms)\n05 8a 02 80 E=1 duration=640 samples (80 ms)\n05 8a 02 80 E=1 duration=640 samples (80 ms)\n05 8a 02 80 E=1 duration=640 samples (80 ms)\nCheck: 0x02 0x80 = 640 samples = 80 ms at 8 kHz; byte 2 = 0x8a = end bit (0x80) + volume 10."
      }
    ],
    "special": {
      "puzzles": [
        {
          "offer": "m=audio 20000 RTP/AVP 8 0 101, sendrecv",
          "supports": "PCMU, PCMA, telephone-event",
          "answer": "m=audio 30000 RTP/AVP 8 0 101, sendrecv → PCMA",
          "why": "All shared; keep offer order, so 8 first",
          "page": 27
        },
        {
          "offer": "m=audio 20000 RTP/AVP 111 9 0 101 (111 = opus/48000/2), sendrecv",
          "supports": "G.722, PCMU (no DTMF)",
          "answer": "m=audio 30000 RTP/AVP 9 0, sendrecv → G.722",
          "why": "Opus and 101 dropped; 9 is first shared (rtpmap G722/8000, but 16 kHz audio)",
          "page": 27
        },
        {
          "offer": "m=audio 20000 RTP/AVP 0 8 101, sendonly (a re-INVITE)",
          "supports": "PCMA, PCMU, telephone-event",
          "answer": "m=audio 30000 RTP/AVP 0 8 101, recvonly → PCMU",
          "why": "Hold: sendonly offer → recvonly answer; callee stops sending",
          "page": 27
        },
        {
          "offer": "m=audio 20000 RTP/AVP 18",
          "supports": "PCMU, PCMA",
          "answer": "488 Not Acceptable Here",
          "why": "The lesson's mismatch: nothing in common",
          "page": 27
        }
      ]
    }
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
    ],
    "pages": [
      29,
      30
    ],
    "task": "L1 checkpoint part 2: capture your own test call and annotate it.",
    "workbookStatus": "Practice capture run ✔",
    "why": [
      {
        "text": "L1 checkpoint part 2: capture your own test call and annotate it.",
        "page": 29
      }
    ],
    "steps": [
      {
        "text": "Start a capture with sngrep saving to a file: sngrep -r -O mycall.pcap (-r keeps RTP, -O writes the file). On Linux/macOS you may need sudo.",
        "page": 29
      },
      {
        "text": "Call your Telnyx test number from a softphone (plain UDP, as the warning says). Talk for ~30 s, hang up.",
        "page": 29
      },
      {
        "text": "Annotate: the Call-ID, the ladder, the codec and ports (offer m= vs answer m=), and each stream's loss and max delta.",
        "page": 29
      }
    ],
    "scripts": [
      {
        "filename": "analyze.py",
        "code": "# analyze.py - lost, late or silent? Run: python analyze.py afternoon.pcap\nimport subprocess, sys\nf = sys.argv[1] if len(sys.argv) > 1 else \"afternoon.pcap\"\nflt = \"rtp && udp.srcport == 20000 && udp.dstport == 40000\"      # Telnyx -> softphone (agent's voice)\nout = subprocess.run([\"tshark\", \"-r\", f, \"-Y\", flt, \"-T\", \"fields\", \"-e\", \"frame.number\", \"-e\", \"frame.time_relative\",\n                      \"-e\", \"rtp.seq\", \"-e\", \"rtp.timestamp\", \"-e\", \"rtp.marker\", \"-e\", \"rtp.setup-frame\"],\n                     capture_output=True, text=True).stdout.split(\"\\n\")\nrows = [l.split(\"\\t\") for l in out if l]\nbest = max(range(1, len(rows)), key=lambda i: float(rows[i][1]) - float(rows[i - 1][1]))\nprev, cur = rows[best - 1], rows[best]\ndelta = (float(cur[1]) - float(prev[1])) * 1000\nseq_gaps = sum(int(rows[i][2]) - int(rows[i - 1][2]) != 1 for i in range(1, len(rows)))\nprint(f\"packets: {len(rows)}, sequence gaps: {seq_gaps}, setup by INVITE in frame {cur[5]}\")\nprint(f\"max delta {delta:.0f} ms at frame {cur[0]} ({float(cur[1]) - float(rows[0][1]):.1f} s into the stream)\")\nprint(f\"seq {prev[2]} -> {cur[2]} (+{int(cur[2]) - int(prev[2])}), timestamp +{int(cur[3]) - int(prev[3])}, marker {cur[4]}\")\nprint(f\"arrived {delta - 20:.0f} ms later than its 20 ms slot -> LATE, not lost, not silence\")\n",
        "page": 29,
        "fixes": [
          "p. 29: rejoined wrapped continuation 's voice)'",
          "p. 29: rejoined wrapped continuation ', \"frame.time_relative\",'",
          "p. 30: rejoined wrapped continuation 'etup-frame\"],'",
          "p. 30: rejoined wrapped continuation 'into the stream)\")'",
          "p. 30: rejoined wrapped continuation 'nt(prev[3])}, marker {cur[4]}\")'"
        ],
        "provenance": "workbook",
        "browserCompatible": false
      }
    ],
    "workbookOutput": "Practice capture run ✔",
    "knowledge": [
      {
        "text": "Call-ID: sngrep raw panel / INVITE",
        "page": 29
      },
      {
        "text": "Offer m= / port: INVITE body",
        "page": 29
      },
      {
        "text": "Answer m= / port: 200 OK body",
        "page": 29
      },
      {
        "text": "Predicted codec: first shared PT",
        "page": 29
      },
      {
        "text": "Stream 1: codec, pkts, lost, max delta: Wireshark RTP Streams",
        "page": 29
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "Windows note (my addition): sngrep doesn't run natively on Windows — use WSL, or capture in Wireshark (filter sip || rtp) and use Telephony → VoIP Calls → Flow Sequence for the ladder.",
        "page": 29
      },
      {
        "text": "Without real RTP, you can practise on my generated capture with the commands below.",
        "page": 29
      }
    ],
    "installCommands": [],
    "browserCompatible": false,
    "modeReason": "sngrep, Wireshark/tshark, softphone",
    "sourcePages": [
      {
        "page": 29,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 29\nLab 15 · A13 — Reading a real call in a capture\nCourse task\nL1 checkpoint part 2: capture your own test call and annotate it.\nTools\nsngrep, Wireshark/tshark, softphone\nTheory\nVoice AI Session 22 notes\nStatus\nPractice capture run ✔\n1\nStart a capture with sngrep saving to a file: sngrep -r -O mycall.pcap (-r keeps RTP,\n-O writes the file). On Linux/macOS you may need sudo.\n2\nCall your Telnyx test number from a softphone (plain UDP, as the warning says).\nTalk for ~30 s, hang up.\n3\nAnnotate: the Call-ID, the ladder, the codec and ports (offer m= vs answer m=),\nand each stream's loss and max delta.\nAnnotation template\nItem\nYour value\nWhere to find it\nCall-ID\nsngrep raw panel / INVITE\nLadder\nINVITE, 100, 180, 200, ACK ...\nBYE, 200\nsngrep Enter\nOffer m= / port\nINVITE body\nAnswer m= / port\n200 OK body\nPredicted codec\nfirst shared PT\nStream 1: codec, pkts, lost,\nmax delta\nWireshark RTP Streams\nStream 2: codec, pkts, lost,\nmax delta\nWireshark RTP Streams\nVerdict\nclean / lost / late / silence\nAnalyze\nWindows note (my addition): sngrep doesn't run natively on Windows — use WSL, or capture in\nWireshark (filter sip || rtp) and use Telephony → VoIP Calls → Flow Sequence for the ladder.\nWithout real RTP, you can practise on my generated capture with the commands below.\nCommands I ran (my addition)\nsngrep -I afternoon.pcap -N -r -O onecall.pcap \"8b6d02a4f1\"     # keep one call\ntshark -r afternoon.pcap -Y 'sip.Call-ID == \"8b6d02a4f1@192.168.1.50\"'\ntshark -r afternoon.pcap -q -z rtp,streams                       # RTP Streams table\npython analyze.py afternoon.pcap                                  # lost / late / silent\n# analyze.py - lost, late or silent? Run: python analyze.py afternoon.pcap\nimport subprocess, sys\nf = sys.argv[1] if len(sys.argv) > 1 else \"afternoon.pcap\"\nflt = \"rtp && udp.srcport == 20000 && udp.dstport == 40000\"      # Telnyx -> softphone (agent'\ns voice)\nout = subprocess.run([\"tshark\", \"-r\", f, \"-Y\", flt, \"-T\", \"fields\", \"-e\", \"frame.number\", \"-e\"\n, \"frame.time_relative\","
      },
      {
        "page": 30,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 30\n                      \"-e\", \"rtp.seq\", \"-e\", \"rtp.timestamp\", \"-e\", \"rtp.marker\", \"-e\", \"rtp.s\netup-frame\"],\n                     capture_output=True, text=True).stdout.split(\"\\n\")\nrows = [l.split(\"\\t\") for l in out if l]\nbest = max(range(1, len(rows)), key=lambda i: float(rows[i][1]) - float(rows[i - 1][1]))\nprev, cur = rows[best - 1], rows[best]\ndelta = (float(cur[1]) - float(prev[1])) * 1000\nseq_gaps = sum(int(rows[i][2]) - int(rows[i - 1][2]) != 1 for i in range(1, len(rows)))\nprint(f\"packets: {len(rows)}, sequence gaps: {seq_gaps}, setup by INVITE in frame {cur[5]}\")\nprint(f\"max delta {delta:.0f} ms at frame {cur[0]} ({float(cur[1]) - float(rows[0][1]):.1f} s \ninto the stream)\")\nprint(f\"seq {prev[2]} -> {cur[2]} (+{int(cur[2]) - int(prev[2])}), timestamp +{int(cur[3]) - i\nnt(prev[3])}, marker {cur[4]}\")\nprint(f\"arrived {delta - 20:.0f} ms later than its 20 ms slot -> LATE, not lost, not silence\")"
      }
    ],
    "special": {
      "annotationRows": [
        {
          "item": "Call-ID",
          "hint": "sngrep raw panel / INVITE",
          "initial": ""
        },
        {
          "item": "Ladder",
          "hint": "sngrep Enter",
          "initial": "INVITE, 100, 180, 200, ACK ... BYE, 200"
        },
        {
          "item": "Offer m= / port",
          "hint": "INVITE body",
          "initial": ""
        },
        {
          "item": "Answer m= / port",
          "hint": "200 OK body",
          "initial": ""
        },
        {
          "item": "Predicted codec",
          "hint": "first shared PT",
          "initial": ""
        },
        {
          "item": "Stream 1: codec, pkts, lost, max delta",
          "hint": "Wireshark RTP Streams",
          "initial": ""
        },
        {
          "item": "Stream 2: codec, pkts, lost, max delta",
          "hint": "Wireshark RTP Streams",
          "initial": ""
        },
        {
          "item": "Verdict",
          "hint": "Analyze",
          "initial": "clean / lost / late / silence"
        }
      ],
      "commands": [
        "sngrep -I afternoon.pcap -N -r -O onecall.pcap \"8b6d02a4f1\"",
        "tshark -r afternoon.pcap -Y 'sip.Call-ID == \"8b6d02a4f1@192.168.1.50\"'",
        "tshark -r afternoon.pcap -q -z rtp,streams",
        "python analyze.py afternoon.pcap"
      ]
    }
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
    ],
    "pages": [
      31,
      32
    ],
    "task": "Compute jitter from your A07 timestamps with the RFC 3550 formula.",
    "workbookStatus": "Run ✔ (matches Wireshark)",
    "why": [
      {
        "text": "The lost packet (412→414) and the silence at 420 gave D = 0: no jitter, as predicted.",
        "page": 31
      }
    ],
    "steps": [
      {
        "text": "take the timestamps you parsed in A07",
        "page": 31
      },
      {
        "text": "add arrival times",
        "page": 31
      },
      {
        "text": "compute jitter with the RFC 3550 formula.",
        "page": 31
      }
    ],
    "scripts": [
      {
        "filename": "jitter_lab.py",
        "code": "# jitter_lab.py - RFC 3550 interarrival jitter from the A07 capture\nfrom scapy.all import rdpcap, UDP\nfrom scapy.layers.rtp import RTP\n \nRATE = 8000                                   # PCMU clock: 8 timestamp units = 1 ms\nrows = []\nfor p in rdpcap(\"test_call.pcap\"):\n    if UDP in p:\n        r = RTP(bytes(p[UDP].payload))\n        rows.append((r.sequence, r.timestamp, float(p.time)))\n \nJ = 0.0                                       # running jitter, in timestamp units\nfor (s1, t1, a1), (s2, t2, a2) in zip(rows, rows[1:]):\n    arrival_gap = (a2 - a1) * RATE            # arrival gap, converted to timestamp units\n    ts_gap = (t2 - t1) % 2**32                # gap the sender meant\n    D = arrival_gap - ts_gap                  # 0 on a perfect network\n    J += (abs(D) - J) / 16                    # move 1/16 of the way toward |D|\n    if abs(D) > 8:                            # pushed more than 1 ms\n        print(f\"seq {s2}: D = {D:+.0f} units ({D / 8:+.1f} ms) -> J = {J:.1f} units ({J / 8:.2f} ms)\")\nprint(f\"final jitter: {J:.1f} timestamp units = {J / 8:.2f} ms\")\n",
        "page": 31,
        "fixes": [
          "p. 31: rejoined wrapped continuation 'f} ms)\")'"
        ],
        "provenance": "workbook",
        "browserCompatible": false
      },
      {
        "filename": "buffer_sim.py",
        "code": "# buffer_sim.py - how many packets miss their slot for each jitter buffer size?\nimport random\nrandom.seed(1)\nN = 3000                                              # 60 s of 20 ms packets\n \ndef link(base_ms, spread_ms, spikes):\n    \"\"\"one-way delay per packet: base + random spread + occasional spikes\"\"\"\n    return [base_ms + random.expovariate(1 / spread_ms) + (random.uniform(40, 120) if random.random() < spikes else 0) for _ in range(N)]\n \npaths = {\"steady long link (200 ms, low jitter)\": link(200, 1, 0.0),\n         \"coffee-shop Wi-Fi (20 ms, wild jitter)\": link(20, 12, 0.02)}\n \ndef late_share(delays, buffer_ms):\n    first = delays[0]                                 # playout starts buffer_ms after packet 0 arrives\n    late = sum(d - first > buffer_ms for d in delays)  # arrived after its play slot\n    return late / N\n \nfor name, d in paths.items():\n    jit = 0\n    for a, b in zip(d, d[1:]):\n        jit += (abs(b - a) - jit) / 16\n    print(f\"{name}: avg delay {sum(d) / N:.0f} ms, RFC 3550 jitter {jit:.1f} ms\")\n    for buf in (0, 5, 10, 20, 40, 60, 100, 200):\n        print(f\"   buffer {buf:3d} ms -> {late_share(d, buf) * 100:5.1f}% late (concealed), network + buffer ~{sum(d) / N + buf:.0f} ms\")\n",
        "page": 32,
        "fixes": [
          "p. 32: rejoined wrapped continuation 'andom() < spikes else 0) for _ in range(N)]'",
          "p. 32: rejoined wrapped continuation '0 arrives'",
          "p. 32: rejoined wrapped continuation 'twork + buffer ~{sum(d) / N + buf:.0f} ms\")'"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "seq 425: D = +120 units (+15.0 ms) -> J = 7.5 units (0.94 ms)\nseq 426: D = -120 units (-15.0 ms) -> J = 14.5 units (1.82 ms)\nfinal jitter: 12.0 timestamp units = 1.50 ms",
    "knowledge": [
      {
        "text": "Seq 425 arrived 15 ms late (D = +120 units) → J jumps only to 0.94 ms (1/16 rule).",
        "page": 31
      },
      {
        "text": "Seq 426 arrived 15 ms early, catching up (D = −120) → |D| counts too → J 1.82 ms (the max).",
        "page": 31
      },
      {
        "text": "The lost packet (412→414) and the silence at 420 gave D = 0: no jitter, as predicted.",
        "page": 31
      },
      {
        "text": "Checked against Wireshark (tshark RTP Streams on the same file): max jitter 1.816 ms = my 14.5 units / 8 = 1.82 ms. ✔",
        "page": 31
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "Done on the same test_call.pcap from Session 14 (PCMU, 29 packets, one lost at 413, a 520 ms silence at 420, one packet 15 ms late at 425).",
        "page": 31
      },
      {
        "text": "Sizing: jitter ~2 ms here → a 20–40 ms buffer is plenty (a common rule of thumb is a few times the jitter, plus margin for spikes — my addition).",
        "page": 31
      }
    ],
    "installCommands": [
      "uv add scapy"
    ],
    "browserCompatible": true,
    "modeReason": "scapy",
    "sourcePages": [
      {
        "page": 31,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 31\nLab 16 · A14 — UDP, loss, jitter, latency\nCourse task\nCompute jitter from your A07 timestamps with the RFC 3550 formula.\nTools\nscapy\nTheory\nVoice AI Session 23 notes\nStatus\nRun ✔ (matches Wireshark)\nTask: take the timestamps you parsed in A07, add arrival times, and compute jitter\nwith the RFC 3550 formula. Done on the same test_call.pcap from Session 14 (PCMU,\n29 packets, one lost at 413, a 520 ms silence at 420, one packet 15 ms late at 425).\n# jitter_lab.py - RFC 3550 interarrival jitter from the A07 capture\nfrom scapy.all import rdpcap, UDP\nfrom scapy.layers.rtp import RTP\n \nRATE = 8000                                   # PCMU clock: 8 timestamp units = 1 ms\nrows = []\nfor p in rdpcap(\"test_call.pcap\"):\n    if UDP in p:\n        r = RTP(bytes(p[UDP].payload))\n        rows.append((r.sequence, r.timestamp, float(p.time)))\n \nJ = 0.0                                       # running jitter, in timestamp units\nfor (s1, t1, a1), (s2, t2, a2) in zip(rows, rows[1:]):\n    arrival_gap = (a2 - a1) * RATE            # arrival gap, converted to timestamp units\n    ts_gap = (t2 - t1) % 2**32                # gap the sender meant\n    D = arrival_gap - ts_gap                  # 0 on a perfect network\n    J += (abs(D) - J) / 16                    # move 1/16 of the way toward |D|\n    if abs(D) > 8:                            # pushed more than 1 ms\n        print(f\"seq {s2}: D = {D:+.0f} units ({D / 8:+.1f} ms) -> J = {J:.1f} units ({J / 8:.2\nf} ms)\")\nprint(f\"final jitter: {J:.1f} timestamp units = {J / 8:.2f} ms\")\nOutput (I ran it):\nseq 425: D = +120 units (+15.0 ms) -> J = 7.5 units (0.94 ms)\nseq 426: D = -120 units (-15.0 ms) -> J = 14.5 units (1.82 ms)\nfinal jitter: 12.0 timestamp units = 1.50 ms\nChecked against Wireshark (tshark RTP Streams on the same file): max jitter 1.816\nms = my 14.5 units / 8 = 1.82 ms. ✔\n•\nSeq 425 arrived 15 ms late (D = +120 units) → J jumps only to 0.94 ms (1/16 rule).\n•\nSeq 426 arrived 15 ms early, catching up (D = −120) → |D| counts too → J 1.82 ms (the\nmax).\n•\nThe lost packet (412→414) and the silence at 420 gave D = 0: no jitter, as predicted.\n•\nSizing: jitter ~2 ms here → a 20–40 ms buffer is plenty (a common rule of thumb is a\nfew times the jitter, plus margin for spikes — my addition)."
      },
      {
        "page": 32,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 32\nJitter buffer simulation (my addition)\n# buffer_sim.py - how many packets miss their slot for each jitter buffer size?\nimport random\nrandom.seed(1)\nN = 3000                                              # 60 s of 20 ms packets\n \ndef link(base_ms, spread_ms, spikes):\n    \"\"\"one-way delay per packet: base + random spread + occasional spikes\"\"\"\n    return [base_ms + random.expovariate(1 / spread_ms) + (random.uniform(40, 120) if random.r\nandom() < spikes else 0) for _ in range(N)]\n \npaths = {\"steady long link (200 ms, low jitter)\": link(200, 1, 0.0),\n         \"coffee-shop Wi-Fi (20 ms, wild jitter)\": link(20, 12, 0.02)}\n \ndef late_share(delays, buffer_ms):\n    first = delays[0]                                 # playout starts buffer_ms after packet \n0 arrives\n    late = sum(d - first > buffer_ms for d in delays)  # arrived after its play slot\n    return late / N\n \nfor name, d in paths.items():\n    jit = 0\n    for a, b in zip(d, d[1:]):\n        jit += (abs(b - a) - jit) / 16\n    print(f\"{name}: avg delay {sum(d) / N:.0f} ms, RFC 3550 jitter {jit:.1f} ms\")\n    for buf in (0, 5, 10, 20, 40, 60, 100, 200):\n        print(f\"   buffer {buf:3d} ms -> {late_share(d, buf) * 100:5.1f}% late (concealed), ne\ntwork + buffer ~{sum(d) / N + buf:.0f} ms\")"
      }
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
    ],
    "pages": [
      33,
      34,
      35
    ],
    "task": "M4 prompts: candidate order + prefs, NAT that forces TURN, one-way audio in 2 sentences.",
    "workbookStatus": "Answers + run ✔",
    "why": [
      {
        "text": "Its own outgoing audio still arrives because it is sending to a public address, so only one direction works.",
        "page": 33
      }
    ],
    "steps": [
      {
        "text": "Prompt 1: the 4 candidate types in priority order, with preferences",
        "page": 33
      },
      {
        "text": "Prompt 2: which NAT forces TURN?",
        "page": 33
      },
      {
        "text": "Prompt 3: explain one-way audio in 2 sentences",
        "page": 33
      },
      {
        "text": "Checking it in Python (my addition)",
        "page": 34
      }
    ],
    "scripts": [
      {
        "filename": "ice_lab.py",
        "code": "# ice_lab.py - ICE candidate priorities, and which pairs survive each NAT type\nTYPE_PREF = {\"host\": 126, \"prflx\": 110, \"srflx\": 100, \"relay\": 0}     # RFC 8445 recommended\n \ndef priority(typ, local_pref=65535, component=1):\n    return (2**24) * TYPE_PREF[typ] + (2**8) * local_pref + (256 - component)\n \ncands = [(\"relay\", \"198.51.100.7:50000\"), (\"host\", \"192.168.1.20:40000\"), (\"srflx\", \"203.0.113.5:61000\")]\nprint(\"Candidates, best first:\")\nfor typ, addr in sorted(cands, key=lambda c: -priority(c[0])):\n    print(f\"  a=candidate:1 1 UDP {priority(typ)} {addr.replace(':', ' ')} typ {typ}\")\n \n# Can a packet from the far side reach Maya through her NAT?\ndef reaches(nat, far_sent_to_by_maya, port_is_stun_port):\n    if nat == \"full cone\":\n        return True                                    # anyone may send to the mapped port\n    if nat == \"restricted\":\n        return far_sent_to_by_maya                     # only peers Maya already sent to (ICE checks do this)\n    if nat == \"symmetric\":\n        return far_sent_to_by_maya and not port_is_stun_port   # new port per destination\n \nprint(\"\\nFar side sends to Maya's STUN (srflx) address during ICE checks:\")\nfor nat in [\"full cone\", \"restricted\", \"symmetric\"]:\n    ok = reaches(nat, far_sent_to_by_maya=True, port_is_stun_port=True)\n    print(f\"  {nat:10} -> {'works' if ok else 'dropped -> needs TURN relay'}\")\n",
        "page": 34,
        "fixes": [
          "p. 34: rejoined wrapped continuation '.5:61000\")]'",
          "p. 34: rejoined wrapped continuation 'checks do this)'"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "Candidates, best first:\n  a=candidate:1 1 UDP 2130706431 192.168.1.20 40000 typ host\n  a=candidate:1 1 UDP 1694498815 203.0.113.5 61000 typ srflx\n  a=candidate:1 1 UDP 16777215 198.51.100.7 50000 typ relay\n \nFar side sends to Maya's STUN (srflx) address during ICE checks:\n  full cone  -> works\n  restricted -> works\n  symmetric  -> dropped -> needs TURN relay",
    "knowledge": [
      {
        "text": "NAT: rewrites private address:port to public address:port",
        "page": 35
      },
      {
        "text": "STUN: tells you your public (server-reflexive) address; never relays",
        "page": 35
      },
      {
        "text": "TURN: relays media; works almost everywhere; costs latency + bandwidth",
        "page": 35
      },
      {
        "text": "ICE: gather → exchange → check → nominate",
        "page": 35
      },
      {
        "text": "order: host > prflx > srflx > relay",
        "page": 35
      },
      {
        "text": "NAT: symmetric (on both ends) forces TURN",
        "page": 35
      }
    ],
    "selfChecks": [
      {
        "question": "Prompt 1: the 4 candidate types in priority order, with preferences",
        "answer": "host: 126 — Own interface address; peer-reflexive (prflx): 110 — Learned from a connectivity check; server-reflexive (srflx): 100 — STUN Binding reply; relay: 0 — TURN allocation",
        "page": 33
      },
      {
        "question": "Prompt 2: which NAT forces TURN?",
        "answer": "Symmetric NAT: it picks a new public port for every destination, so the server-reflexive port from STUN is useless to the peer; with symmetric NAT on both ends every direct check fails and only the relay pair works.",
        "page": 33
      },
      {
        "question": "Prompt 3: explain one-way audio in 2 sentences",
        "answer": "The side behind NAT put its private address (e.g. c=IN IP4 192.168.1.20) in the SDP offer, so the far side sends RTP to an address that leads nowhere on the internet and those packets vanish. Its own outgoing audio still arrives because it is sending to a public address, so only one direction works.",
        "page": 33
      }
    ],
    "notes": [],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "Python (optional)",
    "sourcePages": [
      {
        "page": 33,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 33\nLab 17 · A15 — NAT, STUN, TURN, ICE\nCourse task\nM4 prompts: candidate order + prefs, NAT that forces TURN, one-way audio in 2\nsentences.\nTools\nPython (optional)\nTheory\nVoice AI Session 24 notes\nStatus\nAnswers + run ✔\nPrompt 1: the 4 candidate types in priority order, with\npreferences\nRank\nType\nType\npreference\nWhere it comes from\n1\nhost\n126\nOwn interface address\n2\npeer-reflexive (prflx)\n110\nLearned from a connectivity check\n3\nserver-reflexive (srflx)\n100\nSTUN Binding reply\n4\nrelay\n0\nTURN allocation\nPrompt 2: which NAT forces TURN?\nSymmetric NAT: it picks a new public port for every destination, so the server-reflexive\nport from STUN is useless to the peer; with symmetric NAT on both ends every direct\ncheck fails and only the relay pair works.\nPrompt 3: explain one-way audio in 2 sentences\nModel answer\nThe side behind NAT put its private address (e.g. c=IN IP4 192.168.1.20) in the SDP\noffer, so the far side sends RTP to an address that leads nowhere on the internet and\nthose packets vanish. Its own outgoing audio still arrives because it is sending to a\npublic address, so only one direction works."
      },
      {
        "page": 34,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 34\nChecking it in Python (my addition)\n# ice_lab.py - ICE candidate priorities, and which pairs survive each NAT type\nTYPE_PREF = {\"host\": 126, \"prflx\": 110, \"srflx\": 100, \"relay\": 0}     # RFC 8445 recommended\n \ndef priority(typ, local_pref=65535, component=1):\n    return (2**24) * TYPE_PREF[typ] + (2**8) * local_pref + (256 - component)\n \ncands = [(\"relay\", \"198.51.100.7:50000\"), (\"host\", \"192.168.1.20:40000\"), (\"srflx\", \"203.0.113\n.5:61000\")]\nprint(\"Candidates, best first:\")\nfor typ, addr in sorted(cands, key=lambda c: -priority(c[0])):\n    print(f\"  a=candidate:1 1 UDP {priority(typ)} {addr.replace(':', ' ')} typ {typ}\")\n \n# Can a packet from the far side reach Maya through her NAT?\ndef reaches(nat, far_sent_to_by_maya, port_is_stun_port):\n    if nat == \"full cone\":\n        return True                                    # anyone may send to the mapped port\n    if nat == \"restricted\":\n        return far_sent_to_by_maya                     # only peers Maya already sent to (ICE \nchecks do this)\n    if nat == \"symmetric\":\n        return far_sent_to_by_maya and not port_is_stun_port   # new port per destination\n \nprint(\"\\nFar side sends to Maya's STUN (srflx) address during ICE checks:\")\nfor nat in [\"full cone\", \"restricted\", \"symmetric\"]:\n    ok = reaches(nat, far_sent_to_by_maya=True, port_is_stun_port=True)\n    print(f\"  {nat:10} -> {'works' if ok else 'dropped -> needs TURN relay'}\")\nOutput (I ran it):\nCandidates, best first:\n  a=candidate:1 1 UDP 2130706431 192.168.1.20 40000 typ host\n  a=candidate:1 1 UDP 1694498815 203.0.113.5 61000 typ srflx\n  a=candidate:1 1 UDP 16777215 198.51.100.7 50000 typ relay\n \nFar side sends to Maya's STUN (srflx) address during ICE checks:\n  full cone  -> works\n  restricted -> works\n  symmetric  -> dropped -> needs TURN relay\nThe A15 fact card."
      },
      {
        "page": 35,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 35\nFACT CARD\nNAT\nrewrites private address:port to public address:port\nSTUN\ntells you your public (server-reflexive) address; never relays\nTURN\nrelays media; works almost everywhere; costs latency + bandwidth\nICE\ngather → exchange → check → nominate\norder\nhost > prflx > srflx > relay\nNAT\nsymmetric (on both ends) forces TURN\n1-way\nlook for a private address in the offer\nSDP offer\naudio to:\n192.168.1.20\nprivate\nThe A15 fact card."
      }
    ],
    "special": {
      "factCard": [
        {
          "term": "NAT",
          "text": "rewrites private address:port to public address:port",
          "page": 35
        },
        {
          "term": "STUN",
          "text": "tells you your public (server-reflexive) address; never relays",
          "page": 35
        },
        {
          "term": "TURN",
          "text": "relays media; works almost everywhere; costs latency + bandwidth",
          "page": 35
        },
        {
          "term": "ICE",
          "text": "gather → exchange → check → nominate",
          "page": 35
        },
        {
          "term": "order",
          "text": "host > prflx > srflx > relay",
          "page": 35
        },
        {
          "term": "NAT",
          "text": "symmetric (on both ends) forces TURN",
          "page": 35
        },
        {
          "term": "1-way",
          "text": "look for a private address in the offer",
          "page": 35
        }
      ]
    }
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
    ],
    "pages": [
      36,
      37,
      38
    ],
    "task": "websockets echo server + client, compression off; capture; find the 101; check masks.",
    "workbookStatus": "Run + capture ✔",
    "why": [
      {
        "text": "Every client frame masked with a different key; every server frame unmasked — exactly the rule.",
        "page": 37
      }
    ],
    "steps": [
      {
        "text": "run a websockets echo server and client locally with compression off",
        "page": 36
      },
      {
        "text": "capture in Wireshark",
        "page": 36
      },
      {
        "text": "find the 101",
        "page": 36
      },
      {
        "text": "check which frames are masked.",
        "page": 36
      }
    ],
    "scripts": [
      {
        "filename": "ws_lab.py",
        "code": "# ws_lab.py - echo server + client on localhost, compression off (capture with Wireshark/tshark)\nimport asyncio, websockets\n \nasync def echo(ws):\n    async for msg in ws:\n        await ws.send(msg)                       # server -> client: never masked\n \nasync def main():\n    async with websockets.serve(echo, \"127.0.0.1\", 8765, compression=None):\n        async with websockets.connect(\"ws://127.0.0.1:8765\", compression=None) as ws:\n            await ws.send(\"Hello\")                # text frame, opcode 1, masked by the client\n            print(\"text reply:\", await ws.recv())\n            await ws.send(b\"\\x00\\x01\\x02\\x03\")     # binary frame, opcode 2\n            print(\"binary reply:\", (await ws.recv()).hex())\n            await ws.ping(b\"hi\")                  # ping (9) -> pong (10)\n        # leaving the block sends close (opcode 8) with code 1000\n \nasyncio.run(main())\n",
        "page": 36,
        "fixes": [
          "p. 36: rejoined wrapped continuation 'k)'"
        ],
        "provenance": "workbook",
        "browserCompatible": false
      },
      {
        "filename": "decode.py",
        "code": "# decode.py - check Sec-WebSocket-Accept and unmask frames by hand\nimport base64, hashlib, sys\nGUID = \"258EAFA5-E914-47DA-95CA-C5AB0DC85B11\"          # fixed by RFC 6455\n \ndef accept(key):\n    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()\n \nprint(\"RFC 6455 example:\", accept(\"dGhlIHNhbXBsZSBub25jZQ==\"))\nprint(\"my capture      :\", accept(\"x6FpeFFREC0A/RoihX3oAA==\"), \"(server sent PG/9ywJfV4CJo3OKjyUiLx8cQFw=)\")\n \ndef parse(hexstr):\n    b = bytes.fromhex(hexstr)\n    fin, opcode = b[0] >> 7, b[0] & 0x0F\n    masked, length = b[1] >> 7, b[1] & 0x7F            # 126/127 would mean 2/8 more length bytes\n    pos = 2\n    key = b[pos:pos + 4] if masked else b\"\"\n    pos += 4 if masked else 0\n    data = bytes(c ^ key[i % 4] for i, c in enumerate(b[pos:pos + length])) if masked else b[pos:pos + length]\n    return fin, opcode, masked, key.hex(), data\n \nfor line in open(\"raw.txt\"):\n    n, h = line.split()\n    fin, op, m, key, data = parse(h)\n    print(f\"frame {n}: {h} -> FIN={fin} opcode={op} masked={m} key={key or '-'} payload={data!r}\")\n \n# The lesson: client sent \"Hello\", wire showed 7f 9f 4d 51 58 -> recover the key\nwire, plain = bytes.fromhex(\"7f9f4d5158\"), b\"Hello\"\nprint(\"lesson's masking key:\", bytes(w ^ p for w, p in zip(wire, plain)).hex(\" \"))\n",
        "page": 37,
        "fixes": [
          "p. 37: rejoined wrapped continuation 'yUiLx8cQFw=)\")'",
          "p. 37: rejoined wrapped continuation 'tes'",
          "p. 37: rejoined wrapped continuation 'os:pos + length]'",
          "p. 37: rejoined wrapped continuation 'r}\")'"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "  1  54664 ->  8765  54664 → 8765 [SYN]\n  2   8765 -> 54664  8765 → 54664 [SYN, ACK]\n  3  54664 ->  8765  54664 → 8765 [ACK]\n  4  54664 ->  8765  GET / HTTP/1.1 \n  5   8765 -> 54664  8765 → 54664 [ACK]\n  6   8765 -> 54664  HTTP/1.1 101 Switching Protocols \n  7  54664 ->  8765  54664 → 8765 [ACK]\n  8  54664 ->  8765  WebSocket Text [FIN] [MASKED]\n  9   8765 -> 54664  WebSocket Text [FIN] \n 10  54664 ->  8765  WebSocket Binary [FIN] [MASKED]\n 11   8765 -> 54664  WebSocket Binary [FIN] \n 12  54664 ->  8765  WebSocket Ping [FIN] [MASKED]\n 13  54664 ->  8765  WebSocket Connection Close [FIN] [MASKED]\n 14   8765 -> 54664  8765 → 54664 [ACK]\n 15   8765 -> 54664  WebSocket Pong [FIN] \n 16   8765 -> 54664  WebSocket Connection Close [FIN] \n 17   8765 -> 54664  8765 → 54664 [FIN, ACK]\n 18  54664 ->  8765  54664 → 8765 [ACK]\n 19  54664 ->  8765  54664 → 8765 [FIN, ACK]\n 20   8765 -> 54664  8765 → 54664 [ACK]\n\nRFC 6455 example: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\nmy capture      : PG/9ywJfV4CJo3OKjyUiLx8cQFw= (server sent PG/9ywJfV4CJo3OKjyUiLx8cQFw=)\nframe 8: 818567a2c1c42fc7ada808 -> FIN=1 opcode=1 masked=1 key=67a2c1c4 payload=b'Hello'\nframe 9: 810548656c6c6f -> FIN=1 opcode=1 masked=0 key=- payload=b'Hello'\nframe 13: 88829d95196c9e7d -> FIN=1 opcode=8 masked=1 key=9d95196c payload=b'\\x03\\xe8'\nframe 16: 880203e8 -> FIN=1 opcode=8 masked=0 key=- payload=b'\\x03\\xe8'\nlesson's masking key: 37 fa 21 3d 37",
    "knowledge": [
      {
        "text": "Every client frame masked with a different key; every server frame unmasked — exactly the rule.",
        "page": 37
      },
      {
        "text": "81 85 67a2c1c4 2fc7ada808: 0x81 = FIN + opcode 1 (text); 0x85 = mask bit + length 5; then key; then masked \"Hello\".",
        "page": 38
      },
      {
        "text": "81 05 48656c6c6f: server's reply, no mask bit, plain \"Hello\" — readable, as in the mystery.",
        "page": 38
      },
      {
        "text": "88 02 03e8: close frame, code 0x03e8 = 1000 (normal closure).",
        "page": 38
      }
    ],
    "selfChecks": [],
    "notes": [
      {
        "text": "On Windows: pip install websockets, run the script; in Wireshark capture on \"Adapter for loopback traffic capture\" (Npcap) with filter tcp.port == 8765, then Decode As → HTTP if needed.",
        "page": 38
      }
    ],
    "installCommands": [
      "pip install websockets"
    ],
    "browserCompatible": true,
    "modeReason": "websockets, Wireshark/tshark",
    "sourcePages": [
      {
        "page": 36,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 36\nLab 18 · A16 — WebSocket handshake and\nframing\nCourse task\nwebsockets echo server + client, compression off; capture; find the 101; check\nmasks.\nTools\nwebsockets, Wireshark/tshark\nTheory\nVoice AI Session 25 notes\nStatus\nRun + capture ✔\nTask: run a websockets echo server and client locally with compression off, capture\nin Wireshark, find the 101, and check which frames are masked.\n# ws_lab.py - echo server + client on localhost, compression off (capture with Wireshark/tshar\nk)\nimport asyncio, websockets\n \nasync def echo(ws):\n    async for msg in ws:\n        await ws.send(msg)                       # server -> client: never masked\n \nasync def main():\n    async with websockets.serve(echo, \"127.0.0.1\", 8765, compression=None):\n        async with websockets.connect(\"ws://127.0.0.1:8765\", compression=None) as ws:\n            await ws.send(\"Hello\")                # text frame, opcode 1, masked by the client\n            print(\"text reply:\", await ws.recv())\n            await ws.send(b\"\\x00\\x01\\x02\\x03\")     # binary frame, opcode 2\n            print(\"binary reply:\", (await ws.recv()).hex())\n            await ws.ping(b\"hi\")                  # ping (9) -> pong (10)\n        # leaving the block sends close (opcode 8) with code 1000\n \nasyncio.run(main())\nCapture (I ran tshark -i lo -f \"tcp port 8765\" while the script ran; in Wireshark pick the\nloopback interface). Result:\n  1  54664 ->  8765  54664 → 8765 [SYN]\n  2   8765 -> 54664  8765 → 54664 [SYN, ACK]\n  3  54664 ->  8765  54664 → 8765 [ACK]\n  4  54664 ->  8765  GET / HTTP/1.1 \n  5   8765 -> 54664  8765 → 54664 [ACK]\n  6   8765 -> 54664  HTTP/1.1 101 Switching Protocols \n  7  54664 ->  8765  54664 → 8765 [ACK]\n  8  54664 ->  8765  WebSocket Text [FIN] [MASKED]\n  9   8765 -> 54664  WebSocket Text [FIN] \n 10  54664 ->  8765  WebSocket Binary [FIN] [MASKED]\n 11   8765 -> 54664  WebSocket Binary [FIN] \n 12  54664 ->  8765  WebSocket Ping [FIN] [MASKED]\n 13  54664 ->  8765  WebSocket Connection Close [FIN] [MASKED]\n 14   8765 -> 54664  8765 → 54664 [ACK]\n 15   8765 -> 54664  WebSocket Pong [FIN] \n 16   8765 -> 54664  WebSocket Connection Close [FIN] \n 17   8765 -> 54664  8765 → 54664 [FIN, ACK]\n 18  54664 ->  8765  54664 → 8765 [ACK]\n 19  54664 ->  8765  54664 → 8765 [FIN, ACK]\n 20   8765 -> 54664  8765 → 54664 [ACK]"
      },
      {
        "page": 37,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 37\nFrame\nDirection\nType\nMasked?\nKey\n8\nclient → server\nText \"Hello\"\nYes\n67a2c1c4\n9\nserver → client\nText \"Hello\"\nNo\n—\n10\nclient → server\nBinary\nYes\nc59a8863\n11\nserver → client\nBinary\nNo\n—\n12 / 15\nclient / server\nPing / Pong\nYes / No\nc2eafe0b / —\n13 / 16\nclient / server\nClose 1000\nYes / No\n9d95196c / —\nEvery client frame masked with a different key; every server frame unmasked —\nexactly the rule. Then decoding the raw bytes by hand:\n# decode.py - check Sec-WebSocket-Accept and unmask frames by hand\nimport base64, hashlib, sys\nGUID = \"258EAFA5-E914-47DA-95CA-C5AB0DC85B11\"          # fixed by RFC 6455\n \ndef accept(key):\n    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()\n \nprint(\"RFC 6455 example:\", accept(\"dGhlIHNhbXBsZSBub25jZQ==\"))\nprint(\"my capture      :\", accept(\"x6FpeFFREC0A/RoihX3oAA==\"), \"(server sent PG/9ywJfV4CJo3OKj\nyUiLx8cQFw=)\")\n \ndef parse(hexstr):\n    b = bytes.fromhex(hexstr)\n    fin, opcode = b[0] >> 7, b[0] & 0x0F\n    masked, length = b[1] >> 7, b[1] & 0x7F            # 126/127 would mean 2/8 more length by\ntes\n    pos = 2\n    key = b[pos:pos + 4] if masked else b\"\"\n    pos += 4 if masked else 0\n    data = bytes(c ^ key[i % 4] for i, c in enumerate(b[pos:pos + length])) if masked else b[p\nos:pos + length]\n    return fin, opcode, masked, key.hex(), data\n \nfor line in open(\"raw.txt\"):\n    n, h = line.split()\n    fin, op, m, key, data = parse(h)\n    print(f\"frame {n}: {h} -> FIN={fin} opcode={op} masked={m} key={key or '-'} payload={data!\nr}\")\n \n# The lesson: client sent \"Hello\", wire showed 7f 9f 4d 51 58 -> recover the key\nwire, plain = bytes.fromhex(\"7f9f4d5158\"), b\"Hello\"\nprint(\"lesson's masking key:\", bytes(w ^ p for w, p in zip(wire, plain)).hex(\" \"))\nRFC 6455 example: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\nmy capture      : PG/9ywJfV4CJo3OKjyUiLx8cQFw= (server sent PG/9ywJfV4CJo3OKjyUiLx8cQFw=)\nframe 8: 818567a2c1c42fc7ada808 -> FIN=1 opcode=1 masked=1 key=67a2c1c4 payload=b'Hello'\nframe 9: 810548656c6c6f -> FIN=1 opcode=1 masked=0 key=- payload=b'Hello'\nframe 13: 88829d95196c9e7d -> FIN=1 opcode=8 masked=1 key=9d95196c payload=b'\\x03\\xe8'\nframe 16: 880203e8 -> FIN=1 opcode=8 masked=0 key=- payload=b'\\x03\\xe8'\nlesson's masking key: 37 fa 21 3d 37"
      },
      {
        "page": 38,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 38\n•\n81 85 67a2c1c4 2fc7ada808: 0x81 = FIN + opcode 1 (text); 0x85 = mask bit +\nlength 5; then key; then masked \"Hello\".\n•\n81 05 48656c6c6f: server's reply, no mask bit, plain \"Hello\" — readable, as in the\nmystery.\n•\n88 02 03e8: close frame, code 0x03e8 = 1000 (normal closure).\nOn Windows: pip install websockets, run the script; in Wireshark capture on \"Adapter for\nloopback traffic capture\" (Npcap) with filter tcp.port == 8765, then Decode As → HTTP if\nneeded."
      }
    ]
  },
  {
    "code": "a17",
    "number": 19,
    "name": "WebRTC vs WebSocket",
    "group": "Web transport A16–A17",
    "session": 26,
    "kind": "writing",
    "tools": [],
    "pages": [
      39
    ],
    "task": "Answer \"why not WebRTC?\" in under 150 words.",
    "workbookStatus": "Answer ✔ (127 words)",
    "why": [
      {
        "text": "Our path is Telnyx to our bot server, two data-center machines with public addresses, so there is no NAT to traverse and nothing for ICE to do.",
        "page": 39
      }
    ],
    "steps": [
      {
        "text": "Answer \"why not WebRTC?\" in under 150 words.",
        "page": 39
      },
      {
        "text": "Self-check against the four points",
        "page": 39
      },
      {
        "text": "Overhead and word-count check (my addition)",
        "page": 39
      }
    ],
    "scripts": [
      {
        "filename": "a17_lab.py",
        "code": "# a17_lab.py - base64 + JSON overhead for 20 ms of PCMU, and a word-count check\nimport base64, json\n \nchunk = bytes(160)                                   # 20 ms of PCMU at 8 kHz = 160 bytes\nb64 = base64.b64encode(chunk).decode()\nmsg = json.dumps({\"event\": \"media\", \"media\": {\"payload\": b64}})   # illustrative shape, not the exact Telnyx schema\nprint(f\"raw audio: {len(chunk)} B, base64: {len(b64)} B (+{(len(b64) / len(chunk) - 1) * 100:.0f}%), JSON message: {len(msg)} B\")\nprint(f\"per second (50 msgs): raw {50 * len(chunk) * 8 / 1000:.0f} kbps, as JSON text {50 * len(msg) * 8 / 1000:.1f} kbps\")\n \nanswer = open(\"answer.txt\").read()\nprint(\"answer words:\", len(answer.split()), \"(limit 150)\")\n",
        "page": 39,
        "fixes": [
          "p. 39: rejoined wrapped continuation 'e exact Telnyx schema'",
          "p. 39: rejoined wrapped continuation '0f}%), JSON message: {len(msg)} B\")'",
          "p. 39: rejoined wrapped continuation 'n(msg) * 8 / 1000:.1f} kbps\")'"
        ],
        "provenance": "workbook",
        "browserCompatible": true
      }
    ],
    "workbookOutput": "raw audio: 160 B, base64: 216 B (+35%), JSON message: 260 B\nper second (50 msgs): raw 64 kbps, as JSON text 104.0 kbps\nanswer words: 127 (limit 150)",
    "knowledge": [
      {
        "text": "Peer stack: ICE + DTLS + SRTP + own signalling",
        "page": 39
      },
      {
        "text": "Server-to-server, public endpoints, no NAT",
        "page": 39
      },
      {
        "text": "One WSS on 443, JSON + base64, Telnyx native",
        "page": 39
      },
      {
        "text": "Cost: TCP HOL; WebRTC wins for browsers/mobile on lossy nets",
        "page": 39
      },
      {
        "text": "raw audio: 160 B, base64: 216 B (+35%), JSON message: 260 B",
        "page": 39
      },
      {
        "text": "per second (50 msgs): raw 64 kbps, as JSON text 104.0 kbps",
        "page": 39
      }
    ],
    "selfChecks": [
      {
        "question": "Answer \"why not WebRTC?\" in under 150 words.",
        "answer": "WebRTC is a peer-to-peer media stack: it needs ICE with STUN and TURN to cross NATs, a DTLS handshake to agree keys, SRTP for the media, and signalling we would have to build ourselves. Our path is Telnyx to our bot server, two data-center machines with public addresses, so there is no NAT to traverse and nothing for ICE to do. Telnyx opens one WSS connection on port 443, which passes firewalls, and streams simple JSON messages with base64 PCMU audio natively, so we write no ICE, DTLS or SRTP code. The cost is TCP head-of-line blocking, which is rare on a clean data-center link; if callers joined from browsers or mobile apps on lossy networks, WebRTC would win and we would use it on that leg.",
        "page": 39
      }
    ],
    "notes": [],
    "installCommands": [],
    "browserCompatible": true,
    "modeReason": "",
    "sourcePages": [
      {
        "page": 39,
        "text": "Voice AI • Stage A Lab Workbook (Sessions 06–26)\nPage 39\nLab 19 · A17 — WebRTC vs WebSocket\nCourse task\nAnswer \"why not WebRTC?\" in under 150 words.\nTools\n—\nTheory\nVoice AI Session 26 notes\nStatus\nAnswer ✔ (127 words)\nMy answer (127 words — counted by the script)\nWebRTC is a peer-to-peer media stack: it needs ICE with STUN and TURN to cross NATs,\na DTLS handshake to agree keys, SRTP for the media, and signalling we would have to\nbuild ourselves. Our path is Telnyx to our bot server, two data-center machines with\npublic addresses, so there is no NAT to traverse and nothing for ICE to do. Telnyx opens\none WSS connection on port 443, which passes firewalls, and streams simple JSON\nmessages with base64 PCMU audio natively, so we write no ICE, DTLS or SRTP code.\nThe cost is TCP head-of-line blocking, which is rare on a clean data-center link; if callers\njoined from browsers or mobile apps on lossy networks, WebRTC would win and we\nwould use it on that leg.\nSelf-check against the four points\nPoint\nIn my answer?\nPeer stack: ICE + DTLS + SRTP + own signalling\nSentence 1 ✓\nServer-to-server, public endpoints, no NAT\nSentence 2 ✓\nOne WSS on 443, JSON + base64, Telnyx native\nSentence 3 ✓\nCost: TCP HOL; WebRTC wins for browsers/mobile on lossy nets\nSentence 4 ✓\nOverhead and word-count check (my addition)\n# a17_lab.py - base64 + JSON overhead for 20 ms of PCMU, and a word-count check\nimport base64, json\n \nchunk = bytes(160)                                   # 20 ms of PCMU at 8 kHz = 160 bytes\nb64 = base64.b64encode(chunk).decode()\nmsg = json.dumps({\"event\": \"media\", \"media\": {\"payload\": b64}})   # illustrative shape, not th\ne exact Telnyx schema\nprint(f\"raw audio: {len(chunk)} B, base64: {len(b64)} B (+{(len(b64) / len(chunk) - 1) * 100:.\n0f}%), JSON message: {len(msg)} B\")\nprint(f\"per second (50 msgs): raw {50 * len(chunk) * 8 / 1000:.0f} kbps, as JSON text {50 * le\nn(msg) * 8 / 1000:.1f} kbps\")\n \nanswer = open(\"answer.txt\").read()\nprint(\"answer words:\", len(answer.split()), \"(limit 150)\")\nraw audio: 160 B, base64: 216 B (+35%), JSON message: 260 B\nper second (50 msgs): raw 64 kbps, as JSON text 104.0 kbps\nanswer words: 127 (limit 150)"
      }
    ],
    "special": {
      "modelAnswer": "WebRTC is a peer-to-peer media stack: it needs ICE with STUN and TURN to cross NATs, a DTLS handshake to agree keys, SRTP for the media, and signalling we would have to build ourselves. Our path is Telnyx to our bot server, two data-center machines with public addresses, so there is no NAT to traverse and nothing for ICE to do. Telnyx opens one WSS connection on port 443, which passes firewalls, and streams simple JSON messages with base64 PCMU audio natively, so we write no ICE, DTLS or SRTP code. The cost is TCP head-of-line blocking, which is rare on a clean data-center link; if callers joined from browsers or mobile apps on lossy networks, WebRTC would win and we would use it on that leg."
    }
  }
];
