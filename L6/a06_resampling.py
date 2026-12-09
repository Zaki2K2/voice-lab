"""A06: a wrong rate label halves or doubles duration and pitch; fix each bug."""
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

from voice_lab.audio_utils import read_wav, run_ffmpeg, sine, spectrum, to_int16, write_wav

out = Path(__file__).parent
voice = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("samples/voice_8k.wav")


def make_versions(x, prefix):
    """Write bug 1, bug 2, fix 1, fix 2 for 8 kHz samples x. Returns file list."""
    up = to_int16(resample_poly(x / 32768, 2, 1))  # really 16 kHz samples
    files = [
        (out / f"{prefix}bug1_read_as_16k.wav", x, 16000),    # 8k samples, 16k label
        (out / f"{prefix}bug2_labelled_8k.wav", up, 8000),     # 16k samples, 8k label
        (out / f"{prefix}fix1_resampled_16k.wav", up, 16000),  # resampled, labelled 16k
        (out / f"{prefix}fix2_relabelled_16k.wav", up, 16000), # bug 2 samples, relabelled
    ]
    for path, data, rate in files:
        write_wav(path, data, rate)
    return [p for p, _, _ in files]


def header_duration(path):
    """Duration from the header only: frames / rate."""
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def peak_freq(path):
    """Strongest FFT peak, using the file's own rate label."""
    x, rate = read_wav(path)
    freqs, db = spectrum(x, rate)
    return freqs[db.argmax()]


names = ["Original 8k", "Bug 1", "Bug 2", "Fix 1", "Fix 2"]

# Pitch check on a 440 Hz tone at 8 kHz (always runs)
tone_path = out / "tone_440_8k.wav"
write_wav(tone_path, to_int16(sine(440, 8000, 2.0)), 8000)
tone_files = [tone_path] + make_versions(read_wav(tone_path)[0], "tone_")

# Real voice (only if the recording exists)
if voice.exists():
    x, rate = read_wav(voice)
    if rate != 8000:
        raise SystemExit(f"{voice} is {rate} Hz, expected 8000")
    voice_files = [voice] + make_versions(x, "")
    run_ffmpeg(["-i", voice, "-ar", "16000", out / "fix1_ffmpeg.wav"])  # optional check
else:
    voice_files = None
    print(f"voice part SKIPPED: {voice} not found\n")

# Result table
print(f"{'File':<13}{'Voice dur':>10}{'Tone dur':>10}{'Tone reads as':>15}")
for i, name in enumerate(names):
    vdur = f"{header_duration(voice_files[i]):.2f} s" if voice_files else "-"
    print(f"{name:<13}{vdur:>10}{header_duration(tone_files[i]):>8.2f} s"
          f"{peak_freq(tone_files[i]):>12.0f} Hz")
if voice_files:
    print(f"{'ffmpeg fix 1':<13}{header_duration(out / 'fix1_ffmpeg.wav'):>8.2f} s")

expect = [440, 880, 220, 440, 440]
ok = all(abs(peak_freq(f) - e) <= 2 for f, e in zip(tone_files, expect))
print("\npitch check", "PASS" if ok else "FAIL", "(expect 440 / 880 / 220 / 440 / 440 Hz)")
