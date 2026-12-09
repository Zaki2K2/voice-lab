"""A04: numpy G.711 mu-law codec, checked against ffmpeg."""
import sys
from pathlib import Path

import numpy as np

from voice_lab.audio_utils import read_wav, run_ffmpeg, write_wav

out = Path(__file__).parent
voice = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("samples/voice_8k.wav")


def mulaw_encode(x):
    """int16 array -> uint8 mu-law bytes (G.711 segment method)."""
    x = np.asarray(x, dtype=np.int32)
    sign = (x < 0).astype(np.int32)
    m = np.minimum(np.abs(x), 32635) + 132
    exponent = np.floor(np.log2(m)).astype(np.int32) - 7
    mantissa = (m >> (exponent + 3)) & 0x0F
    return (~(sign << 7 | exponent << 4 | mantissa) & 0xFF).astype(np.uint8)


def mulaw_decode(b):
    """uint8 mu-law bytes -> int16 array."""
    b = ~np.asarray(b, dtype=np.int32) & 0xFF
    exponent = (b >> 4) & 7
    mantissa = b & 0x0F
    x = (((mantissa << 3) + 132) << exponent) - 132
    return np.where(b & 0x80, -x, x).astype(np.int16)


# Sanity values from the PRD
print("sanity:", {k: int(mulaw_decode([k])[0]) for k in (0, 127, 128, 255)})

# Decoder test: all 256 bytes through ffmpeg and through ours
np.arange(256, dtype=np.uint8).tofile(out / "all_bytes.ulaw")
run_ffmpeg(["-f", "mulaw", "-ar", "8000", "-ac", "1", "-i", out / "all_bytes.ulaw",
            "-f", "s16le", out / "ffmpeg_dec.raw"])
ff_dec = np.fromfile(out / "ffmpeg_dec.raw", dtype="<i2")
dec_match = int(np.sum(ff_dec == mulaw_decode(np.arange(256))))

print()
print("test                 result")
print(f"decoder matches      {dec_match}/256  ({'PASS' if dec_match == 256 else 'FAIL'})")

if voice.exists():
    x, rate = read_wav(voice)

    # Encoder test: ours vs ffmpeg on real speech
    mine = mulaw_encode(x)
    run_ffmpeg(["-i", voice, "-f", "mulaw", out / "ffmpeg_enc.ulaw"])
    theirs = np.fromfile(out / "ffmpeg_enc.ulaw", dtype=np.uint8)
    code_a = (~mine.astype(np.int32)) & 0x7F  # level code without the sign bit
    code_b = (~theirs.astype(np.int32)) & 0x7F
    same_sign = (mine & 0x80) == (theirs & 0x80)
    gap = np.where(same_sign, np.abs(code_a - code_b), 999)
    print(f"encoder equal        {int(np.sum(gap == 0))}/{len(x)}")
    print(f"encoder 1 step apart {int(np.sum(gap == 1))}")
    print(f"sign differs         {int(np.sum(~same_sign))}")
    print(f"largest gap (steps)  {int(gap[same_sign].max())}")
    print("encoder PASS" if gap.max() <= 1 else "encoder FAIL")

    # Round trip and sizes
    write_wav(out / "roundtrip.wav", mulaw_decode(mine), rate)
    print(f"mu-law size          {mine.nbytes} bytes")
    print(f"16-bit size          {x.nbytes} bytes  (ratio {mine.nbytes / x.nbytes:.2f})")

    # Optional: A-law bytes beside mu-law bytes
    run_ffmpeg(["-i", voice, "-f", "alaw", out / "ffmpeg_enc.alaw"])
    alaw = np.fromfile(out / "ffmpeg_enc.alaw", dtype=np.uint8)
    print("first 10 mu-law:", mine[:10].tolist())
    print("first 10 A-law: ", alaw[:10].tolist())
else:
    print(f"encoder / round trip SKIPPED: {voice} not found")
