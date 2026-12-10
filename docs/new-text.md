# NEW(text): items the owner should review

## NEW(text): plot descriptions

Every plot has a one-line visible caption (`<figcaption>`) that is also its accessible description (`role="img"` + `aria-describedby`). Each one is a mechanical summary built only from the plot's own axis labels, series labels, step title and the existing "What you see" wording. Axis and series labels are kept in English (as drawn on the plot) in both languages. Please review the Roman Urdu. `{x}` = a value that changes with the slider.

Plot colours changed to a colour-blind-safe blue + orange + grey palette; lines also differ by style (solid / dashed / dotted) and points by shape (circle / square / triangle). The descriptions name those styles.

### A02
| Step | EN | UR |
|---|---|---|
| 1 What is a sample? | Plot of "Height" against "Time (s)". Blue solid line: real wave. Orange circles: samples (dots), {fs} in 1 second. | Plot: "Height" aur "Time (s)". Neeli solid line: real wave. Narangi circle: samples (dots), 1 second mein {fs}. |
| 2 Nyquist: the speed limit | Plot against "Time (s)". Blue solid line: real tone {f} Hz. Orange circles: samples. [only when f is above the limit:] Grey dashed line: fake tone {alias} Hz. | Plot: "Time (s)". Neeli solid line: real tone {f} Hz. Narangi circle: samples. [same condition:] Grey dashed line: fake tone {alias} Hz. |
| 3 Make and play a 5000 Hz tone (time plot) | Plot of "Sample value" against "Time (ms)". Blue solid line with circle markers: the 5000 Hz tone over 1 millisecond. | Plot: "Sample value" aur "Time (ms)". Neeli solid line, circle markers ke saath: 1 millisecond mein 5000 Hz ki tone. |
| 3 (spectrum) | Spectrum of the original: "Level (dB)" against "Frequency (Hz)", 0 to 24000 Hz. Grey dashed vertical line: 5000 Hz. | Spectrum of the original: "Level (dB)" aur "Frequency (Hz)", 0 se 24000 Hz. Grey dashed khari line: 5000 Hz. |
| 4 Keep every N-th sample (naive) | Naive spectrum (fs = {rate} Hz): "Level (dB)" against "Frequency (Hz)". Dashed vertical lines: {mark labels, e.g. "5000 (original); alias 3000 Hz"}. | Naive spectrum (fs = {rate} Hz): "Level (dB)" aur "Frequency (Hz)". Dashed khari lines: {mark labels}. |
| 5 The filtered way | Filtered spectrum (fs = 8000 Hz): "Level (dB)" against "Frequency (Hz)". Orange dashed vertical line: 3000 Hz. | Filtered spectrum (fs = 8000 Hz): "Level (dB)" aur "Frequency (Hz)". Narangi dashed khari line: 3000 Hz. |
| 6 Side by side (left) | naive x[::6] spectrum: "Level (dB)" against "Frequency (Hz)". Orange dashed vertical line: alias at 3000 Hz. | naive x[::6] spectrum: "Level (dB)" aur "Frequency (Hz)". Narangi dashed khari line: alias, 3000 Hz par. |
| 6 (right) | Filtered, then every 6th, spectrum: "Level (dB)" against "Frequency (Hz)". Orange dashed vertical line: alias? at 3000 Hz. | Filtered, then every 6th, spectrum: "Level (dB)" aur "Frequency (Hz)". Narangi dashed khari line: alias?, 3000 Hz par. |

### A03
| Step | EN | UR |
|---|---|---|
| 1 | Plot of "Value" against "Sample number": stems with circle markers, one per number in the table, from {min} to {max}. | Plot: "Value" aur "Sample number": circle markers wali khari lakeerein, table ke har number ke liye, {min} se {max} tak. |

### A04
| Step | EN | UR |
|---|---|---|
| 2 | Plot of "Code (-1 to 1)" against "Input sample (-1 to 1)". Grey dashed line: straight line (plain). Orange solid line: mu-law, mu = {mu}. | Plot: "Code (-1 to 1)" aur "Input sample (-1 to 1)". Grey dashed line: straight line (plain). Narangi solid line: mu-law, mu = {mu}. |
| 5 | Plot of "Decoded 16-bit value" against "Byte value (0-255)". Thick pale blue solid line: G.711 reference. Orange dashed line: ours. | Plot: "Decoded 16-bit value" aur "Byte value (0-255)". Moti halki neeli solid line: G.711 reference. Narangi dashed line: ours. |
| 6 | Plot against "Sample number". Blue solid line: original. Orange dashed line: round trip. | Plot: "Sample number". Neeli solid line: original. Narangi dashed line: round trip. |

### A05
| Step | EN | UR |
|---|---|---|
| 1 | Plot of "Height (max = 1)" against "Time (ms)". Blue solid line: the wave, amplitude {a}. Orange dotted lines: the maximum (1.0). | Plot: "Height (max = 1)" aur "Time (ms)". Neeli solid line: wave, amplitude {a}. Narangi dotted lines: maximum (1.0). |
| 2 (top) | Whole recording against "Time (s)": blue solid line. Orange bar: your frame, a 20 ms slice. | Whole recording aur "Time (s)": neeli solid line. Narangi patti: aap ka frame, 20 ms ka ek tukra. |
| 2 (bottom) | Frame {i} ({flen} samples) against "Sample inside the frame": blue solid line with circle markers. | Frame {i} ({flen} samples) aur "Sample inside the frame": neeli solid line, circle markers ke saath. |
| 3 | Plot of "dBFS" against "Time (s)". Blue solid line: loudness of each 20 ms frame. Orange dashed line: threshold {th} dBFS. Grey shaded area: where the line is above the threshold ('speech'). | Plot: "dBFS" aur "Time (s)". Neeli solid line: har 20 ms frame ki loudness. Narangi dashed line: threshold {th} dBFS. Grey shaded hissa: jahan line threshold se upar hai ('speech'). |
| 4 | Plot of "Sample value" against "Time (ms)". Blue solid line with circle markers: the wave. Orange dotted lines: the limits of the 16-bit ruler (32767 and -32768). | Plot: "Sample value" aur "Time (ms)". Neeli solid line, circle markers ke saath: wave. Narangi dotted lines: 16-bit ruler ki hadden (32767 aur -32768). |
| 5 | Plot of "dBFS" against "Time (s)". Blue solid line: loudness of each 20 ms frame. Grey dotted line: noise floor {floor}. Orange dashed line: threshold {th}. Grey shaded area: frames above the threshold ('speech'). | Plot: "dBFS" aur "Time (s)". Neeli solid line: har 20 ms frame ki loudness. Grey dotted line: noise floor {floor}. Narangi dashed line: threshold {th}. Grey shaded hissa: threshold se upar ke frames ('speech'). |

### A06
| Step | EN | UR |
|---|---|---|
| 5 | Bar chart of "Duration (s)" for each "Label (Hz)": 4000, 8000, 16000, 24000, 48000. Orange outlined bar: {label}. | Bar chart: "Duration (s)" har "Label (Hz)" ke liye: 4000, 8000, 16000, 24000, 48000. Narangi outline wali bar: {label}. |

### A01
No plots.

### Course companion (outside A01-A06)
| Where | EN | UR |
|---|---|---|
| dBFS meter (`features/course/DbfsMeter.tsx`) | dBFS (RMS) against Amplitude (% of the maximum), 1 to 100: a blue solid line. Orange dashed vertical line at {pct}%: {db} dBFS. Grey dashed horizontal lines: the key numbers. | dBFS (RMS) aur Amplitude (maximum ka %), 1 se 100: neeli solid line. {pct}% par narangi dashed khari line: {db} dBFS. Grey dashed ufuqi lines: key numbers. |

## NEW(text): navigation strings

| Where | EN | UR |
|---|---|---|
| Visible text above each step | Step {n} of {N} · {step title} | Qadam {n} / {N} · {step title} |
| Step dot label and tooltip | Step {n}: {step title} | Qadam {n}: {step title} |
| Top Back / Next buttons | Back / Next (existing strings reused) | Peechay / Aagay (existing strings reused) |
| SlowAction (component only, not used by any step yet) | Running… / Run again / Done in {ms} ms | Chal raha hai… / Dobara chalayein / Mukammal, waqt {ms} ms |

## NEW(text): phase 1 iteration 2 (accessibility and tooltips)

| Where | EN | UR |
|---|---|---|
| Back button tooltip | Previous step (←) | Pichla qadam (←) |
| Next button tooltip | Next step (→) | Agla qadam (→) |
| Step dot accessible name, visited step that is not the current one | Step {n}: {step title} (done) | Qadam {n}: {step title} (mukammal) |
| Plot accessible name (`components/Plot.tsx`, line plot), fallback when it has no title or labels | plot | plot |
| Plot accessible name, axis words | x axis: {label}, from {a} to {b} / y axis: {label}, from {a} to {b} | x axis (ufuqi): {label}, {a} se {b} tak / y axis (khari): {label}, {a} se {b} tak |
| Bar chart accessible name | y axis: / x axis: / (highlighted) | y axis (khari): / x axis (ufuqi): / (numayan) |
