# buffer_sim.py - how many packets miss their slot for each jitter buffer size?
import random
random.seed(1)
N = 3000                                              # 60 s of 20 ms packets
 
def link(base_ms, spread_ms, spikes):
    """one-way delay per packet: base + random spread + occasional spikes"""
    return [base_ms + random.expovariate(1 / spread_ms) + (random.uniform(40, 120) if random.random() < spikes else 0) for _ in range(N)]
 
paths = {"steady long link (200 ms, low jitter)": link(200, 1, 0.0),
         "coffee-shop Wi-Fi (20 ms, wild jitter)": link(20, 12, 0.02)}
 
def late_share(delays, buffer_ms):
    first = delays[0]                                 # playout starts buffer_ms after packet 0 arrives
    late = sum(d - first > buffer_ms for d in delays)  # arrived after its play slot
    return late / N
 
for name, d in paths.items():
    jit = 0
    for a, b in zip(d, d[1:]):
        jit += (abs(b - a) - jit) / 16
    print(f"{name}: avg delay {sum(d) / N:.0f} ms, RFC 3550 jitter {jit:.1f} ms")
    for buf in (0, 5, 10, 20, 40, 60, 100, 200):
        print(f"   buffer {buf:3d} ms -> {late_share(d, buf) * 100:5.1f}% late (concealed), network + buffer ~{sum(d) / N + buf:.0f} ms")
