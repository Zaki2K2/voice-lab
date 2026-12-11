# jitter_lab.py - RFC 3550 interarrival jitter from the A07 capture
from scapy.all import rdpcap, UDP
from scapy.layers.rtp import RTP
 
RATE = 8000                                   # PCMU clock: 8 timestamp units = 1 ms
rows = []
for p in rdpcap("test_call.pcap"):
    if UDP in p:
        r = RTP(bytes(p[UDP].payload))
        rows.append((r.sequence, r.timestamp, float(p.time)))
 
J = 0.0                                       # running jitter, in timestamp units
for (s1, t1, a1), (s2, t2, a2) in zip(rows, rows[1:]):
    arrival_gap = (a2 - a1) * RATE            # arrival gap, converted to timestamp units
    ts_gap = (t2 - t1) % 2**32                # gap the sender meant
    D = arrival_gap - ts_gap                  # 0 on a perfect network
    J += (abs(D) - J) / 16                    # move 1/16 of the way toward |D|
    if abs(D) > 8:                            # pushed more than 1 ms
        print(f"seq {s2}: D = {D:+.0f} units ({D / 8:+.1f} ms) -> J = {J:.1f} units ({J / 8:.2f} ms)")
print(f"final jitter: {J:.1f} timestamp units = {J / 8:.2f} ms")
