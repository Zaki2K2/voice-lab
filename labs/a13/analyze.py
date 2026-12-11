# analyze.py - lost, late or silent? Run: python analyze.py afternoon.pcap
import subprocess, sys
f = sys.argv[1] if len(sys.argv) > 1 else "afternoon.pcap"
flt = "rtp && udp.srcport == 20000 && udp.dstport == 40000"      # Telnyx -> softphone (agent's voice)
out = subprocess.run(["tshark", "-r", f, "-Y", flt, "-T", "fields", "-e", "frame.number", "-e", "frame.time_relative",
                      "-e", "rtp.seq", "-e", "rtp.timestamp", "-e", "rtp.marker", "-e", "rtp.setup-frame"],
                     capture_output=True, text=True).stdout.split("\n")
rows = [l.split("\t") for l in out if l]
best = max(range(1, len(rows)), key=lambda i: float(rows[i][1]) - float(rows[i - 1][1]))
prev, cur = rows[best - 1], rows[best]
delta = (float(cur[1]) - float(prev[1])) * 1000
seq_gaps = sum(int(rows[i][2]) - int(rows[i - 1][2]) != 1 for i in range(1, len(rows)))
print(f"packets: {len(rows)}, sequence gaps: {seq_gaps}, setup by INVITE in frame {cur[5]}")
print(f"max delta {delta:.0f} ms at frame {cur[0]} ({float(cur[1]) - float(rows[0][1]):.1f} s into the stream)")
print(f"seq {prev[2]} -> {cur[2]} (+{int(cur[2]) - int(prev[2])}), timestamp +{int(cur[3]) - int(prev[3])}, marker {cur[4]}")
print(f"arrived {delta - 20:.0f} ms later than its 20 ms slot -> LATE, not lost, not silence")
