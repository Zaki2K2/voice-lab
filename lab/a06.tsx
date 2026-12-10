"use client";
import { useMemo } from "react";
import { Lesson, type QuizItem, type Step } from "@/components/Lesson";
import { Bars } from "@/components/Plot";
import { Cols, DoIt, Formula, MissingNote, Head, Metric, Play, See, Table, Term, Warn, useOptionSlider } from "@/components/ui";
import { peakFreq, sine, toInt16, upsample2x } from "@/lib/audio";
import { useRecording, useT, type L } from "@/lib/state";
import { g, nf } from "@/lib/util";

const tone = () => toInt16(sine(440, 8000, 2.0));

/** (samples at 8 kHz, is it your voice?, warning element). Your voice if recorded, else a 440 Hz tone. */
function useSource(key: string) {
  const T = useT();
  const { rec } = useRecording();
  const x = useMemo(() => (rec.voice8k ? rec.voice8k.slice(0, 8000 * 6) : tone()), [rec.voice8k]);
  const voice = !!rec.voice8k;
  const warning = voice ? null : (
    <MissingNote id={key}>
      {T(
        "I cannot find voice_8k, so I use a generated 440 Hz tone. Record your voice to hear yourself.",
        "Mujhe voice_8k nahi mili, is liye banayi hui 440 Hz ki tone use kar raha hoon. Apni awaaz sunne ke liye record karein.",
      )}
    </MissingNote>
  );
  return { x, voice, warning };
}

function S1Body() {
  const T = useT();
  const { x, warning } = useSource("a06s1");
  return (
    <>
      <Cols>
        <Metric label={T("Samples (N)", "Samples (N)")} value={nf(x.length)} />
        <Metric label={T("Label (fs)", "Label (fs)")} value="8000 Hz" />
      </Cols>
      <Formula text={`duration = N / fs = ${x.length} / 8000 = ${(x.length / 8000).toFixed(2)} s`} />
      <Play x={x} rate={8000} label={T("correct: samples + correct label", "sahi: samples + sahi label")} />
      <See
        en={`The file holds ${nf(x.length)} samples and the label says 8000 per second, so it plays for ${(x.length / 8000).toFixed(2)} seconds, at normal speed and pitch. Everything that follows changes only the label or the samples. Remember this sound: it is the correct one.`}
        ur={`File mein ${nf(x.length)} samples hain aur label kehta hai har second 8000, is liye ye ${(x.length / 8000).toFixed(2)} second chalti hai, normal raftaar aur sur par. Aage jo bhi hota hai wo sirf label ya samples badalta hai. Is awaaz ko yaad rakhein: ye sahi wali hai.`}
      />
      {warning}
    </>
  );
}

function S1() {
  return (
    <>
      <Head
        what={["A WAV file is two things: a list of SAMPLES and a LABEL (the sample rate). The player reads the label to decide how fast to play the samples.", "WAV file do cheezon ki hoti hai: SAMPLES ki list aur ek LABEL (sample rate). Player label parh kar tay karta hai ke samples kitni tezi se bajane hain."]}
        why={["Audio moves between systems: phones use 8 kHz, speech-to-text often wants 16 kHz. If the label and the samples disagree, the voice is broken.", "Audio alag alag systems mein jata hai: phone 8 kHz, speech-to-text aksar 16 kHz mangta hai. Label aur samples mein ikhtilaf ho to awaaz kharab ho jati hai."]}
        analogy={["Like a song: the samples are the song, the label is the playback speed. The right song at the wrong speed sounds funny.", "Gaane ki tarah: samples gaana hain, label play karne ki raftaar hai. Sahi gaana ghalat raftaar par ajeeb lagta hai."]}
      />
      <DoIt k="a06s1"><S1Body /></DoIt>
    </>
  );
}

function S2Body() {
  const T = useT();
  const { x, warning } = useSource("a06s2");
  const t = useMemo(tone, []);
  const p = peakFreq(t, 16000);
  return (
    <>
      <Play x={x} rate={16000} label="Bug 1: 8k samples, label 16000" />
      <Formula text={`duration = N / fs = ${x.length} / 16000 = ${(x.length / 16000).toFixed(2)} s   (was ${(x.length / 8000).toFixed(2)} s)\npitch of a 440 Hz tone = 440 x (16000 / 8000) = ${p.toFixed(0)} Hz   (measured with the label 16000)`} />
      <See
        en={`Half as long (${(x.length / 16000).toFixed(2)} s instead of ${(x.length / 8000).toFixed(2)} s) and twice as high: a 440 Hz tone reads as ${p.toFixed(0)} Hz. That is the chipmunk effect. We measure pitch with a 440 Hz tone because a voice contains many frequencies at once.`}
        ur={`Aadhi lambi (${(x.length / 16000).toFixed(2)} s, ${(x.length / 8000).toFixed(2)} s ki jagah) aur do guna oonchi: 440 Hz ki tone ${p.toFixed(0)} Hz parhi jati hai. Ye chuhe jaisi awaaz ka asar hai. Hum pitch 440 Hz ki tone se naapte hain kyunki awaaz mein ek saath bohat si frequencies hoti hain.`}
      />
      {warning}
    </>
  );
}

function S2() {
  return (
    <>
      <Head
        what={["Bug 1: we take the 8 kHz samples but write the label 16000. The samples are untouched. Only the label is wrong.", "Bug 1: hum 8 kHz ke samples lete hain lekin label 16000 likh dete hain. Samples jaise the waise hain. Sirf label ghalat hai."]}
        why={["This happens when code assumes 'audio is always 16 kHz' but the phone sent 8 kHz. The caller sounds like a chipmunk.", "Ye tab hota hai jab code samajhta hai 'audio hamesha 16 kHz hai' lekin phone ne 8 kHz bheji. Caller chuhe ki tarah sunayi deta hai."]}
        analogy={["The player now reads 16000 samples every second instead of 8000. It is like playing a song at double speed.", "Player ab har second 8000 ki jagah 16000 samples parhta hai. Ye gaana do guna tez chalane jaisa hai."]}
      />
      <Term en="Pitch = how high or low a sound is. It follows the frequency: double frequency = one octave higher." ur="Pitch (sur) = awaaz kitni oonchi ya neechi hai. Ye frequency ke saath chalta hai: frequency do guna = ek octave oonchi." />
      <DoIt k="a06s2"><S2Body /></DoIt>
    </>
  );
}

function S3Body() {
  const T = useT();
  const { x, warning } = useSource("a06s3");
  const up = useMemo(() => upsample2x(x), [x]);
  const tUp = useMemo(() => upsample2x(tone()), []);
  const p = peakFreq(tUp, 8000);
  return (
    <>
      <Play x={up} rate={8000} label="Bug 2: 16k samples, label 8000" />
      <Formula text={`samples after resampling N = ${x.length} x 2 = ${up.length}\nduration = N / fs = ${up.length} / 8000 = ${(up.length / 8000).toFixed(2)} s   (was ${(x.length / 8000).toFixed(2)} s)\npitch of a 440 Hz tone = 440 x (8000 / 16000) = ${p.toFixed(0)} Hz   (measured with the label 8000)`} />
      <See
        en={`Twice as long (${(up.length / 8000).toFixed(2)} s) and half as high: the 440 Hz tone reads as ${p.toFixed(0)} Hz. This is slow motion. Bug 1 and Bug 2 are opposites: one has the label too big, the other too small.`}
        ur={`Do guna lambi (${(up.length / 8000).toFixed(2)} s) aur aadhi oonchi: 440 Hz ki tone ${p.toFixed(0)} Hz parhi jati hai. Ye slow motion hai. Bug 1 aur Bug 2 ek doosre ke ulte hain: ek mein label bohat bara, doosre mein bohat chhota.`}
      />
      {warning}
    </>
  );
}

function S3() {
  return (
    <>
      <Head
        what={["Bug 2: we make the samples 16 kHz (resampling = adding the in-between samples) but then write the label 8000.", "Bug 2: hum samples ko 16 kHz bana dete hain (resampling = beech ke samples jodna) lekin label 8000 likh dete hain."]}
        why={["This happens when a text-to-speech or a converter gives 16 kHz audio but the next system believes it is 8 kHz. The voice sounds slow and deep, like a monster.", "Ye tab hota hai jab text-to-speech ya converter 16 kHz audio deta hai lekin agla system use 8 kHz samajhta hai. Awaaz dheemi aur bhari, jaise daitya ki, sunayi deti hai."]}
      />
      <DoIt k="a06s3"><S3Body /></DoIt>
    </>
  );
}

function S4Body() {
  const T = useT();
  const { x, warning } = useSource("a06s4");
  const up = useMemo(() => upsample2x(x), [x]);
  const t = useMemo(tone, []);
  const tup = useMemo(() => upsample2x(t), [t]);
  const rows: [string, Int16Array, number, Int16Array, number, L][] = [
    ["Original", x, 8000, t, 8000, ["normal", "normal"]],
    ["Bug 1", x, 16000, t, 16000, ["chipmunk (fast, high)", "chipmunk (tez, oonchi)"]],
    ["Bug 2", up, 8000, tup, 8000, ["slow motion (slow, low)", "slow motion (dheemi, neechi)"]],
    ["Fix 1", up, 16000, tup, 16000, ["normal", "normal"]],
    ["Fix 2", up, 16000, tup, 16000, ["normal", "normal"]],
  ];
  return (
    <>
      <Table
        head={["File", T("Rate label", "Rate label"), T("Duration", "Duration"), T("Tone reads as", "Tone ye parhi jati hai"), T("What you should hear", "Aap ko kya sunayi dena chahiye")]}
        rows={rows.map((r) => [r[0], `${r[2]} Hz`, `${(r[1].length / r[2]).toFixed(2)} s`, `${peakFreq(r[3], r[4]).toFixed(0)} Hz`, T(r[5])])}
      />
      {rows.map((r) => <Play key={r[0]} x={r[1]} rate={r[2]} label={r[0]} />)}
      <See
        en="Original, Fix 1 and Fix 2 sound the same and have the same duration and pitch (440 Hz). Bug 1 and Bug 2 are wrong in opposite ways. Fix 1 and Fix 2 end as the same file, they are just two different roads to it. The lab passes when the tone reads 440 / 880 / 220 / 440 / 440 Hz."
        ur="Original, Fix 1 aur Fix 2 ek jaisi sunayi dete hain aur unka duration aur pitch (440 Hz) ek jaisa hai. Bug 1 aur Bug 2 ulte tareeqon se ghalat hain. Fix 1 aur Fix 2 aakhir mein ek hi file ban jate hain, bas do alag raaste hain. Lab tab pass hota hai jab tone 440 / 880 / 220 / 440 / 440 Hz parhe."
      />
      {warning}
    </>
  );
}

function S4() {
  return (
    <>
      <Head
        what={["We fix both bugs and compare all five sounds in a table. Fix 1: resample the 8k samples properly to 16k and label them 16000. Fix 2: the samples were already 16k (Bug 2), so only change the label to 16000.", "Hum dono bugs theek karte hain aur paanchon awaazon ka table mein muqabla karte hain. Fix 1: 8k samples ko theek se 16k mein resample karke label 16000 likhein. Fix 2: samples pehle se 16k the (Bug 2), to sirf label 16000 kar dein."]}
        why={["The rule: samples and label must always agree. To change the rate you must resample AND relabel; to fix a wrong label you only relabel.", "Usool: samples aur label hamesha ek jaise hon. Rate badalne ke liye resample AUR relabel dono karein; ghalat label theek karne ke liye sirf relabel."]}
      />
      <DoIt k="a06s4"><S4Body /></DoIt>
    </>
  );
}

const LABELS = [4000, 8000, 16000, 24000, 48000] as const;

function S5Body() {
  const T = useT();
  const { x, warning } = useSource("a06s5");
  const [label, lEl] = useOptionSlider("a06_label", T("Rate label (Hz)", "Rate label (Hz)"), LABELS, 16000);
  const speed = label / 8000;
  return (
    <>
      {lEl}
      <Play x={x} rate={label} label={T(`8k samples labelled ${label}`, `8k samples ka label ${label}`)} />
      <Formula text={`speed = label / true rate = ${label} / 8000 = ${g(speed)} x\nduration = ${x.length} / ${label} = ${(x.length / label).toFixed(2)} s\npitch of a 440 Hz tone = 440 x ${g(speed)} = ${(440 * speed).toFixed(0)} Hz`} />
      <Bars labels={LABELS.map(String)} values={LABELS.map((v) => x.length / v)} highlight={LABELS.indexOf(label)} xlabel="Label (Hz)" ylabel="Duration (s)" height={230}
        desc={T(`Bar chart of "Duration (s)" for each "Label (Hz)": ${LABELS.join(", ")}. Orange outlined bar: ${label}.`, `Bar chart: "Duration (s)" har "Label (Hz)" ke liye: ${LABELS.join(", ")}. Narangi outline wali bar: ${label}.`)} />
      {label === 8000 ? (
        <See en="The label matches the samples, so it plays normally. This is the right setting." ur="Label samples se mel khata hai, is liye normal bajta hai. Ye sahi setting hai." />
      ) : label > 8000 ? (
        <See
          en={`The label is ${g(speed)} times too big: it plays ${g(speed)} times faster, shorter (${(x.length / label).toFixed(2)} s) and higher. Chipmunk.`}
          ur={`Label ${g(speed)} guna bara hai: ${g(speed)} guna tez, chhota (${(x.length / label).toFixed(2)} s) aur oonchi sur mein bajta hai. Chuha.`}
        />
      ) : (
        <See
          en={`The label is only ${g(speed)} of the true rate: it plays slower, longer (${(x.length / label).toFixed(2)} s) and lower. Slow motion. (Some browsers do not play very low rates exactly.)`}
          ur={`Label asli rate ka sirf ${g(speed)} hai: dheema, lamba (${(x.length / label).toFixed(2)} s) aur neecha bajta hai. Slow motion. (Kuch browsers bohat kam rates theek se nahi bajate.)`}
        />
      )}
      {warning}
    </>
  );
}

function S5() {
  return (
    <>
      <Head
        what={["You choose any wrong label and hear the speed change. The samples are always the same 8 kHz samples; only the label changes.", "Aap koi bhi ghalat label chunte hain aur raftaar badalti sunte hain. Samples hamesha wohi 8 kHz ke hote hain; sirf label badalta hai."]}
        why={["Many strange audio bugs in a voice system are just a wrong label somewhere along the way. Knowing the effect lets you name the bug by ear.", "Voice system ke bohat se ajeeb audio bugs bas raaste mein kahin ghalat label hote hain. Asar pata ho to aap kaan se bug pehchan sakte hain."]}
      />
      <DoIt k="a06s5"><S5Body /></DoIt>
    </>
  );
}

const STEPS: Step[] = [
  { title: ["A WAV = samples + a label", "WAV = samples + ek label"], Comp: S1 },
  { title: ["Bug 1: 8k samples, label 16k", "Bug 1: 8k samples, label 16k"], Comp: S2 },
  { title: ["Bug 2: 16k samples, label 8k", "Bug 2: 16k samples, label 8k"], Comp: S3 },
  { title: ["Fix both bugs and compare", "Dono bugs theek karein aur muqabla karein"], Comp: S4 },
  { title: ["Try any wrong label", "Koi bhi ghalat label try karein"], Comp: S5 },
];

const REMEMBER: L[] = [
  ["fs = sample rate = the label. N = number of samples. duration = N / fs.", "fs = sample rate = label. N = samples ki tadad. duration = N / fs."],
  ["Label too big → faster, shorter, higher (chipmunk). Label too small → slower, longer, lower.", "Label bara → tez, chhota, oonchi (chuha). Label chhota → dheema, lamba, neecha."],
  ["Speed factor = label / true rate. Pitch = f × speed factor.", "Raftaar ka factor = label / asli rate. Pitch = f × raftaar ka factor."],
  ["Changing the rate needs resampling AND relabelling. A wrong label needs only relabelling.", "Rate badalne ke liye resample AUR relabel dono chahiye. Ghalat label ke liye sirf relabel."],
];

const QUIZ: QuizItem[] = [
  { q: ["8 kHz samples are labelled 16000. What do you hear?", "8 kHz samples ka label 16000 hai. Kya sunayi deta hai?"], opts: [["Chipmunk: faster and higher", "Chuha: tez aur oonchi"], ["Slow motion", "Slow motion"], ["Normal", "Normal"]], right: 0, why: ["The player reads 16000 samples per second, twice as fast, so the sound is half as long and an octave higher.", "Player har second 16000 samples parhta hai, yani do guna tez, to awaaz aadhi lambi aur ek octave oonchi ho jati hai."] },
  { q: ["A 440 Hz tone is played with Bug 2 (the label is half the true rate). What pitch do you measure?", "440 Hz ki tone Bug 2 ke saath bajayi (label asli rate ka aadha). Aap kitna pitch naapte hain?"], opts: [["880 Hz", "880 Hz"], ["440 Hz", "440 Hz"], ["220 Hz", "220 Hz"]], right: 2, why: ["Speed factor = 8000 / 16000 = 0.5, so 440 × 0.5 = 220 Hz.", "Raftaar ka factor = 8000 / 16000 = 0.5, to 440 × 0.5 = 220 Hz."] },
  { q: ["You have 16k samples labelled 8000. What is the simplest fix?", "Aap ke paas 16k samples hain jin ka label 8000 hai. Sab se aasaan hal kya hai?"], opts: [["Change the label to 16000", "Label ko 16000 kar dein"], ["Resample to 32 kHz", "32 kHz par resample karein"], ["Delete every second sample", "Har doosra sample hata dein"]], right: 0, why: ["The samples are already right, only the label is wrong. So only the label needs to change.", "Samples pehle se theek hain, sirf label ghalat hai. To sirf label badalna kaafi hai."] },
];

export default function A06() {
  return <Lesson lab="A06" title={["A06 Resampling and wrong labels", "A06 Resampling aur ghalat label"]} steps={STEPS} remember={REMEMBER} quiz={QUIZ} labTask={{ name: "Resampling", task: [["Read an 8 kHz recording's raw samples as 16 kHz", "Read an 8 kHz recording's raw samples as 16 kHz"], ["Resample it to 16 kHz, then label the result 8 kHz", "Resample it to 16 kHz, then label the result 8 kHz"], ["Measure each duration, hear each pitch", "Measure each duration, hear each pitch"], ["Fix: one correct resample, one correct label", "Fix: one correct resample, one correct label"]] }} />;
}
