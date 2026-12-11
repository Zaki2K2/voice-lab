"""Exact Courier code extraction from user-supplied master cheatsheet p.127."""
from pathlib import Path
import pymupdf
doc=pymupdf.open('docs/source/master-study-notes.pdf')
lines=[];started=False;done=False
for block in doc[126].get_text('dict')['blocks']:
    for line in block.get('lines',[]):
        text=''.join(s['text'] for s in line['spans'])
        if text.startswith('# mulaw.py'):started=True
        if started and not done:
            if all(s['font']=='Courier' for s in line['spans']):lines.append(text)
            else:done=True
body='\n'.join(lines).rstrip()+'\n'
compile(body,'mulaw.py','exec')
Path('labs/a04/mulaw.py').write_text(body,encoding='utf-8')
print('Extracted',len(lines),'lines from Master cheatsheet p.127; no line-wrap repairs.')
