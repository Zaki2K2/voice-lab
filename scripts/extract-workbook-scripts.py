"""Extract Courier code, repairing only PDF line wraps (10.6 pt continuation spacing)."""
from pathlib import Path
import json
import pymupdf

doc = pymupdf.open('docs/source/stage-a-lab-workbook.pdf')
specs = [
 ('a02','sampling_lab.py',[5]), ('a03','wav_lab.py',[7]),
 ('a05','loudness_lab.py',[9]), ('a06','resample_lab.py',[11]),
 ('a07','rtp_lab.py',[12]), ('a10','sip_headers_lab.py',[20,21]),
 ('sip-lesson-1','sip_retransmit_lab.py',[23]), ('a11','sip_codes_lab.py',[24,25]),
 ('a12','sdp_lab.py',[27,28]), ('a13','analyze.py',[29,30]),
 ('a14','jitter_lab.py',[31]), ('a14','buffer_sim.py',[32]),
 ('a15','ice_lab.py',[34]), ('a16','ws_lab.py',[36]),
 ('a16','decode.py',[37]), ('a17','a17_lab.py',[39]),
]
manifest=[]
for code, filename, pages in specs:
    lines=[]; fixes=[]; started=False; prev_y=None
    for page in pages:
        prev_y=None
        for block in doc[page-1].get_text('dict')['blocks']:
            for line in block.get('lines',[]):
                spans=line['spans']; text=''.join(s['text'] for s in spans)
                y=line['bbox'][1]
                if y>790: continue
                courier=all(s['font']=='Courier' for s in spans)
                if not started:
                    if text.startswith('# '+filename): started=True
                    else: continue
                if not courier: break
                if prev_y is not None and y-prev_y<11.5:
                    fixes.append(f'p. {page}: rejoined wrapped continuation {text!r}')
                    lines[-1]+=text
                else: lines.append(text)
                prev_y=y
            else: continue
            if started and not courier: break
    body='\n'.join(lines).rstrip()+'\n'
    # These pages place printed console output directly after code, in the same font.
    if filename=='decode.py': body=body.split('\nRFC 6455 example:')[0]+'\n'
    if filename=='a17_lab.py': body=body.split('\nraw audio:')[0]+'\n'
    folder=Path('labs')/code; folder.mkdir(parents=True,exist_ok=True)
    (folder/filename).write_text(body,encoding='utf-8')
    manifest.append(dict(code=code,filename=filename,page=pages[0],pages=pages,fixes=fixes))
    try: compile(body,filename,'exec'); print(code,filename,'OK')
    except SyntaxError as e: print(code,filename,e)
Path('labs/scripts-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
for code,_,_ in specs:
    entries=[m for m in manifest if m['code']==code]
    (Path('labs')/code/'NOTES.md').write_text('# Workbook code extraction\n\n'+ '\n'.join(f"## {m['filename']} (p. {m['page']})\n"+ ('\n'.join('- '+f for f in m['fixes']) or 'No line-wrap repairs.') for m in entries)+'\n',encoding='utf-8')
