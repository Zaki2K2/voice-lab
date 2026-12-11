# loudness_lab.py - per-20 ms dBFS, peak and clipping for a recording
import numpy as np, wave
FULL = 32768                      # full scale for 16-bit PCM
 
def load(path):
    with wave.open(path, 'rb') as w:
        rate = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2')
    return x, rate
 
def dbfs(v):
    return 20 * np.log10(np.maximum(v, 1e-9) / FULL)
 
def frames(x, rate, ms=20):
    n = int(rate * ms / 1000)                 # 160 samples at 8 kHz
    k = len(x) // n
    return x[:k * n].reshape(k, n).astype(np.float64)
 
def measure(x, rate):
    f = frames(x, rate)
    rms = np.sqrt(np.mean(f ** 2, axis=1))    # square, mean, root
    peak = np.max(np.abs(f), axis=1)
    return dbfs(rms), dbfs(peak)
 
def clip_report(x):
    at_full = (x == 32767) | (x == -32768)
    runs, run = 0, 0
    for hit in at_full:                       # runs of >= 3 identical max values
        run = run + 1 if hit else 0
        if run == 3: runs += 1
    return int(at_full.sum()), runs
 
# usage:
# x, rate = load('test_call.wav')
# rms_db, peak_db = measure(x, rate)   # one value per 20 ms
# print(clip_report(x))                # (samples at full scale, clip runs)
