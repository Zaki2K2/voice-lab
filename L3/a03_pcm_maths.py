"""A03: four WAV header numbers predict duration, bytes per 20 ms and file size."""
import os
import sys
import wave
from pathlib import Path

path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("L1/test_tone_440hz.wav")

# Read the four header numbers
with wave.open(str(path), "rb") as w:
    rate = w.getframerate()
    channels = w.getnchannels()
    width = w.getsampwidth()
    frames = w.getnframes()

# Frame maths
duration = frames / rate
samples_20ms = int(rate * 0.02)
bytes_20ms = samples_20ms * channels * width
data_size = frames * channels * width

# Compare with the real file size
file_size = os.path.getsize(path)
header = file_size - data_size
kind = "standard" if header == 44 else "extra chunks present"

# Quantisation range for this sample width
bits = 8 * width
levels = 2 ** bits

print(f"file: {path}")
print(f"rate={rate}  channels={channels}  width={width} bytes  frames={frames}")
print(f"duration   = {duration:.3f} s")
print(f"per 20 ms  = {bytes_20ms} bytes ({samples_20ms} samples)")
print(f"data size  = {data_size} bytes")
print(f"file size  = {file_size} bytes  -> header {header} bytes ({kind})")
print(f"{bits}-bit     = {levels:,} levels, {-levels // 2:,} to {levels // 2 - 1:,}")
