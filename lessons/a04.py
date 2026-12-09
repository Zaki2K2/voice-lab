"""Lesson A04: mu-law."""
import tempfile
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import streamlit as st

from .common import (T, VOICE_8K, demo_8k, do_button, formula, head, load_recording, play, read_wav, run_ffmpeg,
                     run_lesson, see, show, slider, term)


# The same G.711 mu-law functions as in L4/a04_mulaw.py (copied here, the lab script is not changed)
def mulaw_encode(x):
    """int16 array -> uint8 mu-law bytes."""
    x = np.asarray(x, dtype=np.int32)
    sign = (x < 0).astype(np.int32)
    m = np.minimum(np.abs(x), 32635) + 132
    exponent = np.floor(np.log2(m)).astype(np.int32) - 7
    mantissa = (m >> (exponent + 3)) & 0x0F
    return (~(sign << 7 | exponent << 4 | mantissa) & 0xFF).astype(np.uint8)


def mulaw_decode(b):
    """uint8 mu-law bytes -> int16 array."""
    b = ~np.asarray(b, dtype=np.int32) & 0xFF
    exponent = (b >> 4) & 7
    mantissa = b & 0x0F
    x = (((mantissa << 3) + 132) << exponent) - 132
    return np.where(b & 0x80, -x, x).astype(np.int16)


@st.cache_data
def ffmpeg_decode_all():
    """Decode the 256 possible bytes with ffmpeg (in a temp folder)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, dst = Path(tmp) / "all.ulaw", Path(tmp) / "dec.raw"
        np.arange(256, dtype=np.uint8).tofile(src)
        run_ffmpeg(["-f", "mulaw", "-ar", "8000", "-ac", "1", "-i", src, "-f", "s16le", dst])
        return np.fromfile(dst, dtype="<i2")


def s1():
    head(("We compare 16-bit audio with 8-bit audio. Phones squeeze each sample from 16 bits to 8 bits, so the call is half the size.",
          "Hum 16-bit audio ko 8-bit audio se milate hain. Phone har sample ko 16 bits se 8 bits mein dabata hai, is liye call aadhe size ki ho jati hai."),
         ("Every phone call goes through a network that charges for data. Half the bits means half the load on the line.",
          "Har phone call ek network se guzarti hai jo data ka kharcha leta hai. Aadhe bits matlab line par aadha bojh."),
         ("Bit depth is like a ruler. 16 bits = a ruler with 65,536 marks. 8 bits = a ruler with only 256 marks. A byte is 8 bits.",
          "Bit depth ek ruler ki tarah hai. 16 bits = 65,536 nishan wala ruler. 8 bits = sirf 256 nishan wala ruler. Ek byte 8 bits ka hota hai."))
    if do_button("a04s1"):
        sec = slider(T("Length of the call (seconds)", "Call ki lambai (seconds)"), "a04_sec", 1, 600, 60)
        b16, b8 = 8000 * sec * 2, 8000 * sec
        c1, c2 = st.columns(2)
        c1.metric("16-bit PCM", f"{b16:,} bytes", f"{8000 * 16 / 1000:.0f} kbit/s", delta_color="off")
        c2.metric("8-bit mu-law", f"{b8:,} bytes", f"{8000 * 8 / 1000:.0f} kbit/s", delta_color="off")
        formula(f"16-bit: 8000 samples/s x {sec} s x 2 bytes = {b16:,} bytes\n 8-bit: 8000 samples/s x {sec} s x 1 byte  = {b8:,} bytes\n"
                f"rulers: 2^16 = {2 ** 16:,} marks    2^8 = {2 ** 8} marks")
        see(f"For a {sec} second call, 8-bit uses {b8:,} bytes and 16-bit uses {b16:,}: exactly half. "
            "But a plain 8-bit ruler would sound very rough. mu-law is a clever 8-bit ruler (next step). kbit/s = thousand bits per second.",
            f"{sec} second ki call ke liye 8-bit {b8:,} bytes leta hai aur 16-bit {b16:,}: bilkul aadha. "
            "Lekin seedha 8-bit ruler bohat kharab sunayi dega. mu-law ek hoshiyar 8-bit ruler hai (agla qadam). kbit/s = har second ke hazaar bits.")


def s2():
    head(("We draw the mu-law curve and compare it with a straight line. The curve shows how a sample value is turned into a code.",
          "Hum mu-law ka curve banate hain aur seedhi line se milate hain. Curve dikhata hai ke sample ki qeemat ko code mein kaise badla jata hai."),
         ("Speech has many quiet parts and few very loud parts. mu-law gives the quiet parts finer steps, so they stay clear even with only 8 bits.",
          "Bolne mein bohat se halke hisse hote hain aur kam bohat tez hisse. mu-law halke hisson ko chhote nishan deta hai, is liye sirf 8 bits mein bhi wo saaf rehte hain."),
         ("mu-law is a ruler with small steps for quiet sounds and big steps for loud sounds. Like a ruler that is very fine near 0.",
          "mu-law aisa ruler hai jis mein halki awaazon ke liye chhote nishan aur tez awaazon ke liye bare nishan hain. Jaise ruler jo 0 ke paas bohat bareek ho."))
    term("mu (µ) = a number that sets how strongly the curve bends. The telephone standard G.711 uses µ = 255.",
         "mu (µ) = ek number jo tay karta hai curve kitna jhukta hai. Telephone standard G.711 µ = 255 use karta hai.")
    if do_button("a04s2"):
        mu = slider("µ (mu)", "a04_mu", 1, 1000, 255)
        x = np.linspace(-1, 1, 1000)
        y = np.sign(x) * np.log1p(mu * np.abs(x)) / np.log1p(mu)
        fig, ax = plt.subplots(figsize=(6, 4))
        ax.plot(x, x, "--", color="gray", label="straight line (plain)")
        ax.plot(x, y, color="tab:red", label=f"mu-law, mu = {mu}")
        ax.set_xlabel("Input sample (-1 to 1)")
        ax.set_ylabel("Code (-1 to 1)")
        ax.legend()
        ax.grid(alpha=0.3)
        fig.tight_layout()
        show(fig)
        q = 0.01
        fq = np.log1p(mu * q) / np.log1p(mu)
        formula(f"F(x) = sign(x) x ln(1 + mu x |x|) / ln(1 + mu)\nF(0.01) = ln(1 + {mu} x 0.01) / ln(1 + {mu}) = {fq:.3f}")
        see(f"Look near 0: the red curve climbs steeply, much faster than the grey line. A very quiet sound of 0.01 (1% of full) lands at {fq:.2f} of the code range, "
            "so quiet sounds get many steps. At the far ends the curve is flat, so loud sounds get few steps. Slide µ up: the bend gets stronger. µ = 1 is almost a straight line.",
            f"0 ke paas dekhein: laal curve seedhi line se bohat tezi se uthta hai. 0.01 (poori awaaz ka 1%) ki bohat halki awaaz code range ka {fq:.2f} hissa le leti hai, "
            "yani halki awaazon ko bohat nishan milte hain. Dono siron par curve sapaat hai, yani tez awaazon ko kam nishan. µ barhayein: curve zyada jhukta hai. µ = 1 lagbhag seedhi line hai.")


def s3():
    head(("We encode ONE sample with the real G.711 steps. Choose a sample value, and see its sign, exponent and mantissa as bits, then the final byte.",
          "Hum ek SAMPLE ko asli G.711 qadmon se encode karte hain. Sample ki qeemat chunein, aur us ka sign, exponent aur mantissa bits mein dekhein, phir aakhri byte."),
         ("This is exactly what a phone does 8000 times every second. Once you can do one sample by hand, you understand the whole codec.",
          "Phone ye kaam har second 8000 baar karta hai. Ek sample haath se kar lein to poora codec samajh aa jata hai."))
    term("Sign = is the value positive or negative (1 bit). Exponent = which 'size band' (3 bits, 0 to 7). Mantissa = the position inside the band (4 bits, 0 to 15).",
         "Sign = qeemat positive hai ya negative (1 bit). Exponent = kaun sa 'size band' (3 bits, 0 se 7). Mantissa = band ke andar jagah (4 bits, 0 se 15).")
    if do_button("a04s3"):
        v = slider(T("Sample value (16-bit)", "Sample ki qeemat (16-bit)"), "a04_sample", -32768, 32767, 1000, 1)
        sign = 1 if v < 0 else 0
        mag = min(abs(v), 32635)
        m = mag + 132
        exponent = int(np.floor(np.log2(m))) - 7
        mantissa = (m >> (exponent + 3)) & 0x0F
        raw = sign << 7 | exponent << 4 | mantissa
        byte = (~raw) & 0xFF
        assert byte == int(mulaw_encode([v])[0])
        formula(f"1. sign      = {sign}   ({'negative' if sign else 'positive or zero'})\n"
                f"2. magnitude = min(|{v}|, 32635) = {mag}\n"
                f"3. add bias  = {mag} + 132 = {m}\n"
                f"4. exponent  = floor(log2({m})) - 7 = {exponent}   -> {exponent:03b}\n"
                f"5. mantissa  = ({m} >> {exponent + 3}) & 15 = {mantissa}   -> {mantissa:04b}\n"
                f"6. join      = sign {sign} | exponent {exponent:03b} | mantissa {mantissa:04b} = {raw:08b}\n"
                f"7. flip all bits (G.711 rule) = {byte:08b} = {byte}")
        c = st.columns(3)
        c[0].metric("sign (1 bit)", f"{sign}")
        c[1].metric("exponent (3 bits)", f"{exponent:03b}")
        c[2].metric("mantissa (4 bits)", f"{mantissa:04b}")
        see(f"Your 16-bit sample {v} became ONE byte: {byte} (bits {byte:08b}). The exponent {exponent} says how big the number is, "
            "and the mantissa says where inside that size band it sits. Try v = 100, then 10000: the exponent grows with loudness. "
            "(132 is a fixed 'bias' number that the standard adds so that small values fit.)",
            f"Aap ka 16-bit sample {v} EK byte ban gaya: {byte} (bits {byte:08b}). Exponent {exponent} batata hai number kitna bara hai, "
            "aur mantissa batata hai us size band ke andar wo kahan hai. v = 100 phir 10000 try karein: awaaz tez hone par exponent barhta hai. "
            "(132 ek tay 'bias' number hai jo standard isliye jodta hai ke chhoti qeematein fit ho jayein.)")


def s4():
    head(("We decode that same byte back to a 16-bit value and look at the small error.",
          "Hum usi byte ko wapas 16-bit qeemat mein decode karte hain aur chhota sa error dekhte hain."),
         ("mu-law throws away some detail. The error is small for quiet sounds and bigger for loud ones, where our ears do not notice it.",
          "mu-law kuch tafseel phenk deta hai. Halki awaaz mein error chhota hota hai aur tez awaaz mein bara, jahan hamare kaan use nahi pakarte."))
    if do_button("a04s4"):
        v = st.session_state.get("v_a04_sample", 1000)
        st.write(T(f"We use the sample from the last step: **{v}**. (Go Back to change it.)",
                   f"Hum pichle qadam wala sample use kar rahe hain: **{v}**. (Badalne ke liye Back dabayein.)"))
        byte = int(mulaw_encode([v])[0])
        b = ~byte & 0xFF
        exponent, mantissa, neg = (b >> 4) & 7, b & 15, bool(b & 0x80)
        x = (((mantissa << 3) + 132) << exponent) - 132
        out = -x if neg else x
        assert out == int(mulaw_decode([byte])[0])
        err = v - out
        formula(f"1. flip the bits back: {byte:08b} -> {b:08b}\n"
                f"2. sign = {int(neg)}, exponent = {exponent}, mantissa = {mantissa}\n"
                f"3. value = ((({mantissa} << 3) + 132) << {exponent}) - 132 = {x}\n"
                f"4. apply the sign: {out}\n"
                f"error = original - decoded = {v} - ({out}) = {err}")
        pct = 100 * abs(err) / max(abs(v), 1)
        see(f"We put in {v} and got back {out}. The error is {err}, which is {pct:.1f}% of the sample. "
            "It is small because the ruler is fine here. Try a big sample such as 20000 in the last step: the error is bigger in number but still small in percent.",
            f"Humne {v} diya aur {out} wapas mila. Error {err} hai, jo sample ka {pct:.1f}% hai. "
            "Ye chhota is liye hai ke yahan ruler bareek hai. Pichle qadam mein 20000 jaisa bara sample try karein: error number mein bara hota hai lekin fisad mein phir bhi chhota.")


def s5():
    head(("We decode all 256 possible bytes (0 to 255) with our decoder and with ffmpeg, and count how many match.",
          "Hum 256 mumkin bytes (0 se 255) ko apne decoder se bhi aur ffmpeg se bhi decode karte hain, aur ginte hain kitne mel khate hain."),
         ("ffmpeg is trusted software used all over the world. If we match it on every byte, our codec is correct and can be trusted in a real agent.",
          "ffmpeg duniya bhar mein bharosemand software hai. Agar hum har byte par us se mel khayein to hamara codec durust hai aur asli agent mein istemal ho sakta hai."))
    if do_button("a04s5"):
        ours = mulaw_decode(np.arange(256))
        theirs = ffmpeg_decode_all()
        match = int(np.sum(ours == theirs))
        formula(f"matches = {match} / 256")
        if match == 256:
            st.success(T("All 256 bytes match. Our decoder is correct.", "Sab 256 bytes mel khate hain. Hamara decoder durust hai."))
        else:
            st.error(T(f"Only {match} match.", f"Sirf {match} mel khate hain."))
        fig, ax = plt.subplots(figsize=(7, 3))
        ax.plot(np.arange(256), theirs, label="ffmpeg", lw=3, alpha=0.5)
        ax.plot(np.arange(256), ours, "--", label="ours")
        ax.set_xlabel("Byte value (0-255)")
        ax.set_ylabel("Decoded 16-bit value")
        ax.legend()
        fig.tight_layout()
        show(fig)
        see("The two lines lie exactly on top of each other: ffmpeg (thick, pale) is hidden behind ours (dashed). "
            "The picture is a jump at byte 128: bytes 0-127 are negative sounds, 128-255 are positive. The line is also steep at the ends: loud values are far apart (big steps).",
            "Dono lines bilkul ek doosre par hain: ffmpeg (moti, halki) hamari (dashed) ke peechay chhup gayi hai. "
            "Byte 128 par chhalang hai: bytes 0-127 manfi awaazen hain, 128-255 musbat. Siron par line seedhi khari hai: tez qeematon ke darmiyan farq bara hota hai (bare nishan).")


def s6():
    head(("We encode a sound to mu-law bytes and decode it back (a 'round trip'). Then we listen to both, the original and the round trip.",
          "Hum awaaz ko mu-law bytes mein encode karke wapas decode karte hain (ek 'round trip'). Phir dono ko sunte hain, asli aur round trip."),
         ("This is what a caller really hears after the phone network: the sound after 8 bits. If it sounds fine, the codec does its job.",
          "Phone network ke baad caller asal mein yehi sunta hai: 8 bits ke baad ki awaaz. Agar theek lagti hai to codec apna kaam kar raha hai."))
    if VOICE_8K.exists():
        x, rate = read_wav(VOICE_8K)
        x = x[:8000 * 10]
        demo = False
    else:
        st.warning(T("I cannot find samples/voice_8k.wav, so I use a generated sound. Record your voice to hear yourself.",
                     "Mujhe samples/voice_8k.wav nahi mili, is liye banayi hui awaaz use kar raha hoon. Apni awaaz sunne ke liye record karein."))
        from .common import go_to_setup
        st.button(T("Go to the recording page", "Recording page par jayein"), key="goto_a04s6", on_click=go_to_setup)
        x, rate, demo = demo_8k(), 8000, True
    if do_button("a04s6"):
        coded = mulaw_encode(x)
        back = mulaw_decode(coded)
        play(x, rate, T("original (16-bit)", "asli (16-bit)"))
        play(back, rate, T("after mu-law round trip (8-bit)", "mu-law round trip ke baad (8-bit)"))
        err = x.astype(float) - back
        snr = 10 * np.log10(np.sum(x.astype(float) ** 2) / max(np.sum(err ** 2), 1e-9))
        formula(f"original size = {x.nbytes:,} bytes\nmu-law size    = {coded.nbytes:,} bytes  (ratio {coded.nbytes / x.nbytes:.2f})\n"
                f"signal-to-error = 10 x log10(signal energy / error energy) = {snr:.1f} dB")
        fig, ax = plt.subplots(figsize=(8, 2.8))
        n = min(len(x), 400)
        ax.plot(x[:n], label="original")
        ax.plot(back[:n], "--", label="round trip")
        ax.legend()
        ax.set_xlabel("Sample number")
        fig.tight_layout()
        show(fig)
        see(f"The two sounds should sound almost the same. The file is exactly half the size (ratio 0.50). "
            f"The signal-to-error number {snr:.0f} dB says the leftover error is very small compared with the sound. In the plot the two lines are nearly on top of each other.",
            f"Dono awaazen lagbhag ek jaisi sunayi deni chahiye. File bilkul aadhe size ki hai (ratio 0.50). "
            f"Signal-to-error number {snr:.0f} dB batata hai ke bacha hua error awaaz ke muqable mein bohat chhota hai. Plot mein dono lines lagbhag ek doosre par hain.")


STEPS = [
    (("Why only 8 bits?", "Sirf 8 bits kyun?"), s1),
    (("The mu-law curve", "mu-law ka curve"), s2),
    (("Encode one sample", "Ek sample encode karein"), s3),
    (("Decode it back", "Wapas decode karein"), s4),
    (("Compare with ffmpeg on all 256 bytes", "ffmpeg se 256 bytes par muqabla"), s5),
    (("Listen: original vs round trip", "Sunein: asli ya round trip"), s6),
]

REMEMBER = [
    ("mu-law turns a 16-bit sample into ONE byte (8 bits): half the size.", "mu-law 16-bit sample ko EK byte (8 bits) mein badalta hai: aadha size."),
    ("µ (mu) = 255 in telephone G.711. F(x) = sign(x)·ln(1 + µ|x|) / ln(1 + µ).", "µ (mu) = 255 telephone G.711 mein. F(x) = sign(x)·ln(1 + µ|x|) / ln(1 + µ)."),
    ("The byte = sign (1 bit) + exponent (3 bits) + mantissa (4 bits), then all bits flipped.", "Byte = sign (1 bit) + exponent (3 bits) + mantissa (4 bits), phir sab bits ulte."),
    ("Quiet sounds get small steps, loud sounds get big steps.", "Halki awaazon ko chhote nishan, tez awaazon ko bare nishan."),
    ("Our codec matches ffmpeg on 256 / 256 bytes, so we can trust it.", "Hamara codec ffmpeg se 256 / 256 bytes par mel khata hai, is liye us par bharosa kar sakte hain."),
]

QUIZ = [
    (("How many bits does one mu-law sample use?", "Ek mu-law sample kitne bits leta hai?"),
     [("16", "16"), ("8", "8"), ("4", "4")], 1,
     ("8 bits = 1 byte, half of the 16 bits of normal PCM.", "8 bits = 1 byte, yani normal PCM ke 16 bits ka aadha.")),
    (("Which sounds get the finest steps in mu-law?", "mu-law mein kin awaazon ko sab se bareek nishan milte hain?"),
     [("Loud sounds", "Tez awaazen"), ("Quiet sounds", "Halki awaazen"), ("All the same", "Sab ko barabar")], 1,
     ("The curve is steep near 0, so quiet sounds use many steps. Speech is mostly quiet, so this saves quality.",
      "Curve 0 ke paas khara hai, is liye halki awaazen bohat nishan leti hain. Bolna zyada tar halka hota hai, is liye quality bachti hai.")),
    (("The byte has sign, exponent and mantissa. How many bits is the exponent?", "Byte mein sign, exponent aur mantissa hain. Exponent kitne bits ka hai?"),
     [("1 bit", "1 bit"), ("3 bits", "3 bits"), ("4 bits", "4 bits")], 1,
     ("1 + 3 + 4 = 8 bits. Exponent is 3 bits (values 0 to 7), mantissa is 4 bits (0 to 15).",
      "1 + 3 + 4 = 8 bits. Exponent 3 bits (0 se 7), mantissa 4 bits (0 se 15) ka hai.")),
]

EXPLAIN = [
    ("sanity:", "Decoded values of four test bytes (0, 127, 128, 255). They are known from the standard, so we can check ourselves.",
     "Chaar test bytes (0, 127, 128, 255) ki decode ki hui qeematein. Ye standard se maloom hain, is liye hum khud ko check kar sakte hain."),
    ("test", "Heading of the results table.", "Results table ka heading."),
    ("decoder matches", "How many of the 256 bytes our decoder decodes exactly like ffmpeg. 256/256 = perfect.",
     "256 bytes mein se kitne hamara decoder bilkul ffmpeg ki tarah decode karta hai. 256/256 = bilkul theek."),
    ("encoder equal", "How many of your voice samples our encoder turns into exactly the same byte as ffmpeg.",
     "Aap ki awaaz ke kitne samples hamara encoder bilkul ffmpeg wali byte mein badalta hai."),
    ("encoder 1 step apart", "Samples where the bytes differ by one step: allowed, it is only a rounding difference.",
     "Wo samples jin ki byte mein ek nishan ka farq hai: ye chalta hai, sirf rounding ka farq hai."),
    ("sign differs", "Samples where the sign is different. Should be 0.", "Wo samples jin ka sign alag hai. 0 hona chahiye."),
    ("largest gap", "The biggest difference in steps. Must be 1 or less.", "Sab se bara farq nishanon mein. 1 ya us se kam hona chahiye."),
    ("encoder PASS", "The encoder test passed.", "Encoder test pass ho gaya."),
    ("encoder FAIL", "The encoder test failed.", "Encoder test fail ho gaya."),
    ("encoder / round trip SKIPPED", "No voice file, so the voice tests were skipped. Record on the Setup page to run them.",
     "Awaaz ki file nahi hai, is liye awaaz ke tests chhor diye gaye. Chalane ke liye Setup page par record karein."),
    ("mu-law size", "Size of the mu-law bytes.", "mu-law bytes ka size."),
    ("16-bit size", "Size of the original 16-bit audio and the ratio (0.50 = half).", "Asli 16-bit audio ka size aur ratio (0.50 = aadha)."),
    ("first 10 mu-law", "The first 10 mu-law bytes of your voice.", "Aap ki awaaz ke pehle 10 mu-law bytes."),
    ("first 10 A-law", "The first 10 A-law bytes. A-law is the sister codec used in Europe.", "Pehle 10 A-law bytes. A-law bhai codec hai jo Europe mein use hota hai."),
]


def page():
    run_lesson("A04", ("A04 mu-law", "A04 mu-law"), STEPS, REMEMBER, QUIZ, EXPLAIN)
