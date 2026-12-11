# decode.py - check Sec-WebSocket-Accept and unmask frames by hand
import base64, hashlib, sys
GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"          # fixed by RFC 6455
 
def accept(key):
    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()
 
print("RFC 6455 example:", accept("dGhlIHNhbXBsZSBub25jZQ=="))
print("my capture      :", accept("x6FpeFFREC0A/RoihX3oAA=="), "(server sent PG/9ywJfV4CJo3OKjyUiLx8cQFw=)")
 
def parse(hexstr):
    b = bytes.fromhex(hexstr)
    fin, opcode = b[0] >> 7, b[0] & 0x0F
    masked, length = b[1] >> 7, b[1] & 0x7F            # 126/127 would mean 2/8 more length bytes
    pos = 2
    key = b[pos:pos + 4] if masked else b""
    pos += 4 if masked else 0
    data = bytes(c ^ key[i % 4] for i, c in enumerate(b[pos:pos + length])) if masked else b[pos:pos + length]
    return fin, opcode, masked, key.hex(), data
 
for line in open("raw.txt"):
    n, h = line.split()
    fin, op, m, key, data = parse(h)
    print(f"frame {n}: {h} -> FIN={fin} opcode={op} masked={m} key={key or '-'} payload={data!r}")
 
# The lesson: client sent "Hello", wire showed 7f 9f 4d 51 58 -> recover the key
wire, plain = bytes.fromhex("7f9f4d5158"), b"Hello"
print("lesson's masking key:", bytes(w ^ p for w, p in zip(wire, plain)).hex(" "))
