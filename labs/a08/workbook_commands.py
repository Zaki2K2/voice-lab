# NEW(text): Python wrapper for the verbatim ffmpeg commands on workbook p.14.
# G.729 command is intentionally not run: the workbook supplies no sample or encoder.
import subprocess
commands=[
 ['ffmpeg','-i','clip_48k.wav','-ar','8000','-ac','1','-c:a','pcm_mulaw','-f','mulaw','g711.ul'],
 ['ffmpeg','-i','clip_48k.wav','-ar','16000','-ac','1','-c:a','g722','-f','g722','g722.g722'],
 ['ffmpeg','-i','clip_48k.wav','-ac','1','-c:a','libopus','-b:a','32k','-application','voip','opus.ogg'],
 ['ffmpeg','-f','mulaw','-ar','8000','-ac','1','-i','g711.ul','-ar','48000','dec_g711.wav'],
 ['ffmpeg','-f','g722','-i','g722.g722','-ar','48000','dec_g722.wav'],
 ['ffmpeg','-i','opus.ogg','-ar','48000','dec_opus.wav'],
]
for args in commands:
    # NEW(text): -y allows repeated runs in this isolated lab folder.
    print(' '.join(args),flush=True);subprocess.run([args[0],'-y',*args[1:]],check=True,stdin=subprocess.DEVNULL)
