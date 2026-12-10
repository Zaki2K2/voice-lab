"use client";
import { useMemo } from "react";
import { Lesson, type QuizItem, type Step } from "@/components/Lesson";
import { C, Plot } from "@/components/Plot";
import { Cols, DoIt, Formula, Good, Head, Metric, See, Table, Term, Warn, useOptionSlider, useSlider } from "@/components/ui";
import { sine, toInt16, wavBytes, wavChunks } from "@/lib/audio";
import { useRecording, useSticky, useT, type L } from "@/lib/state";
import { nf } from "@/lib/util";

/** The WAV used in this lesson: your recording, else a generated 440 Hz tone. */
function useDemo() {
  const { rec } = useRecording();
  return useMemo(() => {
    const demo = !rec.test16k;
    const x = rec.test16k ?? toInt16(sine(440, 8000, 1.0));
    const rate = rec.test16k ? 16000 : 8000;
    const bytes = wavBytes(x, rate);
    return { x, rate, bytes, demo, name: demo ? "a generated 440 Hz tone" : "test_call.wav" };
  }, [rec.test16k]);
}

function FileNote({ name, demo }: { name: string; demo: boolean }) {
  const T = useT();
  return (
    <p className="caption">
      {T(`File used: ${name}` + (demo ? "  (a generated tone, because you have no recording yet)" : "  (your recording)"),
        `File: ${name}` + (demo ? "  (banayi hui tone, kyunki abhi recording nahi hai)" : "  (aap ki recording)"))}
    </p>
  );
}

function S1Body() {
  const T = useT();
  const d = useDemo();
  const maxStart = Math.max(0, d.x.length - 20);
  const [start, startEl] = useSlider("a03_start", T("Start at sample number", "Kis sample number se shuru karein"), 0, maxStart, Math.min(Math.floor(d.x.length / 3), maxStart));
  const part = Array.from(d.x.slice(start, start + 20));
  const nums = part.map((_, i) => start + i);
  const mn = Math.min(...part), mx = Math.max(...part);
  return (
    <>
      <FileNote name={d.name} demo={d.demo} />
      {startEl}
      <Table head={[T("sample number", "sample number"), T("value", "value")]} rows={part.map((v, i) => [nums[i], v])} />
      <Plot series={[{ kind: "stem", x: nums, y: part }]} hlines={[{ y: 0, color: C.gray, dash: "" }]} xlabel="Sample number" ylabel="Value" height={240} legend={false}
        desc={T(`Plot of "Value" against "Sample number": stems with circle markers, one per number in the table, from ${mn} to ${mx}.`, `Plot: "Value" aur "Sample number": circle markers wali khari lakeerein, table ke har number ke liye, ${mn} se ${mx} tak.`)} />
      <See
        en={`Each number is the height of the sound wave at one moment. Here they go from ${mn} to ${mx}. Positive = air pushed forward, negative = air pulled back, 0 = rest. Move the slider to a loud part and the numbers get big.`}
        ur={`Har number ek lamhe par awaaz ki wave ki unchai hai. Yahan ye ${mn} se ${mx} tak jaate hain. Positive = hawa aage dhakeli, negative = hawa peechay khichi, 0 = aaram. Slider ko tez awaaz par le jayein to numbers bare ho jate hain.`}
      />
    </>
  );
}

function S1() {
  return (
    <>
      <Head
        what={["We look at the first numbers inside a WAV file. Sound is just a long list of numbers.", "Hum WAV file ke andar ke pehle numbers dekhte hain. Awaaz bas numbers ki lambi list hai."]}
        why={["A voice agent never hears 'sound'. It receives these numbers. If you can read them, you can debug any audio problem.", "Voice agent ko 'awaaz' kabhi nahi milti. Use ye numbers milte hain. Agar aap inhein parh sakein to audio ki har problem pakar sakte hain."]}
      />
      <Term en="PCM (Pulse Code Modulation) = the plain way of storing sound: one whole number per sample. Nothing is squeezed." ur="PCM (Pulse Code Modulation) = awaaz store karne ka seedha tareeqa: har sample ke liye ek poora number. Kuch dabaya nahi jata." />
      <DoIt k="a03s1"><S1Body /></DoIt>
    </>
  );
}

function S2Body() {
  const T = useT();
  const d = useDemo();
  return (
    <>
      <FileNote name={d.name} demo={d.demo} />
      <Cols n={4}>
        <Metric label="rate" value={`${d.rate} Hz`} />
        <Metric label="channels" value={1} />
        <Metric label="width" value="2 bytes" />
        <Metric label="frames" value={d.x.length} />
      </Cols>
      <ul>
        <li><b>rate</b>: {T("samples per second (fs).", "har second ke samples (fs).")}</li>
        <li><b>channels</b>: {T("1 = mono (one microphone), 2 = stereo.", "1 = mono (ek microphone), 2 = stereo.")}</li>
        <li><b>width</b>: {T("bytes for one sample. 1 byte = 8 bits (a bit is one 0 or 1). 2 bytes = 16 bits.", "ek sample ke bytes. 1 byte = 8 bits (bit matlab ek 0 ya 1). 2 bytes = 16 bits.")}</li>
        <li><b>frames</b>: {T("how many moments are stored. One frame = one sample for every channel.", "kitne lamhe store hain. Ek frame = har channel ka ek sample.")}</li>
      </ul>
      <See
        en={`Your file says: ${d.rate} samples every second, 1 channel(s), 16 bits per sample, and ${d.x.length} frames in total. That is all we need to know how long and how big the sound is.`}
        ur={`Aap ki file kehti hai: har second ${d.rate} samples, 1 channel, har sample 16 bits, aur kul ${d.x.length} frames. Itna jaanna kaafi hai ke awaaz kitni lambi aur kitni bari hai.`}
      />
    </>
  );
}

function S2() {
  return (
    <>
      <Head
        what={["Before the numbers, every WAV file has a header. The header holds four facts: rate, channels, width and frames.", "Numbers se pehle har WAV file mein header hota hai. Header mein chaar baatein hoti hain: rate, channels, width aur frames."]}
        why={["If one of these four is wrong, the sound plays too fast, too slow, or as noise.", "In chaar mein se ek bhi ghalat ho to awaaz tez, dheemi, ya shor ban kar bajti hai."]}
      />
      <DoIt k="a03s2"><S2Body /></DoIt>
    </>
  );
}

function S3() {
  const T = useT();
  const d = useDemo();
  const [n, setN] = useSticky("a03_formulas", 0);
  const rate = d.rate, ch = 1, width = 2, frames = d.x.length;
  const s20 = Math.floor(rate * 0.02);
  const items: [string, string, string][] = [
    [`duration = frames / rate = ${frames} / ${rate} = ${(frames / rate).toFixed(3)} s`, "Duration is how long the sound lasts. We divide the number of moments by moments per second.", "Duration awaaz kitni der chalti hai. Hum lamhon ki tadad ko har second ke lamhon se taqseem karte hain."],
    [`samples in 20 ms = rate x 0.02 = ${rate} x 0.02 = ${s20} samples`, `In 20 ms (0.02 s) we get ${s20} samples per channel.`, `20 ms (0.02 s) mein har channel ke ${s20} samples aate hain.`],
    [`bytes in 20 ms = samples x channels x width = ${s20} x ${ch} x ${width} = ${s20 * ch * width} bytes`, `Every sample takes ${width} byte(s) and we have ${ch} channel(s). So one 20 ms frame is ${s20 * ch * width} bytes.`, `Har sample ${width} byte leta hai aur ${ch} channel hain. To 20 ms ka ek frame ${s20 * ch * width} bytes ka hai.`],
    [`data size = frames x channels x width = ${frames} x ${ch} x ${width} = ${frames * ch * width} bytes`, "The size of all the sound numbers together, without the header.", "Sari awaaz ke numbers ka kul size, header ke baghair."],
  ];
  return (
    <>
      <Head
        what={["We calculate three things from the four header numbers, one formula at a time: duration, bytes in 20 ms, and data size.", "Hum chaar header numbers se teen cheezein nikalte hain, ek ek formula karke: duration, 20 ms ke bytes, aur data size."]}
        why={["A voice call sends audio in small pieces of 20 ms. Knowing the bytes per piece lets you size buffers and network packets.", "Voice call awaaz ko 20 ms ke chhote tukron mein bhejti hai. Har tukre ke bytes pata hon to buffer aur network packets ka size tay hota hai."]}
      />
      <Term en="Frame (in a voice call) = one 20 ms piece of audio. ms = millisecond = 1/1000 of a second." ur="Frame (voice call mein) = awaaz ka 20 ms ka ek tukra. ms = millisecond = second ka 1/1000." />
      <FileNote name={d.name} demo={d.demo} />
      <button className="btn primary" disabled={n >= 4} onClick={() => setN(n + 1)}>{T("Show the next formula", "Agla formula dikhayein")}</button>
      {items.slice(0, n).map(([line, en, ur], i) => (
        <div key={i}>
          <Formula text={line} />
          <See en={en} ur={ur} />
        </div>
      ))}
      {n === 0 && <div className="box info">{T("Press the button to see the first formula.", "Pehla formula dekhne ke liye button dabayein.")}</div>}
    </>
  );
}

function S4Body() {
  const T = useT();
  const d = useDemo();
  const dataSize = d.x.length * 2;
  const fileSize = d.bytes.length;
  const header = fileSize - dataSize;
  const rows = [{ chunk: "RIFF + WAVE", size: 12, start: 0 }, ...wavChunks(d.bytes)];
  return (
    <>
      <FileNote name={d.name} demo={d.demo} />
      <Formula text={`file size  = ${fileSize} bytes (the WAV file bytes)\ndata size  = ${dataSize} bytes (from the formula)\nheader     = ${fileSize} - ${dataSize} = ${header} bytes`} />
      {header === 44 ? (
        <Good>{T("The header is exactly 44 bytes: a standard WAV file.", "Header theek 44 bytes ka hai: standard WAV file.")}</Good>
      ) : (
        <Warn>{T(`The header is ${header} bytes, not 44. The file has extra chunks (like a LIST chunk with the name of the program that wrote it).`, `Header ${header} bytes ka hai, 44 nahi. File mein extra chunks hain (jaise LIST chunk jis mein likhne wale program ka naam hota hai).`)}</Warn>
      )}
      <h5>{T("The chunks inside the file", "File ke andar ke chunks")}</h5>
      <Table head={["chunk", "size (bytes)", "starts at byte"]} rows={rows.map((r) => [r.chunk, r.size, r.start])} />
      <p className="caption">{T("RIFF/WAVE = the 12-byte start that says 'this is a WAV'. fmt = the four numbers. data = the sound numbers.", "RIFF/WAVE = shuru ke 12 bytes jo kehte hain 'ye WAV hai'. fmt = wo chaar numbers. data = awaaz ke numbers.")}</p>
      <See
        en="A standard file is: 12 bytes (RIFF/WAVE) + 24 bytes (fmt chunk) + 8 bytes (data chunk label and size) = 44 bytes. After that, only sound numbers follow. Files made by ffmpeg often add a LIST chunk, which makes the header longer."
        ur="Standard file: 12 bytes (RIFF/WAVE) + 24 bytes (fmt chunk) + 8 bytes (data chunk ka label aur size) = 44 bytes. Uske baad sirf awaaz ke numbers aate hain. ffmpeg ki banayi files mein aksar LIST chunk hota hai jo header lamba kar deta hai."
      />
    </>
  );
}

function S4() {
  return (
    <>
      <Head
        what={["We compare the data size from the formula with the real size of the file. The difference is the header.", "Hum formula se nikle data size ko file ke asli size se milate hain. Jo farq hai wo header hai."]}
        why={["Tools that cut or send audio must skip the header exactly. If you count it wrong, you play the header as a click noise.", "Jo tools audio kaat'te ya bhejte hain unhein header bilkul theek skip karna hota hai. Ghalat ginti ho to header 'click' ki awaaz ban kar bajta hai."]}
      />
      <DoIt k="a03s4"><S4Body /></DoIt>
    </>
  );
}

function S5Body() {
  const [rate, rEl] = useOptionSlider("a03_rate", "Sample rate (Hz)", [8000, 16000, 24000, 44100, 48000] as const, 8000);
  const [ch, cEl] = useOptionSlider("a03_ch", "Channels", [1, 2] as const, 1);
  const [bits, bEl] = useOptionSlider("a03_bits", "Bit depth (bits per sample)", [8, 16, 24, 32] as const, 16);
  const samples = Math.floor(rate * 0.02);
  const width = bits / 8;
  const size = samples * ch * width;
  const levels = 2 ** bits;
  const phone = Math.floor(8000 * 0.02) * 1 * 2;
  return (
    <>
      {rEl}{cEl}{bEl}
      <Formula text={`samples in 20 ms = ${rate} x 0.02 = ${samples}\nbytes in 20 ms   = ${samples} x ${ch} x ${width} = ${size} bytes\nbytes per second = ${size} x 50 = ${size * 50} bytes  (${((size * 50 * 8) / 1000).toFixed(0)} kbit/s)`} />
      <Formula text={`levels = 2^${bits} = ${nf(levels)}  (from ${nf(-levels / 2)} to ${nf(levels / 2 - 1)})`} />
      <See
        en={`One 20 ms frame is ${size} bytes. The phone case (8000 Hz, mono, 16-bit) is ${phone} bytes, so yours is ${(size / phone).toFixed(1)} times the phone size. A bit is one 0 or 1; with ${bits} bits each sample can be one of ${nf(levels)} values.`}
        ur={`20 ms ka ek frame ${size} bytes ka hai. Phone wali surat (8000 Hz, mono, 16-bit) ${phone} bytes ki hai, to aap ka phone se ${(size / phone).toFixed(1)} guna bara hai. Bit matlab ek 0 ya 1; ${bits} bits se har sample ${nf(levels)} qeematon mein se ek ho sakta hai.`}
      />
    </>
  );
}

function S5() {
  return (
    <>
      <Head
        what={["Now you change the rate, channels and bit depth and watch the bytes per 20 ms change.", "Ab aap rate, channels aur bit depth badal kar dekhte hain ke 20 ms ke bytes kaise badalte hain."]}
        why={["Phone audio (8000 Hz, mono, 16-bit) is tiny. CD-quality stereo is 11 times bigger. Bigger means more network use and more cost.", "Phone audio (8000 Hz, mono, 16-bit) bohat chhota hai. CD quality stereo 11 guna bara hai. Bara matlab zyada network aur zyada kharcha."]}
        analogy={["Bit depth = how many steps on a ruler. 8 bits = 256 steps, 16 bits = 65,536 steps. More steps = finer measuring.", "Bit depth = ruler par kitne nishan. 8 bits = 256 nishan, 16 bits = 65,536 nishan. Zyada nishan = behtar naap."]}
      />
      <DoIt k="a03s5"><S5Body /></DoIt>
    </>
  );
}

const STEPS: Step[] = [
  { title: ["Sound is a list of numbers", "Awaaz numbers ki list hai"], Comp: S1 },
  { title: ["The WAV header", "WAV ka header"], Comp: S2 },
  { title: ["Duration, bytes per 20 ms, data size", "Duration, 20 ms ke bytes, data size"], Comp: S3 },
  { title: ["Compare with the real file size", "Asli file size se milayein"], Comp: S4 },
  { title: ["Play with rate, channels and bits", "Rate, channels aur bits ke saath khelein"], Comp: S5 },
];

const REMEMBER: L[] = [
  ["fs = sample rate (samples per second).", "fs = sample rate (har second ke samples)."],
  ["N = number of samples (frames). duration = N / fs.", "N = samples (frames) ki tadad. duration = N / fs."],
  ["bytes per frame = samples × channels × width (bytes).", "bytes per frame = samples × channels × width (bytes)."],
  ["Phone audio: 8000 Hz, mono, 16-bit → 320 bytes every 20 ms.", "Phone audio: 8000 Hz, mono, 16-bit → har 20 ms mein 320 bytes."],
  ["A standard WAV header is 44 bytes; file size = data size + 44.", "Standard WAV header 44 bytes ka hota hai; file size = data size + 44."],
];

const QUIZ: QuizItem[] = [
  { q: ["A WAV has 16000 frames at 8000 Hz. How long is it?", "Ek WAV mein 8000 Hz par 16000 frames hain. Wo kitni lambi hai?"], opts: [["2 seconds", "2 seconds"], ["0.5 seconds", "0.5 seconds"], ["16 seconds", "16 seconds"]], right: 0, why: ["duration = frames / rate = 16000 / 8000 = 2 s.", "duration = frames / rate = 16000 / 8000 = 2 s."] },
  { q: ["How many bytes are in 20 ms of 8000 Hz, mono, 16-bit audio?", "8000 Hz, mono, 16-bit audio ke 20 ms mein kitne bytes hote hain?"], opts: [["160", "160"], ["320", "320"], ["640", "640"]], right: 1, why: ["8000 × 0.02 = 160 samples, and each sample is 2 bytes, so 160 × 2 = 320 bytes.", "8000 × 0.02 = 160 samples, aur har sample 2 bytes ka hai, to 160 × 2 = 320 bytes."] },
  { q: ["The file is 32044 bytes and the sound data is 32000 bytes. How big is the header?", "File 32044 bytes ki hai aur awaaz ka data 32000 bytes ka. Header kitna bara hai?"], opts: [["32000 bytes", "32000 bytes"], ["44 bytes", "44 bytes"], ["0 bytes", "0 bytes"]], right: 1, why: ["header = file size − data size = 32044 − 32000 = 44 bytes.", "header = file size − data size = 32044 − 32000 = 44 bytes."] },
];

export default function A03() {
  return <Lesson lab="A03" title={["A03 PCM and frame maths", "A03 PCM aur frame ka hisaab"]} steps={STEPS} remember={REMEMBER} quiz={QUIZ} labTask={{ name: "PCM maths", task: [["four WAV header numbers predict duration, bytes per 20 ms and file size.", "four WAV header numbers predict duration, bytes per 20 ms and file size."]] }} />;
}
