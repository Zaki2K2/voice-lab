# Codecs

Workbook pp. 14, 15; Session 15.

## Course task

Encode one clip as G.711, G.722, Opus; decode G.729; compare sizes and spectra.

## Run locally

From this folder:

```powershell
uv run python generate_input.py
```

```powershell
uv run python measure_codecs.py
```

```powershell
uv run python workbook_commands.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

File
Size
Bit rate
99.9% of
energy below
What happened
Original WAV (48
kHz, 16-bit)
480,044 B
768 kbps
13.9 kHz
—
G.711 µ-law
40,000 B
64 kbps ✔
3.7 kHz
"s"/"f" hiss almost gone
G.722
40,000 B
64 kbps ✔
7.6 kHz
Same size as G.711, twice
the band
Opus 32 kbps
23,090 B
~32 kbps +
Ogg overhead
15.1 kHz
Nearly full band at half
the bits
G.729
(course
sample)
~8 kbps
should stop
near 4 kHz
decode only in ffmpeg

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Stand-ins

Stand-in: generated, not the course file. Generators listed above are saved alongside inputs. Replace the named generated input with the corresponding course file; keep the original filename or edit the script input path. Do not run the generator again over your replacement. Exact waveform/seed choices not specified by the PDF are documented as NEW(text).

## Limitations

- G.729 course sample unavailable; workbook provides no stand-in or encoder (p.14). Supply the course sample and run the printed decode command.
