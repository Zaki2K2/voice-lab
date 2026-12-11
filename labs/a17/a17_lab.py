# a17_lab.py - base64 + JSON overhead for 20 ms of PCMU, and a word-count check
import base64, json
 
chunk = bytes(160)                                   # 20 ms of PCMU at 8 kHz = 160 bytes
b64 = base64.b64encode(chunk).decode()
msg = json.dumps({"event": "media", "media": {"payload": b64}})   # illustrative shape, not the exact Telnyx schema
print(f"raw audio: {len(chunk)} B, base64: {len(b64)} B (+{(len(b64) / len(chunk) - 1) * 100:.0f}%), JSON message: {len(msg)} B")
print(f"per second (50 msgs): raw {50 * len(chunk) * 8 / 1000:.0f} kbps, as JSON text {50 * len(msg) * 8 / 1000:.1f} kbps")
 
answer = open("answer.txt").read()
print("answer words:", len(answer.split()), "(limit 150)")
