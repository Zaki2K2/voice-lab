"""Lesson A05: loudness."""
import matplotlib.pyplot as plt
import numpy as np
import streamlit as st

from .common import (T, TEST_CALL, do_button, formula, head, load_recording, play, run_lesson, see, show,
                     slider, term, to_float)

FRAME_S = 0.02


def recording(key):
    """Your recording, or a generated speech-like sound (with a friendly note)."""
    return load_recording(TEST_CALL, key, fallback_rate=16000, needed=False)


def frame_db(x, rate):
    """dBFS of every whole 20 ms frame. Same maths as the lab script."""
    flen = int(rate * FRAME_S)
    n = len(x) // flen
    frames = to_float(x[: n * flen]).reshape(n, flen)
    return 20 * np.log10(np.sqrt(np.mean(frames ** 2, axis=1)) + 1e-10), flen, n


def s1():
    head(("We measure how loud a sound is. RMS is a kind of 'average height' of the wave. dBFS turns that into a loudness scale where 0 is the loudest possible.",
          "Hum naapte hain ke awaaz kitni tez hai. RMS wave ki ek tarah ki 'ausat unchai' hai. dBFS use loudness ke paimane mein badalta hai jahan 0 sab se tez mumkin awaaz hai."),
         ("A voice agent must know if the caller is speaking or the line is quiet. Loudness is the first clue.",
          "Voice agent ko pata hona chahiye ke caller bol raha hai ya line khamosh hai. Loudness pehla ishara hai."))
    term("RMS (root mean square) = square every sample, take the average, then the square root. dB (decibel) = a loudness scale; every 20 dB is 10 times. "
         "dBFS = dB measured against 'full scale', the loudest value possible, so quiet sounds are NEGATIVE numbers.",
         "RMS (root mean square) = har sample ka square, phir ausat, phir square root. dB (decibel) = loudness ka paimana; har 20 dB matlab 10 guna. "
         "dBFS = dB jo 'full scale' (sab se tez mumkin qeemat) ke muqable mein naapa jaye, is liye halki awaazen MANFI numbers hoti hain.")
    if do_button("a05s1"):
        pct = slider(T("Amplitude of the sine (% of the maximum)", "Sine ki amplitude (maximum ka %)"), "a05_amp", 1, 100, 50)
        a = pct / 100
        t = np.linspace(0, 0.01, 1000)
        wave = a * np.sin(2 * np.pi * 440 * t)
        rms = float(np.sqrt(np.mean(wave ** 2)))
        db = 20 * np.log10(rms)
        fig, ax = plt.subplots(figsize=(8, 2.8))
        ax.plot(t * 1000, wave)
        ax.axhline(1, color="red", ls=":")
        ax.axhline(-1, color="red", ls=":")
        ax.set_ylim(-1.1, 1.1)
        ax.set_xlabel("Time (ms)")
        ax.set_ylabel("Height (max = 1)")
        fig.tight_layout()
        show(fig)
        formula(f"amplitude = {a:.2f}\nRMS = amplitude / sqrt(2) = {a:.2f} / 1.414 = {a / 2 ** 0.5:.3f}   (measured: {rms:.3f})\n"
                f"dBFS = 20 x log10(RMS) = 20 x log10({rms:.3f}) = {db:.1f} dBFS")
        see(f"The wave reaches height {a:.2f}; the red dotted lines are the maximum (1.0). Its loudness is {db:.1f} dBFS. "
            "Halve the amplitude and the number drops by about 6 dB. Quiet = more negative. (A full-size sine reads −3 dBFS, because RMS is about 0.7 of its peak.)",
            f"Wave {a:.2f} ki unchai tak jati hai; laal dotted lines maximum (1.0) hain. Is ki loudness {db:.1f} dBFS hai. "
            "Amplitude aadhi karein to number taqreeban 6 dB gir jata hai. Halki = zyada manfi. (Poore size ki sine −3 dBFS parhti hai, kyunki RMS uski chotii ka lagbhag 0.7 hota hai.)")


def s2():
    head(("We cut the recording into 20 ms frames and look at ONE frame in detail: its samples, its RMS and its dBFS.",
          "Hum recording ko 20 ms ke frames mein kaat'te hain aur EK frame ko tafseel se dekhte hain: us ke samples, RMS aur dBFS."),
         ("A voice call works in 20 ms pieces. One loudness number per piece tells us, 50 times a second, if someone is talking.",
          "Voice call 20 ms ke tukron mein chalti hai. Har tukre ka ek loudness number har second 50 baar batata hai ke koi bol raha hai ya nahi."))
    if do_button("a05s2"):
        x, rate, real = recording("a05s2")
        db, flen, n = frame_db(x, rate)
        formula(f"samples per frame = rate x 0.02 = {rate} x 0.02 = {flen}\nnumber of frames  = {len(x)} // {flen} = {n}  (the last partial frame is dropped)")
        i = slider(T("Frame number", "Frame number"), "a05_frame", 0, n - 1, min(n - 1, int(n * 0.3)))
        fr = to_float(x[i * flen:(i + 1) * flen])
        rms = float(np.sqrt(np.mean(fr ** 2)))
        fig, axes = plt.subplots(2, 1, figsize=(8, 4.2))
        axes[0].plot(np.arange(len(x)) / rate, to_float(x), lw=0.5)
        axes[0].axvspan(i * FRAME_S, (i + 1) * FRAME_S, color="red", alpha=0.4)
        axes[0].set_title("Whole recording (the red bar is your frame)")
        axes[0].set_xlabel("Time (s)")
        axes[1].plot(fr, ".-")
        axes[1].set_title(f"Frame {i} ({flen} samples)")
        axes[1].set_xlabel("Sample inside the frame")
        fig.tight_layout()
        show(fig)
        formula(f"RMS  = sqrt(mean(sample^2)) = {rms:.5f}\ndBFS = 20 x log10({rms:.5f}) = {db[i]:.1f} dBFS")
        see(f"The red bar on the top picture is a 20 ms slice. The bottom picture zooms into it. Its loudness is {db[i]:.1f} dBFS. "
            "Slide to a talking part and the wave gets bigger and the number rises towards 0; slide to a pause and it falls to about −50 or lower.",
            f"Upar ki tasveer mein laal patti 20 ms ka ek tukra hai. Neeche ki tasveer us ko bara karke dikhati hai. Us ki loudness {db[i]:.1f} dBFS hai. "
            "Slider ko bolne wale hisse par le jayein to wave barh jati hai aur number 0 ki taraf barhta hai; khamoshi par wo −50 ya us se neeche gir jata hai.")


def s3():
    head(("We plot the loudness of every frame over time and choose a threshold. Frames above the threshold are called 'speech', the others 'silence'.",
          "Hum har frame ki loudness waqt ke saath plot karte hain aur ek threshold chunte hain. Threshold se upar ke frames 'speech', baqi 'silence' kehlate hain."),
         ("This simple rule is the heart of VAD (voice activity detection). The agent uses it to know when to listen and when the caller has finished.",
          "Ye seedha usool VAD (voice activity detection) ka dil hai. Agent isse jaanta hai ke kab sunna hai aur caller kab bol chuka."))
    term("Threshold = a line we draw. Loud above it = speech, below it = silence. VAD = the part that decides 'is someone speaking?'.",
         "Threshold = ek line jo hum kheenchte hain. Us se upar tez = speech, neeche = silence. VAD = wo hissa jo faisla karta hai 'koi bol raha hai?'.")
    if do_button("a05s3"):
        x, rate, real = recording("a05s3")
        db, flen, n = frame_db(x, rate)
        th = slider(T("Threshold (dBFS)", "Threshold (dBFS)"), "a05_th", -80, -10, -40)
        speech = db > th
        t = np.arange(n) * FRAME_S
        fig, ax = plt.subplots(figsize=(9, 3.6))
        ax.plot(t, db, lw=1)
        ax.axhline(th, ls="--", color="red", label=f"threshold {th} dBFS")
        ax.fill_between(t, db.min() - 5, 0, where=speech, step="post", color="green", alpha=0.2, label="speech")
        ax.set_xlabel("Time (s)")
        ax.set_ylabel("dBFS")
        ax.legend(loc="upper right")
        fig.tight_layout()
        show(fig)
        sp = speech.sum() * FRAME_S
        formula(f"speech frames = {int(speech.sum())} of {n}  ->  {int(speech.sum())} x 0.02 = {sp:.2f} s of speech\n"
                f"silence time  = {n * FRAME_S:.2f} - {sp:.2f} = {n * FRAME_S - sp:.2f} s")
        see("The blue line is the loudness of each 20 ms frame. The green area is where it is above the red threshold line = 'speech'. "
            "Drag the threshold up: you lose quiet words. Drag it down: background noise turns green too. A good threshold sits in the gap between the two levels.",
            "Neeli line har 20 ms frame ki loudness hai. Hara hissa wo jagah hai jahan wo laal threshold line se upar hai = 'speech'. "
            "Threshold ko upar karein: halke alfaaz kho jate hain. Neeche karein: background shor bhi hara ho jata hai. Achha threshold dono levels ke darmiyan khali jagah mein hota hai.")
        if real:
            play(x, rate, T("your recording", "aap ki recording"))


def s4():
    head(("We look at CLIPPING: when a sound is too loud for the 16-bit ruler, the tops of the wave are cut flat. We count the clipped samples.",
          "Hum CLIPPING dekhte hain: jab awaaz 16-bit ruler ke liye bohat tez ho to wave ki choti kat kar sapaat ho jati hai. Hum clipped samples ginte hain."),
         ("Clipped audio is distorted and the speech-to-text engine mishears words. If the caller's mic clips, the agent gets worse at understanding.",
          "Clipped audio bigar jati hai aur speech-to-text engine alfaaz ghalat sunta hai. Agar caller ka mic clip kare to agent ki samajh kharab ho jati hai."),
         ("Like shouting into a microphone that is set too sensitive: the sound is cut off at the top.",
          "Jaise bohat sensitive microphone mein chillana: awaaz upar se kat jati hai."))
    term("Clipping = samples stuck at the very maximum (32767) or minimum (−32768) of the 16-bit ruler.",
         "Clipping = samples 16-bit ruler ke bilkul maximum (32767) ya minimum (−32768) par atak jate hain.")
    if do_button("a05s4"):
        gain = slider(T("Gain (how much we make the sound louder)", "Gain (awaaz kitni tez kar rahe hain)"), "a05_gain", 1.0, 4.0, 1.8, 0.1)
        rate = 8000
        t = np.arange(rate) / rate
        y = np.clip(np.round(gain * 0.5 * np.sin(2 * np.pi * 200 * t) * 32767), -32768, 32767).astype(np.int16)
        clipped = (y == 32767) | (y == -32768)
        fig, ax = plt.subplots(figsize=(8, 2.8))
        ax.plot(t[:80] * 1000, y[:80], ".-")
        ax.axhline(32767, color="red", ls=":")
        ax.axhline(-32768, color="red", ls=":")
        ax.set_xlabel("Time (ms)")
        ax.set_ylabel("Sample value")
        fig.tight_layout()
        show(fig)
        formula(f"peak wanted = {gain:.1f} x 0.5 = {gain * 0.5:.2f} of full scale\nclipped samples = {int(clipped.sum())} of {len(y)} = {100 * clipped.mean():.1f} %")
        if clipped.any():
            see("The red dotted lines are the limits of the 16-bit ruler. The wave wanted to go higher, but it is cut flat on top and bottom. That flat part is distortion; you hear a harsh buzz.",
                "Laal dotted lines 16-bit ruler ki hadden hain. Wave aur upar jana chahti thi, lekin upar neeche se sapaat kat gayi. Wo sapaat hissa bigar (distortion) hai; aap ko kharkharahat sunayi deti hai.")
        else:
            see("The wave stays inside the red limits, so nothing is cut. Raise the gain above 2.0 to see clipping begin.",
                "Wave laal hadon ke andar rehti hai, is liye kuch nahi katta. Clipping dekhne ke liye gain 2.0 se upar karein.")
        play(y, rate, T("test tone with this gain", "is gain ke saath test tone"))
        st.markdown("##### " + T("Your recording", "Aap ki recording"))
        x, r, real = recording("a05s4")
        c = int(((x == 32767) | (x == -32768)).sum())
        formula(f"clipped samples in {'your recording' if real else 'the generated sound'} = {c} of {len(x)} = {100 * c / len(x):.3f} %")
        see(("No sample touches the limits, so the recording is clean. " if c == 0 else f"{c} samples touch the limits. Move the microphone away or speak softer. ")
            + "Aim to have 0 clipped samples.",
            ("Koi sample hadd ko nahi chhoota, is liye recording saaf hai. " if c == 0 else f"{c} samples hadd ko chhoote hain. Microphone door karein ya halka bolen. ")
            + "Koshish karein ke clipped samples 0 hon.")


def s5():
    head(("We find the NOISE FLOOR: the level of the quietest 10% of frames. Then we choose a threshold a little above it.",
          "Hum NOISE FLOOR dhoondte hain: sab se khamosh 10% frames ka level. Phir us se zara upar threshold chunte hain."),
         ("Every line has some background hiss. A smart agent measures it first, and then sets the speech threshold above it, so it works in quiet rooms and noisy cars.",
          "Har line mein thora background shor hota hai. Samajhdar agent pehle usay naapta hai, phir speech threshold us se upar rakhta hai, taake wo khamosh kamre aur shor wali gari dono mein chale."))
    term("Noise floor = the loudness of the background when nobody speaks.",
         "Noise floor = jab koi nahi bolta tab background ki loudness.")
    if do_button("a05s5"):
        x, rate, real = recording("a05s5")
        db, flen, n = frame_db(x, rate)
        floor = float(np.percentile(db, 10))
        margin = slider(T("Margin above the floor (dB)", "Floor se upar margin (dB)"), "a05_margin", 3, 30, 12)
        th = floor + margin
        speech = db > th
        t = np.arange(n) * FRAME_S
        fig, ax = plt.subplots(figsize=(9, 3.4))
        ax.plot(t, db, lw=1)
        ax.axhline(floor, color="gray", ls=":", label=f"noise floor {floor:.1f}")
        ax.axhline(th, color="red", ls="--", label=f"threshold {th:.1f}")
        ax.fill_between(t, db.min() - 5, 0, where=speech, step="post", color="green", alpha=0.2)
        ax.set_xlabel("Time (s)")
        ax.set_ylabel("dBFS")
        ax.legend(loc="upper right")
        fig.tight_layout()
        show(fig)
        formula(f"noise floor = 10th percentile of all frame levels = {floor:.1f} dBFS\nthreshold = floor + margin = {floor:.1f} + {margin} = {th:.1f} dBFS\n"
                f"speech = {speech.sum() * FRAME_S:.2f} s,  peak frame = {db.max():.1f} dBFS")
        see(f"The grey dotted line is the noise floor ({floor:.1f} dBFS): the hiss of the room. The red line sits {margin} dB above it. "
            "Frames above the red line are speech. If the room gets noisier, the floor rises and the threshold follows it automatically.",
            f"Grey dotted line noise floor ({floor:.1f} dBFS) hai: kamre ki sansanahat. Laal line us se {margin} dB upar hai. "
            "Laal line se upar ke frames speech hain. Kamra zyada shor wala ho to floor upar jata hai aur threshold khud us ke saath upar chala jata hai.")


STEPS = [
    (("RMS and dBFS", "RMS aur dBFS"), s1),
    (("Cut the sound into 20 ms frames", "Awaaz ko 20 ms ke frames mein kaatein"), s2),
    (("Loudness over time and a threshold", "Waqt ke saath loudness aur threshold"), s3),
    (("Clipping", "Clipping"), s4),
    (("The noise floor", "Noise floor"), s5),
]

REMEMBER = [
    ("fs = sample rate. One 20 ms frame has fs × 0.02 samples.", "fs = sample rate. 20 ms ke ek frame mein fs × 0.02 samples hote hain."),
    ("RMS = square root of the mean of the squares. dBFS = 20·log10(RMS). Quiet = negative.", "RMS = squares ke ausat ka square root. dBFS = 20·log10(RMS). Halki = manfi."),
    ("Every 6 dB less is half the amplitude; every 20 dB less is 10 times quieter.", "Har 6 dB kam matlab aadhi amplitude; har 20 dB kam matlab 10 guna dheemi."),
    ("Threshold: frames above it = speech, below = silence (basic VAD).", "Threshold: us se upar ke frames = speech, neeche = silence (basic VAD)."),
    ("Clipped samples (±32767/−32768) mean distortion. Noise floor = level of the quietest 10% of frames.",
     "Clipped samples (±32767/−32768) matlab bigar. Noise floor = sab se khamosh 10% frames ka level."),
]

QUIZ = [
    (("A sound is very quiet. What dBFS number do you expect?", "Awaaz bohat halki hai. Kaun sa dBFS number aap ko expect hoga?"),
     [("Close to 0", "0 ke bilkul qareeb"), ("A big negative number, like −60", "Bara manfi number, jaise −60"), ("A big positive number", "Bara musbat number")], 1,
     ("dBFS is measured against the loudest possible value (0), so quieter sounds are further below 0.",
      "dBFS sab se tez mumkin qeemat (0) ke muqable mein naapa jata hai, is liye halki awaazen 0 se zyada neeche hoti hain.")),
    (("You raise the threshold from −40 to −20 dBFS. What happens?", "Aap threshold ko −40 se −20 dBFS par le jate hain. Kya hota hai?"),
     [("More frames count as speech", "Zyada frames speech ginay jate hain"), ("Fewer frames count as speech", "Kam frames speech ginay jate hain"), ("Nothing changes", "Kuch nahi badalta")], 1,
     ("A higher bar is harder to pass, so only the loudest frames are speech.", "Unchi laker paar karna mushkil hai, is liye sirf sab se tez frames speech banate hain.")),
    (("What does clipping mean?", "Clipping ka kya matlab hai?"),
     [("The tops of the wave are cut flat", "Wave ki choti kat kar sapaat ho jati hai"), ("The sound is too quiet", "Awaaz bohat halki hai"), ("The file is too short", "File bohat chhoti hai")], 0,
     ("The sound was too loud for the 16-bit limits, so samples are stuck at the maximum and the wave shape is destroyed.",
      "Awaaz 16-bit ki hadd ke liye bohat tez thi, is liye samples maximum par atak gaye aur wave ki shakal bigar gayi.")),
]

EXPLAIN = [
    ("file", "Which recording was analysed, its sample rate and how many samples are in one 20 ms frame.", "Kaun si recording dekhi gayi, us ka sample rate aur 20 ms ke ek frame ke samples."),
    ("duration", "Length of the recording and the number of 20 ms frames.", "Recording ki lambai aur 20 ms ke frames ki tadad."),
    ("speech time", "How long the loudness was above −40 dBFS (speech) and the percentage of all frames.", "Kitni der loudness −40 dBFS se upar rahi (speech) aur kul frames ka fisad."),
    ("silence time", "The rest of the time: silence.", "Baqi waqt: khamoshi."),
    ("noise floor", "The level of the quietest 10% of frames: the background noise.", "Sab se khamosh 10% frames ka level: background shor."),
    ("peak frame", "The loudest 20 ms frame.", "Sab se tez 20 ms ka frame."),
    ("clipped samples", "How many samples hit the limits of the 16-bit ruler. 0 is good.", "Kitne samples 16-bit ruler ki hadd par pahunche. 0 achhi baat hai."),
]


def page():
    run_lesson("A05", ("A05 Loudness", "A05 Loudness (awaaz ki tezi)"), STEPS, REMEMBER, QUIZ, EXPLAIN, needs=TEST_CALL)
