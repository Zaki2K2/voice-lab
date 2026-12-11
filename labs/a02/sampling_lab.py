# sampling_lab.py - 5 kHz tone, 48 kHz -> 8 kHz two ways
import numpy as np, wave, subprocess
import matplotlib.pyplot as plt
 
def save(path, x, fs):            # write 16-bit mono WAV
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(fs)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
 
def load(path):
    with wave.open(path, 'rb') as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
 
fs = 48000
t = np.arange(fs) / fs                   # 1 second
tone = 0.5 * np.sin(2 * np.pi * 5000 * t)
save('tone_48k.wav', tone, fs)
 
naive = tone[::6]                        # keep every 6th sample, NO filter
subprocess.run(['ffmpeg', '-y', '-i', 'tone_48k.wav', '-ar', '8000', 'ffmpeg_8k.wav'])
filtered = load('ffmpeg_8k.wav')         # ffmpeg filters, then resamples
 
for i, (name, x) in enumerate([('every 6th', naive), ('ffmpeg', filtered)]):
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x))))
    freqs = np.fft.rfftfreq(len(x), 1 / 8000)
    plt.subplot(1, 2, i + 1)
    plt.plot(freqs, 20 * np.log10(spec + 1e-12)); plt.title(name)
    plt.xlabel('Hz')
plt.show()
