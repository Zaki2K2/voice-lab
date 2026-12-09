"""Glossary page: every term in simple English and Roman Urdu, with a one-line example."""
import streamlit as st

from .common import T

# (term, simple English, Roman Urdu, example)
TERMS = [
    ("Sample", "One measurement of a sound wave at one moment. A number.", "Awaaz ki wave ka ek lamhe par ek naap. Ek number.", "At 8000 Hz we take 8000 samples every second."),
    ("Sample rate (fs)", "How many samples we take every second.", "Hum har second kitne samples lete hain.", "Phone: fs = 8000. A video camera is like fps."),
    ("Hz (hertz)", "'Times per second'. 1 Hz = once every second.", "'Har second mein kitni baar'. 1 Hz = har second mein ek baar.", "A 440 Hz tone has 440 waves each second."),
    ("kHz", "1 kHz = 1000 Hz.", "1 kHz = 1000 Hz.", "16 kHz = 16000 Hz."),
    ("Frequency (f)", "How many waves per second. It sets how high a tone sounds.", "Har second kitni waves. Ye tay karta hai tone kitni oonchi hai.", "A baby's cry is high frequency, a drum is low."),
    ("Amplitude", "How tall the wave is. A tall wave is loud.", "Wave kitni unchi hai. Unchi wave matlab tez awaaz.", "Amplitude 0.5 is half of the maximum."),
    ("Nyquist limit", "The highest tone a sample rate can keep: fs / 2.", "Sab se oonchi tone jo ek sample rate rakh sakta hai: fs / 2.", "fs = 8000 → limit 4000 Hz."),
    ("Alias / aliasing", "A fake tone made when a tone is above fs / 2. Like car wheels that seem to spin backwards in a video.", "Nakli tone jo tab banti hai jab tone fs / 2 se oonchi ho. Jaise video mein gari ke pahiye ulte ghoomte lagte hain.", "5000 Hz sampled at 8000 Hz → fake 3000 Hz."),
    ("Low-pass filter", "A filter that removes tones above a chosen frequency.", "Aisa filter jo chuni hui frequency se oonchi tones hata deta hai.", "ffmpeg removes tones above 4000 Hz before making 8 kHz audio."),
    ("Downsampling", "Making the sample rate smaller, for example 48 kHz to 8 kHz.", "Sample rate chhota karna, jaise 48 kHz se 8 kHz.", "Keep every 6th sample: 48000 / 6 = 8000."),
    ("Resampling", "Changing the sample rate and making new samples that fit the new rate.", "Sample rate badalna aur naye rate ke mutabiq naye samples banana.", "8 kHz → 16 kHz with resample_poly."),
    ("Spectrum (FFT)", "A picture of which frequencies are in a sound and how strong each is.", "Tasveer jo batati hai awaaz mein kaun si frequencies hain aur kitni tez.", "One spike at 5000 Hz = a pure 5000 Hz tone."),
    ("PCM", "Plain digital sound: one whole number per sample. Nothing is squeezed.", "Seedhi digital awaaz: har sample ke liye ek poora number. Kuch dabaya nahi jata.", "A normal WAV file holds PCM."),
    ("Bit", "One 0 or 1, the smallest piece of data.", "Ek 0 ya 1, data ka sab se chhota hissa.", "A 16-bit sample is 16 zeros and ones."),
    ("Byte", "8 bits. The usual unit for file size.", "8 bits. File ke size ki aam ikai.", "A 16-bit sample is 2 bytes."),
    ("Bit depth", "How many bits each sample has. More bits = a finer ruler.", "Har sample ke kitne bits hain. Zyada bits = zyada bareek ruler.", "16 bits = 65,536 steps; 8 bits = 256 steps."),
    ("Channel (mono / stereo)", "One stream of samples. Mono = 1 (one mic), stereo = 2 (left and right).", "Samples ki ek dhaara. Mono = 1 (ek mic), stereo = 2 (left aur right).", "A phone call is mono."),
    ("Frame (audio)", "One sample for every channel at one moment. In a voice call, 'a frame' often means a 20 ms piece of audio.", "Ek lamhe par har channel ka ek sample. Voice call mein 'frame' aksar 20 ms ka tukra hota hai.", "20 ms at 8000 Hz = 160 samples = 320 bytes."),
    ("WAV file", "A file that holds PCM samples with a small header.", "File jis mein header ke saath PCM samples hote hain.", "samples/test_call.wav"),
    ("Header", "The first bytes of a file that describe the rest (rate, channels, bits, size).", "File ke pehle bytes jo baqi file ke baare mein batate hain (rate, channels, bits, size).", "A standard WAV header is 44 bytes."),
    ("Rate label", "The sample rate written in the header. The player trusts it.", "Header mein likha sample rate. Player us par bharosa karta hai.", "A wrong label makes the voice too fast or slow."),
    ("Pitch", "How high or low a sound is. Follows frequency.", "Awaaz kitni oonchi ya neechi hai. Frequency ke saath chalta hai.", "Double frequency = one octave higher."),
    ("RMS", "A kind of average height of the wave (square, mean, square root).", "Wave ki ek tarah ki ausat unchai (square, ausat, square root).", "A sine of amplitude 1 has RMS 0.707."),
    ("dB (decibel)", "A loudness scale. Every 20 dB is 10 times in amplitude.", "Loudness ka paimana. Har 20 dB matlab amplitude 10 guna.", "−6 dB is about half the amplitude."),
    ("dBFS", "dB compared with the loudest possible value (0). Quiet sounds are negative.", "dB jo sab se tez mumkin qeemat (0) se compare ho. Halki awaazen manfi hoti hain.", "−40 dBFS is quiet, −3 dBFS is very loud."),
    ("Clipping", "Samples stuck at the maximum or minimum, so the wave is cut flat. It sounds harsh.", "Samples maximum ya minimum par atak jate hain aur wave sapaat kat jati hai. Kharkharati awaaz.", "32767 or −32768 in 16-bit audio."),
    ("Noise floor", "The level of the background noise when nobody speaks.", "Jab koi nahi bolta tab background shor ka level.", "−55 dBFS in a quiet room."),
    ("Threshold", "A line: above it = speech, below it = silence.", "Ek line: us se upar = speech, neeche = silence.", "Threshold −40 dBFS."),
    ("VAD", "Voice Activity Detection: decides if someone is speaking.", "Voice Activity Detection: faisla karta hai ke koi bol raha hai ya nahi.", "The agent stops talking when VAD hears the caller."),
    ("STT", "Speech-to-text: turns speech into written words.", "Speech-to-text: bolne ko likhe huay alfaaz mein badalta hai.", "'Hello' (sound) → 'Hello' (text)."),
    ("TTS", "Text-to-speech: turns written words into a voice.", "Text-to-speech: likhe huay alfaaz ko awaaz mein badalta hai.", "The agent's reply is spoken by TTS."),
    ("LLM", "Large language model: the AI that reads text and writes the reply.", "Large language model: wo AI jo text parhta hai aur jawab likhta hai.", "Claude is an LLM."),
    ("Codec", "A way to squeeze audio into fewer bytes and open it again.", "Audio ko kam bytes mein dabane aur wapas kholne ka tareeqa.", "G.711 mu-law is a codec."),
    ("G.711", "The standard codec for normal phone calls, 8000 Hz, 8 bits (64 kbit/s). It has mu-law and A-law.", "Aam phone calls ka standard codec, 8000 Hz, 8 bits (64 kbit/s). Is ke mu-law aur A-law hain.", "G.711 mu-law is used in the USA and Japan."),
    ("mu-law (µ-law)", "A ruler with small steps for quiet sounds and big steps for loud sounds. µ = 255.", "Aisa ruler jis mein halki awaazon ke liye chhote aur tez awaazon ke liye bare nishan hain. µ = 255.", "16-bit sample 1000 → one byte."),
    ("A-law", "The sister of mu-law, used in Europe.", "mu-law ka bhai, Europe mein use hota hai.", "Different bytes, same idea."),
    ("Sign, exponent, mantissa", "The three parts of a mu-law byte: positive/negative (1 bit), size band (3 bits), place in the band (4 bits).", "mu-law byte ke teen hissay: musbat/manfi (1 bit), size band (3 bits), band mein jagah (4 bits).", "Byte 0b10101010 = sign 1, exponent 010, mantissa 1010."),
    ("Packet", "A small parcel of data sent over the network.", "Network par bheja janay wala data ka chhota parcel.", "One packet carries 20 ms of audio."),
    ("Transport", "The network path that carries the audio between systems.", "Wo network ka raasta jo audio ko ek system se doosre tak le jata hai.", "RTP over the phone network."),
    ("ms (millisecond)", "1/1000 of a second.", "Second ka 1/1000.", "20 ms = 0.02 s."),
]


def page():
    st.title(T("Glossary", "Lughat (Glossary)"))
    st.write(T("Every new word in the lessons, in simple English and Roman Urdu.",
               "Lessons ke har naye lafz ka matlab, saade English aur Roman Urdu mein."))
    q = st.text_input(T("Search", "Talash karein"), key="glossary_q").strip().lower()
    shown = 0
    for name, en, ur, ex in TERMS:
        if q and q not in (name + en + ur + ex).lower():
            continue
        shown += 1
        with st.container(border=True):
            st.markdown(f"**{name}**")
            st.write(T(en, ur))
            st.caption(T("Example: ", "Misaal: ") + ex)
    if shown == 0:
        st.info(T("Nothing found.", "Kuch nahi mila."))
