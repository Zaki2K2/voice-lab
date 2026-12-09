"""Lesson A03: PCM and frame maths."""
import os
import struct
import tempfile
import wave
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import streamlit as st

from .common import (ROOT, T, TEST_CALL, do_button, formula, head, option_slider, read_wav, run_lesson, see,
                     show, sine, slider, term, to_int16, write_wav)

TONE_L1 = ROOT / "L1" / "test_tone_440hz.wav"


def demo_path():
    """The WAV used in this lesson: your recording, else the L1 tone, else a generated tone."""
    if TEST_CALL.exists():
        return TEST_CALL, False
    if TONE_L1.exists():
        return TONE_L1, True
    tmp = Path(tempfile.gettempdir()) / "voice_lab_demo_tone.wav"  # temp file, not in samples/ or L1/
    write_wav(tmp, to_int16(sine(440, 8000, 1.0)), 8000)
    return tmp, True


def header_numbers(path):
    """The four numbers every PCM WAV header gives us."""
    with wave.open(str(path), "rb") as w:
        return w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()


def file_note(path, is_demo):
    st.caption(T(f"File used: {path.name}" + ("  (a generated tone, because you have no recording yet)" if is_demo else "  (your recording)"),
                 f"File: {path.name}" + ("  (banayi hui tone, kyunki abhi recording nahi hai)" if is_demo else "  (aap ki recording)")))


def s1():
    head(("We look at the first numbers inside a WAV file. Sound is just a long list of numbers.",
          "Hum WAV file ke andar ke pehle numbers dekhte hain. Awaaz bas numbers ki lambi list hai."),
         ("A voice agent never hears 'sound'. It receives these numbers. If you can read them, you can debug any audio problem.",
          "Voice agent ko 'awaaz' kabhi nahi milti. Use ye numbers milte hain. Agar aap inhein parh sakein to audio ki har problem pakar sakte hain."))
    term("PCM (Pulse Code Modulation) = the plain way of storing sound: one whole number per sample. Nothing is squeezed.",
         "PCM (Pulse Code Modulation) = awaaz store karne ka seedha tareeqa: har sample ke liye ek poora number. Kuch dabaya nahi jata.")
    if do_button("a03s1"):
        path, demo = demo_path()
        file_note(path, demo)
        x, rate = read_wav(path)
        start = slider(T("Start at sample number", "Kis sample number se shuru karein"), "a03_start", 0, max(0, len(x) - 20), min(len(x) // 3, max(0, len(x) - 20)))
        part = x[start:start + 20]
        st.table({T("sample number", "sample number"): list(range(start, start + len(part))), T("value", "value"): part.tolist()})
        fig, ax = plt.subplots(figsize=(8, 2.8))
        ax.stem(range(start, start + len(part)), part)
        ax.axhline(0, color="gray", lw=0.5)
        ax.set_xlabel("Sample number")
        ax.set_ylabel("Value")
        fig.tight_layout()
        show(fig)
        see(f"Each number is the height of the sound wave at one moment. Here they go from {part.min()} to {part.max()}. "
            "Positive = air pushed forward, negative = air pulled back, 0 = rest. Move the slider to a loud part and the numbers get big.",
            f"Har number ek lamhe par awaaz ki wave ki unchai hai. Yahan ye {part.min()} se {part.max()} tak jaate hain. "
            "Positive = hawa aage dhakeli, negative = hawa peechay khichi, 0 = aaram. Slider ko tez awaaz par le jayein to numbers bare ho jate hain.")


def s2():
    head(("Before the numbers, every WAV file has a header. The header holds four facts: rate, channels, width and frames.",
          "Numbers se pehle har WAV file mein header hota hai. Header mein chaar baatein hoti hain: rate, channels, width aur frames."),
         ("If one of these four is wrong, the sound plays too fast, too slow, or as noise.",
          "In chaar mein se ek bhi ghalat ho to awaaz tez, dheemi, ya shor ban kar bajti hai."))
    if do_button("a03s2"):
        path, demo = demo_path()
        file_note(path, demo)
        rate, ch, width, frames = header_numbers(path)
        c = st.columns(4)
        c[0].metric("rate", f"{rate} Hz")
        c[1].metric("channels", ch)
        c[2].metric("width", f"{width} bytes")
        c[3].metric("frames", frames)
        st.markdown(T(
            "- **rate**: samples per second (fs).\n- **channels**: 1 = mono (one microphone), 2 = stereo.\n"
            "- **width**: bytes for one sample. 1 byte = 8 bits (a bit is one 0 or 1). 2 bytes = 16 bits.\n"
            "- **frames**: how many moments are stored. One frame = one sample for every channel.",
            "- **rate**: har second ke samples (fs).\n- **channels**: 1 = mono (ek microphone), 2 = stereo.\n"
            "- **width**: ek sample ke bytes. 1 byte = 8 bits (bit matlab ek 0 ya 1). 2 bytes = 16 bits.\n"
            "- **frames**: kitne lamhe store hain. Ek frame = har channel ka ek sample."))
        see(f"Your file says: {rate} samples every second, {ch} channel(s), {width * 8} bits per sample, and {frames} frames in total. "
            "That is all we need to know how long and how big the sound is.",
            f"Aap ki file kehti hai: har second {rate} samples, {ch} channel, har sample {width * 8} bits, aur kul {frames} frames. "
            "Itna jaanna kaafi hai ke awaaz kitni lambi aur kitni bari hai.")


def s3():
    head(("We calculate three things from the four header numbers, one formula at a time: duration, bytes in 20 ms, and data size.",
          "Hum chaar header numbers se teen cheezein nikalte hain, ek ek formula karke: duration, 20 ms ke bytes, aur data size."),
         ("A voice call sends audio in small pieces of 20 ms. Knowing the bytes per piece lets you size buffers and network packets.",
          "Voice call awaaz ko 20 ms ke chhote tukron mein bhejti hai. Har tukre ke bytes pata hon to buffer aur network packets ka size tay hota hai."))
    term("Frame (in a voice call) = one 20 ms piece of audio. ms = millisecond = 1/1000 of a second.",
         "Frame (voice call mein) = awaaz ka 20 ms ka ek tukra. ms = millisecond = second ka 1/1000.")
    path, demo = demo_path()
    file_note(path, demo)
    rate, ch, width, frames = header_numbers(path)
    n = st.session_state.get("a03_formulas", 0)
    if st.button(T("Show the next formula", "Agla formula dikhayein"), key="a03_next_formula", disabled=n >= 4):
        st.session_state["a03_formulas"] = n = n + 1
    samples_20 = int(rate * 0.02)
    items = [
        (f"duration = frames / rate = {frames} / {rate} = {frames / rate:.3f} s",
         "Duration is how long the sound lasts. We divide the number of moments by moments per second.",
         "Duration awaaz kitni der chalti hai. Hum lamhon ki tadad ko har second ke lamhon se taqseem karte hain."),
        (f"samples in 20 ms = rate x 0.02 = {rate} x 0.02 = {samples_20} samples",
         f"In 20 ms (0.02 s) we get {samples_20} samples per channel.",
         f"20 ms (0.02 s) mein har channel ke {samples_20} samples aate hain."),
        (f"bytes in 20 ms = samples x channels x width = {samples_20} x {ch} x {width} = {samples_20 * ch * width} bytes",
         f"Every sample takes {width} byte(s) and we have {ch} channel(s). So one 20 ms frame is {samples_20 * ch * width} bytes.",
         f"Har sample {width} byte leta hai aur {ch} channel hain. To 20 ms ka ek frame {samples_20 * ch * width} bytes ka hai."),
        (f"data size = frames x channels x width = {frames} x {ch} x {width} = {frames * ch * width} bytes",
         "The size of all the sound numbers together, without the header.",
         "Sari awaaz ke numbers ka kul size, header ke baghair."),
    ]
    for line, en, ur in items[:n]:
        formula(line)
        see(en, ur)
    if n == 0:
        st.info(T("Press the button to see the first formula.", "Pehla formula dekhne ke liye button dabayein."))


def s4():
    head(("We compare the data size from the formula with the real size of the file on disk. The difference is the header.",
          "Hum formula se nikle data size ko disk par file ke asli size se milate hain. Jo farq hai wo header hai."),
         ("Tools that cut or send audio must skip the header exactly. If you count it wrong, you play the header as a click noise.",
          "Jo tools audio kaat'te ya bhejte hain unhein header bilkul theek skip karna hota hai. Ghalat ginti ho to header 'click' ki awaaz ban kar bajta hai."))
    if do_button("a03s4"):
        path, demo = demo_path()
        file_note(path, demo)
        rate, ch, width, frames = header_numbers(path)
        data_size = frames * ch * width
        file_size = os.path.getsize(path)
        header = file_size - data_size
        formula(f"file size  = {file_size} bytes (from disk)\ndata size  = {data_size} bytes (from the formula)\n"
                f"header     = {file_size} - {data_size} = {header} bytes")
        if header == 44:
            st.success(T("The header is exactly 44 bytes: a standard WAV file.", "Header theek 44 bytes ka hai: standard WAV file."))
        else:
            st.warning(T(f"The header is {header} bytes, not 44. The file has extra chunks (like a LIST chunk with the name of the program that wrote it).",
                         f"Header {header} bytes ka hai, 44 nahi. File mein extra chunks hain (jaise LIST chunk jis mein likhne wale program ka naam hota hai)."))
        st.markdown("##### " + T("The chunks inside the file", "File ke andar ke chunks"))
        raw = path.read_bytes()
        rows, pos = [], 12
        while pos + 8 <= len(raw):
            cid, size = struct.unpack("<4sI", raw[pos:pos + 8])
            rows.append({"chunk": cid.decode("ascii", "replace"), "size (bytes)": size, "starts at byte": pos})
            if cid == b"data":
                break
            pos += 8 + size + (size % 2)
        st.table([{"chunk": "RIFF + WAVE", "size (bytes)": 12, "starts at byte": 0}] + rows)
        st.caption(T("RIFF/WAVE = the 12-byte start that says 'this is a WAV'. fmt = the four numbers. data = the sound numbers.",
                     "RIFF/WAVE = shuru ke 12 bytes jo kehte hain 'ye WAV hai'. fmt = wo chaar numbers. data = awaaz ke numbers."))
        see("A standard file is: 12 bytes (RIFF/WAVE) + 24 bytes (fmt chunk) + 8 bytes (data chunk label and size) = 44 bytes. "
            "After that, only sound numbers follow. Files made by ffmpeg often add a LIST chunk, which makes the header longer.",
            "Standard file: 12 bytes (RIFF/WAVE) + 24 bytes (fmt chunk) + 8 bytes (data chunk ka label aur size) = 44 bytes. "
            "Uske baad sirf awaaz ke numbers aate hain. ffmpeg ki banayi files mein aksar LIST chunk hota hai jo header lamba kar deta hai.")


def s5():
    head(("Now you change the rate, channels and bit depth and watch the bytes per 20 ms change.",
          "Ab aap rate, channels aur bit depth badal kar dekhte hain ke 20 ms ke bytes kaise badalte hain."),
         ("Phone audio (8000 Hz, mono, 16-bit) is tiny. CD-quality stereo is 11 times bigger. Bigger means more network use and more cost.",
          "Phone audio (8000 Hz, mono, 16-bit) bohat chhota hai. CD quality stereo 11 guna bara hai. Bara matlab zyada network aur zyada kharcha."),
         ("Bit depth = how many steps on a ruler. 8 bits = 256 steps, 16 bits = 65,536 steps. More steps = finer measuring.",
          "Bit depth = ruler par kitne nishan. 8 bits = 256 nishan, 16 bits = 65,536 nishan. Zyada nishan = behtar naap."))
    if do_button("a03s5"):
        rate = option_slider("Sample rate (Hz)", "a03_rate", [8000, 16000, 24000, 44100, 48000], 8000)
        ch = option_slider("Channels", "a03_ch", [1, 2], 1)
        bits = option_slider("Bit depth (bits per sample)", "a03_bits", [8, 16, 24, 32], 16)
        samples = int(rate * 0.02)
        width = bits // 8
        size = samples * ch * width
        formula(f"samples in 20 ms = {rate} x 0.02 = {samples}\nbytes in 20 ms   = {samples} x {ch} x {width} = {size} bytes\n"
                f"bytes per second = {size} x 50 = {size * 50} bytes  ({size * 50 * 8 / 1000:.0f} kbit/s)")
        levels = 2 ** bits
        formula(f"levels = 2^{bits} = {levels:,}  (from {-levels // 2:,} to {levels // 2 - 1:,})")
        phone = int(8000 * 0.02) * 1 * 2
        see(f"One 20 ms frame is {size} bytes. The phone case (8000 Hz, mono, 16-bit) is {phone} bytes, so yours is {size / phone:.1f} times the phone size. "
            f"A bit is one 0 or 1; with {bits} bits each sample can be one of {levels:,} values.",
            f"20 ms ka ek frame {size} bytes ka hai. Phone wali surat (8000 Hz, mono, 16-bit) {phone} bytes ki hai, to aap ka phone se {size / phone:.1f} guna bara hai. "
            f"Bit matlab ek 0 ya 1; {bits} bits se har sample {levels:,} qeematon mein se ek ho sakta hai.")


STEPS = [
    (("Sound is a list of numbers", "Awaaz numbers ki list hai"), s1),
    (("The WAV header", "WAV ka header"), s2),
    (("Duration, bytes per 20 ms, data size", "Duration, 20 ms ke bytes, data size"), s3),
    (("Compare with the real file size", "Asli file size se milayein"), s4),
    (("Play with rate, channels and bits", "Rate, channels aur bits ke saath khelein"), s5),
]

REMEMBER = [
    ("fs = sample rate (samples per second).", "fs = sample rate (har second ke samples)."),
    ("N = number of samples (frames). duration = N / fs.", "N = samples (frames) ki tadad. duration = N / fs."),
    ("bytes per frame = samples × channels × width (bytes).", "bytes per frame = samples × channels × width (bytes)."),
    ("Phone audio: 8000 Hz, mono, 16-bit → 320 bytes every 20 ms.", "Phone audio: 8000 Hz, mono, 16-bit → har 20 ms mein 320 bytes."),
    ("A standard WAV header is 44 bytes; file size = data size + 44.", "Standard WAV header 44 bytes ka hota hai; file size = data size + 44."),
]

QUIZ = [
    (("A WAV has 16000 frames at 8000 Hz. How long is it?", "Ek WAV mein 8000 Hz par 16000 frames hain. Wo kitni lambi hai?"),
     [("2 seconds", "2 seconds"), ("0.5 seconds", "0.5 seconds"), ("16 seconds", "16 seconds")], 0,
     ("duration = frames / rate = 16000 / 8000 = 2 s.", "duration = frames / rate = 16000 / 8000 = 2 s.")),
    (("How many bytes are in 20 ms of 8000 Hz, mono, 16-bit audio?", "8000 Hz, mono, 16-bit audio ke 20 ms mein kitne bytes hote hain?"),
     [("160", "160"), ("320", "320"), ("640", "640")], 1,
     ("8000 × 0.02 = 160 samples, and each sample is 2 bytes, so 160 × 2 = 320 bytes.",
      "8000 × 0.02 = 160 samples, aur har sample 2 bytes ka hai, to 160 × 2 = 320 bytes.")),
    (("The file is 32044 bytes and the sound data is 32000 bytes. How big is the header?", "File 32044 bytes ki hai aur awaaz ka data 32000 bytes ka. Header kitna bara hai?"),
     [("32000 bytes", "32000 bytes"), ("44 bytes", "44 bytes"), ("0 bytes", "0 bytes")], 1,
     ("header = file size − data size = 32044 − 32000 = 44 bytes.", "header = file size − data size = 32044 − 32000 = 44 bytes.")),
]

EXPLAIN = [
    ("file:", "Which file was read.", "Kaun si file parhi gayi."),
    ("rate=", "The four header numbers: samples per second, channels, bytes per sample, number of frames.",
     "Chaar header numbers: har second ke samples, channels, har sample ke bytes, frames ki tadad."),
    ("duration", "How many seconds the sound lasts (frames / rate).", "Awaaz kitne second chalti hai (frames / rate)."),
    ("per 20 ms", "Bytes (and samples) in one 20 ms voice frame.", "20 ms ke ek voice frame ke bytes (aur samples)."),
    ("data size", "Size of the sound numbers only, from the formula.", "Sirf awaaz ke numbers ka size, formula se."),
    ("file size", "Real size on disk, and the header = file size − data size. 44 means a standard WAV.",
     "Disk par asli size, aur header = file size − data size. 44 matlab standard WAV."),
    ("16-bit", "How many different values one 16-bit sample can have, and the lowest and highest value.",
     "16-bit ka ek sample kitni alag qeematein le sakta hai, aur sab se chhoti aur sab se bari qeemat."),
    ("8-bit", "The same for 8-bit samples.", "Yehi 8-bit samples ke liye."),
]


def page():
    run_lesson("A03", ("A03 PCM and frame maths", "A03 PCM aur frame ka hisaab"), STEPS, REMEMBER, QUIZ, EXPLAIN)
