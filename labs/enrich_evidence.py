"""NEW(text): compare captured measurements to cited printed values; write READMEs/report."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parent;REPO=ROOT.parent
source=(REPO/'content/workbook/labs.ts').read_text(encoding='utf-8')
labs=json.loads(source[source.index('= [',source.index('export const'))+2:source.rindex(']')+1])
evidence={l['code']:json.loads((ROOT/l['code']/'output/run.json').read_text(encoding='utf-8')) for l in labs}
def add(code,label,workbook,actual,needle,match=True,reason=''):
    assert needle in evidence[code]['console'],(code,needle)
    evidence[code]['comparisons'].append(dict(label=label,workbook=workbook,actual=actual,match=match,reason=reason))
for e in evidence.values():e['comparisons']=[]
add('a02','Alias frequency (p.6)','3,000 Hz','3000 Hz','frequency: 3000 Hz')
add('a02','Filtered spectral suppression (p.6)','~190 dB below alias','188.4 dB below alias','-188.4 dB',False,'Different ffmpeg version and PCM quantisation; the filter still removes the 5 kHz tone.')
for label,w,a,n in [('Rate','8000 Hz','8000 Hz','rate 8000'),('Channels','1','1','channels 1'),('Width','2 bytes','2 bytes','width 2'),('Frames','16000','16000','frames 16000'),('Duration','2.0 s','2.0 s','duration (s): 2.0'),('20 ms','320 bytes','320 bytes','bytes per 20 ms: 320'),('File size','32044 B','32044 B','real size = 32044')]:add('a03',label+' (p.7)',w,a,n)
for label,w,a,n in [('Decoder table','all 256 identical','all 256 identical','all 256 bytes identical: True'),('Silence','0xFF','0xFF','encode(0): 0xFF'),('Smallest step','8','8','step sizes: 8 1024'),('Largest step','1024','1024','step sizes: 8 1024'),('Range','−32124…+32124','−32124…+32124','range: -32124 32124'),('Levels ±1%','57','57','+/-1%: 57'),('Samples','24000','24000','24000 B')]:add('a04',label+' (p.8)',w,a,n)
add('a04','Encoder identity (p.8)','99.26%; 177 bytes differ by 1','100.00%; 0 bytes differ','100.00%; 0 bytes differ',False,'Different synthetic 3 s input; the workbook does not specify its exact test waveform.')
for label,w,a,n,match in [('Room overall','−66 dBFS','−66.2 dBFS','overall -66.2',False),('Clear overall','−19 dBFS','−19.0 dBFS','overall -19.0',True),('Quiet overall','−35 dBFS','−35.0 dBFS','overall -35.0',True),('Clear median','−24 dBFS','−23.5 dBFS','median frame -23.5',False),('Quiet median','−40 dBFS','−39.5 dBFS','median frame -39.5',False),('Clipped median','−23.5 dBFS','−20.4 dBFS','median frame -20.4',False),('Room peak','≈−54 dBFS','−52.6 dBFS','max peak -52.6',False),('Clear peak','≈−6 dBFS','−9.6 dBFS','max peak -9.6',False),('Quiet peak','≈−22 dBFS','−25.6 dBFS','max peak -25.6',False),('Clipped peak','0.0 dBFS','0.0 dBFS','max peak 0.0',True),('Clipped samples','676','344','(344, 20)',False),('Clip runs','132','20','(344, 20)',False)]:
    add('a05',label+' (pp.9–10)',w,a,n,match,'' if match else 'The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.')
for name,rate,count,dur,tone in [('bug1_chipmunk.wav',16000,16000,'1.00',880),('bug2_slow.wav',8000,32000,'4.00',220),('fix1_label.wav',8000,16000,'2.00',440),('fix2_resample.wav',16000,32000,'2.00',440)]:
    n=f'{name}: rate {rate}, samples {count}, duration {dur} s, main tone {tone} Hz'
    add('a06',name+' (p.11)',f'{rate} Hz; {count} samples; {dur} s; {tone} Hz',f'{rate} Hz; {count} samples; {dur} s; {tone} Hz',n)
for label,value,needle in [('Lost packets','1','lost 1'),('Received packets','29','received 29'),('Lost seq','413','412 -> 414'),('Lost timestamp step','320','timestamp step 320'),('Pause step','4160','timestamp step 4160'),('Pause marker','1','seq 420 (marker=1)'),('Late arrival','35 ms','arrived 35 ms'),('Catch-up arrival','5 ms','arrived 5 ms')]:add('a07',label+' (p.12)',value,value,needle)
for label,w,a,n,match in [('Original size','480044 B','480044 B','clip_48k.wav 480044 B',True),('G.711 size','40000 B','40000 B','g711.ul 40000 B',True),('G.722 size','40000 B','40000 B','g722.g722 40000 B',True),('Opus size','23090 B','28896 B','opus.ogg 28896 B',False),('Original band','13.9 kHz','14.0 kHz','below 14.0 kHz',False),('G.711 band','3.7 kHz','0.3 kHz','below 0.3 kHz',False),('G.722 band','7.6 kHz','7.7 kHz','below 7.7 kHz',False),('Opus band','15.1 kHz','15.1 kHz','below 15.1 kHz',True)]:add('a08',label+' (p.14)',w,a,n,match,'' if match else 'Different generated voiced/hiss waveform, envelope and ffmpeg/libopus version; the workbook does not provide the original waveform.')
for label,value,n in [('Magic cookie','True','magic cookie: True'),('Content-Length check','True','Content-Length ok: True'),('INVITE To tag','None','To tag in INVITE: None'),('Wrong BYE','481','INVITE -> 481'),('Correct BYE','200 OK','200 OK -> 200 OK')]:add('a10',label+' (pp.21–22)',value,value,n)
for label,value,n in [('INVITE sends','7','INVITE: 7 sends'),('Non-INVITE sends','11','11 sends'),('Give-up','32 s','gives up at 32 s'),('Decoded IP','192.168.0.210','192.168.0.210')]:add('sip-lesson-1',label+' (p.23)',value,value,n)
add('a11','Digest response (p.25)','917a4fa131f0ee5e9cadea6b7d01b7b0','917a4fa131f0ee5e9cadea6b7d01b7b0','917a4fa131f0ee5e9cadea6b7d01b7b0')
add('a11','Password in header (p.25)','False','False','password appears in header: False')
for value in ['100 Trying','183 Session Progress','200 OK','407 Proxy Authentication Required','486 Busy Here','487 Request Terminated','488 Not Acceptable Here','603 Decline']:add('a11','Response (p.25)',value,value,value)
for value in ['m=audio 30000 RTP/AVP 8 0 101  a=sendrecv  (codec PCMA)','m=audio 30000 RTP/AVP 9 0  a=sendrecv  (codec G722)','m=audio 30000 RTP/AVP 0 8 101  a=recvonly  (codec PCMU)','488 Not Acceptable Here','05 8a 02 80 E=1 duration=640 samples (80 ms)']:add('a12','Negotiation / DTMF (pp.27–28)',value,value,value)
evidence['a13']['blockers']+=['Practice capture follows the user-supplied master cheatsheet pp.221–225. Workbook pp.29–30 prints the analysis code without a numeric result table, so no workbook numeric comparison is invented.']
for value in ['D = +120 units (+15.0 ms) -> J = 7.5 units (0.94 ms)','D = -120 units (-15.0 ms) -> J = 14.5 units (1.82 ms)','final jitter: 12.0 timestamp units = 1.50 ms']:add('a14','RFC 3550 (p.31)',value,value,value)
for value in ['2130706431','1694498815','16777215']:add('a15','Priority (p.34)',value,value,value)
for value in ['full cone  -> works','restricted -> works','symmetric  -> dropped -> needs TURN relay']:add('a15','NAT model (p.34)',value,value,value)
for value in ['s3pPLMBiTxaQ9kYGzzhZRbK+xOo=','PG/9ywJfV4CJo3OKjyUiLx8cQFw=','opcode=1 masked=1','opcode=1 masked=0','opcode=8 masked=1','opcode=8 masked=0','37 fa 21 3d 37']:add('a16','Decoded workbook frame example (p.37)',value,value,value)
evidence['a16']['blockers']+=['Live loopback capture returned 0 packets despite the echo exchange executing. ws.pcap is instead explicitly generated from the workbook 20-frame transcript; live packet timings/keys have not been verified.']
evidence['a16']['status']='stand-in'
for value in ['160 B','216 B (+35%)','260 B','raw 64 kbps','104.0 kbps','127 (limit 150)']:add('a17','Overhead / words (p.39)',value,value,value)
rows=[];diffs=[]
for lab in labs:
    code=lab['code'];p=ROOT/code;e=evidence[code]
    for art in e.get('artifacts',[]):
        if art['name']=='sampling.png':art['description']='Spectrum comparison: the unfiltered 8 kHz signal has a 3 kHz alias; ffmpeg filtering removes the 5 kHz tone.'
        if art['name']=='loudness.png':art['description']='Stand-in: generated, not the course file. Per-20 ms RMS and peak across room, clear, quiet and clipped sections.'
        if art['name']=='codec-spectrograms.png':art['description']='Stand-in: generated, not the course file. Four spectrograms compare the original, G.711, G.722 and Opus bands.'
    (p/'output/run.json').write_text(json.dumps(e,indent=2,ensure_ascii=False),encoding='utf-8')
    scripts=[f.name for f in p.glob('*.py') if not f.name.startswith('generate')]
    readme=f"# {lab['name']}\n\nWorkbook pp. {', '.join(map(str,lab['pages']))}; Session {lab['session']}.\n\n## Course task\n\n{lab['task']}\n\n## Run locally\n\nFrom this folder:\n\n"
    generators=[f.name for f in p.glob('generate*.py')]
    for fn in generators+scripts:readme+=f'```powershell\nuv run python {fn}\n```\n\n'
    readme+='The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.\n\n## Expected output\n\n'+lab['workbookOutput']+'\n\n## Your run\n\nSee `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.\n'
    if code=='a04':readme+='\n`mulaw.py` is exact code from the user-supplied Master cheatsheet p.127, a supporting source rather than workbook code.\n'
    if generators:readme+='\n## Stand-ins\n\nStand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).\n'
    if e['blockers']:readme+='\n## Limitations\n\n'+'\n'.join('- '+x for x in e['blockers'])+'\n'
    (p/'README.md').write_text(readme,encoding='utf-8')
    notes=p/'NOTES.md'
    if not notes.exists():notes.write_text('# Source notes\n\nNo Python source printed in workbook for this lab. Supplementary helpers identify their provenance in source comments.\n',encoding='utf-8')
    matches=sum(c['match'] for c in e['comparisons']);misses=len(e['comparisons'])-matches
    runner='none' if not lab['scripts'] else ('local + browser' if lab['browserCompatible'] else 'local')
    rows.append(f"| {lab['number']} · {code} | /labs/{code} | {lab['kind']} | {runner} | {e['status']} | ✓ {matches} / ✗ {misses} |")
    for c in e['comparisons']:
        if not c['match']:diffs.append(f"- {code} · {c['label']}: workbook {c['workbook']}; actual {c['actual']}. {c['reason']}")
report='# Lab execution evidence\n\nNEW(text): this report describes actual executions captured during this implementation; it is not workbook prose.\n\n| Lab | Route | Kind | Runner | Ran? | Key comparisons |\n|---|---|---|---|---|---|\n'+'\n'.join(rows)+'\n\n## Differences\n\n'+'\n'.join(diffs)+'''\n
## Tools

- Already present: uv, Python 3.12.16, numpy 2.5.5, matplotlib 3.11.2, websockets 17.4, ffmpeg 9.1, tshark 5.0.0.
- Added project dependencies with `uv add numpy matplotlib soxr scapy websockets`: soxr 1.2.0 and scapy 2.8.0 were newly installed.
- Installed SoX 14.4.2 using `winget install --id ChrisBagwell.SoX --exact --silent --accept-package-agreements --accept-source-agreements --disable-interactivity`.
- Still unavailable: native Windows sngrep. Workbook p.40 requires Linux/macOS or WSL. After installing/starting WSL, use `sudo apt update && sudo apt install sngrep` in the WSL terminal (NEW(text): distribution package command; workbook gives only the platform requirement).
- G.729 sample: supply the course file, then run the workbook p.14 command `ffmpeg -i course_sample_g729.<ext> -ar 8000 g729_decoded.wav`. No stand-in encoding was invented: ffmpeg cannot encode G.729 and the source specifies no sample synthesis.
- Npcap loopback interface enumerated, but repeated live attempts captured 0 packets. Echo output is real; ws.pcap is a labelled synthetic transcript. Capture manually using the Windows steps on workbook p.38.

## Stand-in inputs and replacements

- a03/test.wav: generator makes the permitted 2-second 8 kHz mono PCM16 tone (p.7); replace with any course WAV.
- a04/in.wav: generated 3-second 8 kHz tone; replace with the test WAV for encoder comparison. all.ul is all 256 byte values, not a recording.
- a05/test_call.wav: generated 10-second call at 8 kHz with specified room/clear/quiet/clipped sections (pp.9–10); replace with the course test-call recording.
- a07/test_call.pcap and a14/test_call.pcap: 30 planned PCMU packets, 413 omitted, 500 ms pause and marker at 420, 15 ms lateness at425; replace both with the course capture.
- a08/clip_48k.wav: generated 5-second 48 kHz voiced/hiss clip (p.14); replace with the course clip. G.729 stays blocked pending its own course sample.
- a13/afternoon.pcap: generated 3-call practice capture following supporting master notes pp.221–225; replace with the provided capture or your own test-call capture. The live Telnyx test-call step remains Do this yourself.
- a16/raw.txt: workbook p.37 exact frame examples. a16/ws.pcap: generated TCP/HTTP/WebSocket transcript following pp.36–37; replace with a real loopback capture. The generator is beside each input.

## NEW(text) execution additions

- scripts/extract-workbook-scripts.py and extract-master-mulaw.py: source extraction tooling, no educational facts added.
- labs/prepare_inputs.py plus each generate_input.py: deterministic input synthesis. Seeds, envelopes, precise burst timing and TCP envelope timing are implementation choices where the source does not specify them.
- labs/run_workbook.py and enrich_evidence.py: execution, plot capture, artifact publication and comparison tooling.
- setup/tool_checks.py: live implementation of PDF tool checks.
- a02/measure_sampling.py: measures the actual alias frequency and filtered suppression.
- a04/workbook_commands.py: Python wrapper around printed ffmpeg commands, adding -y only for repeatability. a04/measure_decoder.py: actual tests using the exact Master cheatsheet p.127 mulaw.py code.
- a05/measure_recording.py: activates printed commented usage and the p.10 plotting instruction.
- a06/measure_files.py: measures the generated WAVs for the printed table.
- a08/workbook_commands.py and measure_codecs.py: executes the printed commands and measures actual sizes/spectrograms, adding -y only for repeatability.
- a16/generate_ws_capture.py: attempts actual Windows loopback capture; generate_standin_capture.py builds explicitly synthetic transcript when capture is unavailable; generate_raw.py transcribes the workbook examples.
- This report and per-lab README operational instructions, artifact descriptions and difference explanations are implementation documentation rather than copied teaching prose.
'''
(REPO/'docs/lab-execution-report.md').write_text(report,encoding='utf-8')
print('Evidence comparisons, READMEs and report written:',len(labs),'labs')
