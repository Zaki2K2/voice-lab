"""Lesson A01: the system map of a voice agent."""
import streamlit as st

from .common import ROOT, T, do_button, head, run_lesson, see, term

# One entry per hop: key, name (en, ur), what it does, data in, data out, lab that teaches it
HOPS = [
    ("mic", ("1. Microphone", "1. Microphone"),
     ("Turns the caller's voice (air movement) into numbers, thousands of times every second.", "Caller ki awaaz (hawa ki harkat) ko numbers mein badalta hai, har second hazaron baar."),
     ("Sound waves", "Awaaz ki lehrein"), ("PCM samples (numbers)", "PCM samples (numbers)"),
     "A02 Sampling, A03 PCM maths"),
    ("tr1", ("2. Transport in", "2. Transport (andar)"),
     ("Carries the audio over the phone network in small 20 ms packets, squeezed with a codec such as mu-law.", "Awaaz ko phone network par 20 ms ke chhote packets mein le jata hai, mu-law jaise codec se dabaa kar."),
     ("20 ms audio frames", "20 ms ke audio frames"), ("Packets (mu-law bytes)", "Packets (mu-law bytes)"),
     "A04 mu-law, A03 frame maths"),
    ("vad", ("3. VAD", "3. VAD"),
     ("Voice Activity Detection: decides if someone is speaking or it is silence.", "Voice Activity Detection: faisla karta hai ke koi bol raha hai ya khamoshi hai."),
     ("Audio frames", "Audio frames"), ("Speech / silence flag", "Speech / silence ka nishan"),
     "A05 Loudness"),
    ("stt", ("4. STT", "4. STT"),
     ("Speech-to-text: listens to the speech and writes the words. It often wants 16 kHz audio.", "Speech-to-text: bolna sun kar alfaaz likhta hai. Ye aksar 16 kHz audio mangta hai."),
     ("Speech audio (16 kHz)", "Bolti awaaz (16 kHz)"), ("Text", "Text"),
     "A06 Resampling (8 kHz → 16 kHz)"),
    ("llm", ("5. LLM", "5. LLM"),
     ("Large language model: the brain. It reads the text and writes the answer.", "Large language model: dimagh. Text parhta hai aur jawab likhta hai."),
     ("Text (what the caller said)", "Text (caller ne kya kaha)"), ("Text (the reply)", "Text (jawab)"),
     "Not in these labs (later course)", ),
    ("tts", ("6. TTS", "6. TTS"),
     ("Text-to-speech: turns the reply text into a voice. Often makes 16 or 24 kHz audio.", "Text-to-speech: jawab ke text ko awaaz mein badalta hai. Aksar 16 ya 24 kHz audio banata hai."),
     ("Text", "Text"), ("Speech audio (16/24 kHz)", "Awaaz (16/24 kHz)"),
     "A06 Resampling (rate labels)"),
    ("tr2", ("7. Transport out", "7. Transport (bahar)"),
     ("Converts the audio down to 8 kHz, filters it (no aliasing!), encodes mu-law and sends packets back.", "Audio ko 8 kHz par laata hai, filter karta hai (aliasing nahi!), mu-law mein encode karke packets wapas bhejta hai."),
     ("Speech audio", "Awaaz ka audio"), ("Packets (mu-law bytes)", "Packets (mu-law bytes)"),
     "A02 Nyquist, A04 mu-law"),
    ("spk", ("8. Speaker", "8. Speaker"),
     ("The caller's phone plays the numbers back as sound. The rate label must be right or the voice is too fast or slow.", "Caller ka phone numbers ko wapas awaaz banata hai. Rate label sahi na ho to awaaz tez ya dheemi ho jati hai."),
     ("PCM samples", "PCM samples"), ("Sound waves", "Awaaz ki lehrein"),
     "A03 PCM maths, A06 Resampling"),
]


def diagram(selected):
    """Graphviz picture of the 8 hops. The selected hop is yellow."""
    lines = ['digraph { rankdir=LR; node [shape=box, style="rounded,filled", fillcolor="#e8eefc", fontsize=12];']
    for key, name, *_ in HOPS:
        fill = "#ffd966" if key == selected else "#e8eefc"
        lines.append(f'{key} [label="{name[0]}", fillcolor="{fill}"];')
    lines.append(" -> ".join(h[0] for h in HOPS) + ";")
    lines.append("}")
    return "\n".join(lines)


def pick(key):
    st.session_state["a01_hop"] = key


def s1():
    head(("A voice agent is a chain of 8 hops. Your caller's voice goes through all of them, and the answer comes back through the same road.",
          "Voice agent 8 hops ki zanjeer hai. Caller ki awaaz in sab se guzarti hai, aur jawab usi raaste se wapas aata hai."),
         ("When something sounds wrong on a call, you must know WHICH hop broke. This map is your guide for the whole course.",
          "Jab call mein kuch ghalat lage to aap ko pata hona chahiye KAUN sa hop kharab hai. Ye naqsha poore course mein aap ka rehnuma hai."),
         ("Think of a relay race: each runner (hop) takes the baton (the data), changes it a little, and passes it on.",
          "Relay race ki tarah socho: har daurne wala (hop) batton (data) leta hai, thora badalta hai, aur aage deta hai."))
    term("Hop = one stop on the road. Transport = the network that carries the audio. Packet = a small parcel of data.",
         "Hop = raaste ka ek parao. Transport = wo network jo audio le jata hai. Packet = data ka chhota parcel.")
    if do_button("a01s1", T("Show the map", "Naqsha dikhayein")):
        sel = st.session_state.get("a01_hop", "mic")
        st.graphviz_chart(diagram(sel))
        st.write(T("Click a hop:", "Kisi hop par click karein:"))
        cols = st.columns(len(HOPS))
        for col, (key, name, *_rest) in zip(cols, HOPS):
            col.button(T(*name), key="hop_" + key, on_click=pick, args=(key,), use_container_width=True,
                       type="primary" if key == sel else "secondary")
        hop = next(h for h in HOPS if h[0] == sel)
        _, name, what, din, dout, lab = hop
        st.markdown(f"### {T(*name)}")
        st.write("**" + T("What it does", "Ye kya karta hai") + ":** " + T(*what))
        st.write("**" + T("Data in", "Data andar") + ":** " + T(*din))
        st.write("**" + T("Data out", "Data bahar") + ":** " + T(*dout))
        st.write("**" + T("Which lab teaches it", "Kaun sa lab sikhata hai") + ":** " + lab)
        see("The yellow box in the picture is the hop you clicked. Click the others one by one and notice how the data changes shape: sound → numbers → packets → text → text → sound.",
            "Tasveer mein peela dabba wo hop hai jis par aap ne click kiya. Baqi par bari bari click karein aur dekhein data ki shakal kaise badalti hai: awaaz → numbers → packets → text → text → awaaz.")


def s2():
    head(("We follow the DATA along the road and see what form it has at each hop.",
          "Hum DATA ke saath raaste par chalte hain aur dekhte hain har hop par us ki shakal kya hai."),
         ("Most audio bugs are 'wrong form at the wrong place': wrong sample rate, wrong codec, wrong label. This table shows where each form lives.",
          "Zyada tar audio bugs 'ghalat jagah ghalat shakal' ke hote hain: ghalat sample rate, ghalat codec, ghalat label. Ye table dikhata hai har shakal kahan hoti hai."))
    if do_button("a01s2"):
        rows = [
            ("Microphone", "PCM 16-bit", "48 000 Hz (laptop) / 8000 Hz (phone)", "320 bytes per 20 ms at 8000 Hz"),
            ("Transport in", "mu-law (8-bit)", "8000 Hz", "160 bytes per 20 ms"),
            ("VAD", "PCM 16-bit", "8000 or 16 000 Hz", "one loudness number per 20 ms"),
            ("STT", "PCM 16-bit", "16 000 Hz", "text"),
            ("LLM", "text", "-", "words"),
            ("TTS", "PCM 16-bit", "16 000 / 24 000 Hz", "audio"),
            ("Transport out", "mu-law (8-bit)", "8000 Hz", "160 bytes per 20 ms"),
            ("Speaker", "PCM 16-bit", "8000 Hz", "sound"),
        ]
        st.table({T("Hop", "Hop"): [r[0] for r in rows], T("Form", "Shakal"): [r[1] for r in rows],
                  T("Sample rate", "Sample rate"): [r[2] for r in rows], T("Size / output", "Size / output"): [r[3] for r in rows]})
        see("The rate changes along the road: 8000 → 16000 (for STT) → 24000 (from TTS) → 8000 again. Every change needs correct resampling (A06) and filtering (A02). "
            "mu-law (A04) only lives on the phone line, because it halves the size: 160 bytes instead of 320 for every 20 ms.",
            "Rate raaste mein badalta hai: 8000 → 16000 (STT ke liye) → 24000 (TTS se) → phir 8000. Har tabdeeli ke liye sahi resampling (A06) aur filter (A02) chahiye. "
            "mu-law (A04) sirf phone line par hota hai, kyunki ye size aadha kar deta hai: har 20 ms ke 320 ki jagah 160 bytes.")


def s3():
    head(("We connect each lab to the hop it teaches. After this you know where every lab fits.",
          "Hum har lab ko us hop se jorte hain jo wo sikhata hai. Iske baad aap ko pata hoga har lab kahan fit hota hai."),
         ("Knowing the map makes the labs less abstract: each one fixes a real problem on a real call.",
          "Naqsha pata ho to labs kam mushkil lagte hain: har lab asli call ki asli problem theek karta hai."))
    if do_button("a01s3"):
        st.table({
            "Lab": ["A02", "A03", "A04", "A05", "A06"],
            T("Topic", "Mauzoo"): ["Sampling and Nyquist", "PCM and frame maths", "mu-law", "Loudness", "Resampling"],
            T("Hops it helps", "Kin hops mein kaam aata hai"): ["1 Microphone, 7 Transport out", "1 Microphone, 2 Transport in, 8 Speaker",
                                                                "2 Transport in, 7 Transport out", "3 VAD", "4 STT, 6 TTS, 8 Speaker"],
            T("Real problem it solves", "Asli masla jo hal karta hai"): ["Strange whistles after downsampling", "Wrong sizes, clicks, wrong timing",
                                                                         "Calls too big for the line, rough sound", "Agent cuts in or never answers", "Chipmunk or slow-motion voice"],
        })
        see("Each row is one lab. The LLM (hop 5) is not in these labs: it works with text, and these labs are all about audio. Start with A02, the first problem on the road.",
            "Har row ek lab hai. LLM (hop 5) in labs mein nahi: wo text par kaam karta hai, aur ye labs audio ke baare mein hain. A02 se shuru karein, raaste ki pehli problem.")


def s4():
    head(("Draw your own map of the 8 hops by hand on paper, take a photo, and upload it here. It is saved as L1/system_map.png.",
          "Apne haath se kaghaz par 8 hops ka apna naqsha banayein, tasveer khainchein aur yahan upload karein. Ye L1/system_map.png ke naam se save hogi."),
         ("Drawing it yourself is the best way to remember it. Your map is also your first deliverable for the course.",
          "Khud banana yaad rakhne ka sab se behtar tareeqa hai. Aap ka naqsha course ka pehla kaam (deliverable) bhi hai."))
    up = st.file_uploader(T("Photo of your hand-drawn map", "Haath se bane naqshe ki tasveer"), type=["png", "jpg", "jpeg"], key="a01_upload")
    if up is not None and st.button(T("Save as L1/system_map.png", "L1/system_map.png ke taur par save karein"), key="a01_save"):
        from PIL import Image  # comes with streamlit; makes a real PNG from a JPG
        Image.open(up).convert("RGB").save(ROOT / "L1" / "system_map.png")
        st.success(T("Saved L1/system_map.png", "L1/system_map.png save ho gayi"))
    target = ROOT / "L1" / "system_map.png"
    if target.exists():
        st.image(target.read_bytes(), caption="L1/system_map.png")
    else:
        st.info(T("No map uploaded yet.", "Abhi tak koi naqsha upload nahi hua."))


STEPS = [
    (("The 8 hops (click them)", "8 hops (click karein)"), s1),
    (("How the data changes", "Data kaise badalta hai"), s2),
    (("Which lab teaches which hop", "Kaun sa lab kaun sa hop sikhata hai"), s3),
    (("Draw and upload your own map", "Apna naqsha banayein aur upload karein"), s4),
]

REMEMBER = [
    ("The chain: microphone → transport → VAD → STT → LLM → TTS → transport → speaker.", "Zanjeer: microphone → transport → VAD → STT → LLM → TTS → transport → speaker."),
    ("VAD = voice activity detection (is someone speaking?). STT = speech to text. TTS = text to speech. LLM = language model (the brain).",
     "VAD = voice activity detection (koi bol raha hai?). STT = speech to text. TTS = text to speech. LLM = language model (dimagh)."),
    ("fs = sample rate: it changes along the road (8 kHz phone, 16 kHz STT, 24 kHz TTS).", "fs = sample rate: ye raaste mein badalta hai (8 kHz phone, 16 kHz STT, 24 kHz TTS)."),
    ("When a call sounds wrong, find WHICH hop broke first.", "Call kharab lage to pehle dhoondein KAUN sa hop kharab hai."),
]

QUIZ = [
    (("Which hop decides if the caller is speaking or silent?", "Kaun sa hop faisla karta hai ke caller bol raha hai ya khamosh hai?"),
     [("VAD", "VAD"), ("TTS", "TTS"), ("Speaker", "Speaker")], 0,
     ("VAD (voice activity detection) separates speech from silence. Lab A05 teaches it.", "VAD (voice activity detection) speech aur khamoshi ko alag karta hai. Lab A05 ye sikhata hai.")),
    (("Which hop turns the caller's audio into text?", "Kaun sa hop caller ki awaaz ko text mein badalta hai?"),
     [("TTS", "TTS"), ("STT", "STT"), ("LLM", "LLM")], 1,
     ("STT = speech-to-text. TTS goes the other way (text to speech), and the LLM works on the text.", "STT = speech-to-text. TTS ulta kaam karta hai (text se awaaz), aur LLM text par kaam karta hai.")),
    (("Which lab teaches mu-law, used on the phone transport?", "Phone transport par use hone wala mu-law kaun sa lab sikhata hai?"),
     [("A02", "A02"), ("A04", "A04"), ("A06", "A06")], 1,
     ("A04 is the mu-law lab. A02 is sampling and A06 is resampling.", "A04 mu-law ka lab hai. A02 sampling aur A06 resampling hai.")),
]


def page():
    run_lesson("A01", ("A01 System map", "A01 System ka naqsha"), STEPS, REMEMBER, QUIZ)
