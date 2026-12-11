# Stand-in: generated, not the course file. Workbook pp.36–37 frame sequence/bytes.
# NEW(text): deterministic TCP/IP envelope and timing; no claim of a captured network run.
from scapy.all import Ether,IP,TCP,Raw,wrpcap
import struct
client='127.0.0.1';server='127.0.0.1';cp=54664;sp=8765;seq=[1000,9000];packets=[]
def packet(direction,flags='PA',data=b''):
    index=0 if direction=='client' else 1;other=1-index
    p=Ether()/IP(src=client,dst=server)/TCP(sport=cp if index==0 else sp,dport=sp if index==0 else cp,seq=seq[index],ack=seq[other],flags=flags)
    if data:p/=Raw(data)
    seq[index]+=len(data)+(1 if 'S' in flags or 'F' in flags else 0)
    p.time=1700000000+len(packets)*.01;packets.append(p)
def masked(op,key,payload):
    k=bytes.fromhex(key)
    return bytes([0x80|op,0x80|len(payload)])+k+bytes(b^k[i%4] for i,b in enumerate(payload))
packet('client','S');packet('server','SA');packet('client','A')
request=b'GET / HTTP/1.1\r\nHost: 127.0.0.1:8765\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: x6FpeFFREC0A/RoihX3oAA==\r\nSec-WebSocket-Version: 13\r\n\r\n'
response=b'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: PG/9ywJfV4CJo3OKjyUiLx8cQFw=\r\n\r\n'
packet('client',data=request);packet('server','A');packet('server',data=response);packet('client','A')
packet('client',data=bytes.fromhex('818567a2c1c42fc7ada808'));packet('server',data=bytes.fromhex('810548656c6c6f'))
packet('client',data=masked(2,'c59a8863',bytes(range(4))));packet('server',data=b'\x82\x04'+bytes(range(4)))
packet('client',data=masked(9,'c2eafe0b',b'hi'));packet('client',data=bytes.fromhex('88829d95196c9e7d'))
packet('server','A');packet('server',data=b'\x8a\x02hi');packet('server',data=bytes.fromhex('880203e8'))
packet('server','FA');packet('client','A');packet('client','FA');packet('server','A')
wrpcap('ws.pcap',packets)
print('Stand-in: generated, not the course file: ws.pcap (20 synthetic workbook frames; not a live capture)')
