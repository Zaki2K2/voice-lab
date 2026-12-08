# voice-lab

Voltek Voice AI Lab workspace. Python 3.12, managed with [uv](https://docs.astral.sh/uv/).

## Five data rules

1. Secrets only in `.env`: never in Git, chat, logs or on screen.
2. Synthetic data only.
3. Test telephone numbers only.
4. No patient data, including in logs or recordings.
5. Ask when unsure.

## Layout

| Folder | Purpose |
|---|---|
| `L1/` | First audio scripts |
| `L2/` | Echo bot |
| `L3/`–`L7/` | Reserved for upcoming course exercises |
| `L8/` | Synthetic client implementation |
| `L9/` | Timed exam practice |

## Setup (teammate reproduction)

```powershell
git clone <repo-url> voice-lab
cd voice-lab
uv sync --locked                 # installs Python 3.12 + exact locked deps
Copy-Item .env.example .env      # then fill in TEST credentials locally
```

The Telnyx test API key and test number come from Junaid or Saran through the approved
secure credential-sharing process. Do not use production credentials, live client numbers,
or buy numbers. Never paste credentials into chat.

## Verify

```powershell
uv --version
uv run python --version                                   # expect 3.12.x
uv run python -c "import numpy; print(numpy.__version__)"
uv sync --locked
ffmpeg -version
ffprobe -version
tshark --version
tshark -D                     # lists interfaces only; does NOT capture
git --version
git check-ignore -v .env      # must print a rule matching .env
git ls-files -- .env          # must print nothing
```

SoX and sngrep run inside WSL Ubuntu:

```powershell
wsl -d Ubuntu -- sox --version
wsl -d Ubuntu -- sngrep -V
```

Synthetic audio check (1 s, 440 Hz sine, 8 kHz mono 16-bit PCM; `*.wav` is git-ignored):

```powershell
wsl -d Ubuntu -- sox -n -r 8000 -c 1 -b 16 L1/test_tone_440hz.wav synth 1 sine 440
wsl -d Ubuntu -- soxi L1/test_tone_440hz.wav
ffprobe -v error -show_entries stream=codec_name,sample_rate,channels,bits_per_sample:format=duration -of default=nw=1 L1/test_tone_440hz.wav
# exact peak frequency via FFT (expect 440.0)
uv run python -c "import wave,numpy as np; w=wave.open('L1/test_tone_440hz.wav'); a=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2'); print(np.fft.rfftfreq(len(a),1/w.getframerate())[np.abs(np.fft.rfft(a)).argmax()])"
```

Expected: 1.00 s, 8000 Hz, 1 channel, `pcm_s16le`, peak 440.0 Hz.

Network tools are verified **without capturing traffic** (`tshark -D` only lists interfaces).

## Verified reference environment (2026-12-08)

| Tool | Version | Location |
|---|---|---|
| uv | 0.13.13 | Windows (winget) |
| Python | 3.12.16 (uv-managed; system 3.13.7 left untouched) | Windows |
| NumPy | 2.5.5 (locked in `uv.lock`) | project `.venv` |
| FFmpeg / FFprobe | 9.1 full build | Windows (winget, Gyan) |
| Wireshark / TShark | 5.0.0 + Npcap 1.89 | Windows |
| SoX | 14.4.2 | WSL Ubuntu 24.04 |
| sngrep | 1.8.0 | WSL Ubuntu 24.04 |
| Git | 2.51.0 | Windows |

If `tshark` is not found, add `C:\Program Files\Wireshark` to your **user** PATH and open a new terminal.

## Windows vs WSL

| Tool | Where | How to call |
|---|---|---|
| Python / uv | Windows | `uv run python ...` |
| FFmpeg, FFprobe | Windows (winget, Gyan full build) | `ffmpeg`, `ffprobe` |
| Wireshark, TShark | Windows (`C:\Program Files\Wireshark`, Npcap driver) | `tshark` |
| SoX, sngrep | WSL Ubuntu (`apt`) | `wsl -d Ubuntu -- sox ...` / `wsl -d Ubuntu -- sngrep` |

- When you run `wsl` from the project folder, WSL starts in that same folder (mounted as `/mnt/c/Users/...`),
  so relative paths like `L1/file.wav` work from both sides.
- Windows paths use `\`, and WSL paths use `/`. Inside WSL, `C:\` is `/mnt/c/`.
- sngrep is an interactive terminal UI: run it inside an Ubuntu terminal (`wsl -d Ubuntu`), and
  use `sngrep -I file.pcap` to read **synthetic/authorized** captures only. Live capture needs sudo.
- Packet captures (`*.pcap`, `*.pcapng`, `captures/`) are git-ignored. Capture only authorized test traffic.
