# NEW(text): inspect ffmpeg-decoded all-256-byte output for workbook p.8 numeric checks.
# Encoder/decoder source: user-supplied Master cheatsheet p.127 (mulaw.py).
import numpy as np
import wave
from mulaw import encode,decode
from pathlib import Path
x=np.frombuffer(Path('all.raw').read_bytes(),'<i2')
print('ffmpeg decoded bytes:',len(x),'range:',int(min(x)),int(max(x)))
levels=np.unique(x.astype(int));steps=np.diff(levels);steps=steps[steps>0]
print('Decoded step sizes:',int(min(steps)),int(max(steps)))
print('Levels inside +/-1%:',int(sum(abs(levels)<=32768*.01)))
encoded=Path('ff.ul').read_bytes()
print('Encoded 3-second PCMU size:',len(encoded),'B')
ours=decode(np.arange(256,dtype=np.uint8))
print('Master decoder vs ffmpeg all 256 bytes identical:',np.array_equal(ours,x))
with wave.open('in.wav','rb') as w:
    rate=w.getframerate();pcm=np.frombuffer(w.readframes(w.getnframes()),'<i2')
ours_encoded=encode(pcm);ff=np.frombuffer(encoded,dtype=np.uint8)
diff=abs(ours_encoded.astype(int)-ff.astype(int));n=int(sum(diff!=0))
print(f'Encoder identical: {100*(len(ff)-n)/len(ff):.2f}%; {n} bytes differ; largest step {max(diff)}')
print(f'encode(0): 0x{int(encode(np.array([0],dtype=np.int16))[0]):02X}')
with wave.open('roundtrip.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(decode(ours_encoded).astype('<i2').tobytes())
