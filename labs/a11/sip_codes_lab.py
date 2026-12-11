# sip_codes_lab.py - name a SIP response, and see why digest auth hides the password
import hashlib
 
FAMILY = {1: "provisional", 2: "success", 3: "redirect", 4: "client error", 5: "server error", 6: "global failure"}
KNOW = {100: "Trying", 180: "Ringing", 183: "Session Progress", 200: "OK", 401: "Unauthorized",
        407: "Proxy Authentication Required", 404: "Not Found", 486: "Busy Here",
        487: "Request Terminated", 488: "Not Acceptable Here", 603: "Decline"}
 
def describe(code):
    final = "final" if code >= 200 else "not final, more coming"
    return f"{code} {KNOW.get(code, '?')}: {FAMILY[code // 100]} ({final})"
 
for c in [100, 183, 200, 407, 486, 487, 488, 603]:
    print(describe(c))
 
# Digest auth (RFC 2617 style, no qop): the password never goes on the wire
md5 = lambda s: hashlib.md5(s.encode()).hexdigest()
user, realm, password = "alice", "sip.example.com", "s3cret"
nonce = "84a4cc6f3082121f32b42a2187831a9e"          # sent by the proxy in the 407
ha1 = md5(f"{user}:{realm}:{password}")
ha2 = md5("INVITE:sip:bob@example.com")
response = md5(f"{ha1}:{nonce}:{ha2}")
print('Proxy-Authorization: Digest username="alice", realm="sip.example.com",')
print(f'  nonce="{nonce}", uri="sip:bob@example.com", response="{response}"')
print("password appears in header:", password in response)
