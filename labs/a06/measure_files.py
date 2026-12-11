# NEW(text): measure the actual workbook-generated WAVs against p.11 table.
import wave,numpy as np
for name in ['bug1_chipmunk.wav','bug2_slow.wav','fix1_label.wav','fix2_resample.wav']:
    with wave.open(name,'rb') as w:
        rate=w.getframerate();frames=w.getnframes();x=np.frombuffer(w.readframes(frames),'<i2')
    peak=np.fft.rfftfreq(frames,1/rate)[np.argmax(abs(np.fft.rfft(x*np.hanning(frames))))]
    print(f'{name}: rate {rate}, samples {frames}, duration {frames/rate:.2f} s, main tone {peak:.0f} Hz')
