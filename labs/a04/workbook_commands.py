# NEW(text): Python wrapper for the verbatim ffmpeg commands printed on workbook p. 8.
# The workbook does not print encoder/decoder Python source; none is attributed to it.
import subprocess
for args in [
 ['ffmpeg','-i','in.wav','-c:a','pcm_mulaw','-f','mulaw','ff.ul'],
 ['ffmpeg','-f','mulaw','-ar','8000','-ac','1','-i','all.ul','-f','s16le','all.raw'],
]:
    print(' '.join(args),flush=True)
    # NEW(text): -y allows repeated runs in this isolated lab folder.
    subprocess.run([args[0],'-y',*args[1:]],check=True,stdin=subprocess.DEVNULL)
