# Stand-in: generated, not the course file. Workbook pp. 12,31.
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
