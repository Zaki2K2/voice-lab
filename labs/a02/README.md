# Sampling and Nyquist

Workbook pp. 5, 6; Session 9.

## Course task

5 kHz tone at 48 kHz → 8 kHz two ways; find the 3 kHz alias in only one.

## Run locally

From this folder:

```powershell
uv run python measure_sampling.py
```

```powershell
uv run python sampling_lab.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Method
Strongest
frequency
Result
Keep every 6th sample (no
filter)
3,000 Hz
Full-strength alias — same loudness as the
original tone
ffmpeg filtered resampler
none
Essentially silence: the 5 kHz tone was removed
before downsampling (~190 dB below the
alias); only a tiny click at the very first samples

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.
