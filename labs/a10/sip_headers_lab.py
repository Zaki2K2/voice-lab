# sip_headers_lab.py - annotate an INVITE and match a BYE to its dialog
CRLF = "\r\n"
sdp = CRLF.join(["v=0", "o=- 4711 4711 IN IP4 203.0.113.10", "s=-",
                 "c=IN IP4 203.0.113.10", "t=0 0", "m=audio 49170 RTP/AVP 0 8",
                 "a=rtpmap:0 PCMU/8000", "a=rtpmap:8 PCMA/8000", "a=ptime:20"]) + CRLF
headers = [
    "INVITE sip:+15555550123@pbx.example.com SIP/2.0",
    "Via: SIP/2.0/UDP edge.carrier.example.com:5060;branch=z9hG4bK7f3a91c2",
    "Max-Forwards: 70",
    "From: <sip:+15555550100@carrier.example.com>;tag=8d21f0",
    "To: <sip:+15555550123@pbx.example.com>",
    "Call-ID: a84b4c76e66710@edge.carrier.example.com",
    "CSeq: 1 INVITE",
    "Contact: <sip:+15555550100@203.0.113.10:5060>",
    "Content-Type: application/sdp",
    f"Content-Length: {len(sdp.encode())}",
]
invite = CRLF.join(headers) + CRLF + CRLF + sdp
 
MEANING = {
    "Via": "path so far; responses retrace it. branch = this transaction",
    "Max-Forwards": "hops left; at 0 -> 483 Too Many Hops (loop guard)",
    "From": "logical caller; its tag = caller's half of the dialog",
    "To": "logical callee; no tag yet - callee adds it in 180/200",
    "Call-ID": "one unique string for the whole call",
    "CSeq": "order of requests; matches each response to its request",
    "Contact": "direct address for later requests in this call (e.g. BYE)",
    "Content-Type": "what the body is (here an SDP offer)",
    "Content-Length": "body size in bytes; marks message end over TCP",
}
 
def parse(msg):
    head, body = msg.split(CRLF + CRLF, 1)
    lines = head.split(CRLF)
    hdrs = {}
    for l in lines[1:]:
        name, value = l.split(":", 1)
        hdrs[name.strip()] = value.strip()
    return lines[0], hdrs, body
 
def tag(v):
    for p in v.split(";")[1:]:
        if p.startswith("tag="):
            return p[4:]
    return None
 
def dialog_id(h):
    return (h["Call-ID"], tag(h["From"]), tag(h["To"]))
 
start, h, body = parse(invite)
print("Request line:", start)
for k, v in h.items():
    print(f"{k:15}| {MEANING[k]}")
branch = h["Via"].split("branch=")[1]
print("branch has magic cookie:", branch.startswith("z9hG4bK"))
print("Content-Length ok:", int(h["Content-Length"]) == len(body.encode()))
print("To tag in INVITE:", tag(h["To"]))
 
# the 200 OK adds the callee's To tag
to_200 = h["To"] + ";tag=b7e9a2"
dialog = (h["Call-ID"], tag(h["From"]), tag(to_200))
bad_bye = {"Call-ID": h["Call-ID"], "From": h["From"], "To": h["To"]}   # copied from INVITE
good_bye = {"Call-ID": h["Call-ID"], "From": h["From"], "To": to_200}  # copied from 200 OK
for name, bye in [("BYE with To from INVITE", bad_bye), ("BYE with To from 200 OK", good_bye)]:
    print(name, "->", "200 OK" if dialog_id(bye) == dialog else "481 Call/Transaction Does Not Exist")
