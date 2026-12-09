"""Small shared helpers for the Voice Lab assignments."""
import subprocess
import wave
from pathlib import Path

import numpy as np


def read_wav(path):
    """Read a mono 16-bit WAV. Returns (int16 array, rate)."""
    with wave.open(str(path), "rb") as w:
        if w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise SystemExit(f"{path}: need mono 16-bit WAV, got "
                             f"{w.getnchannels()} ch, {8 * w.getsampwidth()}-bit")
        rate = w.getframerate()
        data = w.readframes(w.getnframes())
    return np.frombuffer(data, dtype="<i2").copy(), rate


def write_wav(path, samples, rate):
    """Write int16 samples as a mono 16-bit WAV with the given rate label."""
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(int(rate))
        w.writeframes(np.asarray(samples, dtype="<i2").tobytes())


def sine(freq, rate, seconds, amp=0.5):
    """Float sine wave: amp * sin(2*pi*freq*n/rate)."""
    n = np.arange(int(rate * seconds))
    return amp * np.sin(2 * np.pi * freq * n / rate)


def to_int16(x):
    """Float (-1..1) to int16, scaled by 32767 and clipped."""
    return np.clip(np.round(x * 32767), -32768, 32767).astype(np.int16)


def to_float(x):
    """int16 to float, divided by 32768."""
    return np.asarray(x, dtype=np.float64) / 32768


def run_ffmpeg(args):
    """Run ffmpeg quietly; raises if it fails."""
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    *[str(a) for a in args]], check=True)


def spectrum(x, rate):
    """Hann-windowed spectrum in dB, where a full-scale sine reads 0 dB."""
    x = to_float(x) if np.asarray(x).dtype == np.int16 else np.asarray(x, float)
    win = np.hanning(len(x))
    mag = np.abs(np.fft.rfft(x * win)) * 2 / win.sum()  # amplitude of each bin
    freqs = np.fft.rfftfreq(len(x), 1 / rate)
    return freqs, 20 * np.log10(mag + 1e-12)
