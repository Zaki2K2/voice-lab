# resample_lab.py - make both mislabel bugs on purpose, then fix them
import numpy as np, wave, soxr
 
def save(path, x, rate):          # write 16-bit mono WAV with a rate LABEL
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(x.astype('<i2').tobytes())
 
rate = 8000                         # a 2 s, 8 kHz 'recording' (440 Hz tone)
t = np.arange(2 * rate) / rate
x8 = (0.3 * np.sin(2 * np.pi * 440 * t) * 32767).astype(np.int16)
 
save('bug1_chipmunk.wav', x8, 16000)          # bug 1: 8k samples labelled 16k
x16 = soxr.resample(x8.astype(np.float32), 8000, 16000).astype(np.int16)
save('bug2_slow.wav', x16, 8000)               # bug 2: 16k samples labelled 8k
 
save('fix1_label.wav', x8, 8000)               # fix 1: correct label
save('fix2_resample.wav', x16, 16000)          # fix 2: correct resample + label
