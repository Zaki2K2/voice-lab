# Stand-in: generated, not the course file. Workbook pp. 9–10 specifies
# 10 s at 8 kHz: room -66 dBFS, clear -19, quiet -35, clipped bursts.
# NEW(text): exact durations, waveform and seed are unspecified in the PDF;
# this reproducible realization uses four 2.5 s sections and seed 6.
import wave, numpy as np
rng=np.random.default_rng(6); rate=8000; n=20000; t=np.arange(n)/rate
room=rng.normal(size=n); room*=10**(-66/20)/np.sqrt(np.mean(room**2))
voice=(np.sin(2*np.pi*130*t)+0.45*np.sin(2*np.pi*260*t)+0.2*np.sin(2*np.pi*390*t))
voice*=0.15+0.85*np.sin(2*np.pi*2*t)**4
clear=voice*10**(-19/20)/np.sqrt(np.mean(voice**2))
quiet=voice*10**(-35/20)/np.sqrt(np.mean(voice**2))
clipped=clear.copy()
clipped[(t%0.4)<0.018]*=12
x=np.clip(np.concatenate([room,clear,quiet,clipped])*32768,-32768,32767).astype('<i2')
with wave.open('test_call.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(x.tobytes())
print('Stand-in: generated, not the course file: test_call.wav')
