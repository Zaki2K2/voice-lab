# NEW(text): measurements and plots of actual generated files, following workbook p.14.
from pathlib import Path
import numpy as np,wave
import matplotlib.pyplot as plt
for i,(name,fn) in enumerate([('Original','clip_48k.wav'),('G.711','dec_g711.wav'),('G.722','dec_g722.wav'),('Opus','dec_opus.wav')]):
    with wave.open(fn,'rb') as w: rate=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)
    power=abs(np.fft.rfft(x*np.hanning(len(x))))**2;freq=np.fft.rfftfreq(len(x),1/rate)
    bound=freq[np.searchsorted(np.cumsum(power),sum(power)*0.999)]
    print(f'{name}: decoded {len(x)/rate:.3f} s; 99.9% energy below {bound/1000:.1f} kHz')
    plt.subplot(4,1,i+1);plt.specgram(x,NFFT=1024,Fs=rate);plt.ylim(0,18000);plt.title(name)
for name in ['clip_48k.wav','g711.ul','g722.g722','opus.ogg']:print(name,Path(name).stat().st_size,'B')
plt.tight_layout();plt.savefig('codec-spectrograms.png')
print('G.729: blocked; course sample absent, ffmpeg cannot encode G.729 (workbook p.14).')
