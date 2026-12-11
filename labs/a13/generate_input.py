# Stand-in: generated, not the course file. Workbook pp.29–30 allows practice capture.
# Supporting master cheatsheet pp.221–225 specifies 3 calls, SIP offer/answer,
# 2 streams per call, PCMU, 30/20/25 s calls, 139 ms gap in agent stream.
# NEW(text): capture realization is deterministic; no real call or real identity is present.
from scapy.all import Ether,IP,UDP,Raw,wrpcap
from scapy.layers.rtp import RTP
packets=[];CALLER='192.168.1.50';CALLEE='203.0.113.20'
def udp(t,src,dst,sport,dport,payload):
    p=Ether()/IP(src=src,dst=dst)/UDP(sport=sport,dport=dport)/Raw(payload)
    p.time=1700000000+t;packets.append(p)
def call(start,duration,port,cid,late=False):
    remote=port-20000
    offer=f'v=0\r\no=- 1 1 IN IP4 {CALLER}\r\ns=-\r\nc=IN IP4 {CALLER}\r\nt=0 0\r\nm=audio {port} RTP/AVP 0 8 101\r\na=rtpmap:0 PCMU/8000\r\na=rtpmap:8 PCMA/8000\r\na=rtpmap:101 telephone-event/8000\r\na=ptime:20\r\n'
    answer=offer.replace(CALLER,CALLEE).replace(f'{port} RTP/AVP 0 8 101',f'{remote} RTP/AVP 0 101').replace('a=rtpmap:8 PCMA/8000\r\n','')
    headers=f'Via: SIP/2.0/UDP {CALLER}:5060;branch=z9hG4bK{port}\r\nFrom: <sip:softphone@{CALLER}>;tag=a1b2c3\r\nTo: <sip:+15555550123@sip.telnyx.example>\r\nCall-ID: {cid}@{CALLER}\r\n'
    def sip(t,line,body='',reply=False,method='INVITE'):
        h=headers+f'CSeq: {1 if method!="BYE" else 2} {method}\r\nContact: <sip:{CALLEE if reply else CALLER}:5060>\r\n'
        if reply and '200 OK' in line:h=h.replace('To: <sip:+15555550123@sip.telnyx.example>','To: <sip:+15555550123@sip.telnyx.example>;tag=b7e9a2')
        if body:h+='Content-Type: application/sdp\r\n'
        msg=line+'\r\n'+h+f'Content-Length: {len(body)}\r\n\r\n'+body
        udp(t,CALLEE if reply else CALLER,CALLER if reply else CALLEE,5060,5060,msg.encode())
    sip(start,'INVITE sip:+15555550123@sip.telnyx.example SIP/2.0',offer)
    sip(start+.05,'SIP/2.0 100 Trying',reply=True);sip(start+.9,'SIP/2.0 180 Ringing',reply=True)
    sip(start+3,'SIP/2.0 200 OK',answer,True);sip(start+3.03,f'ACK sip:{CALLEE}:5060 SIP/2.0',method='ACK')
    count=int(duration*50)
    for i in range(count):
        for agent in [False,True]:
            offset=.007 if agent else 0
            delay=max(0,.119-(i-500)*.0199) if agent and late and i>=500 else 0
            t=start+3.1+i*.02+offset+delay
            r=RTP(version=2,payload_type=0,sequence=1000+i,timestamp=100000+i*160,sourcesync=(0x22224e20 if agent else 0x11119c40)+(port-40000),marker=0)/Raw(bytes([255])*160)
            udp(t,CALLEE if agent else CALLER,CALLER if agent else CALLEE,remote if agent else port,port if agent else remote,bytes(r))
    sip(start+3.1+duration+.05,f'BYE sip:{CALLEE}:5060 SIP/2.0',method='BYE')
    sip(start+3.1+duration+.09,'SIP/2.0 200 OK',reply=True,method='BYE')
call(0,20,40002,'other1');call(40,30,40000,'8b6d02a4f1',True);call(80,25,40004,'other2')
packets.sort(key=lambda p:float(p.time));wrpcap('afternoon.pcap',packets)
print('Stand-in: generated, not the course file: afternoon.pcap')
