# NEW(text): runnable harness for commented usage on workbook p. 9 and plot on p. 10.
from loudness_lab import load, measure, clip_report, dbfs
import numpy as np
import matplotlib.pyplot as plt
x,rate=load('test_call.wav'); rms_db,peak_db=measure(x,rate)
print('Stand-in: generated, not the course file')
for i,name in enumerate(['Silence (quiet room)','Clear talker','Quiet talker','Clipped talker']):
    section=x[i*20000:(i+1)*20000]; rms,peak=measure(section,rate)
    print(f'{name}: overall {dbfs(np.sqrt(np.mean(section.astype(float)**2))):.1f} dBFS; median frame {np.median(rms):.1f}; max peak {max(peak):.1f}; full-scale samples/runs {clip_report(section)}')
plt.plot(np.arange(len(rms_db))*0.02,rms_db,label='20 ms RMS')
plt.plot(np.arange(len(peak_db))*0.02,peak_db,label='20 ms peak')
for i,name in enumerate(['Silence','Clear','Quiet','Clipped']): plt.text(i*2.5+0.1,-10,name)
plt.xlabel('Seconds');plt.ylabel('dBFS');plt.legend();plt.tight_layout();plt.savefig('loudness.png')
