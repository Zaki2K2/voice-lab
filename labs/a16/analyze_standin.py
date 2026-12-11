# NEW(text): inspect the generated transcript, not a captured live exchange.
import subprocess
from pathlib import Path
args=['tshark','-r','ws.pcap','-Y','http or websocket','-T','fields','-e','frame.number','-e','_ws.col.Info','-e','websocket.mask']
r=subprocess.run(args,capture_output=True,text=True,timeout=15,check=True)
text='Stand-in: generated, not the course file: tshark analysis of synthetic transcript\n'+r.stdout
Path('ws_capture.txt').write_text(text,encoding='utf-8');print(text)
