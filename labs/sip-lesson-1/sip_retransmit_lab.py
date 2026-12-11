# sip_retransmit_lab.py - when does a UA resend a request over UDP?
T1, T2 = 0.5, 4.0          # RFC 3261 timer values (seconds)
GIVE_UP = 64 * T1          # 32 s for both INVITE and non-INVITE
 
def send_times(invite=True):
    t, gap, times = 0.0, T1, []
    while t <= GIVE_UP:
        times.append(t)
        t += gap
        gap = gap * 2 if invite else min(gap * 2, T2)   # non-INVITE gap stops at 4 s
    return times
 
for name, inv in [("INVITE", True), ("non-INVITE (e.g. CANCEL)", False)]:
    ts = send_times(inv)
    print(f"{name}: {len(ts)} sends at {ts} s, gives up at {GIVE_UP:.0f} s")
 
# the IP hidden in the video's branch: z9hG4bK C0A800D2 BADF00D ...
h = "C0A800D2"
print("C0A800D2 ->", ".".join(str(int(h[i:i + 2], 16)) for i in range(0, 8, 2)))
