# sdp_lab.py - negotiate an SDP answer, and build RFC 4733 DTMF payloads
import struct
 
STATIC = {0: "PCMU/8000", 8: "PCMA/8000", 9: "G722/8000", 18: "G729/8000"}
FLIP = {"sendrecv": "sendrecv", "sendonly": "recvonly", "recvonly": "sendonly", "inactive": "inactive"}
 
def answer(offer_pts, offer_map, callee_codecs, direction="sendrecv", port=30000):
    """Keep offered payload types the callee supports, in the OFFER's order."""
    names = {pt: offer_map.get(pt, STATIC.get(pt, "?")).split("/")[0] for pt in offer_pts}
    keep = [pt for pt in offer_pts if names[pt] in callee_codecs]
    voice = [pt for pt in keep if names[pt] != "telephone-event"]
    if not voice:
        return "488 Not Acceptable Here"
    return f"m=audio {port} RTP/AVP {' '.join(map(str, keep))}  a={FLIP[direction]}  (codec {names[voice[0]]})"
 
dyn = {101: "telephone-event/8000"}
print("Lesson:  ", answer([0, 8, 101], dyn, {"PCMU", "telephone-event"}))
print("Mismatch:", answer([18], {}, {"PCMU", "PCMA"}))
print("Puzzle 1:", answer([8, 0, 101], dyn, {"PCMU", "PCMA", "telephone-event"}))
print("Puzzle 2:", answer([111, 9, 0, 101], {111: "opus/48000/2", **dyn}, {"G722", "PCMU"}))
print("Puzzle 3:", answer([0, 8, 101], dyn, {"PCMA", "PCMU", "telephone-event"}, direction="sendonly"))
 
# RFC 4733 event payload: event(8) | E(1) R(1) volume(6) | duration(16)
def dtmf(event, end, volume, duration):
    return struct.pack("!BBH", event, (end << 7) | volume, duration)
 
KEYS = {**{str(d): d for d in range(10)}, "*": 10, "#": 11}
key = "5"
print(f"key {key} -> event {KEYS[key]}")
for dur, end in [(160, 0), (320, 0), (480, 0), (640, 1), (640, 1), (640, 1)]:
    p = dtmf(KEYS[key], end, 10, dur)
    print(p.hex(" "), f"E={end} duration={dur} samples ({dur / 8:.0f} ms)")
