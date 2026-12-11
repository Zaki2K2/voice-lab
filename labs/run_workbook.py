"""NEW(text): reproducible execution/evidence collection; printed workbook source stays unchanged."""
from pathlib import Path
import subprocess,os,json,shutil,sys,datetime
ROOT=Path(__file__).resolve().parent
REPO=ROOT.parent
env=os.environ.copy();env['PYTHONIOENCODING']='utf-8';env['MPLBACKEND']='Agg'
sox=Path(os.environ.get('LOCALAPPDATA',''))/'Microsoft'/'WinGet'/'Links'
env['PATH']=str(sox)+os.pathsep+env.get('PATH','')
for exe in (Path(os.environ.get('LOCALAPPDATA',''))/'Microsoft'/'WinGet'/'Packages').glob('ChrisBagwell.SoX*/sox-*/sox.exe'):
    env['PATH']=str(exe.parent)+os.pathsep+env['PATH']
UV=shutil.which('uv')
def run(code,filename):
    p=ROOT/code
    # Capture plt.show without changing the workbook source.
    bootstrap="import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as p,runpy;p.show=lambda *a,**k:p.savefig('sampling.png');runpy.run_path("+repr(filename)+",run_name='__main__')"
    args=[UV,'run','python','-c',bootstrap] if code=='a02' else [UV,'run','python',filename]
    r=subprocess.run(args,cwd=p,env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,encoding='utf-8',errors='replace',timeout=60)
    return {'file':filename,'command':'uv run python '+filename,'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr}
codes=['setup','a01','a02','a03','a04','a05','a06','a07','a08','a09','a10','sip-lesson-1','a11','a12','a13','a14','a15','a16','a17']
tasks={
'setup':['tool_checks.py'],'a02':['sampling_lab.py','measure_sampling.py'],'a03':['generate_input.py','wav_lab.py'],
'a04':['generate_input.py','workbook_commands.py','mulaw.py','measure_decoder.py'],'a05':['generate_input.py','loudness_lab.py','measure_recording.py'],
'a06':['resample_lab.py','measure_files.py'],'a07':['generate_input.py','rtp_lab.py'],
'a08':['generate_input.py','workbook_commands.py','measure_codecs.py'],
'a10':['sip_headers_lab.py'],'sip-lesson-1':['sip_retransmit_lab.py'],'a11':['sip_codes_lab.py'],
'a12':['sdp_lab.py'],'a13':['generate_input.py','analyze.py'],
'a14':['generate_input.py','jitter_lab.py','buffer_sim.py'],'a15':['ice_lab.py'],
'a16':['generate_raw.py','generate_ws_capture.py','generate_standin_capture.py','analyze_standin.py','decode.py'],'a17':['a17_lab.py']}
STANDINS={'a03','a04','a05','a07','a08','a13','a14','a16'}
for code in codes:
    if len(sys.argv)>1 and code not in sys.argv[1:]:continue
    p=ROOT/code;p.mkdir(exist_ok=True);out=p/'output';out.mkdir(exist_ok=True)
    executions=[]
    for fn in tasks.get(code,[]):
        print(code,fn,flush=True)
        try:executions.append(run(code,fn))
        except Exception as e:executions.append({'file':fn,'command':'uv run python '+fn,'exitCode':-1,'stdout':'','stderr':str(e)})
    console='\n\n'.join('$ '+r['command']+'\n'+r['stdout']+ ('\n[stderr]\n'+r['stderr'] if r['stderr'] else '') for r in executions)
    (out/'console.txt').write_text(console,encoding='utf-8')
    (out/'executions.json').write_text(json.dumps(executions,indent=2),encoding='utf-8')
    blocked=[]
    if code=='setup':blocked=['sngrep has no native Windows build; use WSL (workbook p.40).']
    if code=='a08':blocked=['G.729 course sample unavailable; workbook provides no stand-in or encoder (p.14). Supply the course sample and run the printed decode command.']
    if code=='a13':blocked=['Live Telnyx test call: Do this yourself using workbook p.29 steps. Practice capture analysis ran locally.']
    if code in ['a01','a09']:console='Drawing lab: no code in workbook; answer key is not an execution.'
    failed=[r for r in executions if r['exitCode']!=0]
    blocked.extend(r['file']+': '+r['stderr'][:300] for r in failed)
    artifacts=[];pub=REPO/'public'/'lab-results'/code;pub.mkdir(parents=True,exist_ok=True)
    for f in p.iterdir():
        if f.is_file() and f.suffix.lower() in ['.png','.wav','.pcap','.txt','.ul','.g722','.ogg','.raw']:
            if f.name=='answer.txt':continue
            shutil.copy2(f,out/f.name);shutil.copy2(f,pub/f.name)
            desc='Generated lab output: '+f.name
            if code in STANDINS:desc='Stand-in: generated, not the course file. '+desc
            artifacts.append({'name':f.name,'path':'/lab-results/'+code+'/'+f.name,'description':desc})
    status='blocked' if failed or not executions else ('stand-in' if code in STANDINS else 'yes')
    evidence={'status':status,'console':console,'artifacts':artifacts,'comparisons':[],'blockers':blocked,'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    if code in STANDINS:evidence['standIn']='Stand-in: generated, not the course file'
    (out/'run.json').write_text(json.dumps(evidence,indent=2),encoding='utf-8')
    print(code,status,[(r['file'],r['exitCode']) for r in executions],flush=True)
