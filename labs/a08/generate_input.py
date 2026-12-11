# Stand-in: generated, not the course file. Workbook p.14: 5 s,48 kHz,
# voiced sounds and s/f-like hiss from 4–14 kHz.
# NEW(text): waveform/seed are unspecified; seed 15 makes this realization reproducible.
import wave,numpy as np
rate=48000;n=5*rate;t=np.arange(n)/rate;rng=np.random.default_rng(15)
voice=0.18*np.sin(2*np.pi*130*t)+0.08*np.sin(2*np.pi*260*t)
noise=rng.normal(size=n);spec=np.fft.rfft(noise);f=np.fft.rfftfreq(n,1/rate)
spec[(f<4000)|(f>14000)]=0;hiss=np.fft.irfft(spec,n);hiss*=0.13/np.sqrt(np.mean(hiss**2))
x=(np.clip(voice+hiss*((t%1)>0.65),-1,1)*32767).astype('<i2')
with wave.open('clip_48k.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(x.tobytes())
print('Stand-in: generated, not the course file: clip_48k.wav; G.729 course sample absent')
