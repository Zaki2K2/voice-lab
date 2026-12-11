# Lab execution evidence

NEW(text): this report describes actual executions captured during this implementation; it is not workbook prose.

| Lab | Route | Kind | Runner | Ran? | Key comparisons |
|---|---|---|---|---|---|
| 1 · setup | /labs/setup | setup | local | yes | ✓ 0 / ✗ 0 |
| 2 · a01 | /labs/a01 | drawing | none | blocked | ✓ 0 / ✗ 0 |
| 3 · a02 | /labs/a02 | code | local | yes | ✓ 1 / ✗ 1 |
| 4 · a03 | /labs/a03 | code | local + browser | stand-in | ✓ 7 / ✗ 0 |
| 5 · a04 | /labs/a04 | code | local | stand-in | ✓ 7 / ✗ 1 |
| 6 · a05 | /labs/a05 | code | local + browser | stand-in | ✓ 3 / ✗ 9 |
| 7 · a06 | /labs/a06 | code | local | yes | ✓ 4 / ✗ 0 |
| 8 · a07 | /labs/a07 | code | local | stand-in | ✓ 8 / ✗ 0 |
| 9 · a08 | /labs/a08 | code | local | stand-in | ✓ 4 / ✗ 4 |
| 10 · a09 | /labs/a09 | drawing | none | blocked | ✓ 0 / ✗ 0 |
| 11 · a10 | /labs/a10 | code | local + browser | yes | ✓ 5 / ✗ 0 |
| 12 · sip-lesson-1 | /labs/sip-lesson-1 | code | local + browser | yes | ✓ 4 / ✗ 0 |
| 13 · a11 | /labs/a11 | code | local + browser | yes | ✓ 10 / ✗ 0 |
| 14 · a12 | /labs/a12 | questions | local + browser | yes | ✓ 5 / ✗ 0 |
| 15 · a13 | /labs/a13 | capture | local | stand-in | ✓ 0 / ✗ 0 |
| 16 · a14 | /labs/a14 | code | local + browser | stand-in | ✓ 3 / ✗ 0 |
| 17 · a15 | /labs/a15 | questions | local + browser | yes | ✓ 6 / ✗ 0 |
| 18 · a16 | /labs/a16 | code | local + browser | stand-in | ✓ 7 / ✗ 0 |
| 19 · a17 | /labs/a17 | writing | local + browser | yes | ✓ 6 / ✗ 0 |

## Differences

- a02 · Filtered spectral suppression (p.6): workbook ~190 dB below alias; actual 188.4 dB below alias. Different ffmpeg version and PCM quantisation; the filter still removes the 5 kHz tone.
- a04 · Encoder identity (p.8): workbook 99.26%; 177 bytes differ by 1; actual 100.00%; 0 bytes differ. Different synthetic 3 s input; the workbook does not specify its exact test waveform.
- a05 · Room overall (pp.9–10): workbook −66 dBFS; actual −66.2 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Clear median (pp.9–10): workbook −24 dBFS; actual −23.5 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Quiet median (pp.9–10): workbook −40 dBFS; actual −39.5 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Clipped median (pp.9–10): workbook −23.5 dBFS; actual −20.4 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Room peak (pp.9–10): workbook ≈−54 dBFS; actual −52.6 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Clear peak (pp.9–10): workbook ≈−6 dBFS; actual −9.6 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Quiet peak (pp.9–10): workbook ≈−22 dBFS; actual −25.6 dBFS. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Clipped samples (pp.9–10): workbook 676; actual 344. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a05 · Clip runs (pp.9–10): workbook 132; actual 20. The PDF specifies section levels, but not the waveform, seed, envelope or burst timing; this labelled stand-in is a different realization. Quiet integer PCM also quantises the room level.
- a08 · Opus size (p.14): workbook 23090 B; actual 28896 B. Different generated voiced/hiss waveform, envelope and ffmpeg/libopus version; the workbook does not provide the original waveform.
- a08 · Original band (p.14): workbook 13.9 kHz; actual 14.0 kHz. Different generated voiced/hiss waveform, envelope and ffmpeg/libopus version; the workbook does not provide the original waveform.
- a08 · G.711 band (p.14): workbook 3.7 kHz; actual 0.3 kHz. Different generated voiced/hiss waveform, envelope and ffmpeg/libopus version; the workbook does not provide the original waveform.
- a08 · G.722 band (p.14): workbook 7.6 kHz; actual 7.7 kHz. Different generated voiced/hiss waveform, envelope and ffmpeg/libopus version; the workbook does not provide the original waveform.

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
