"""A02: naive downsampling aliases a 5 kHz tone to 3 kHz; ffmpeg's filter does not."""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")  # save plots without opening a window
import matplotlib.pyplot as plt
import numpy as np

from voice_lab.audio_utils import read_wav, run_ffmpeg, sine, spectrum, to_int16, write_wav

out = Path(__file__).parent

# 1 s of 5000 Hz at 48 kHz
tone = to_int16(sine(5000, 48000, 1.0, amp=0.5))
write_wav(out / "tone_5k_48k.wav", tone, 48000)

# Naive: keep every 6th sample (48000 / 6 = 8000), no filter
naive = tone[::6]
write_wav(out / "naive_8k.wav", naive, 8000)

# Filtered: let ffmpeg resample
run_ffmpeg(["-i", out / "tone_5k_48k.wav", "-ar", "8000", out / "ffmpeg_8k.wav"])
filt, rate = read_wav(out / "ffmpeg_8k.wav")


def level_at(x, rate, f0, width=20):
    """Highest dB level within f0 +/- width Hz."""
    freqs, db = spectrum(x, rate)
    return db[np.abs(freqs - f0) <= width].max()


# Two stacked spectra, 0-4000 Hz
fig, axes = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
for ax, x, name in zip(axes, [naive, filt], ["naive x[::6]", "ffmpeg -ar 8000"]):
    freqs, db = spectrum(x, 8000)
    ax.plot(freqs, db)
    ax.axvline(3000, ls="--", color="red")
    ax.text(3020, -20, "alias", color="red")
    ax.set_title(name)
    ax.set_ylabel("dB")
    ax.set_ylim(-250, 5)
axes[1].set_xlim(0, 4000)
axes[1].set_xlabel("Frequency (Hz)")
fig.tight_layout()
fig.savefig(out / "spectra.png")

# Result table
naive_db = level_at(naive, 8000, 3000)
filt_db = level_at(filt, rate, 3000)
print("signal        level at 3000 Hz")
print(f"naive 8k      {naive_db:7.1f} dB")
print(f"ffmpeg 8k     {filt_db:7.1f} dB")
print(f"difference    {naive_db - filt_db:7.1f} dB  (pass if >= 60 and naive ~ -6)")
ok = abs(naive_db + 6) < 1 and naive_db - filt_db >= 60
print("PASS" if ok else "FAIL")
