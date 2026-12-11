# mulaw.py - G.711 u-law encoder and decoder in numpy
import numpy as np
 
def encode(pcm16):
    x = pcm16.astype(np.int32) >> 2            # drop 2 bits -> 14-bit
    sign = (x < 0).astype(np.int32)            # note the sign
    mag = np.minimum(np.abs(x), 8158) + 33     # clip size, add bias 33
    seg = np.floor(np.log2(mag)).astype(np.int32) - 5   # segment 0..7
    step = (mag >> (seg + 1)) & 0x0F           # 4-bit step
    byte = (sign << 7) | (seg << 4) | step     # pack
    return (~byte & 0xFF).astype(np.uint8)     # flip every bit
 
def decode(ulaw):
    u = ~ulaw.astype(np.int32) & 0xFF          # undo the flip
    seg = (u >> 4) & 0x07
    mag = (((u & 0x0F) << 3) + 0x84) << seg    # rebuild size (16-bit scale)
    mag = mag - 0x84                           # remove the bias
    return np.where(u & 0x80, -mag, mag).astype(np.int16)
 
TABLE = decode(np.arange(256, dtype=np.uint8))  # decode all 256 bytes once
def decode_fast(ulaw):
    return TABLE[ulaw]                          # one lookup per sample
