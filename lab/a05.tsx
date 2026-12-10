"use client";
import { useMemo } from "react";
import { Lesson, type QuizItem, type Step } from "@/components/Lesson";
import { C, Plot, type Span } from "@/components/Plot";
import { DoIt, Formula, MissingNote, Head, Play, See, Term, Warn, useSlider } from "@/components/ui";
import { demoVoice, percentile, toFloat } from "@/lib/audio";
import { useRecording, useT, type L } from "@/lib/state";
import { idx, linspace } from "@/lib/util";

const FRAME_S = 0.02;

/** Your recording, or a generated speech-like sound (with a friendly note). */
function useRecordingOrDemo() {
  const { rec } = useRecording();
  return useMemo(() => ({ x: rec.test16k ?? demoVoice(16000), rate: 16000, real: !!rec.test16k }), [rec.test16k]);
}

function Missing({ real }: { real: boolean }) {
  const T = useT();
  if (real) return null;
  return (
    <MissingNote id="a05">{T("I cannot find test_call. Please record your voice first. Until then this step uses a generated sound, so you can still learn.", "Mujhe test_call nahi mili. Pehle apni awaaz record karein. Tab tak ye step banayi hui awaaz use karta hai, taake aap seekh sakein.")}</MissingNote>
  );
}

/** dBFS of every whole 20 ms frame. */
function frameDb(x: Int16Array, rate: number) {
  const flen = Math.floor(rate * FRAME_S);
  const n = Math.floor(x.length / flen);
  const db = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < flen; j++) {
      const v = x[i * flen + j] / 32768;
      s += v * v;
    }
    db[i] = 20 * Math.log10(Math.sqrt(s / flen) + 1e-10);
  }
  return { db, flen, n };
}

function speechSpans(speech: boolean[]): Span[] {
  const out: Span[] = [];
  let start = -1;
  for (let i = 0; i <= speech.length; i++) {
    if (i < speech.length && speech[i]) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      out.push({ x0: start * FRAME_S, x1: i * FRAME_S, color: C.gray, opacity: 0.35, hatch: true });
      start = -1;
    }
  }
  return out;
}

function S1Body() {
  const T = useT();
  const [pct, el] = useSlider("a05_amp", T("Amplitude of the sine (% of the maximum)", "Sine ki amplitude (maximum ka %)"), 1, 100, 50);
  const a = pct / 100;
  const t = linspace(0, 0.01, 1000);
  const wave = t.map((v) => a * Math.sin(2 * Math.PI * 440 * v));
  const rms = Math.sqrt(wave.reduce((s, v) => s + v * v, 0) / wave.length);
  const db = 20 * Math.log10(rms);
  return (
    <>
      {el}
      <Plot series={[{ x: t.map((v) => v * 1000), y: wave }]} hlines={[{ y: 1, dash: "2 3" }, { y: -1, dash: "2 3" }]} ylim={[-1.1, 1.1]} xlabel="Time (ms)" ylabel="Height (max = 1)" height={240} legend={false}
        desc={T(`Plot of "Height (max = 1)" against "Time (ms)". Blue solid line: the wave, amplitude ${a.toFixed(2)}. Orange dotted lines: the maximum (1.0).`, `Plot: "Height (max = 1)" aur "Time (ms)". Neeli solid line: wave, amplitude ${a.toFixed(2)}. Narangi dotted lines: maximum (1.0).`)} />
      <Formula text={`amplitude = ${a.toFixed(2)}\nRMS = amplitude / sqrt(2) = ${a.toFixed(2)} / 1.414 = ${(a / 2 ** 0.5).toFixed(3)}   (measured: ${rms.toFixed(3)})\ndBFS = 20 x log10(RMS) = 20 x log10(${rms.toFixed(3)}) = ${db.toFixed(1)} dBFS`} />
      <See
        en={`The wave reaches height ${a.toFixed(2)}; the orange dotted lines are the maximum (1.0). Its loudness is ${db.toFixed(1)} dBFS. Halve the amplitude and the number drops by about 6 dB. Quiet = more negative. (A full-size sine reads −3 dBFS, because RMS is about 0.7 of its peak.)`}
        ur={`Wave ${a.toFixed(2)} ki unchai tak jati hai; narangi dotted lines maximum (1.0) hain. Is ki loudness ${db.toFixed(1)} dBFS hai. Amplitude aadhi karein to number taqreeban 6 dB gir jata hai. Halki = zyada manfi. (Poore size ki sine −3 dBFS parhti hai, kyunki RMS uski chotii ka lagbhag 0.7 hota hai.)`}
      />
    </>
  );
}

function S1() {
  return (
    <>
      <Head
        what={["We measure how loud a sound is. RMS is a kind of 'average height' of the wave. dBFS turns that into a loudness scale where 0 is the loudest possible.", "Hum naapte hain ke awaaz kitni tez hai. RMS wave ki ek tarah ki 'ausat unchai' hai. dBFS use loudness ke paimane mein badalta hai jahan 0 sab se tez mumkin awaaz hai."]}
        why={["A voice agent must know if the caller is speaking or the line is quiet. Loudness is the first clue.", "Voice agent ko pata hona chahiye ke caller bol raha hai ya line khamosh hai. Loudness pehla ishara hai."]}
      />
      <Term
        en="RMS (root mean square) = square every sample, take the average, then the square root. dB (decibel) = a loudness scale; every 20 dB is 10 times. dBFS = dB measured against 'full scale', the loudest value possible, so quiet sounds are NEGATIVE numbers."
        ur="RMS (root mean square) = har sample ka square, phir ausat, phir square root. dB (decibel) = loudness ka paimana; har 20 dB matlab 10 guna. dBFS = dB jo 'full scale' (sab se tez mumkin qeemat) ke muqable mein naapa jaye, is liye halki awaazen MANFI numbers hoti hain."
      />
      <DoIt k="a05s1"><S1Body /></DoIt>
    </>
  );
}

function S2Body() {
  const T = useT();
  const { x, rate, real } = useRecordingOrDemo();
  const { db, flen, n } = useMemo(() => frameDb(x, rate), [x, rate]);
  const [i, el] = useSlider("a05_frame", T("Frame number", "Frame number"), 0, Math.max(0, n - 1), Math.min(n - 1, Math.floor(n * 0.3)));
  const fr = toFloat(x.slice(i * flen, (i + 1) * flen));
  const rms = Math.sqrt(fr.reduce((s, v) => s + v * v, 0) / fr.length);
  const whole = useMemo(() => toFloat(x), [x]);
  const time = useMemo(() => idx(x.length).map((k) => k / rate), [x, rate]);
  return (
    <>
      <Formula text={`samples per frame = rate x 0.02 = ${rate} x 0.02 = ${flen}\nnumber of frames  = ${x.length} // ${flen} = ${n}  (the last partial frame is dropped)`} />
      {el}
      <Plot title="Whole recording (the orange bar is your frame)" series={[{ x: time, y: whole, width: 1 }]} spans={[{ x0: i * FRAME_S, x1: (i + 1) * FRAME_S, color: C.orange, opacity: 0.4 }]} xlabel="Time (s)" height={200} legend={false}
        desc={T(`Whole recording against "Time (s)": blue solid line. Orange bar: your frame, a 20 ms slice.`, `Whole recording aur "Time (s)": neeli solid line. Narangi patti: aap ka frame, 20 ms ka ek tukra.`)} />
      <Plot title={`Frame ${i} (${flen} samples)`} series={[{ kind: "linedots", x: idx(fr.length), y: fr }]} xlabel="Sample inside the frame" height={200} legend={false}
        desc={T(`Frame ${i} (${flen} samples) against "Sample inside the frame": blue solid line with circle markers.`, `Frame ${i} (${flen} samples) aur "Sample inside the frame": neeli solid line, circle markers ke saath.`)} />
      <Formula text={`RMS  = sqrt(mean(sample^2)) = ${rms.toFixed(5)}\ndBFS = 20 x log10(${rms.toFixed(5)}) = ${db[i].toFixed(1)} dBFS`} />
      <See
        en={`The orange bar on the top picture is a 20 ms slice. The bottom picture zooms into it. Its loudness is ${db[i].toFixed(1)} dBFS. Slide to a talking part and the wave gets bigger and the number rises towards 0; slide to a pause and it falls to about −50 or lower.`}
        ur={`Upar ki tasveer mein narangi patti 20 ms ka ek tukra hai. Neeche ki tasveer us ko bara karke dikhati hai. Us ki loudness ${db[i].toFixed(1)} dBFS hai. Slider ko bolne wale hisse par le jayein to wave barh jati hai aur number 0 ki taraf barhta hai; khamoshi par wo −50 ya us se neeche gir jata hai.`}
      />
      <Missing real={real} />
    </>
  );
}

function S2() {
  return (
    <>
      <Head
        what={["We cut the recording into 20 ms frames and look at ONE frame in detail: its samples, its RMS and its dBFS.", "Hum recording ko 20 ms ke frames mein kaat'te hain aur EK frame ko tafseel se dekhte hain: us ke samples, RMS aur dBFS."]}
        why={["A voice call works in 20 ms pieces. One loudness number per piece tells us, 50 times a second, if someone is talking.", "Voice call 20 ms ke tukron mein chalti hai. Har tukre ka ek loudness number har second 50 baar batata hai ke koi bol raha hai ya nahi."]}
      />
      <DoIt k="a05s2"><S2Body /></DoIt>
    </>
  );
}

function S3Body() {
  const T = useT();
  const { x, rate, real } = useRecordingOrDemo();
  const { db, n } = useMemo(() => frameDb(x, rate), [x, rate]);
  const [th, el] = useSlider("a05_th", T("Threshold (dBFS)", "Threshold (dBFS)"), -80, -10, -40);
  const speech = Array.from(db, (v) => v > th);
  const count = speech.filter(Boolean).length;
  const sp = count * FRAME_S;
  const t = idx(n).map((i) => i * FRAME_S);
  return (
    <>
      {el}
      <Plot series={[{ x: t, y: db, width: 1 }]} hlines={[{ y: th, label: `threshold ${th} dBFS` }]} spans={speechSpans(speech)} xlabel="Time (s)" ylabel="dBFS" height={260}
        desc={T(`Plot of "dBFS" against "Time (s)". Blue solid line: loudness of each 20 ms frame. Orange dashed line: threshold ${th} dBFS. Grey shaded area: where the line is above the threshold ('speech').`, `Plot: "dBFS" aur "Time (s)". Neeli solid line: har 20 ms frame ki loudness. Narangi dashed line: threshold ${th} dBFS. Grey shaded hissa: jahan line threshold se upar hai ('speech').`)} />
      <Formula text={`speech frames = ${count} of ${n}  ->  ${count} x 0.02 = ${sp.toFixed(2)} s of speech\nsilence time  = ${(n * FRAME_S).toFixed(2)} - ${sp.toFixed(2)} = ${(n * FRAME_S - sp).toFixed(2)} s`} />
      <See
        en="The blue line is the loudness of each 20 ms frame. The grey area is where it is above the orange threshold line = 'speech'. Drag the threshold up: you lose quiet words. Drag it down: background noise turns grey too. A good threshold sits in the gap between the two levels."
        ur="Neeli line har 20 ms frame ki loudness hai. Grey hissa wo jagah hai jahan wo narangi threshold line se upar hai = 'speech'. Threshold ko upar karein: halke alfaaz kho jate hain. Neeche karein: background shor bhi grey ho jata hai. Achha threshold dono levels ke darmiyan khali jagah mein hota hai."
      />
      {real && <Play x={x} rate={rate} label={T("your recording", "aap ki recording")} />}
      <Missing real={real} />
    </>
  );
}

function S3() {
  return (
    <>
      <Head
        what={["We plot the loudness of every frame over time and choose a threshold. Frames above the threshold are called 'speech', the others 'silence'.", "Hum har frame ki loudness waqt ke saath plot karte hain aur ek threshold chunte hain. Threshold se upar ke frames 'speech', baqi 'silence' kehlate hain."]}
        why={["This simple rule is the heart of VAD (voice activity detection). The agent uses it to know when to listen and when the caller has finished.", "Ye seedha usool VAD (voice activity detection) ka dil hai. Agent isse jaanta hai ke kab sunna hai aur caller kab bol chuka."]}
      />
      <Term en="Threshold = a line we draw. Loud above it = speech, below it = silence. VAD = the part that decides 'is someone speaking?'." ur="Threshold = ek line jo hum kheenchte hain. Us se upar tez = speech, neeche = silence. VAD = wo hissa jo faisla karta hai 'koi bol raha hai?'." />
      <DoIt k="a05s3"><S3Body /></DoIt>
    </>
  );
}

function S4Body() {
  const T = useT();
  const [gain, el] = useSlider("a05_gain", T("Gain (how much we make the sound louder)", "Gain (awaaz kitni tez kar rahe hain)"), 1.0, 4.0, 1.8, 0.1);
  const rate = 8000;
  const y = useMemo(() => {
    const out = new Int16Array(rate);
    for (let i = 0; i < rate; i++) {
      const v = Math.round(gain * 0.5 * Math.sin((2 * Math.PI * 200 * i) / rate) * 32767);
      out[i] = Math.max(-32768, Math.min(32767, v));
    }
    return out;
  }, [gain]);
  let clipped = 0;
  for (const v of y) if (v === 32767 || v === -32768) clipped++;
  const rec = useRecordingOrDemo();
  let c = 0;
  for (const v of rec.x) if (v === 32767 || v === -32768) c++;
  return (
    <>
      {el}
      <Plot series={[{ kind: "linedots", x: idx(80).map((i) => (i / rate) * 1000), y: Array.from(y.slice(0, 80)) }]} hlines={[{ y: 32767, dash: "2 3" }, { y: -32768, dash: "2 3" }]} ylim={[-36000, 36000]} xlabel="Time (ms)" ylabel="Sample value" height={240} legend={false}
        desc={T(`Plot of "Sample value" against "Time (ms)". Blue solid line with circle markers: the wave. Orange dotted lines: the limits of the 16-bit ruler (32767 and -32768).`, `Plot: "Sample value" aur "Time (ms)". Neeli solid line, circle markers ke saath: wave. Narangi dotted lines: 16-bit ruler ki hadden (32767 aur -32768).`)} />
      <Formula text={`peak wanted = ${gain.toFixed(1)} x 0.5 = ${(gain * 0.5).toFixed(2)} of full scale\nclipped samples = ${clipped} of ${y.length} = ${((100 * clipped) / y.length).toFixed(1)} %`} />
      {clipped > 0 ? (
        <See en="The orange dotted lines are the limits of the 16-bit ruler. The wave wanted to go higher, but it is cut flat on top and bottom. That flat part is distortion; you hear a harsh buzz." ur="Narangi dotted lines 16-bit ruler ki hadden hain. Wave aur upar jana chahti thi, lekin upar neeche se sapaat kat gayi. Wo sapaat hissa bigar (distortion) hai; aap ko kharkharahat sunayi deti hai." />
      ) : (
        <See en="The wave stays inside the orange limits, so nothing is cut. Raise the gain above 2.0 to see clipping begin." ur="Wave narangi hadon ke andar rehti hai, is liye kuch nahi katta. Clipping dekhne ke liye gain 2.0 se upar karein." />
      )}
      <Play x={y} rate={rate} label={T("test tone with this gain", "is gain ke saath test tone")} />
      <h5>{T("Your recording", "Aap ki recording")}</h5>
      <Formula text={`clipped samples in ${rec.real ? "your recording" : "the generated sound"} = ${c} of ${rec.x.length} = ${((100 * c) / rec.x.length).toFixed(3)} %`} />
      <See
        en={(c === 0 ? "No sample touches the limits, so the recording is clean. " : `${c} samples touch the limits. Move the microphone away or speak softer. `) + "Aim to have 0 clipped samples."}
        ur={(c === 0 ? "Koi sample hadd ko nahi chhoota, is liye recording saaf hai. " : `${c} samples hadd ko chhoote hain. Microphone door karein ya halka bolen. `) + "Koshish karein ke clipped samples 0 hon."}
      />
      <Missing real={rec.real} />
    </>
  );
}

function S4() {
  return (
    <>
      <Head
        what={["We look at CLIPPING: when a sound is too loud for the 16-bit ruler, the tops of the wave are cut flat. We count the clipped samples.", "Hum CLIPPING dekhte hain: jab awaaz 16-bit ruler ke liye bohat tez ho to wave ki choti kat kar sapaat ho jati hai. Hum clipped samples ginte hain."]}
        why={["Clipped audio is distorted and the speech-to-text engine mishears words. If the caller's mic clips, the agent gets worse at understanding.", "Clipped audio bigar jati hai aur speech-to-text engine alfaaz ghalat sunta hai. Agar caller ka mic clip kare to agent ki samajh kharab ho jati hai."]}
        analogy={["Like shouting into a microphone that is set too sensitive: the sound is cut off at the top.", "Jaise bohat sensitive microphone mein chillana: awaaz upar se kat jati hai."]}
      />
      <Term en="Clipping = samples stuck at the very maximum (32767) or minimum (−32768) of the 16-bit ruler." ur="Clipping = samples 16-bit ruler ke bilkul maximum (32767) ya minimum (−32768) par atak jate hain." />
      <DoIt k="a05s4"><S4Body /></DoIt>
    </>
  );
}

function S5Body() {
  const T = useT();
  const { x, rate, real } = useRecordingOrDemo();
  const { db, n } = useMemo(() => frameDb(x, rate), [x, rate]);
  const floor = percentile(db, 10);
  const [margin, el] = useSlider("a05_margin", T("Margin above the floor (dB)", "Floor se upar margin (dB)"), 3, 30, 12);
  const th = floor + margin;
  const speech = Array.from(db, (v) => v > th);
  const t = idx(n).map((i) => i * FRAME_S);
  let peak = -Infinity;
  for (const v of db) if (v > peak) peak = v;
  return (
    <>
      {el}
      <Plot series={[{ x: t, y: db, width: 1 }]} hlines={[{ y: floor, color: C.gray, dash: "2 3", label: `noise floor ${floor.toFixed(1)}` }, { y: th, label: `threshold ${th.toFixed(1)}` }]} spans={speechSpans(speech)} xlabel="Time (s)" ylabel="dBFS" height={260}
        desc={T(`Plot of "dBFS" against "Time (s)". Blue solid line: loudness of each 20 ms frame. Grey dotted line: noise floor ${floor.toFixed(1)}. Orange dashed line: threshold ${th.toFixed(1)}. Grey shaded area: frames above the threshold ('speech').`, `Plot: "dBFS" aur "Time (s)". Neeli solid line: har 20 ms frame ki loudness. Grey dotted line: noise floor ${floor.toFixed(1)}. Narangi dashed line: threshold ${th.toFixed(1)}. Grey shaded hissa: threshold se upar ke frames ('speech').`)} />
      <Formula text={`noise floor = 10th percentile of all frame levels = ${floor.toFixed(1)} dBFS\nthreshold = floor + margin = ${floor.toFixed(1)} + ${margin} = ${th.toFixed(1)} dBFS\nspeech = ${(speech.filter(Boolean).length * FRAME_S).toFixed(2)} s,  peak frame = ${peak.toFixed(1)} dBFS`} />
      <See
        en={`The grey dotted line is the noise floor (${floor.toFixed(1)} dBFS): the hiss of the room. The orange line sits ${margin} dB above it. Frames above the orange line are speech. If the room gets noisier, the floor rises and the threshold follows it automatically.`}
        ur={`Grey dotted line noise floor (${floor.toFixed(1)} dBFS) hai: kamre ki sansanahat. Narangi line us se ${margin} dB upar hai. Narangi line se upar ke frames speech hain. Kamra zyada shor wala ho to floor upar jata hai aur threshold khud us ke saath upar chala jata hai.`}
      />
      <Missing real={real} />
    </>
  );
}

function S5() {
  return (
    <>
      <Head
        what={["We find the NOISE FLOOR: the level of the quietest 10% of frames. Then we choose a threshold a little above it.", "Hum NOISE FLOOR dhoondte hain: sab se khamosh 10% frames ka level. Phir us se zara upar threshold chunte hain."]}
        why={["Every line has some background hiss. A smart agent measures it first, and then sets the speech threshold above it, so it works in quiet rooms and noisy cars.", "Har line mein thora background shor hota hai. Samajhdar agent pehle usay naapta hai, phir speech threshold us se upar rakhta hai, taake wo khamosh kamre aur shor wali gari dono mein chale."]}
      />
      <Term en="Noise floor = the loudness of the background when nobody speaks." ur="Noise floor = jab koi nahi bolta tab background ki loudness." />
      <DoIt k="a05s5"><S5Body /></DoIt>
    </>
  );
}

const STEPS: Step[] = [
  { title: ["RMS and dBFS", "RMS aur dBFS"], Comp: S1 },
  { title: ["Cut the sound into 20 ms frames", "Awaaz ko 20 ms ke frames mein kaatein"], Comp: S2 },
  { title: ["Loudness over time and a threshold", "Waqt ke saath loudness aur threshold"], Comp: S3 },
  { title: ["Clipping", "Clipping"], Comp: S4 },
  { title: ["The noise floor", "Noise floor"], Comp: S5 },
];

const REMEMBER: L[] = [
  ["fs = sample rate. One 20 ms frame has fs × 0.02 samples.", "fs = sample rate. 20 ms ke ek frame mein fs × 0.02 samples hote hain."],
  ["RMS = square root of the mean of the squares. dBFS = 20·log10(RMS). Quiet = negative.", "RMS = squares ke ausat ka square root. dBFS = 20·log10(RMS). Halki = manfi."],
  ["Every 6 dB less is half the amplitude; every 20 dB less is 10 times quieter.", "Har 6 dB kam matlab aadhi amplitude; har 20 dB kam matlab 10 guna dheemi."],
  ["Threshold: frames above it = speech, below = silence (basic VAD).", "Threshold: us se upar ke frames = speech, neeche = silence (basic VAD)."],
  ["Clipped samples (±32767/−32768) mean distortion. Noise floor = level of the quietest 10% of frames.", "Clipped samples (±32767/−32768) matlab bigar. Noise floor = sab se khamosh 10% frames ka level."],
];

const QUIZ: QuizItem[] = [
  { q: ["A sound is very quiet. What dBFS number do you expect?", "Awaaz bohat halki hai. Kaun sa dBFS number aap ko expect hoga?"], opts: [["Close to 0", "0 ke bilkul qareeb"], ["A big negative number, like −60", "Bara manfi number, jaise −60"], ["A big positive number", "Bara musbat number"]], right: 1, why: ["dBFS is measured against the loudest possible value (0), so quieter sounds are further below 0.", "dBFS sab se tez mumkin qeemat (0) ke muqable mein naapa jata hai, is liye halki awaazen 0 se zyada neeche hoti hain."] },
  { q: ["You raise the threshold from −40 to −20 dBFS. What happens?", "Aap threshold ko −40 se −20 dBFS par le jate hain. Kya hota hai?"], opts: [["More frames count as speech", "Zyada frames speech ginay jate hain"], ["Fewer frames count as speech", "Kam frames speech ginay jate hain"], ["Nothing changes", "Kuch nahi badalta"]], right: 1, why: ["A higher bar is harder to pass, so only the loudest frames are speech.", "Unchi laker paar karna mushkil hai, is liye sirf sab se tez frames speech banate hain."] },
  { q: ["What does clipping mean?", "Clipping ka kya matlab hai?"], opts: [["The tops of the wave are cut flat", "Wave ki choti kat kar sapaat ho jati hai"], ["The sound is too quiet", "Awaaz bohat halki hai"], ["The file is too short", "File bohat chhoti hai"]], right: 0, why: ["The sound was too loud for the 16-bit limits, so samples are stuck at the maximum and the wave shape is destroyed.", "Awaaz 16-bit ki hadd ke liye bohat tez thi, is liye samples maximum par atak gaye aur wave ki shakal bigar gayi."] },
];

export default function A05() {
  return <Lesson lab="A05" title={["A05 Loudness", "A05 Loudness (awaaz ki tezi)"]} steps={STEPS} remember={REMEMBER} quiz={QUIZ} labTask={{ name: "Loudness", task: [["dBFS per 20 ms frame separates speech from silence; count clipping.", "dBFS per 20 ms frame separates speech from silence; count clipping."]] }} />;
}
