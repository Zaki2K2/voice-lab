"""Voice Lab teaching app. Start with: uv run streamlit run app.py"""
import importlib.util
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
import streamlit as st

from lessons import a01, a02, a03, a04, a05, a06, glossary
from lessons.common import SAMPLES, SCRIPTS, SETUP_PAGE, T, TEST_CALL, VOICE_8K, play, run_script

ICON = {"not run": "⚪ not run", "pass": "✅ pass", "fail": "❌ fail"}
NAMES = {"A01": "System map", "A02": "Sampling and Nyquist", "A03": "PCM and frame maths",
         "A04": "mu-law", "A05": "Loudness", "A06": "Resampling"}
FOLDERS = {"A01": "L1", "A02": "L2", "A03": "L3", "A04": "L4", "A05": "L5", "A06": "L6"}
RUN_ORDER = ["A03", "A02", "A04", "A05", "A06"]  # L3, L2, L4, L5, L6


# ---------- small helpers ----------

def ffmpeg_ok():
    """True if ffmpeg runs."""
    try:
        return subprocess.run(["ffmpeg", "-version"], capture_output=True, timeout=20).returncode == 0
    except Exception:
        return False


def have_package(name):
    """True if a python package can be imported."""
    return importlib.util.find_spec(name) is not None


def convert_to_samples(data, suffix):
    """Convert audio bytes into test_call.wav (mono 16 kHz 16-bit) and voice_8k.wav (8 kHz)."""
    SAMPLES.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / f"input{suffix}"
        src.write_bytes(data)
        steps = [
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src),
             "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(TEST_CALL)],
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(TEST_CALL),
             "-ac", "1", "-ar", "8000", "-c:a", "pcm_s16le", str(VOICE_8K)],
        ]
        for cmd in steps:
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode != 0:
                st.error("ffmpeg failed: " + r.stderr)
                return False
    return True


# ---------- pages ----------

def page_home():
    st.title(T("Voice Lab: learn step by step", "Voice Lab: qadamba qadam seekhein"))
    st.write(T("Each lab is a small lesson. You press Next, try things with sliders, hear the sound, and answer a short quiz.",
               "Har lab ek chhota sabaq hai. Aap Next dabate hain, sliders se tajurba karte hain, awaaz sunte hain, aur chhota quiz hal karte hain."))
    st.info(T("**Start here:** 1) Record your voice on the Setup page (2 minutes). 2) Open **A01 System map**. 3) Then **A02**, A03, A04, A05, A06. "
              "Use the Glossary in the menu when you meet a new word.",
              "**Yahan se shuru karein:** 1) Setup page par apni awaaz record karein (2 minute). 2) **A01 System map** kholein. 3) Phir **A02**, A03, A04, A05, A06. "
              "Koi naya lafz aaye to menu mein Glossary dekhein."))

    table = st.empty()

    def draw_table():
        rows = [{"Lab": k, T("Name", "Naam"): v, T("Folder", "Folder"): FOLDERS[k],
                 T("Real script status", "Asli script ka status"): ICON[st.session_state.get("status", {}).get(k, "not run")] if k != "A01" else "-"}
                for k, v in NAMES.items()]
        table.table(rows)

    draw_table()
    st.caption(T("Status comes from the last time the real lab script was run in this session.",
                 "Status us waqt ka hai jab is session mein asli lab script aakhri baar chali."))
    if st.button(T("Run all real lab scripts", "Sari asli lab scripts chalayein")):
        bar = st.progress(0.0)
        for i, lab in enumerate(RUN_ORDER):
            bar.progress(i / len(RUN_ORDER), text=f"Running {lab} ({SCRIPTS[lab]})...")
            run_script(lab)
            draw_table()
            ok = st.session_state["status"][lab] == "pass"
            with st.expander(f"{lab} — {'pass' if ok else 'fail'}", expanded=not ok):
                st.code(st.session_state["logs"][lab])
                st.caption(st.session_state["why"][lab])
        bar.progress(1.0, text="Done")


def page_setup():
    st.title(T("Setup / Recording", "Setup / Recording"))
    st.write(T("Record a few seconds of your own voice. The lessons use it. (Use only your own voice and no private information.)",
               "Apni awaaz ke chand second record karein. Lessons use istemal karte hain. (Sirf apni awaaz aur koi zaati maloomat nahi.)"))

    st.subheader(T("Checks", "Jaanch"))
    checks = [
        ("ffmpeg works", ffmpeg_ok()), ("numpy installed", have_package("numpy")),
        ("scipy installed", have_package("scipy")), ("matplotlib installed", have_package("matplotlib")),
        ("samples/test_call.wav exists", TEST_CALL.exists()), ("samples/voice_8k.wav exists", VOICE_8K.exists()),
    ]
    for text, ok in checks:
        st.write(("✅ " if ok else "❌ ") + text)

    st.subheader(T("Record from the microphone", "Microphone se record karein"))
    st.caption(T("Saving a new recording replaces samples/test_call.wav and samples/voice_8k.wav.",
                 "Nayi recording save karne se samples/test_call.wav aur samples/voice_8k.wav badal jati hain."))
    rec = st.audio_input(T("Record a short test call (a few seconds of speech)", "Chhoti test call record karein (chand second bolna)"))
    if rec is not None and st.button(T("Save recording", "Recording save karein")):
        if convert_to_samples(rec.getvalue(), ".wav"):
            st.success("Saved samples/test_call.wav (16 kHz) and samples/voice_8k.wav (8 kHz).")

    st.subheader(T("Or upload a file", "Ya file upload karein"))
    up = st.file_uploader("WAV or M4A", type=["wav", "m4a"])
    if up is not None and st.button(T("Convert uploaded file", "Upload ki hui file convert karein")):
        if convert_to_samples(up.getvalue(), Path(up.name).suffix):
            st.success("Saved samples/test_call.wav (16 kHz) and samples/voice_8k.wav (8 kHz).")

    st.subheader(T("Current files", "Maujooda files"))
    found = False
    for p in (TEST_CALL, VOICE_8K):
        if p.exists():
            with wave.open(str(p), "rb") as w:
                x = w.readframes(w.getnframes())
                play(np.frombuffer(x, dtype="<i2"), w.getframerate(), p.name)
            found = True
    if not found:
        st.info(T("No recording yet.", "Abhi tak koi recording nahi."))


# ---------- main ----------

PAGES = {
    "Home": page_home,
    SETUP_PAGE: page_setup,
    "Glossary": glossary.page,
    "A01 System map": a01.page,
    "A02 Sampling and Nyquist": a02.page,
    "A03 PCM and frame maths": a03.page,
    "A04 mu-law": a04.page,
    "A05 Loudness": a05.page,
    "A06 Resampling": a06.page,
}

st.set_page_config(page_title="Voice Lab", layout="wide")
st.html(Path(__file__).with_name(".streamlit") / "clay.css")
for key in ("status", "logs", "why"):
    st.session_state.setdefault(key, {})

st.sidebar.radio("Language / Zabaan", ["Simple English", "Roman Urdu"], key="lang")
page = st.sidebar.radio("Menu", list(PAGES), key="page")
with st.container(key="voice-lab-page"):
    PAGES[page]()
