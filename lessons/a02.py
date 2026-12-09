"""Lesson A02: sampling and Nyquist."""
import tempfile
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import streamlit as st

from .common import (T, do_button, formula, head, level_at, option_slider, play, run_ffmpeg, run_lesson,
                     see, show, sine, slider, spec_fig, term, to_int16, write_wav, read_wav)

BIG_RATE = 48000
TONE_HZ = 5000


def alias_of(f, fs):
    """Signed fake frequency: f - k*fs, where k is the nearest whole number of sample rates."""
    k = round(f / fs)
    return k, f - k * fs


def tone_48k():
    return to_int16(sine(TONE_HZ, BIG_RATE, 1.0, amp=0.5))


@st.cache_data
def ffmpeg_8k():
    """ffmpeg's filtered 8 kHz version of the 5 kHz tone (made in a temp folder)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, dst = Path(tmp) / "in.wav", Path(tmp) / "out.wav"
        write_wav(src, tone_48k(), BIG_RATE)
        run_ffmpeg(["-i", src, "-ar", "8000", dst])
        x, rate = read_wav(dst)
    return x, rate


def s1():
    head(("Sound in the air is a smooth wave. A computer cannot keep a smooth wave. "
          "It measures the wave again and again, many times every second. Each measurement is one SAMPLE.",
          "Hawa mein awaaz ek smooth lehar (wave) hoti hai. Computer poori lehar yaad nahi rakh sakta. "
          "Wo lehar ko bar bar naapta hai, har second mein kai baar. Har naap ek SAMPLE hai."),
         ("A phone call sends only 8000 samples every second. Your voice agent hears the caller only through these samples.",
          "Phone call mein har second sirf 8000 samples jaate hain. Aap ka voice agent caller ko sirf in samples se sunta hai."),
         ("Think of a video. It is not smooth motion. It is many photos every second (frames per second). Sample rate is the same idea, for sound.",
          "Video ko socho. Wo smooth harkat nahi, har second ki kai tasveerein (frames per second) hoti hain. Sample rate bhi awaaz ke liye yehi cheez hai."))
    term("Sample rate (fs) = how many samples we take in one second. It is measured in Hz (hertz). 1 Hz = once per second.",
         "Sample rate (fs) = hum ek second mein kitne samples lete hain. Ise Hz (hertz) mein naapte hain. 1 Hz = ek second mein ek baar.")
    if do_button("a02s1"):
        fs = slider(T("Sample rate fs (samples per second)", "Sample rate fs (har second ke samples)"), "a02_fs1", 4, 60, 12)
        f = 3
        t = np.linspace(0, 1, 1000)
        dots_t = np.arange(fs + 1) / fs
        fig, ax = plt.subplots(figsize=(8, 3))
        ax.plot(t, np.sin(2 * np.pi * f * t), color="tab:blue", label="real wave")
        ax.plot(dots_t, np.sin(2 * np.pi * f * dots_t), "o", color="tab:red", label="samples (dots)")
        ax.set_xlabel("Time (s)")
        ax.set_ylabel("Height")
        ax.legend(loc="upper right")
        fig.tight_layout()
        show(fig)
        formula(f"fs = {fs} samples per second  ->  one dot every 1 / {fs} = {1 / fs:.3f} s")
        see(f"The blue line is the real wave. The red dots are the samples: {fs} dots in 1 second. "
            "The computer keeps ONLY the dots. With more dots, the dots follow the wave better. Try a small fs and a big fs.",
            f"Neeli line asli wave hai. Laal nuqte (dots) samples hain: 1 second mein {fs} dots. "
            "Computer SIRF dots yaad rakhta hai. Zyada dots hon to wo wave ko behtar follow karte hain. Chhota aur bara fs try karein.")


def s2():
    head(("Nyquist rule: to catch a tone you need MORE than 2 samples in every wave. "
          "So the highest tone you can keep is half of the sample rate: fs / 2.",
          "Nyquist ka usool: kisi tone ko pakadne ke liye har wave mein 2 se ZYADA samples chahiye. "
          "Is liye sab se oonchi tone jo hum rakh sakte hain sample rate ka aadha hai: fs / 2."),
         ("Phone audio has fs = 8000 Hz, so it can keep tones only up to 4000 Hz. Higher tones are lost, or worse, turn into a fake tone.",
          "Phone audio ka fs = 8000 Hz hai, is liye wo sirf 4000 Hz tak ki tone rakh sakta hai. Us se oonchi tone ya to kho jati hai, ya (us se bura) nakli tone ban jati hai."))
    term("Frequency (f) = how many waves happen in one second, in Hz. A high f sounds like a high, thin sound.",
         "Frequency (f) = ek second mein kitni waves aati hain, Hz mein. Bara f matlab oonchi, patli awaaz.")
    if do_button("a02s2"):
        fs = option_slider(T("Sample rate fs (Hz)", "Sample rate fs (Hz)"), "a02_fs2", [2000, 4000, 6000, 8000, 12000, 16000], 8000)
        f = slider(T("Tone frequency f (Hz)", "Tone ki frequency f (Hz)"), "a02_f2", 100, 8000, 3000, 100)
        limit = fs / 2
        k, eff = alias_of(f, fs)
        formula(f"Nyquist limit = fs / 2 = {fs} / 2 = {limit:.0f} Hz")
        t = np.linspace(0, 0.003, 2000)
        dots = np.arange(0, 0.003, 1 / fs)
        fig, ax = plt.subplots(figsize=(8, 3))
        ax.plot(t, np.sin(2 * np.pi * f * t), color="tab:blue", label=f"real tone {f} Hz")
        ax.plot(dots, np.sin(2 * np.pi * f * dots), "o", color="tab:red", label="samples")
        if f > limit:
            ax.plot(t, np.sin(2 * np.pi * eff * t), color="tab:green", ls="--", label=f"fake tone {abs(eff):.0f} Hz")
        ax.set_xlabel("Time (s)  (only 3 thousandths of a second)")
        ax.legend(loc="upper right")
        fig.tight_layout()
        show(fig)
        if f > limit:
            st.warning(T(f"⚠ f = {f} Hz is ABOVE the limit {limit:.0f} Hz. The samples will pretend to be a {abs(eff):.0f} Hz tone!",
                         f"⚠ f = {f} Hz limit {limit:.0f} Hz se UPAR hai. Samples {abs(eff):.0f} Hz ki nakli tone ban jayenge!"))
            see(f"The red dots also sit exactly on the green dashed wave of {abs(eff):.0f} Hz. The computer cannot tell the two waves apart. "
                "It will play the fake one.",
                f"Laal dots {abs(eff):.0f} Hz ki hari dashed wave par bhi bilkul baithte hain. Computer dono waves mein farq nahi kar sakta. "
                "Wo nakli wali bajayega.")
        else:
            st.success(T(f"✅ f = {f} Hz is below the limit {limit:.0f} Hz. The dots describe the wave correctly.",
                         f"✅ f = {f} Hz limit {limit:.0f} Hz se neeche hai. Dots wave ko sahi bayan karte hain."))
            see("There are more than 2 dots in every wave, so only ONE wave fits through the dots. Now slide f above the limit and watch what happens.",
                "Har wave mein 2 se zyada dots hain, is liye dots se sirf EK wave guzar sakti hai. Ab f ko limit se upar le jayein aur dekhein kya hota hai.")


def s3():
    head((f"We make a pure {TONE_HZ} Hz tone at a high sample rate of {BIG_RATE} Hz (1 second = 48000 samples) and listen to it.",
          f"Hum {TONE_HZ} Hz ki saaf tone {BIG_RATE} Hz ke bare sample rate par banate hain (1 second = 48000 samples) aur use sunte hain."),
         ("This is our 'clean original', like studio-quality audio before it goes into the phone network.",
          "Ye hamari 'saaf asli awaaz' hai, jaise phone network mein jaane se pehle studio quality awaaz."))
    if do_button("a02s3"):
        x = tone_48k()
        play(x, BIG_RATE, T("5000 Hz tone", "5000 Hz ki tone"))
        n = int(BIG_RATE * 0.001)
        fig, ax = plt.subplots(figsize=(8, 2.6))
        ax.plot(np.arange(n) / BIG_RATE * 1000, x[:n], ".-")
        ax.set_xlabel("Time (ms)")
        ax.set_ylabel("Sample value")
        fig.tight_layout()
        show(fig)
        see("In just 1 millisecond there are 5 full waves. 5000 waves per second = 5000 Hz. You hear a high, thin beep.",
            "Sirf 1 millisecond mein 5 poori waves hain. Ek second mein 5000 waves = 5000 Hz. Aap ko oonchi, patli beep sunayi degi.")
        show(spec_fig(x, BIG_RATE, "Spectrum of the original", xmax=24000, marks=[(5000, "5000 Hz", "green")]))
        see("A spectrum shows WHICH frequencies are in a sound. One tall spike at 5000 Hz means: only a 5000 Hz tone is there. Nothing else.",
            "Spectrum batata hai ke awaaz mein KAUN si frequencies hain. 5000 Hz par ek lamba spike matlab: sirf 5000 Hz ki tone hai. Aur kuch nahi.")


def s4():
    head(("We throw samples away: we keep only every N-th sample and drop the rest. No filter. This is the 'naive' way to make the sample rate smaller.",
          "Hum samples phenk dete hain: sirf har N-wa sample rakhte hain, baqi chhor dete hain. Koi filter nahi. Sample rate chhota karne ka ye 'naive' tareeqa hai."),
         ("Phone lines use 8 kHz, but microphones record at 48 kHz. Somebody must convert. If the conversion is done badly, the caller hears strange tones.",
          "Phone lines 8 kHz use karti hain, lekin microphone 48 kHz par record karte hain. Kisi ko convert karna parta hai. Agar ghalat convert ho to caller ko ajeeb tones sunayi dengi."),
         ("Aliasing is like car wheels in a video that look like they spin backwards. The camera takes too few photos, so it sees a wrong, slow movement.",
          "Aliasing waisa hai jaise video mein gari ke pahiye ulte ghoomte nazar aate hain. Camera ki tasveerein kam hain, is liye use ghalat, dheemi harkat nazar aati hai."))
    term("Alias = a fake tone that was not in the original sound. It appears when f is above fs / 2.",
         "Alias = nakli tone jo asli awaaz mein thi hi nahi. Ye tab aati hai jab f, fs / 2 se upar ho.")
    if do_button("a02s4"):
        n = option_slider(T("Keep every N-th sample (N)", "Har N-wa sample rakhein (N)"), "a02_n4", [2, 3, 4, 5, 6, 8, 10, 12], 6)
        x = tone_48k()
        y = x[::n]
        rate = BIG_RATE // n
        k, eff = alias_of(TONE_HZ, rate)
        formula(f"new fs = {BIG_RATE} / {n} = {rate} Hz      limit = fs / 2 = {rate / 2:.0f} Hz")
        play(y, rate, T(f"naive, every {n}th sample", f"naive, har {n}-wa sample"))
        marks = [(TONE_HZ, "5000 (original)", "green")] if TONE_HZ < rate / 2 else []
        if abs(eff) != TONE_HZ:
            marks.append((abs(eff), f"alias {abs(eff):.0f} Hz", "red"))
        show(spec_fig(y, rate, f"Naive spectrum (fs = {rate} Hz)", marks=marks))
        if TONE_HZ > rate / 2:
            formula(f"alias = |f - k x fs| = |{TONE_HZ} - {k} x {rate}| = |{eff:.0f}| = {abs(eff):.0f} Hz")
            see(f"The tall spike at {abs(eff):.0f} Hz is the FAKE tone (alias). It was not in the original sound. "
                "Our 5000 Hz tone is above the new limit, so it folded back into the allowed range. Change N and watch the spike move.",
                f"{abs(eff):.0f} Hz ka lamba spike NAKLI tone (alias) hai. Ye asli awaaz mein nahi tha. "
                "Hamari 5000 Hz ki tone naye limit se upar thi, is liye wo ulta mur kar allowed range mein aa gayi. N badlein aur spike ko hilta dekhein.")
        else:
            see(f"With N = {n} the new limit is {rate / 2:.0f} Hz, which is above 5000 Hz. So the tone survives and there is NO fake tone. "
                "Try N = 6 (fs = 8000), the phone case.",
                f"N = {n} par naya limit {rate / 2:.0f} Hz hai jo 5000 Hz se upar hai. Is liye tone bach jati hai aur nakli tone NAHI aati. "
                "N = 6 (fs = 8000) try karein, ye phone wali surat hai.")


def s5():
    head(("We let ffmpeg make the 8 kHz version. ffmpeg first removes all tones above 4000 Hz (a low-pass filter), and only then drops samples.",
          "Hum ffmpeg se 8 kHz wala version banwate hain. ffmpeg pehle 4000 Hz se oonchi sari tones hata deta hai (low-pass filter), aur uske baad samples kam karta hai."),
         ("Every real phone system filters before it downsamples. That is why a good call has no strange whistles.",
          "Har asli phone system samples kam karne se pehle filter lagata hai. Isi liye achi call mein ajeeb seetiyan nahi aati."))
    if do_button("a02s5"):
        y, rate = ffmpeg_8k()
        play(y, rate, T("ffmpeg filtered", "ffmpeg filter ke saath"))
        show(spec_fig(y, rate, "ffmpeg spectrum (fs = 8000 Hz)", marks=[(3000, "3000 Hz", "red")]))
        db = level_at(y, rate, 3000)
        formula(f"level at 3000 Hz = {db:.1f} dB")
        see(f"There is no spike at 3000 Hz: the level is only {db:.0f} dB, which is silence for our ears. The 5000 Hz tone was removed by the filter, "
            "so no fake tone can appear. You hear (almost) nothing, which is the honest answer.",
            f"3000 Hz par koi spike nahi: level sirf {db:.0f} dB hai, jo hamare kaanon ke liye khamoshi hai. 5000 Hz ki tone filter ne hata di, "
            "is liye nakli tone nahi ban saki. Aap ko (lagbhag) kuch nahi sunayi dega, aur yehi sahi jawab hai.")


def s6():
    head(("We put the naive and the ffmpeg result side by side, then play with the alias formula yourself.",
          "Hum naive aur ffmpeg ka result saath saath rakhte hain, phir alias formula ke saath khud khelte hain."),
         ("Being able to predict an alias with a formula lets you find this bug in a real call without guessing.",
          "Formula se alias pehle hi bata sakna aap ko asli call mein ye bug bina andaze ke dhoondne deta hai."))
    if do_button("a02s6"):
        x = tone_48k()
        naive = x[::6]
        filt, rate = ffmpeg_8k()
        c1, c2 = st.columns(2)
        with c1:
            show(spec_fig(naive, 8000, "naive x[::6]", marks=[(3000, "alias", "red")]))
            play(naive, 8000, "naive")
        with c2:
            show(spec_fig(filt, rate, "ffmpeg -ar 8000", marks=[(3000, "alias?", "red")]))
            play(filt, rate, "ffmpeg")
        a, b = level_at(naive, 8000, 3000), level_at(filt, rate, 3000)
        st.table({T("Version", "Version"): ["naive", "ffmpeg"], T("Level at 3000 Hz", "3000 Hz par level"): [f"{a:.1f} dB", f"{b:.1f} dB"]})
        formula(f"difference = {a:.1f} - ({b:.1f}) = {a - b:.1f} dB   (the lab passes if this is 60 or more)")
        see("Left: a big spike at 3000 Hz (about -6 dB, easy to hear). Right: a flat floor, no spike. dB is a loudness scale: "
            "every 20 dB less means 10 times quieter, so a gap above 60 dB means 1000 times quieter.",
            "Left: 3000 Hz par bara spike (taqreeban -6 dB, saaf sunayi deta hai). Right: seedhi zameen, koi spike nahi. dB loudness ka paimana hai: "
            "har 20 dB kam matlab 10 guna dheemi awaaz, is liye 60 dB se zyada ka farq matlab 1000 guna dheemi.")
        st.markdown("##### " + T("Try the alias formula", "Alias formula khud try karein"))
        f = slider(T("Tone frequency f (Hz)", "Tone ki frequency f (Hz)"), "a02_f6", 500, 20000, 5000, 100)
        fs = option_slider(T("New sample rate fs (Hz)", "Naya sample rate fs (Hz)"), "a02_fs6", [4000, 8000, 16000, 24000], 8000)
        k, eff = alias_of(f, fs)
        formula(f"k = round({f} / {fs}) = {k}\nalias = |f - k x fs| = |{f} - {k} x {fs}| = |{eff:.0f}| = {abs(eff):.0f} Hz")
        if f > fs / 2:
            st.warning(T(f"⚠ f is above {fs / 2:.0f} Hz. Without a filter you would hear a fake {abs(eff):.0f} Hz tone.",
                         f"⚠ f {fs / 2:.0f} Hz se upar hai. Filter ke bina aap ko nakli {abs(eff):.0f} Hz ki tone sunayi degi."))
        else:
            st.success(T(f"✅ f is below {fs / 2:.0f} Hz. It is kept as {f} Hz.", f"✅ f {fs / 2:.0f} Hz se neeche hai. Ye {f} Hz hi rehti hai."))
        see("The formula finds the multiple of fs that is closest to f, and subtracts it. What is left is the fake tone. "
            "For f = 5000 and fs = 8000: 5000 − 8000 = −3000, and we ignore the minus sign, so 3000 Hz.",
            "Formula fs ka wo hissa dhoondti hai jo f ke sab se qareeb ho, aur use ghata deti hai. Jo bachta hai wohi nakli tone hai. "
            "f = 5000 aur fs = 8000 ke liye: 5000 − 8000 = −3000, minus ka nishan chhor dein, to 3000 Hz.")


STEPS = [
    (("What is a sample?", "Sample kya hota hai?"), s1),
    (("Nyquist: the speed limit", "Nyquist: raftaar ki hadd"), s2),
    (("Make and play a 5000 Hz tone", "5000 Hz ki tone banayein aur sunein"), s3),
    (("Keep every N-th sample (naive)", "Har N-wa sample rakhein (naive)"), s4),
    (("The filtered way (ffmpeg)", "Filter wala tareeqa (ffmpeg)"), s5),
    (("Side by side and the alias formula", "Saath saath aur alias formula"), s6),
]

REMEMBER = [
    ("fs = sample rate = samples per second (phone: 8000 Hz).", "fs = sample rate = har second ke samples (phone: 8000 Hz)."),
    ("f = frequency of a tone, in Hz = waves per second.", "f = tone ki frequency, Hz mein = har second ki waves."),
    ("Nyquist limit = fs / 2. Tones above it cannot be kept.", "Nyquist limit = fs / 2. Us se oonchi tones rakhi nahi ja sakti."),
    ("Without a filter, a tone above the limit becomes a fake tone: alias = |f − k·fs|.",
     "Filter ke bina limit se oonchi tone nakli tone ban jati hai: alias = |f − k·fs|."),
    ("Always filter BEFORE you drop samples. ffmpeg does this for you.", "Samples kam karne se PEHLE hamesha filter lagayein. ffmpeg ye khud karta hai."),
]

QUIZ = [
    (("A phone uses fs = 8000 Hz. What is the highest tone it can keep?", "Phone fs = 8000 Hz use karta hai. Wo sab se oonchi kaun si tone rakh sakta hai?"),
     [("4000 Hz", "4000 Hz"), ("8000 Hz", "8000 Hz"), ("16000 Hz", "16000 Hz")], 0,
     ("The limit is fs / 2 = 8000 / 2 = 4000 Hz.", "Limit fs / 2 = 8000 / 2 = 4000 Hz hai.")),
    (("A 5000 Hz tone is sampled at 8000 Hz with no filter. Which tone do we hear?", "5000 Hz ki tone ko bina filter 8000 Hz par sample kiya. Hum kaun si tone sunte hain?"),
     [("5000 Hz", "5000 Hz"), ("3000 Hz", "3000 Hz"), ("13000 Hz", "13000 Hz")], 1,
     ("alias = |5000 − 1 × 8000| = 3000 Hz.", "alias = |5000 − 1 × 8000| = 3000 Hz.")),
    (("Why does the ffmpeg version have no fake tone?", "ffmpeg ke version mein nakli tone kyun nahi hai?"),
     [("It removes tones above 4000 Hz first (low-pass filter).", "Wo pehle 4000 Hz se oonchi tones hata deta hai (low-pass filter)."),
      ("It keeps more samples.", "Wo zyada samples rakhta hai."),
      ("It makes the sound louder.", "Wo awaaz tez kar deta hai.")], 0,
     ("The 5000 Hz tone is removed before samples are dropped, so there is nothing left to fold back.",
      "5000 Hz ki tone samples girane se pehle hat jati hai, is liye ulta mur kar aane ko kuch bachta hi nahi.")),
]

EXPLAIN = [
    ("signal", "Table heading: the two versions we compare and their level at 3000 Hz.", "Table ka heading: do versions jin ka 3000 Hz par level compare hota hai."),
    ("naive 8k", "Level of the fake 3000 Hz tone in the naive version. About -6 dB means it is loud (half of full scale).", "Naive version mein nakli 3000 Hz tone ka level. Taqreeban -6 dB matlab wo tez hai (full scale ka aadha)."),
    ("ffmpeg 8k", "Level at 3000 Hz in the ffmpeg version. A very low number (like -200 dB) means silence: no fake tone.", "ffmpeg version mein 3000 Hz ka level. Bohat chhota number (jaise -200 dB) matlab khamoshi: nakli tone nahi."),
    ("difference", "How many dB louder the fake tone is. The lab wants 60 or more.", "Nakli tone kitne dB zyada tez hai. Lab ko 60 ya zyada chahiye."),
    ("PASS", "The lab check passed: the alias was found and the filter removed it.", "Lab check pass: alias mila aur filter ne use hata diya."),
    ("FAIL", "The check failed. The numbers were not as expected.", "Check fail hua. Numbers umeed ke mutabiq nahi the."),
]


def page():
    run_lesson("A02", ("A02 Sampling and Nyquist", "A02 Sampling aur Nyquist"), STEPS, REMEMBER, QUIZ, EXPLAIN)
