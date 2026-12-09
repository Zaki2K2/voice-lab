"""Lesson A06: resampling and wrong rate labels."""
import numpy as np
import streamlit as st
from scipy.signal import resample_poly

from .common import (T, VOICE_8K, do_button, formula, go_to_setup, head, option_slider, peak_freq, play, read_wav,
                     run_lesson, see, show, sine, term, to_int16)
import matplotlib.pyplot as plt


def source(key):
    """(samples at 8 kHz, is it your voice?). Your voice if recorded, else a 440 Hz tone."""
    if VOICE_8K.exists():
        x, rate = read_wav(VOICE_8K)
        if rate == 8000:
            return x[:8000 * 6], True
    st.warning(T("I cannot find samples/voice_8k.wav, so I use a generated 440 Hz tone. Record your voice to hear yourself.",
                 "Mujhe samples/voice_8k.wav nahi mili, is liye banayi hui 440 Hz ki tone use kar raha hoon. Apni awaaz sunne ke liye record karein."))
    st.button(T("Go to the recording page", "Recording page par jayein"), key="goto_" + key, on_click=go_to_setup)
    return to_int16(sine(440, 8000, 2.0)), False


def tone():
    return to_int16(sine(440, 8000, 2.0))


def upsample(x):
    """Proper resampling from 8 kHz to 16 kHz (adds the missing in-between samples)."""
    return to_int16(resample_poly(x / 32768, 2, 1))


def s1():
    head(("A WAV file is two things: a list of SAMPLES and a LABEL (the sample rate). The player reads the label to decide how fast to play the samples.",
          "WAV file do cheezon ki hoti hai: SAMPLES ki list aur ek LABEL (sample rate). Player label parh kar tay karta hai ke samples kitni tezi se bajane hain."),
         ("Audio moves between systems: phones use 8 kHz, speech-to-text often wants 16 kHz. If the label and the samples disagree, the voice is broken.",
          "Audio alag alag systems mein jata hai: phone 8 kHz, speech-to-text aksar 16 kHz mangta hai. Label aur samples mein ikhtilaf ho to awaaz kharab ho jati hai."),
         ("Like a song: the samples are the song, the label is the playback speed. The right song at the wrong speed sounds funny.",
          "Gaane ki tarah: samples gaana hain, label play karne ki raftaar hai. Sahi gaana ghalat raftaar par ajeeb lagta hai."))
    if do_button("a06s1"):
        x, voice = source("a06s1")
        c1, c2 = st.columns(2)
        c1.metric(T("Samples (N)", "Samples (N)"), f"{len(x):,}")
        c2.metric(T("Label (fs)", "Label (fs)"), "8000 Hz")
        formula(f"duration = N / fs = {len(x)} / 8000 = {len(x) / 8000:.2f} s")
        play(x, 8000, T("correct: samples + correct label", "sahi: samples + sahi label"))
        see(f"The file holds {len(x):,} samples and the label says 8000 per second, so it plays for {len(x) / 8000:.2f} seconds, at normal speed and pitch. "
            "Everything that follows changes only the label or the samples. Remember this sound: it is the correct one.",
            f"File mein {len(x):,} samples hain aur label kehta hai har second 8000, is liye ye {len(x) / 8000:.2f} second chalti hai, normal raftaar aur sur par. "
            "Aage jo bhi hota hai wo sirf label ya samples badalta hai. Is awaaz ko yaad rakhein: ye sahi wali hai.")


def s2():
    head(("Bug 1: we take the 8 kHz samples but write the label 16000. The samples are untouched. Only the label is wrong.",
          "Bug 1: hum 8 kHz ke samples lete hain lekin label 16000 likh dete hain. Samples jaise the waise hain. Sirf label ghalat hai."),
         ("This happens when code assumes 'audio is always 16 kHz' but the phone sent 8 kHz. The caller sounds like a chipmunk.",
          "Ye tab hota hai jab code samajhta hai 'audio hamesha 16 kHz hai' lekin phone ne 8 kHz bheji. Caller chuhe ki tarah sunayi deta hai."),
         ("The player now reads 16000 samples every second instead of 8000. It is like playing a song at double speed.",
          "Player ab har second 8000 ki jagah 16000 samples parhta hai. Ye gaana do guna tez chalane jaisa hai."))
    term("Pitch = how high or low a sound is. It follows the frequency: double frequency = one octave higher.",
         "Pitch (sur) = awaaz kitni oonchi ya neechi hai. Ye frequency ke saath chalta hai: frequency do guna = ek octave oonchi.")
    if do_button("a06s2"):
        x, voice = source("a06s2")
        play(x, 16000, "Bug 1: 8k samples, label 16000")
        t = tone()
        formula(f"duration = N / fs = {len(x)} / 16000 = {len(x) / 16000:.2f} s   (was {len(x) / 8000:.2f} s)\n"
                f"pitch of a 440 Hz tone = 440 x (16000 / 8000) = {peak_freq(t, 16000):.0f} Hz   (measured with the label 16000)")
        see(f"Half as long ({len(x) / 16000:.2f} s instead of {len(x) / 8000:.2f} s) and twice as high: a 440 Hz tone reads as {peak_freq(t, 16000):.0f} Hz. "
            "That is the chipmunk effect. We measure pitch with a 440 Hz tone because a voice contains many frequencies at once.",
            f"Aadhi lambi ({len(x) / 16000:.2f} s, {len(x) / 8000:.2f} s ki jagah) aur do guna oonchi: 440 Hz ki tone {peak_freq(t, 16000):.0f} Hz parhi jati hai. "
            "Ye chuhe jaisi awaaz ka asar hai. Hum pitch 440 Hz ki tone se naapte hain kyunki awaaz mein ek saath bohat si frequencies hoti hain.")


def s3():
    head(("Bug 2: we make the samples 16 kHz (resampling = adding the in-between samples) but then write the label 8000.",
          "Bug 2: hum samples ko 16 kHz bana dete hain (resampling = beech ke samples jodna) lekin label 8000 likh dete hain."),
         ("This happens when a text-to-speech or a converter gives 16 kHz audio but the next system believes it is 8 kHz. The voice sounds slow and deep, like a monster.",
          "Ye tab hota hai jab text-to-speech ya converter 16 kHz audio deta hai lekin agla system use 8 kHz samajhta hai. Awaaz dheemi aur bhari, jaise daitya ki, sunayi deti hai."))
    if do_button("a06s3"):
        x, voice = source("a06s3")
        up = upsample(x)
        play(up, 8000, "Bug 2: 16k samples, label 8000")
        t = upsample(tone())
        formula(f"samples after resampling N = {len(x)} x 2 = {len(up)}\n"
                f"duration = N / fs = {len(up)} / 8000 = {len(up) / 8000:.2f} s   (was {len(x) / 8000:.2f} s)\n"
                f"pitch of a 440 Hz tone = 440 x (8000 / 16000) = {peak_freq(t, 8000):.0f} Hz   (measured with the label 8000)")
        see(f"Twice as long ({len(up) / 8000:.2f} s) and half as high: the 440 Hz tone reads as {peak_freq(t, 8000):.0f} Hz. This is slow motion. "
            "Bug 1 and Bug 2 are opposites: one has the label too big, the other too small.",
            f"Do guna lambi ({len(up) / 8000:.2f} s) aur aadhi oonchi: 440 Hz ki tone {peak_freq(t, 8000):.0f} Hz parhi jati hai. Ye slow motion hai. "
            "Bug 1 aur Bug 2 ek doosre ke ulte hain: ek mein label bohat bara, doosre mein bohat chhota.")


def s4():
    head(("We fix both bugs and compare all five sounds in a table. Fix 1: resample the 8k samples properly to 16k and label them 16000. "
          "Fix 2: the samples were already 16k (Bug 2), so only change the label to 16000.",
          "Hum dono bugs theek karte hain aur paanchon awaazon ka table mein muqabla karte hain. Fix 1: 8k samples ko theek se 16k mein resample karke label 16000 likhein. "
          "Fix 2: samples pehle se 16k the (Bug 2), to sirf label 16000 kar dein."),
         ("The rule: samples and label must always agree. To change the rate you must resample AND relabel; to fix a wrong label you only relabel.",
          "Usool: samples aur label hamesha ek jaise hon. Rate badalne ke liye resample AUR relabel dono karein; ghalat label theek karne ke liye sirf relabel."))
    if do_button("a06s4"):
        x, voice = source("a06s4")
        up = upsample(x)
        t = tone()
        tup = upsample(t)
        rows = [
            ("Original", x, 8000, t, 8000, "normal", "normal"),
            ("Bug 1", x, 16000, t, 16000, "chipmunk (fast, high)", "chipmunk (tez, oonchi)"),
            ("Bug 2", up, 8000, tup, 8000, "slow motion (slow, low)", "slow motion (dheemi, neechi)"),
            ("Fix 1", up, 16000, tup, 16000, "normal", "normal"),
            ("Fix 2", up, 16000, tup, 16000, "normal", "normal"),
        ]
        st.table({
            "File": [r[0] for r in rows],
            T("Rate label", "Rate label"): [f"{r[2]} Hz" for r in rows],
            T("Duration", "Duration"): [f"{len(r[1]) / r[2]:.2f} s" for r in rows],
            T("Tone reads as", "Tone ye parhi jati hai"): [f"{peak_freq(r[3], r[4]):.0f} Hz" for r in rows],
            T("What you should hear", "Aap ko kya sunayi dena chahiye"): [T(r[5], r[6]) for r in rows],
        })
        for r in rows:
            play(r[1], r[2], r[0])
        see("Original, Fix 1 and Fix 2 sound the same and have the same duration and pitch (440 Hz). Bug 1 and Bug 2 are wrong in opposite ways. "
            "Fix 1 and Fix 2 end as the same file, they are just two different roads to it. The lab passes when the tone reads 440 / 880 / 220 / 440 / 440 Hz.",
            "Original, Fix 1 aur Fix 2 ek jaisi sunayi dete hain aur unka duration aur pitch (440 Hz) ek jaisa hai. Bug 1 aur Bug 2 ulte tareeqon se ghalat hain. "
            "Fix 1 aur Fix 2 aakhir mein ek hi file ban jate hain, bas do alag raaste hain. Lab tab pass hota hai jab tone 440 / 880 / 220 / 440 / 440 Hz parhe.")


def s5():
    head(("You choose any wrong label and hear the speed change. The samples are always the same 8 kHz samples; only the label changes.",
          "Aap koi bhi ghalat label chunte hain aur raftaar badalti sunte hain. Samples hamesha wohi 8 kHz ke hote hain; sirf label badalta hai."),
         ("Many strange audio bugs in a voice system are just a wrong label somewhere along the way. Knowing the effect lets you name the bug by ear.",
          "Voice system ke bohat se ajeeb audio bugs bas raaste mein kahin ghalat label hote hain. Asar pata ho to aap kaan se bug pehchan sakte hain."))
    if do_button("a06s5"):
        x, voice = source("a06s5")
        label = option_slider(T("Rate label (Hz)", "Rate label (Hz)"), "a06_label", [4000, 8000, 16000, 24000, 48000], 16000)
        speed = label / 8000
        play(x, label, T(f"8k samples labelled {label}", f"8k samples ka label {label}"))
        formula(f"speed = label / true rate = {label} / 8000 = {speed:g} x\n"
                f"duration = {len(x)} / {label} = {len(x) / label:.2f} s\n"
                f"pitch of a 440 Hz tone = 440 x {speed:g} = {440 * speed:.0f} Hz")
        fig, ax = plt.subplots(figsize=(6, 2.6))
        ax.bar([str(v) for v in [4000, 8000, 16000, 24000, 48000]], [len(x) / v for v in [4000, 8000, 16000, 24000, 48000]],
               color=["tab:red" if v == label else "lightgray" for v in [4000, 8000, 16000, 24000, 48000]])
        ax.set_xlabel("Label (Hz)")
        ax.set_ylabel("Duration (s)")
        fig.tight_layout()
        show(fig)
        if label == 8000:
            see("The label matches the samples, so it plays normally. This is the right setting.",
                "Label samples se mel khata hai, is liye normal bajta hai. Ye sahi setting hai.")
        elif label > 8000:
            see(f"The label is {speed:g} times too big: it plays {speed:g} times faster, shorter ({len(x) / label:.2f} s) and higher. Chipmunk.",
                f"Label {speed:g} guna bara hai: {speed:g} guna tez, chhota ({len(x) / label:.2f} s) aur oonchi sur mein bajta hai. Chuha.")
        else:
            see(f"The label is only {speed:g} of the true rate: it plays slower, longer ({len(x) / label:.2f} s) and lower. Slow motion. "
                "(Some browsers do not play very low rates exactly.)",
                f"Label asli rate ka sirf {speed:g} hai: dheema, lamba ({len(x) / label:.2f} s) aur neecha bajta hai. Slow motion. "
                "(Kuch browsers bohat kam rates theek se nahi bajate.)")


STEPS = [
    (("A WAV = samples + a label", "WAV = samples + ek label"), s1),
    (("Bug 1: 8k samples, label 16k", "Bug 1: 8k samples, label 16k"), s2),
    (("Bug 2: 16k samples, label 8k", "Bug 2: 16k samples, label 8k"), s3),
    (("Fix both bugs and compare", "Dono bugs theek karein aur muqabla karein"), s4),
    (("Try any wrong label", "Koi bhi ghalat label try karein"), s5),
]

REMEMBER = [
    ("fs = sample rate = the label. N = number of samples. duration = N / fs.", "fs = sample rate = label. N = samples ki tadad. duration = N / fs."),
    ("Label too big → faster, shorter, higher (chipmunk). Label too small → slower, longer, lower.", "Label bara → tez, chhota, oonchi (chuha). Label chhota → dheema, lamba, neecha."),
    ("Speed factor = label / true rate. Pitch = f × speed factor.", "Raftaar ka factor = label / asli rate. Pitch = f × raftaar ka factor."),
    ("Changing the rate needs resampling AND relabelling. A wrong label needs only relabelling.", "Rate badalne ke liye resample AUR relabel dono chahiye. Ghalat label ke liye sirf relabel."),
]

QUIZ = [
    (("8 kHz samples are labelled 16000. What do you hear?", "8 kHz samples ka label 16000 hai. Kya sunayi deta hai?"),
     [("Chipmunk: faster and higher", "Chuha: tez aur oonchi"), ("Slow motion", "Slow motion"), ("Normal", "Normal")], 0,
     ("The player reads 16000 samples per second, twice as fast, so the sound is half as long and an octave higher.",
      "Player har second 16000 samples parhta hai, yani do guna tez, to awaaz aadhi lambi aur ek octave oonchi ho jati hai.")),
    (("A 440 Hz tone is played with Bug 2 (the label is half the true rate). What pitch do you measure?", "440 Hz ki tone Bug 2 ke saath bajayi (label asli rate ka aadha). Aap kitna pitch naapte hain?"),
     [("880 Hz", "880 Hz"), ("440 Hz", "440 Hz"), ("220 Hz", "220 Hz")], 2,
     ("Speed factor = 8000 / 16000 = 0.5, so 440 × 0.5 = 220 Hz.", "Raftaar ka factor = 8000 / 16000 = 0.5, to 440 × 0.5 = 220 Hz.")),
    (("You have 16k samples labelled 8000. What is the simplest fix?", "Aap ke paas 16k samples hain jin ka label 8000 hai. Sab se aasaan hal kya hai?"),
     [("Change the label to 16000", "Label ko 16000 kar dein"), ("Resample to 32 kHz", "32 kHz par resample karein"), ("Delete every second sample", "Har doosra sample hata dein")], 0,
     ("The samples are already right, only the label is wrong. So only the label needs to change.",
      "Samples pehle se theek hain, sirf label ghalat hai. To sirf label badalna kaafi hai.")),
]

EXPLAIN = [
    ("voice part SKIPPED", "There is no voice recording, so only the tone part ran.", "Awaaz ki recording nahi hai, is liye sirf tone wala hissa chala."),
    ("File", "Table heading: duration of the voice files, duration of the tone files, and the pitch the tone reads as.", "Table ka heading: awaaz ki files ka duration, tone ki files ka duration, aur wo pitch jo tone se parha gaya."),
    ("Original 8k", "The correct file: normal duration and 440 Hz.", "Sahi file: normal duration aur 440 Hz."),
    ("Bug 1", "Label too big: half the duration and 880 Hz (chipmunk).", "Label bara: aadha duration aur 880 Hz (chuha)."),
    ("Bug 2", "Label too small: double the duration and 220 Hz (slow motion).", "Label chhota: do guna duration aur 220 Hz (slow motion)."),
    ("Fix 1", "Resampled properly and labelled 16000: back to 440 Hz.", "Theek se resample karke label 16000: wapas 440 Hz."),
    ("Fix 2", "Only relabelled to 16000: back to 440 Hz.", "Sirf label 16000 kiya: wapas 440 Hz."),
    ("ffmpeg fix 1", "Duration of the same fix made by ffmpeg, as a cross-check.", "Wohi fix jo ffmpeg ne banaya, muqable ke liye uska duration."),
    ("pitch check", "PASS means the five tones read as 440 / 880 / 220 / 440 / 440 Hz, as expected.", "PASS matlab paanchon tones 440 / 880 / 220 / 440 / 440 Hz parhi gayin, jaisa umeed thi."),
]


def page():
    run_lesson("A06", ("A06 Resampling and wrong labels", "A06 Resampling aur ghalat label"), STEPS, REMEMBER, QUIZ, EXPLAIN)
