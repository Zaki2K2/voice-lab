# rtp_lab.py - parse RTP from a pcap with scapy, print seq and timestamp gaps
from scapy.all import rdpcap, UDP
from scapy.layers.rtp import RTP
 
pkts = [p for p in rdpcap('test_call.pcap') if UDP in p]
rows = []
for p in pkts:
    rtp = RTP(bytes(p[UDP].payload))          # decode the UDP payload as RTP
    rows.append((rtp.sequence, rtp.timestamp, float(p.time), rtp.marker))
 
for (s1, t1, a1, _), (s2, t2, a2, m2) in zip(rows, rows[1:]):
    dseq = (s2 - s1) % 65536                  # handles wrap after 65,535
    dts = (t2 - t1) % 2**32
    arrive_ms = (a2 - a1) * 1000
    expect_ms = dts / 8                       # 8,000 Hz clock -> 8 ticks per ms
    if dseq != 1:
        print(f'seq gap: {s1} -> {s2} ({dseq - 1} missing)')
    if dts != 160:
        print(f'timestamp step {dts} at seq {s2} (marker={m2})')
    if abs(arrive_ms - expect_ms) > 5:
        print(f'seq {s2}: arrived {arrive_ms:.0f} ms after previous, expected {expect_ms:.0f}')
 
expected = (rows[-1][0] - rows[0][0]) % 65536 + 1
print(f'expected {expected}, received {len(rows)}, lost {expected - len(rows)}')
