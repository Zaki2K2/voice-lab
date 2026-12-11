# NEW(text): saved measurements of workbook p.5 script output, for comparison to p.6.
import numpy as np,wave
def load(path):
    with wave.open(path,'rb') as w:return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
tone=load('tone_48k.wav')[::6]; filtered=load('ffmpeg_8k.wav')
spec=np.abs(np.fft.rfft(tone*np.hanning(len(tone))))
frequency=np.fft.rfftfreq(len(tone),1/8000)[np.argmax(spec)]
filtered_spec=np.abs(np.fft.rfft(filtered*np.hanning(len(filtered))))
print(f'Unfiltered strongest frequency: {frequency:.0f} Hz')
print(f'Filtered strongest spectral level vs alias: {20*np.log10(max(filtered_spec)/max(spec)+1e-30):.1f} dB')
print(f'Filtered peak: {max(abs(filtered)):.8f}; RMS: {np.sqrt(np.mean(filtered**2)):.8f}')
