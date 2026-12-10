"use client";
import { useEffect, useState } from "react";
import { Lesson, type QuizItem, type Step } from "@/components/Lesson";
import { DoIt, Head, See, Table, Term } from "@/components/ui";
import { useSticky, useT, type L } from "@/lib/state";

// key, name, what it does, data in, data out, lab that teaches it
const HOPS: { key: string; name: L; what: L; din: L; dout: L; lab: string }[] = [
  { key: "mic", name: ["1. Microphone", "1. Microphone"], what: ["Turns the caller's voice (air movement) into numbers, thousands of times every second.", "Caller ki awaaz (hawa ki harkat) ko numbers mein badalta hai, har second hazaron baar."], din: ["Sound waves", "Awaaz ki lehrein"], dout: ["PCM samples (numbers)", "PCM samples (numbers)"], lab: "A02 Sampling, A03 PCM maths" },
  { key: "tr1", name: ["2. Transport in", "2. Transport (andar)"], what: ["Carries the audio over the phone network in small 20 ms packets, squeezed with a codec such as mu-law.", "Awaaz ko phone network par 20 ms ke chhote packets mein le jata hai, mu-law jaise codec se dabaa kar."], din: ["20 ms audio frames", "20 ms ke audio frames"], dout: ["Packets (mu-law bytes)", "Packets (mu-law bytes)"], lab: "A04 mu-law, A03 frame maths" },
  { key: "vad", name: ["3. VAD", "3. VAD"], what: ["Voice Activity Detection: decides if someone is speaking or it is silence.", "Voice Activity Detection: faisla karta hai ke koi bol raha hai ya khamoshi hai."], din: ["Audio frames", "Audio frames"], dout: ["Speech / silence flag", "Speech / silence ka nishan"], lab: "A05 Loudness" },
  { key: "stt", name: ["4. STT", "4. STT"], what: ["Speech-to-text: listens to the speech and writes the words. It often wants 16 kHz audio.", "Speech-to-text: bolna sun kar alfaaz likhta hai. Ye aksar 16 kHz audio mangta hai."], din: ["Speech audio (16 kHz)", "Bolti awaaz (16 kHz)"], dout: ["Text", "Text"], lab: "A06 Resampling (8 kHz → 16 kHz)" },
  { key: "llm", name: ["5. LLM", "5. LLM"], what: ["Large language model: the brain. It reads the text and writes the answer.", "Large language model: dimagh. Text parhta hai aur jawab likhta hai."], din: ["Text (what the caller said)", "Text (caller ne kya kaha)"], dout: ["Text (the reply)", "Text (jawab)"], lab: "Not in these labs (later course)" },
  { key: "tts", name: ["6. TTS", "6. TTS"], what: ["Text-to-speech: turns the reply text into a voice. Often makes 16 or 24 kHz audio.", "Text-to-speech: jawab ke text ko awaaz mein badalta hai. Aksar 16 ya 24 kHz audio banata hai."], din: ["Text", "Text"], dout: ["Speech audio (16/24 kHz)", "Awaaz (16/24 kHz)"], lab: "A06 Resampling (rate labels)" },
  { key: "tr2", name: ["7. Transport out", "7. Transport (bahar)"], what: ["Converts the audio down to 8 kHz, filters it (no aliasing!), encodes mu-law and sends packets back.", "Audio ko 8 kHz par laata hai, filter karta hai (aliasing nahi!), mu-law mein encode karke packets wapas bhejta hai."], din: ["Speech audio", "Awaaz ka audio"], dout: ["Packets (mu-law bytes)", "Packets (mu-law bytes)"], lab: "A02 Nyquist, A04 mu-law" },
  { key: "spk", name: ["8. Speaker", "8. Speaker"], what: ["The caller's phone plays the numbers back as sound. The rate label must be right or the voice is too fast or slow.", "Caller ka phone numbers ko wapas awaaz banata hai. Rate label sahi na ho to awaaz tez ya dheemi ho jati hai."], din: ["PCM samples", "PCM samples"], dout: ["Sound waves", "Awaaz ki lehrein"], lab: "A03 PCM maths, A06 Resampling" },
];

function S1Body() {
  const T = useT();
  const [sel, setSel] = useSticky("a01_hop", "mic");
  const hop = HOPS.find((h) => h.key === sel)!;
  return (
    <>
      <p>{T("Click a hop:", "Kisi hop par click karein:")}</p>
      <div className="hops">
        {HOPS.map((h, i) => (
          <span key={h.key}>
            <button className={"hop" + (h.key === sel ? " sel" : "")} onClick={() => setSel(h.key)}>{T(h.name)}</button>
            {i < HOPS.length - 1 && <span className="arrow"> → </span>}
          </span>
        ))}
      </div>
      <h3>{T(hop.name)}</h3>
      <p><b>{T("What it does", "Ye kya karta hai")}:</b> {T(hop.what)}</p>
      <p><b>{T("Data in", "Data andar")}:</b> {T(hop.din)}</p>
      <p><b>{T("Data out", "Data bahar")}:</b> {T(hop.dout)}</p>
      <p><b>{T("Which lab teaches it", "Kaun sa lab sikhata hai")}:</b> {hop.lab}</p>
      <See
        en="The yellow box in the picture is the hop you clicked. Click the others one by one and notice how the data changes shape: sound → numbers → packets → text → text → sound."
        ur="Tasveer mein peela dabba wo hop hai jis par aap ne click kiya. Baqi par bari bari click karein aur dekhein data ki shakal kaise badalti hai: awaaz → numbers → packets → text → text → awaaz."
      />
    </>
  );
}

function S1() {
  return (
    <>
      <Head
        what={["A voice agent is a chain of 8 hops. Your caller's voice goes through all of them, and the answer comes back through the same road.", "Voice agent 8 hops ki zanjeer hai. Caller ki awaaz in sab se guzarti hai, aur jawab usi raaste se wapas aata hai."]}
        why={["When something sounds wrong on a call, you must know WHICH hop broke. This map is your guide for the whole course.", "Jab call mein kuch ghalat lage to aap ko pata hona chahiye KAUN sa hop kharab hai. Ye naqsha poore course mein aap ka rehnuma hai."]}
        analogy={["Think of a relay race: each runner (hop) takes the baton (the data), changes it a little, and passes it on.", "Relay race ki tarah socho: har daurne wala (hop) batton (data) leta hai, thora badalta hai, aur aage deta hai."]}
      />
      <Term en="Hop = one stop on the road. Transport = the network that carries the audio. Packet = a small parcel of data." ur="Hop = raaste ka ek parao. Transport = wo network jo audio le jata hai. Packet = data ka chhota parcel." />
      <DoItT k="a01s1" en="Show the map" ur="Naqsha dikhayein"><S1Body /></DoItT>
    </>
  );
}

/** DoIt with a bilingual button label */
function DoItT({ k, en, ur, children }: { k: string; en?: string; ur?: string; children: React.ReactNode }) {
  const T = useT();
  return <DoIt k={k} label={en ? T(en, ur ?? en) : undefined}>{children}</DoIt>;
}

function S2Body() {
  const T = useT();
  const rows = [
    ["Microphone", "PCM 16-bit", "48 000 Hz (laptop) / 8000 Hz (phone)", "320 bytes per 20 ms at 8000 Hz"],
    ["Transport in", "mu-law (8-bit)", "8000 Hz", "160 bytes per 20 ms"],
    ["VAD", "PCM 16-bit", "8000 or 16 000 Hz", "one loudness number per 20 ms"],
    ["STT", "PCM 16-bit", "16 000 Hz", "text"],
    ["LLM", "text", "-", "words"],
    ["TTS", "PCM 16-bit", "16 000 / 24 000 Hz", "audio"],
    ["Transport out", "mu-law (8-bit)", "8000 Hz", "160 bytes per 20 ms"],
    ["Speaker", "PCM 16-bit", "8000 Hz", "sound"],
  ];
  return (
    <>
      <Table head={[T("Hop", "Hop"), T("Form", "Shakal"), T("Sample rate", "Sample rate"), T("Size / output", "Size / output")]} rows={rows} />
      <See
        en="The rate changes along the road: 8000 → 16000 (for STT) → 24000 (from TTS) → 8000 again. Every change needs correct resampling (A06) and filtering (A02). mu-law (A04) only lives on the phone line, because it halves the size: 160 bytes instead of 320 for every 20 ms."
        ur="Rate raaste mein badalta hai: 8000 → 16000 (STT ke liye) → 24000 (TTS se) → phir 8000. Har tabdeeli ke liye sahi resampling (A06) aur filter (A02) chahiye. mu-law (A04) sirf phone line par hota hai, kyunki ye size aadha kar deta hai: har 20 ms ke 320 ki jagah 160 bytes."
      />
    </>
  );
}

function S2() {
  return (
    <>
      <Head
        what={["We follow the DATA along the road and see what form it has at each hop.", "Hum DATA ke saath raaste par chalte hain aur dekhte hain har hop par us ki shakal kya hai."]}
        why={["Most audio bugs are 'wrong form at the wrong place': wrong sample rate, wrong codec, wrong label. This table shows where each form lives.", "Zyada tar audio bugs 'ghalat jagah ghalat shakal' ke hote hain: ghalat sample rate, ghalat codec, ghalat label. Ye table dikhata hai har shakal kahan hoti hai."]}
      />
      <DoIt k="a01s2"><S2Body /></DoIt>
    </>
  );
}

function S3Body() {
  const T = useT();
  const labs = ["A02", "A03", "A04", "A05", "A06"];
  const topics: L[] = [["Sampling and Nyquist", "Sampling and Nyquist"], ["PCM and frame maths", "PCM and frame maths"], ["mu-law", "mu-law"], ["Loudness", "Loudness"], ["Resampling", "Resampling"]];
  const hops = ["1 Microphone, 7 Transport out", "1 Microphone, 2 Transport in, 8 Speaker", "2 Transport in, 7 Transport out", "3 VAD", "4 STT, 6 TTS, 8 Speaker"];
  const prob = ["Strange whistles after downsampling", "Wrong sizes, clicks, wrong timing", "Calls too big for the line, rough sound", "Agent cuts in or never answers", "Chipmunk or slow-motion voice"];
  return (
    <>
      <Table
        head={["Lab", T("Topic", "Mauzoo"), T("Hops it helps", "Kin hops mein kaam aata hai"), T("Real problem it solves", "Asli masla jo hal karta hai")]}
        rows={labs.map((l, i) => [l, T(topics[i]), hops[i], prob[i]])}
      />
      <See
        en="Each row is one lab. The LLM (hop 5) is not in these labs: it works with text, and these labs are all about audio. Start with A02, the first problem on the road."
        ur="Har row ek lab hai. LLM (hop 5) in labs mein nahi: wo text par kaam karta hai, aur ye labs audio ke baare mein hain. A02 se shuru karein, raaste ki pehli problem."
      />
    </>
  );
}

function S3() {
  return (
    <>
      <Head
        what={["We connect each lab to the hop it teaches. After this you know where every lab fits.", "Hum har lab ko us hop se jorte hain jo wo sikhata hai. Iske baad aap ko pata hoga har lab kahan fit hota hai."]}
        why={["Knowing the map makes the labs less abstract: each one fixes a real problem on a real call.", "Naqsha pata ho to labs kam mushkil lagte hain: har lab asli call ki asli problem theek karta hai."]}
      />
      <DoIt k="a01s3"><S3Body /></DoIt>
    </>
  );
}

function S4() {
  const T = useT();
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return (
    <>
      <Head
        what={["Draw your own map of the 8 hops by hand on paper, take a photo, and look at it here. (The photo stays in your browser; it is not uploaded.)", "Apne haath se kaghaz par 8 hops ka apna naqsha banayein, tasveer khainchein aur yahan dekhein. (Tasveer sirf aap ke browser mein rehti hai; upload nahi hoti.)"]}
        why={["Drawing it yourself is the best way to remember it. Your map is also your first deliverable for the course.", "Khud banana yaad rakhne ka sab se behtar tareeqa hai. Aap ka naqsha course ka pehla kaam (deliverable) bhi hai."]}
      />
      <p>{T("Photo of your hand-drawn map", "Haath se bane naqshe ki tasveer")}</p>
      <input
        type="file"
        accept="image/png,image/jpeg"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setUrl(URL.createObjectURL(f));
        }}
      />
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="your system map" style={{ maxWidth: "100%", marginTop: 12, border: "1px solid var(--line)" }} />
      ) : (
        <div className="box info">{T("No map chosen yet.", "Abhi tak koi naqsha nahi chuna.")}</div>
      )}
    </>
  );
}

const STEPS: Step[] = [
  { title: ["The 8 hops (click them)", "8 hops (click karein)"], Comp: S1 },
  { title: ["How the data changes", "Data kaise badalta hai"], Comp: S2 },
  { title: ["Which lab teaches which hop", "Kaun sa lab kaun sa hop sikhata hai"], Comp: S3 },
  { title: ["Look at your own map", "Apna naqsha dekhein"], Comp: S4 },
];

const REMEMBER: L[] = [
  ["The chain: microphone → transport → VAD → STT → LLM → TTS → transport → speaker.", "Zanjeer: microphone → transport → VAD → STT → LLM → TTS → transport → speaker."],
  ["VAD = voice activity detection (is someone speaking?). STT = speech to text. TTS = text to speech. LLM = language model (the brain).", "VAD = voice activity detection (koi bol raha hai?). STT = speech to text. TTS = text to speech. LLM = language model (dimagh)."],
  ["fs = sample rate: it changes along the road (8 kHz phone, 16 kHz STT, 24 kHz TTS).", "fs = sample rate: ye raaste mein badalta hai (8 kHz phone, 16 kHz STT, 24 kHz TTS)."],
  ["When a call sounds wrong, find WHICH hop broke first.", "Call kharab lage to pehle dhoondein KAUN sa hop kharab hai."],
];

const QUIZ: QuizItem[] = [
  { q: ["Which hop decides if the caller is speaking or silent?", "Kaun sa hop faisla karta hai ke caller bol raha hai ya khamosh hai?"], opts: [["VAD", "VAD"], ["TTS", "TTS"], ["Speaker", "Speaker"]], right: 0, why: ["VAD (voice activity detection) separates speech from silence. Lab A05 teaches it.", "VAD (voice activity detection) speech aur khamoshi ko alag karta hai. Lab A05 ye sikhata hai."] },
  { q: ["Which hop turns the caller's audio into text?", "Kaun sa hop caller ki awaaz ko text mein badalta hai?"], opts: [["TTS", "TTS"], ["STT", "STT"], ["LLM", "LLM"]], right: 1, why: ["STT = speech-to-text. TTS goes the other way (text to speech), and the LLM works on the text.", "STT = speech-to-text. TTS ulta kaam karta hai (text se awaaz), aur LLM text par kaam karta hai."] },
  { q: ["Which lab teaches mu-law, used on the phone transport?", "Phone transport par use hone wala mu-law kaun sa lab sikhata hai?"], opts: [["A02", "A02"], ["A04", "A04"], ["A06", "A06"]], right: 1, why: ["A04 is the mu-law lab. A02 is sampling and A06 is resampling.", "A04 mu-law ka lab hai. A02 sampling aur A06 resampling hai."] },
];

export default function A01() {
  return <Lesson lab="A01" title={["A01 System map", "A01 System ka naqsha"]} steps={STEPS} remember={REMEMBER} quiz={QUIZ} labTask={{ todo: "the original lab task for A01 is not in the repo (L1/ only holds system_map.png and test_tone_440hz.wav). Paste the task text." }} />;
}
