# Stand-in: generated, not the course file: capture the workbook's local echo exchange.
# NEW(text): Windows capture harness for workbook pp.36–38; requires Npcap loopback.
import subprocess,time,sys
from pathlib import Path
capture=subprocess.Popen(['tshark','-i',r'\Device\NPF_Loopback','-f','tcp port 8765','-a','duration:8','-w','ws.pcap'],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
# Wait for capture initialization; running the fast echo before Npcap is ready loses it.
time.sleep(4)
r=subprocess.run([sys.executable,'ws_lab.py'],capture_output=True,text=True,timeout=15)
stdout,stderr=capture.communicate(timeout=15)
print(r.stdout);print(stderr.decode(errors='replace'))
if r.returncode or capture.returncode:raise SystemExit(r.returncode or capture.returncode)
summary=subprocess.run(['tshark','-r','ws.pcap','-Y','http or websocket','-T','fields','-e','frame.number','-e','_ws.col.Info','-e','websocket.mask'],capture_output=True,text=True,timeout=15)
Path('ws_capture.txt').write_text(summary.stdout,encoding='utf-8')
print(summary.stdout)
if not summary.stdout.strip():
    raise SystemExit('No HTTP/WebSocket packets captured: capture unavailable; echo script still ran.')
print('Stand-in: generated, not the course file: ws.pcap (actual local echo capture)')
