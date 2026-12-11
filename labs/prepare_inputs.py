"""NEW(text): preparation tooling; generated inputs are stand-ins, never course files."""
from pathlib import Path
import shutil

ROOT=Path(__file__).resolve().parent

def script(code,name,body):
    p=ROOT/code; p.mkdir(exist_ok=True)
    (p/name).write_text(body,encoding='utf-8')

tone='''# Stand-in: generated, not the course file (workbook p. 7 permits numpy test tones).
import wave, numpy as np
rate=8000
x=(0.3*np.sin(2*np.pi*440*np.arange(2*rate)/rate)*32767).astype('<i2')
with wave.open('test.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(x.tobytes())
print('Stand-in: generated, not the course file: test.wav (2 s, 8 kHz, mono PCM16)')
'''
script('a03','generate_input.py',tone)
script('a04','generate_input.py',tone.replace("2*rate","3*rate").replace("test.wav","in.wav").replace("2 s","3 s")+"\nopen('all.ul','wb').write(bytes(range(256)))\n")
script('a04','workbook_commands.py','''# NEW(text): Python wrapper for the verbatim ffmpeg commands printed on workbook p. 8.
# The workbook does not print encoder/decoder Python source; none is attributed to it.
import subprocess
for args in [
 ['ffmpeg','-i','in.wav','-c:a','pcm_mulaw','-f','mulaw','ff.ul'],
 ['ffmpeg','-f','mulaw','-ar','8000','-ac','1','-i','all.ul','-f','s16le','all.raw'],
]:
    print(' '.join(args),flush=True)
    subprocess.run([args[0],'-y',*args[1:]],check=True,stdin=subprocess.DEVNULL)
''')
script('a05','generate_input.py','''# Stand-in: generated, not the course file. Workbook pp. 9–10 specifies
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
''')
script('a05','measure_recording.py','''# NEW(text): runnable harness for commented usage on workbook p. 9 and plot on p. 10.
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
''')
rtp='''# Stand-in: generated, not the course file. Workbook pp. 12,31.
# 30 planned PCMU packets, seq 413 lost; 500 ms pause before 420,
# marker after pause; seq 425 is 15 ms late, seq 426 catches up.
from scapy.all import Ether,IP,UDP,Raw,wrpcap
from scapy.layers.rtp import RTP
packets=[]
for i in range(30):
    seq=400+i
    if seq==413:continue
    pause=0.5 if seq>=420 else 0
    timestamp=100000+i*160+(4000 if seq>=420 else 0)
    p=Ether()/IP(src='192.0.2.1',dst='192.0.2.2')/UDP(sport=20000,dport=40000)/RTP(version=2,payload_type=0,sequence=seq,timestamp=timestamp,sourcesync=0x1a2b3c4d,marker=int(seq==420))/Raw(bytes([255])*160)
    p.time=1700000000+i*0.02+pause+(0.015 if seq==425 else 0)
    packets.append(p)
wrpcap('test_call.pcap',packets)
print('Stand-in: generated, not the course file: test_call.pcap (29 received / 30 planned)')
'''
for code in ['a07','a14']:script(code,'generate_input.py',rtp)
script('a08','generate_input.py','''# Stand-in: generated, not the course file. Workbook p.14: 5 s,48 kHz,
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
''')
script('a08','workbook_commands.py','''# NEW(text): Python wrapper for the verbatim ffmpeg commands on workbook p.14.
# G.729 command is intentionally not run: the workbook supplies no sample or encoder.
import subprocess
commands=[
 ['ffmpeg','-i','clip_48k.wav','-ar','8000','-ac','1','-c:a','pcm_mulaw','-f','mulaw','g711.ul'],
 ['ffmpeg','-i','clip_48k.wav','-ar','16000','-ac','1','-c:a','g722','-f','g722','g722.g722'],
 ['ffmpeg','-i','clip_48k.wav','-ac','1','-c:a','libopus','-b:a','32k','-application','voip','opus.ogg'],
 ['ffmpeg','-f','mulaw','-ar','8000','-ac','1','-i','g711.ul','-ar','48000','dec_g711.wav'],
 ['ffmpeg','-f','g722','-i','g722.g722','-ar','48000','dec_g722.wav'],
 ['ffmpeg','-i','opus.ogg','-ar','48000','dec_opus.wav'],
]
for args in commands:
    print(' '.join(args),flush=True);subprocess.run([args[0],'-y',*args[1:]],check=True,stdin=subprocess.DEVNULL)
''')
script('a08','measure_codecs.py','''# NEW(text): measurements and plots of actual generated files, following workbook p.14.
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
''')

script('a13','generate_input.py','''# Stand-in: generated, not the course file. Workbook pp.29–30 allows practice capture.
# Supporting master cheatsheet pp.221–225 specifies 3 calls, SIP offer/answer,
# 2 streams per call, PCMU, 30/20/25 s calls, 139 ms gap in agent stream.
# NEW(text): capture realization is deterministic; no real call or real identity is present.
from scapy.all import Ether,IP,UDP,Raw,wrpcap
from scapy.layers.rtp import RTP
packets=[];CALLER='192.168.1.50';CALLEE='203.0.113.20'
def udp(t,src,dst,sport,dport,payload):
    p=Ether()/IP(src=src,dst=dst)/UDP(sport=sport,dport=dport)/Raw(payload)
    p.time=1700000000+t;packets.append(p)
def call(start,duration,port,cid,late=False):
    remote=port-20000
    offer=f'v=0\\r\\no=- 1 1 IN IP4 {CALLER}\\r\\ns=-\\r\\nc=IN IP4 {CALLER}\\r\\nt=0 0\\r\\nm=audio {port} RTP/AVP 0 8 101\\r\\na=rtpmap:0 PCMU/8000\\r\\na=rtpmap:8 PCMA/8000\\r\\na=rtpmap:101 telephone-event/8000\\r\\na=ptime:20\\r\\n'
    answer=offer.replace(CALLER,CALLEE).replace(f'{port} RTP/AVP 0 8 101',f'{remote} RTP/AVP 0 101').replace('a=rtpmap:8 PCMA/8000\\r\\n','')
    headers=f'Via: SIP/2.0/UDP {CALLER}:5060;branch=z9hG4bK{port}\\r\\nFrom: <sip:softphone@{CALLER}>;tag=a1b2c3\\r\\nTo: <sip:+15555550123@sip.telnyx.example>\\r\\nCall-ID: {cid}@{CALLER}\\r\\n'
    def sip(t,line,body='',reply=False,method='INVITE'):
        h=headers+f'CSeq: {1 if method!="BYE" else 2} {method}\\r\\nContact: <sip:{CALLEE if reply else CALLER}:5060>\\r\\n'
        if reply and '200 OK' in line:h=h.replace('To: <sip:+15555550123@sip.telnyx.example>','To: <sip:+15555550123@sip.telnyx.example>;tag=b7e9a2')
        if body:h+='Content-Type: application/sdp\\r\\n'
        msg=line+'\\r\\n'+h+f'Content-Length: {len(body)}\\r\\n\\r\\n'+body
        udp(t,CALLEE if reply else CALLER,CALLER if reply else CALLEE,5060,5060,msg.encode())
    sip(start,'INVITE sip:+15555550123@sip.telnyx.example SIP/2.0',offer)
    sip(start+.05,'SIP/2.0 100 Trying',reply=True);sip(start+.9,'SIP/2.0 180 Ringing',reply=True)
    sip(start+3,'SIP/2.0 200 OK',answer,True);sip(start+3.03,f'ACK sip:{CALLEE}:5060 SIP/2.0',method='ACK')
    count=int(duration*50)
    for i in range(count):
        for agent in [False,True]:
            offset=.007 if agent else 0
            delay=max(0,.119-(i-500)*.0199) if agent and late and i>=500 else 0
            t=start+3.1+i*.02+offset+delay
            r=RTP(version=2,payload_type=0,sequence=1000+i,timestamp=100000+i*160,sourcesync=(0x22224e20 if agent else 0x11119c40)+(port-40000),marker=0)/Raw(bytes([255])*160)
            udp(t,CALLEE if agent else CALLER,CALLER if agent else CALLEE,remote if agent else port,port if agent else remote,bytes(r))
    sip(start+3.1+duration+.05,f'BYE sip:{CALLEE}:5060 SIP/2.0',method='BYE')
    sip(start+3.1+duration+.09,'SIP/2.0 200 OK',reply=True,method='BYE')
call(0,20,40002,'other1');call(40,30,40000,'8b6d02a4f1',True);call(80,25,40004,'other2')
packets.sort(key=lambda p:float(p.time));wrpcap('afternoon.pcap',packets)
print('Stand-in: generated, not the course file: afternoon.pcap')
''')
script('a16','generate_raw.py','''# Stand-in: generated, not the course file: raw.txt transcribed from workbook p.37.
from pathlib import Path
Path('raw.txt').write_text('8 818567a2c1c42fc7ada808\\n9 810548656c6c6f\\n13 88829d95196c9e7d\\n16 880203e8\\n')
print('Stand-in: generated, not the course file: raw.txt (workbook frame examples)')
''')
# Exact model answer from workbook p.39; this is not a learner's answer.
answer='''WebRTC is a peer-to-peer media stack: it needs ICE with STUN and TURN to cross NATs,
a DTLS handshake to agree keys, SRTP for the media, and signalling we would have to
build ourselves. Our path is Telnyx to our bot server, two data-center machines with
public addresses, so there is no NAT to traverse and nothing for ICE to do. Telnyx opens
one WSS connection on port 443, which passes firewalls, and streams simple JSON
messages with base64 PCMU audio natively, so we write no ICE, DTLS or SRTP code.
The cost is TCP head-of-line blocking, which is rare on a clean data-center link; if callers
joined from browsers or mobile apps on lossy networks, WebRTC would win and we
would use it on that leg.
'''
(ROOT/'a17'/'answer.txt').write_text(answer,encoding='utf-8')
print('Preparation scripts written. Run each generator from its lab directory.')
