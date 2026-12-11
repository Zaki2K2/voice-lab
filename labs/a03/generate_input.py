# Stand-in: generated, not the course file (workbook p. 7 permits numpy test tones).
import wave, numpy as np
rate=8000
x=(0.3*np.sin(2*np.pi*440*np.arange(2*rate)/rate)*32767).astype('<i2')
with wave.open('test.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(x.tobytes())
print('Stand-in: generated, not the course file: test.wav (2 s, 8 kHz, mono PCM16)')
