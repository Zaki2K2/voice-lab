# NEW(text): live implementation of the workbook p.3 tool checks; install tips p.40.
import importlib, shutil, subprocess, sys
checks=[('Python + numpy',[sys.executable,'-c','import numpy; print(numpy.__version__)'],'winget install astral-sh.uv; uv add numpy'),
 ('ffmpeg',['ffmpeg','-version'],'winget install ffmpeg'),
 ('SoX',['sox','--version'],'winget install sox'),
 ('tshark',['tshark','--version'],'Wireshark installer (includes tshark, Npcap)'),
 ('sngrep',['sngrep','-V'],'Linux/macOS or WSL only'),
 ('git check-ignore .env',['git','check-ignore','.env'],'Confirm .env is ignored in the project .gitignore (p.3)')]
from pathlib import Path
import os
for exe in (Path(os.environ.get('LOCALAPPDATA',''))/'Microsoft'/'WinGet'/'Packages').glob('ChrisBagwell.SoX*/sox-*/sox.exe'):
    os.environ['PATH']=str(exe.parent)+os.pathsep+os.environ.get('PATH','')
root=Path(__file__).resolve()
while root.name!='labs' and root!=root.parent:root=root.parent
root=root.parent
for name,args,tip in checks:
    try:
        r=subprocess.run(args,cwd=root,capture_output=True,text=True,timeout=15)
        ok=r.returncode==0;detail=(r.stdout or r.stderr).strip().splitlines()
        print(f'{"PASS" if ok else "FAIL"} {name}: {detail[0] if detail else "no output"}')
        if not ok:print('  Install tip:',tip)
    except (OSError,subprocess.TimeoutExpired) as e:
        print(f'FAIL {name}: {e}'); print('  Install tip:',tip)
