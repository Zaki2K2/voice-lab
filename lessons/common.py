"""Shared helpers for all lessons: language, steps, quiz, plots, audio, running real scripts."""
import io
import os
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import streamlit as st

from voice_lab.audio_utils import read_wav, run_ffmpeg, sine, spectrum, to_float, to_int16, write_wav

ROOT = Path(__file__).resolve().parent.parent
SAMPLES = ROOT / "samples"
TEST_CALL = SAMPLES / "test_call.wav"
VOICE_8K = SAMPLES / "voice_8k.wav"
SETUP_PAGE = "Setup / Recording"

SCRIPTS = {
    "A02": "L2/a02_nyquist.py", "A03": "L3/a03_pcm_maths.py", "A04": "L4/a04_mulaw.py",
    "A05": "L5/a05_loudness.py", "A06": "L6/a06_resampling.py",
}


# ---------- language ----------

def T(en, ur):
    """Return the text in the language chosen in the sidebar."""
    return ur if st.session_state.get("lang") == "Roman Urdu" else en


# ---------- small widgets that keep their value when you press Back / Next ----------

def slider(label, key, lo, hi, default, step=1):
    """A slider that remembers its value (Streamlit forgets widgets that are not on screen)."""
    v = st.slider(label, lo, hi, st.session_state.get("v_" + key, default), step, key="w_" + key)
    st.session_state["v_" + key] = v
    return v


def option_slider(label, key, options, default):
    """Same idea for a slider with a list of choices."""
    v = st.select_slider(label, options=options, value=st.session_state.get("v_" + key, default),
                         key="w_" + key)
    st.session_state["v_" + key] = v
    return v


def do_button(key, label=None):
    """The 'Do it' button. It stays pressed (sticky) so sliders below keep working."""
    st.markdown("#### " + T("Do it", "Karke dekhein"))
    if st.button(label or T("Do it", "Karo"), key="btn_" + key):
        st.session_state["done_" + key] = True
    return st.session_state.get("done_" + key, False)


def head(what, why, analogy=None):
    """The 'What we are doing' and 'Why' parts of a step. Each argument is (english, roman urdu)."""
    st.markdown("#### " + T("What we are doing", "Hum kya kar rahe hain"))
    st.write(T(*what))
    if analogy:
        st.caption("💡 " + T(*analogy))
    st.markdown("#### " + T("Why", "Kyun zaroori hai"))
    st.write(T(*why))


def see(en, ur):
    """The 'What you see' sentence under a number, plot or sound."""
    st.info("👀 **" + T("What you see:", "Aap ne kya dekha:") + "** " + T(en, ur))


def formula(text):
    """Show a formula with the real numbers filled in."""
    st.code(text, language=None)


def term(en, ur):
    """A small box that explains a new word."""
    st.success("📖 " + T(en, ur))


# ---------- audio and plots ----------

def wav_bytes(x, rate):
    """int16 samples + rate label -> WAV file bytes in memory."""
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(int(rate))
        w.writeframes(np.asarray(x, dtype="<i2").tobytes())
    return buf.getvalue()


def play(x, rate, label):
    """Audio player with a caption showing rate and duration."""
    st.caption(f"🔊 {label} — {int(rate)} Hz, {len(x) / rate:.2f} s, {len(x)} samples")
    st.audio(wav_bytes(x, rate), format="audio/wav")


def show(fig):
    """Show and close a matplotlib figure."""
    st.pyplot(fig)
    plt.close(fig)


def spec_fig(x, rate, title, xmax=None, marks=(), ylim=(-140, 5)):
    """Spectrum plot: x axis = frequency (Hz), y axis = level (dB). marks = [(Hz, label, colour)]."""
    f, db = spectrum(x, rate)
    fig, ax = plt.subplots(figsize=(7, 3))
    ax.plot(f, db)
    for hz, text, colour in marks:
        ax.axvline(hz, ls="--", color=colour)
        ax.text(hz, ylim[1] - 12, " " + text, color=colour)
    ax.set_title(title)
    ax.set_xlabel("Frequency (Hz)")
    ax.set_ylabel("Level (dB)")
    ax.set_ylim(*ylim)
    ax.set_xlim(0, xmax or rate / 2)
    fig.tight_layout()
    return fig


def level_at(x, rate, f0, width=20):
    """Highest dB level within f0 +/- width Hz."""
    f, db = spectrum(x, rate)
    return float(db[np.abs(f - f0) <= width].max())


def peak_freq(x, rate):
    """Frequency of the strongest peak, using the given rate label."""
    f, db = spectrum(x, rate)
    return float(f[db.argmax()])


# ---------- recordings ----------

def go_to_setup():
    """Callback: switch to the Setup page."""
    st.session_state["page"] = SETUP_PAGE


def missing_recording(path, key, needed=True):
    """Friendly note + button when a recording is missing."""
    st.warning(T(
        f"I cannot find samples/{path.name}. Please record your voice first. "
        + ("Until then this step uses a generated sound, so you can still learn." if not needed else ""),
        f"Mujhe samples/{path.name} nahi mili. Pehle apni awaaz record karein. "
        + ("Tab tak ye step banayi hui awaaz use karta hai, taake aap seekh sakein." if not needed else "")))
    st.button(T("Go to the recording page", "Recording page par jayein"), key="goto_" + key, on_click=go_to_setup)


def demo_voice(rate=16000, seconds=4.0):
    """A made-up 'speech-like' sound: two loud bursts with quiet noise between them."""
    t = np.arange(int(rate * seconds)) / rate
    rng = np.random.default_rng(1)
    x = 0.002 * rng.standard_normal(len(t))
    for a, b in [(0.5, 1.5), (2.2, 3.4)]:
        m = (t >= a) & (t < b)
        env = np.sin(np.pi * (t[m] - a) / (b - a)) ** 0.5
        wob = 1 + 0.4 * np.sin(2 * np.pi * 4 * t[m])
        x[m] += 0.3 * env * wob * (np.sin(2 * np.pi * 150 * t[m]) + 0.5 * np.sin(2 * np.pi * 300 * t[m])
                                   + 0.3 * np.sin(2 * np.pi * 450 * t[m]))
    return to_int16(np.clip(x, -1, 1))


def demo_8k(seconds=2.0):
    """A generated 8 kHz sound with a 440 Hz tone and a softer 880 Hz tone."""
    return to_int16(sine(440, 8000, seconds, 0.4) + sine(880, 8000, seconds, 0.15))


def load_recording(path, key, fallback_rate=16000, needed=False):
    """Return (samples, rate, is_real). Falls back to a generated sound and shows a friendly note."""
    if path.exists():
        try:
            x, rate = read_wav(path)
            return x, rate, True
        except (SystemExit, Exception):
            st.error(T(f"{path.name} could not be read. Record it again.",
                       f"{path.name} parhi nahi ja saki. Dobara record karein."))
    missing_recording(path, key, needed)
    return demo_voice(fallback_rate), fallback_rate, False


# ---------- running the real lab script ----------

def run_script(lab):
    """Run the real lab script with subprocess. Saves output and pass/fail in session_state."""
    script = ROOT / SCRIPTS[lab]
    extra = []
    if lab == "A03" and not (ROOT / "L1" / "test_tone_440hz.wav").exists() and TEST_CALL.exists():
        extra = [str(TEST_CALL)]  # the script's default file is missing, so give it your recording
    result = subprocess.run(
        [sys.executable, str(script), *extra], cwd=ROOT, capture_output=True, text=True,
        encoding="utf-8", errors="replace", timeout=600,
        env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    out = result.stdout
    if result.stderr.strip():
        out += "\n--- errors ---\n" + result.stderr
    ok, why = check_result(lab, result.returncode, result.stdout)
    for k, v in (("logs", out), ("status", "pass" if ok else "fail"), ("why", why)):
        st.session_state.setdefault(k, {})[lab] = v
    return ok


def check_result(lab, code, out):
    """Compare the printed result with the lab's pass condition. Returns (ok, sentence)."""
    if code != 0 and lab == "A05" and not TEST_CALL.exists():
        return False, "No recording yet: samples/test_call.wav is missing. Record it on the Setup page first."
    if code != 0 and lab == "A03" and not (ROOT / "L1" / "test_tone_440hz.wav").exists() and not TEST_CALL.exists():
        return False, "No WAV to read: L1/test_tone_440hz.wav and samples/test_call.wav are both missing."
    if code != 0:
        return False, "The script stopped with an error (exit code %d); see the output." % code
    if lab == "A02":
        if out.strip().endswith("PASS"):
            m = re.search(r"difference\s+([\d.]+) dB", out)
            return True, f"Aliasing shows: the naive file is {m.group(1) if m else '?'} dB louder at 3 kHz than the filtered one (needs 60 or more)."
        return False, "The naive file is not about -6 dB at 3 kHz or is less than 60 dB above the filtered file."
    if lab == "A03":
        if "(standard)" in out:
            return True, "The file size equals data size + 44 bytes, so the four header numbers predict it exactly."
        return False, "The header is not 44 bytes, so the file has extra chunks and the maths does not match."
    if lab == "A04":
        if "(PASS)" not in out:
            return False, "Our decoder does not match ffmpeg on all 256 byte values."
        if "encoder FAIL" in out:
            return False, "Our encoder differs from ffmpeg by more than 1 step on your voice."
        if "encoder PASS" in out:
            return True, "Decoder matches ffmpeg on 256/256 bytes and the encoder is within 1 step on your voice."
        return True, "Decoder matches ffmpeg on 256/256 bytes. The encoder test was skipped because there is no voice recording."
    if lab == "A05":
        sp = re.search(r"speech time\s+([\d.]+) s", out)
        si = re.search(r"silence time\s+([\d.]+) s", out)
        if sp and si and float(sp.group(1)) > 0 and float(si.group(1)) > 0:
            return True, f"Found both speech ({sp.group(1)} s) and silence ({si.group(1)} s), so the threshold separates them."
        return False, "The recording has no speech or no silence at the -40 dBFS threshold."
    if lab == "A06":
        if "pitch check PASS" in out:
            return True, "The tone reads as 440 / 880 / 220 / 440 / 440 Hz, as expected."
        return False, "The pitch of the five tone files is not 440 / 880 / 220 / 440 / 440 Hz."
    return False, "Unknown lab."


def real_script_step(lab, explain, needs=None):
    """Last-but-one part of a lesson: run the real script and explain each printed line.
    explain = [(line starts with, english, roman urdu)]"""
    head((f"We run the real lab script {SCRIPTS[lab]}. It does all the steps above in one go and prints the result.",
          f"Hum asli lab script {SCRIPTS[lab]} chalate hain. Ye upar ke sare qadam ek saath karti hai aur result print karti hai."),
         ("The script is the 'official' check. If it says PASS, your lab is done.",
          "Ye script 'official' check hai. Agar PASS likha aaye to aap ka lab mukammal hai."))
    blocked = False
    if needs is not None and not needs.exists():
        missing_recording(needs, "real_" + lab, needed=True)
        blocked = True
    st.markdown("#### " + T("Do it", "Karke dekhein"))
    if st.button(T("Run the real lab script", "Asli lab script chalayein"), key="real_" + lab, disabled=blocked):
        with st.spinner(T("Running...", "Chal raha hai...")):
            run_script(lab)
    if lab in st.session_state.get("logs", {}):
        st.code(st.session_state["logs"][lab])
        if st.session_state["status"][lab] == "pass":
            st.success(st.session_state["why"][lab])
        else:
            st.error(st.session_state["why"][lab])
        st.markdown("#### " + T("What each line means", "Har line ka matlab"))
        for line in st.session_state["logs"][lab].splitlines():
            if not line.strip() or line.startswith("---"):
                continue
            meaning = next((T(en, ur) for start, en, ur in explain if line.strip().startswith(start)), None)
            st.code(line, language=None)
            if meaning:
                st.caption("➜ " + meaning)


# ---------- remember box and quiz ----------

def remember_step(points):
    """points = [(english, roman urdu)]"""
    st.success("### " + T("Remember this", "Ye yaad rakhein") + "\n\n"
               + "\n".join("- " + T(en, ur) for en, ur in points))


def quiz_step(lab, questions):
    """questions = [(question(en,ur), [option(en,ur)...], correct index, explanation(en,ur))]"""
    st.write(T("Answer the 3 questions. You get feedback at once.", "3 sawalon ke jawab dein. Jawab foran milega."))
    score = 0
    for i, (q, opts, right, why) in enumerate(questions):
        st.markdown(f"**{i + 1}. {T(*q)}**")
        labels = [T(*o) for o in opts]  # text in the current language
        choice = st.radio("answer", list(range(len(opts))), index=None, key=f"quiz_{lab}_{i}",
                          format_func=labels.__getitem__, label_visibility="collapsed")
        if choice is None:
            continue
        if choice == right:
            score += 1
            st.success("✅ " + T("Correct! ", "Bilkul sahi! ") + T(*why))
        else:
            st.error("❌ " + T("Not quite. ", "Theek nahi. ") + T("The right answer is: ", "Sahi jawab hai: ")
                     + T(*opts[right]) + ". " + T(*why))
    answered = sum(st.session_state.get(f"quiz_{lab}_{i}") is not None for i in range(len(questions)))
    if answered == len(questions):
        st.metric(T("Your score", "Aap ka score"), f"{score} / {len(questions)}")


# ---------- the lesson runner (steps with Back / Next) ----------

def _move(key, delta, total):
    st.session_state[key] = max(0, min(total - 1, st.session_state.get(key, 0) + delta))


def run_lesson(lab, title, steps, remember, quiz, script_explain=None, needs=None):
    """steps = [((title en, title ur), function)]. Adds Remember, Quiz and Real script steps."""
    all_steps = list(steps) + [(("Remember this", "Ye yaad rakhein"), lambda: remember_step(remember)),
                               (("Quiz", "Quiz"), lambda: quiz_step(lab, quiz))]
    if script_explain is not None:
        all_steps.append((("Run the real lab script", "Asli lab script chalayein"),
                          lambda: real_script_step(lab, script_explain, needs)))
    total = len(all_steps)
    key = f"{lab}_step"
    n = min(st.session_state.get(key, 0), total - 1)

    st.title(T(*title))
    st.progress((n + 1) / total, text=f"{T('Step', 'Qadam')} {n + 1} {T('of', '/')} {total}")
    st.header(f"{n + 1}. {T(*all_steps[n][0])}")
    all_steps[n][1]()

    st.divider()
    left, right, _ = st.columns([1, 1, 4])
    left.button("⬅ " + T("Back", "Peechay"), key=f"back_{lab}", disabled=n == 0,
                on_click=_move, args=(key, -1, total))
    right.button(T("Next", "Aagay") + " ➡", key=f"next_{lab}", disabled=n == total - 1,
                 on_click=_move, args=(key, 1, total))
