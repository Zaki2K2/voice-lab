"""A05: dBFS per 20 ms frame separates speech from silence; count clipping."""
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")  # save plots without opening a window
import matplotlib.pyplot as plt
import numpy as np

from voice_lab.audio_utils import read_wav, to_float

out = Path(__file__).parent
path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("samples/test_call.wav")
if not path.exists():
    raise SystemExit(f"{path} not found - record it first (see PRD setup)")

x, rate = read_wav(path)
THRESH = -40.0

# Cut into whole 20 ms frames (drop the last partial one)
flen = int(rate * 0.02)
n_frames = len(x) // flen
frames = to_float(x[: n_frames * flen]).reshape(n_frames, flen)

# dBFS of each frame in one line
dbfs = 20 * np.log10(np.sqrt(np.mean(frames ** 2, axis=1)) + 1e-10)
speech = dbfs > THRESH
noise_floor = np.percentile(dbfs, 10)  # level of the quietest 10% of frames
t = np.arange(n_frames) * 0.02

# Plot level over time and shade speech frames
fig, ax = plt.subplots(figsize=(10, 4))
ax.plot(t, dbfs, lw=1)
ax.axhline(THRESH, ls="--", color="red", label=f"threshold {THRESH:.0f} dBFS")
ax.fill_between(t, dbfs.min() - 5, 0, where=speech, step="post",
                color="green", alpha=0.15, label="speech")
ax.text(0.01, 0.03, "unshaded = silence", transform=ax.transAxes)
ax.set_xlabel("Time (s)")
ax.set_ylabel("dBFS")
ax.legend(loc="upper right")
fig.tight_layout()
fig.savefig(out / "loudness.png")

# Clipping: samples stuck at the int16 limits
clipped = (x == 32767) | (x == -32768)
n_clip = int(clipped.sum())
clip_frames = int(clipped[: n_frames * flen].reshape(n_frames, flen).any(axis=1).sum())

# Result table
duration = len(x) / rate
speech_s = speech.sum() * 0.02
print(f"file              {path}  ({rate} Hz, {flen} samples per frame)")
print(f"duration          {duration:.2f} s  ({n_frames} frames)")
print(f"speech time       {speech_s:.2f} s  ({100 * speech.mean():.1f} %)")
print(f"silence time      {n_frames * 0.02 - speech_s:.2f} s")
print(f"noise floor       {noise_floor:.1f} dBFS (quietest 10%)")
print(f"peak frame        {dbfs.max():.1f} dBFS")
print(f"clipped samples   {n_clip} ({100 * n_clip / len(x):.3f} %) in {clip_frames} frames")
