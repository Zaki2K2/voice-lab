"use client";
import { useMemo } from "react";
import { Lesson, type QuizItem, type Step } from "@/components/Lesson";
import { C, Plot } from "@/components/Plot";
import { SpecPlot } from "@/components/SpecPlot";
import { Cols, DoIt, Formula, Good, Head, Play, See, Table, Term, Warn, useOptionSlider, useSlider } from "@/components/ui";
import { filterThenDecimate, levelAt, sine, toInt16 } from "@/lib/audio";
import { useT, type L } from "@/lib/state";
import { arange, every, idx, linspace, pyRound } from "@/lib/util";

const BIG_RATE = 48000;
const TONE_HZ = 5000;

/** Signed fake frequency: f - k*fs, where k is the nearest whole number of sample rates. */
function aliasOf(f: number, fs: number) {
  const k = pyRound(f / fs);
  return { k, eff: f - k * fs };
}

const tone48k = () => toInt16(sine(TONE_HZ, BIG_RATE, 1.0, 0.5));

let filtered: Int16Array | null = null;
/** the properly filtered 8 kHz version of the 5 kHz tone (low-pass first, then drop samples) */
function filtered8k() {
  if (!filtered) filtered = filterThenDecimate(tone48k(), BIG_RATE, 6);
  return filtered;
}

function S1Body() {
  const T = useT();
  const [fs, el] = useSlider("a02_fs1", T("Sample rate fs (samples per second)", "Sample rate fs (har second ke samples)"), 4, 60, 12);
  const f = 3;
  const t = linspace(0, 1, 1000);
  const wave = t.map((v) => Math.sin(2 * Math.PI * f * v));
  const dt = arange(fs + 1).map((k) => k / fs);
  const dy = dt.map((v) => Math.sin(2 * Math.PI * f * v));
  return (
    <>
      {el}
      <Plot
        series={[{ x: t, y: wave, label: "real wave" }, { kind: "dots", x: dt, y: dy, color: C.orange, label: "samples (dots)" }]}
        xlabel="Time (s)" ylabel="Height" height={250}
        desc={T(`Plot of "Height" against "Time (s)". Blue solid line: real wave. Orange circles: samples (dots), ${fs} in 1 second.`, `Plot: "Height" aur "Time (s)". Neeli solid line: real wave. Narangi circle: samples (dots), 1 second mein ${fs}.`)}
      />
      <Formula text={`fs = ${fs} samples per second  ->  one dot every 1 / ${fs} = ${(1 / fs).toFixed(3)} s`} />
      <See
        en={`The blue line is the real wave. The orange dots are the samples: ${fs} dots in 1 second. The computer keeps ONLY the dots. With more dots, the dots follow the wave better. Try a small fs and a big fs.`}
        ur={`Neeli line asli wave hai. Narangi nuqte (dots) samples hain: 1 second mein ${fs} dots. Computer SIRF dots yaad rakhta hai. Zyada dots hon to wo wave ko behtar follow karte hain. Chhota aur bara fs try karein.`}
      />
    </>
  );
}

function S1() {
  return (
    <>
      <Head
        what={["Sound in the air is a smooth wave. A computer cannot keep a smooth wave. It measures the wave again and again, many times every second. Each measurement is one SAMPLE.", "Hawa mein awaaz ek smooth lehar (wave) hoti hai. Computer poori lehar yaad nahi rakh sakta. Wo lehar ko bar bar naapta hai, har second mein kai baar. Har naap ek SAMPLE hai."]}
        why={["A phone call sends only 8000 samples every second. Your voice agent hears the caller only through these samples.", "Phone call mein har second sirf 8000 samples jaate hain. Aap ka voice agent caller ko sirf in samples se sunta hai."]}
        analogy={["Think of a video. It is not smooth motion. It is many photos every second (frames per second). Sample rate is the same idea, for sound.", "Video ko socho. Wo smooth harkat nahi, har second ki kai tasveerein (frames per second) hoti hain. Sample rate bhi awaaz ke liye yehi cheez hai."]}
      />
      <Term en="Sample rate (fs) = how many samples we take in one second. It is measured in Hz (hertz). 1 Hz = once per second." ur="Sample rate (fs) = hum ek second mein kitne samples lete hain. Ise Hz (hertz) mein naapte hain. 1 Hz = ek second mein ek baar." />
      <DoIt k="a02s1"><S1Body /></DoIt>
    </>
  );
}

function S2Body() {
  const T = useT();
  const [fs, fsEl] = useOptionSlider("a02_fs2", "Sample rate fs (Hz)", [2000, 4000, 6000, 8000, 12000, 16000] as const, 8000);
  const [f, fEl] = useSlider("a02_f2", T("Tone frequency f (Hz)", "Tone ki frequency f (Hz)"), 100, 8000, 3000, 100);
  const limit = fs / 2;
  const { eff } = aliasOf(f, fs);
  const t = linspace(0, 0.003, 2000);
  const dots = arange(0.003, 1 / fs);
  const series = [
    { x: t, y: t.map((v) => Math.sin(2 * Math.PI * f * v)), label: `real tone ${f} Hz` },
    { kind: "dots" as const, x: dots, y: dots.map((v) => Math.sin(2 * Math.PI * f * v)), color: C.orange, label: "samples" },
    ...(f > limit ? [{ x: t, y: t.map((v) => Math.sin(2 * Math.PI * eff * v)), color: C.gray, dash: "6 4", label: `fake tone ${Math.abs(eff).toFixed(0)} Hz` }] : []),
  ];
  return (
    <>
      {fsEl}
      {fEl}
      <Formula text={`Nyquist limit = fs / 2 = ${fs} / 2 = ${limit.toFixed(0)} Hz`} />
      <Plot series={series} xlabel="Time (s)  (only 3 thousandths of a second)" ylim={[-1.3, 1.3]} height={260}
        desc={T(`Plot against "Time (s)". Blue solid line: real tone ${f} Hz. Orange circles: samples.` + (f > limit ? ` Grey dashed line: fake tone ${Math.abs(eff).toFixed(0)} Hz.` : ""), `Plot: "Time (s)". Neeli solid line: real tone ${f} Hz. Narangi circle: samples.` + (f > limit ? ` Grey dashed line: fake tone ${Math.abs(eff).toFixed(0)} Hz.` : ""))} />
      {f > limit ? (
        <>
          <Warn>{T(`⚠ f = ${f} Hz is ABOVE the limit ${limit.toFixed(0)} Hz. The samples will pretend to be a ${Math.abs(eff).toFixed(0)} Hz tone!`, `⚠ f = ${f} Hz limit ${limit.toFixed(0)} Hz se UPAR hai. Samples ${Math.abs(eff).toFixed(0)} Hz ki nakli tone ban jayenge!`)}</Warn>
          <See
            en={`The orange dots also sit exactly on the grey dashed wave of ${Math.abs(eff).toFixed(0)} Hz. The computer cannot tell the two waves apart. It will play the fake one.`}
            ur={`Narangi dots ${Math.abs(eff).toFixed(0)} Hz ki grey dashed wave par bhi bilkul baithte hain. Computer dono waves mein farq nahi kar sakta. Wo nakli wali bajayega.`}
          />
        </>
      ) : (
        <>
          <Good>{T(`✅ f = ${f} Hz is below the limit ${limit.toFixed(0)} Hz. The dots describe the wave correctly.`, `✅ f = ${f} Hz limit ${limit.toFixed(0)} Hz se neeche hai. Dots wave ko sahi bayan karte hain.`)}</Good>
          <See
            en="There are more than 2 dots in every wave, so only ONE wave fits through the dots. Now slide f above the limit and watch what happens."
            ur="Har wave mein 2 se zyada dots hain, is liye dots se sirf EK wave guzar sakti hai. Ab f ko limit se upar le jayein aur dekhein kya hota hai."
          />
        </>
      )}
    </>
  );
}

function S2() {
  return (
    <>
      <Head
        what={["Nyquist rule: to catch a tone you need MORE than 2 samples in every wave. So the highest tone you can keep is half of the sample rate: fs / 2.", "Nyquist ka usool: kisi tone ko pakadne ke liye har wave mein 2 se ZYADA samples chahiye. Is liye sab se oonchi tone jo hum rakh sakte hain sample rate ka aadha hai: fs / 2."]}
        why={["Phone audio has fs = 8000 Hz, so it can keep tones only up to 4000 Hz. Higher tones are lost, or worse, turn into a fake tone.", "Phone audio ka fs = 8000 Hz hai, is liye wo sirf 4000 Hz tak ki tone rakh sakta hai. Us se oonchi tone ya to kho jati hai, ya (us se bura) nakli tone ban jati hai."]}
      />
      <Term en="Frequency (f) = how many waves happen in one second, in Hz. A high f sounds like a high, thin sound." ur="Frequency (f) = ek second mein kitni waves aati hain, Hz mein. Bara f matlab oonchi, patli awaaz." />
      <DoIt k="a02s2"><S2Body /></DoIt>
    </>
  );
}

function S3Body() {
  const x = useMemo(tone48k, []);
  const n = Math.floor(BIG_RATE * 0.001);
  const T = useT();
  return (
    <>
      <Play x={x} rate={BIG_RATE} label={T("5000 Hz tone", "5000 Hz ki tone")} />
      <Plot series={[{ kind: "linedots", x: idx(n).map((i) => (i / BIG_RATE) * 1000), y: Array.from(x.slice(0, n)) }]} xlabel="Time (ms)" ylabel="Sample value" height={230}
        desc={T(`Plot of "Sample value" against "Time (ms)". Blue solid line with circle markers: the 5000 Hz tone over 1 millisecond.`, `Plot: "Sample value" aur "Time (ms)". Neeli solid line, circle markers ke saath: 1 millisecond mein 5000 Hz ki tone.`)} />
      <See en="In just 1 millisecond there are 5 full waves. 5000 waves per second = 5000 Hz. You hear a high, thin beep." ur="Sirf 1 millisecond mein 5 poori waves hain. Ek second mein 5000 waves = 5000 Hz. Aap ko oonchi, patli beep sunayi degi." />
      <SpecPlot x={x} rate={BIG_RATE} title="Spectrum of the original" xmax={24000} marks={[{ x: 5000, label: "5000 Hz", color: C.gray }]}
        desc={T(`Spectrum of the original: "Level (dB)" against "Frequency (Hz)", 0 to 24000 Hz. Grey dashed vertical line: 5000 Hz.`, `Spectrum of the original: "Level (dB)" aur "Frequency (Hz)", 0 se 24000 Hz. Grey dashed khari line: 5000 Hz.`)} />
      <See en="A spectrum shows WHICH frequencies are in a sound. One tall spike at 5000 Hz means: only a 5000 Hz tone is there. Nothing else." ur="Spectrum batata hai ke awaaz mein KAUN si frequencies hain. 5000 Hz par ek lamba spike matlab: sirf 5000 Hz ki tone hai. Aur kuch nahi." />
    </>
  );
}

function S3() {
  return (
    <>
      <Head
        what={[`We make a pure ${TONE_HZ} Hz tone at a high sample rate of ${BIG_RATE} Hz (1 second = 48000 samples) and listen to it.`, `Hum ${TONE_HZ} Hz ki saaf tone ${BIG_RATE} Hz ke bare sample rate par banate hain (1 second = 48000 samples) aur use sunte hain.`]}
        why={["This is our 'clean original', like studio-quality audio before it goes into the phone network.", "Ye hamari 'saaf asli awaaz' hai, jaise phone network mein jaane se pehle studio quality awaaz."]}
      />
      <DoIt k="a02s3"><S3Body /></DoIt>
    </>
  );
}

function S4Body() {
  const T = useT();
  const [n, nEl] = useOptionSlider("a02_n4", T("Keep every N-th sample (N)", "Har N-wa sample rakhein (N)"), [2, 3, 4, 5, 6, 8, 10, 12] as const, 6);
  const x = useMemo(tone48k, []);
  const y = every(x, n);
  const rate = Math.floor(BIG_RATE / n);
  const { k, eff } = aliasOf(TONE_HZ, rate);
  const marks: { x: number; label: string; color: string }[] = [];
  if (TONE_HZ < rate / 2) marks.push({ x: TONE_HZ, label: "5000 (original)", color: C.gray });
  if (Math.abs(eff) !== TONE_HZ) marks.push({ x: Math.abs(eff), label: `alias ${Math.abs(eff).toFixed(0)} Hz`, color: C.orange });
  return (
    <>
      {nEl}
      <Formula text={`new fs = ${BIG_RATE} / ${n} = ${rate} Hz      limit = fs / 2 = ${(rate / 2).toFixed(0)} Hz`} />
      <Play x={y} rate={rate} label={T(`naive, every ${n}th sample`, `naive, har ${n}-wa sample`)} />
      <SpecPlot x={y} rate={rate} title={`Naive spectrum (fs = ${rate} Hz)`} marks={marks}
        desc={T(`Naive spectrum (fs = ${rate} Hz): "Level (dB)" against "Frequency (Hz)".` + (marks.length ? ` Dashed vertical lines: ${marks.map((m) => m.label).join("; ")}.` : ""), `Naive spectrum (fs = ${rate} Hz): "Level (dB)" aur "Frequency (Hz)".` + (marks.length ? ` Dashed khari lines: ${marks.map((m) => m.label).join("; ")}.` : ""))} />
      {TONE_HZ > rate / 2 ? (
        <>
          <Formula text={`alias = |f - k x fs| = |${TONE_HZ} - ${k} x ${rate}| = |${eff.toFixed(0)}| = ${Math.abs(eff).toFixed(0)} Hz`} />
          <See
            en={`The tall spike at ${Math.abs(eff).toFixed(0)} Hz is the FAKE tone (alias). It was not in the original sound. Our 5000 Hz tone is above the new limit, so it folded back into the allowed range. Change N and watch the spike move.`}
            ur={`${Math.abs(eff).toFixed(0)} Hz ka lamba spike NAKLI tone (alias) hai. Ye asli awaaz mein nahi tha. Hamari 5000 Hz ki tone naye limit se upar thi, is liye wo ulta mur kar allowed range mein aa gayi. N badlein aur spike ko hilta dekhein.`}
          />
        </>
      ) : (
        <See
          en={`With N = ${n} the new limit is ${(rate / 2).toFixed(0)} Hz, which is above 5000 Hz. So the tone survives and there is NO fake tone. Try N = 6 (fs = 8000), the phone case.`}
          ur={`N = ${n} par naya limit ${(rate / 2).toFixed(0)} Hz hai jo 5000 Hz se upar hai. Is liye tone bach jati hai aur nakli tone NAHI aati. N = 6 (fs = 8000) try karein, ye phone wali surat hai.`}
        />
      )}
    </>
  );
}

function S4() {
  return (
    <>
      <Head
        what={["We throw samples away: we keep only every N-th sample and drop the rest. No filter. This is the 'naive' way to make the sample rate smaller.", "Hum samples phenk dete hain: sirf har N-wa sample rakhte hain, baqi chhor dete hain. Koi filter nahi. Sample rate chhota karne ka ye 'naive' tareeqa hai."]}
        why={["Phone lines use 8 kHz, but microphones record at 48 kHz. Somebody must convert. If the conversion is done badly, the caller hears strange tones.", "Phone lines 8 kHz use karti hain, lekin microphone 48 kHz par record karte hain. Kisi ko convert karna parta hai. Agar ghalat convert ho to caller ko ajeeb tones sunayi dengi."]}
        analogy={["Aliasing is like car wheels in a video that look like they spin backwards. The camera takes too few photos, so it sees a wrong, slow movement.", "Aliasing waisa hai jaise video mein gari ke pahiye ulte ghoomte nazar aate hain. Camera ki tasveerein kam hain, is liye use ghalat, dheemi harkat nazar aati hai."]}
      />
      <Term en="Alias = a fake tone that was not in the original sound. It appears when f is above fs / 2." ur="Alias = nakli tone jo asli awaaz mein thi hi nahi. Ye tab aati hai jab f, fs / 2 se upar ho." />
      <DoIt k="a02s4"><S4Body /></DoIt>
    </>
  );
}

function S5Body() {
  const T = useT();
  const y = useMemo(filtered8k, []);
  const db = levelAt(y, 8000, 3000);
  return (
    <>
      <Play x={y} rate={8000} label={T("filtered", "filter ke saath")} />
      <SpecPlot x={y} rate={8000} title="Filtered spectrum (fs = 8000 Hz)" marks={[{ x: 3000, label: "3000 Hz", color: C.orange }]}
        desc={T(`Filtered spectrum (fs = 8000 Hz): "Level (dB)" against "Frequency (Hz)". Orange dashed vertical line: 3000 Hz.`, `Filtered spectrum (fs = 8000 Hz): "Level (dB)" aur "Frequency (Hz)". Narangi dashed khari line: 3000 Hz.`)} />
      <Formula text={`level at 3000 Hz = ${db.toFixed(1)} dB`} />
      <See
        en={`There is no spike at 3000 Hz: the level is only ${db.toFixed(0)} dB, which is silence for our ears. The 5000 Hz tone was removed by the filter, so no fake tone can appear. You hear (almost) nothing, which is the honest answer.`}
        ur={`3000 Hz par koi spike nahi: level sirf ${db.toFixed(0)} dB hai, jo hamare kaanon ke liye khamoshi hai. 5000 Hz ki tone filter ne hata di, is liye nakli tone nahi ban saki. Aap ko (lagbhag) kuch nahi sunayi dega, aur yehi sahi jawab hai.`}
      />
    </>
  );
}

function S5() {
  return (
    <>
      <Head
        what={["We low-pass filter first: all tones above 4000 Hz are removed. Only then do we drop samples to get 8 kHz. (This is what ffmpeg and every real phone system does.)", "Hum pehle low-pass filter lagate hain: 4000 Hz se oonchi sari tones hat jati hain. Uske baad hi samples kam karke 8 kHz banate hain. (Yehi ffmpeg aur har asli phone system karta hai.)"]}
        why={["Every real phone system filters before it downsamples. That is why a good call has no strange whistles.", "Har asli phone system samples kam karne se pehle filter lagata hai. Isi liye achi call mein ajeeb seetiyan nahi aati."]}
      />
      <DoIt k="a02s5"><S5Body /></DoIt>
    </>
  );
}

function S6Body() {
  const T = useT();
  const x = useMemo(tone48k, []);
  const naive = useMemo(() => every(x, 6), [x]);
  const filt = useMemo(filtered8k, []);
  const a = levelAt(naive, 8000, 3000);
  const b = levelAt(filt, 8000, 3000);
  const [f, fEl] = useSlider("a02_f6", T("Tone frequency f (Hz)", "Tone ki frequency f (Hz)"), 500, 20000, 5000, 100);
  const [fs, fsEl] = useOptionSlider("a02_fs6", T("New sample rate fs (Hz)", "Naya sample rate fs (Hz)"), [4000, 8000, 16000, 24000] as const, 8000);
  const { k, eff } = aliasOf(f, fs);
  return (
    <>
      <Cols>
        <div>
          <SpecPlot x={naive} rate={8000} title="naive x[::6]" marks={[{ x: 3000, label: "alias", color: C.orange }]}
            desc={T(`naive x[::6] spectrum: "Level (dB)" against "Frequency (Hz)". Orange dashed vertical line: alias at 3000 Hz.`, `naive x[::6] spectrum: "Level (dB)" aur "Frequency (Hz)". Narangi dashed khari line: alias, 3000 Hz par.`)} />
          <Play x={naive} rate={8000} label="naive" />
        </div>
        <div>
          <SpecPlot x={filt} rate={8000} title="filtered, then every 6th" marks={[{ x: 3000, label: "alias?", color: C.orange }]}
            desc={T(`Filtered, then every 6th, spectrum: "Level (dB)" against "Frequency (Hz)". Orange dashed vertical line: alias? at 3000 Hz.`, `Filtered, then every 6th, spectrum: "Level (dB)" aur "Frequency (Hz)". Narangi dashed khari line: alias?, 3000 Hz par.`)} />
          <Play x={filt} rate={8000} label="filtered" />
        </div>
      </Cols>
      <Table head={[T("Version", "Version"), T("Level at 3000 Hz", "3000 Hz par level")]} rows={[["naive", `${a.toFixed(1)} dB`], ["filtered", `${b.toFixed(1)} dB`]]} />
      <Formula text={`difference = ${a.toFixed(1)} - (${b.toFixed(1)}) = ${(a - b).toFixed(1)} dB   (a good filter gives 60 or more)`} />
      <See
        en="Left: a big spike at 3000 Hz (about -6 dB, easy to hear). Right: a flat floor, no spike. dB is a loudness scale: every 20 dB less means 10 times quieter, so a gap above 60 dB means 1000 times quieter."
        ur="Left: 3000 Hz par bara spike (taqreeban -6 dB, saaf sunayi deta hai). Right: seedhi zameen, koi spike nahi. dB loudness ka paimana hai: har 20 dB kam matlab 10 guna dheemi awaaz, is liye 60 dB se zyada ka farq matlab 1000 guna dheemi."
      />
      <h5>{T("Try the alias formula", "Alias formula khud try karein")}</h5>
      {fEl}
      {fsEl}
      <Formula text={`k = round(${f} / ${fs}) = ${k}\nalias = |f - k x fs| = |${f} - ${k} x ${fs}| = |${eff.toFixed(0)}| = ${Math.abs(eff).toFixed(0)} Hz`} />
      {f > fs / 2 ? (
        <Warn>{T(`⚠ f is above ${(fs / 2).toFixed(0)} Hz. Without a filter you would hear a fake ${Math.abs(eff).toFixed(0)} Hz tone.`, `⚠ f ${(fs / 2).toFixed(0)} Hz se upar hai. Filter ke bina aap ko nakli ${Math.abs(eff).toFixed(0)} Hz ki tone sunayi degi.`)}</Warn>
      ) : (
        <Good>{T(`✅ f is below ${(fs / 2).toFixed(0)} Hz. It is kept as ${f} Hz.`, `✅ f ${(fs / 2).toFixed(0)} Hz se neeche hai. Ye ${f} Hz hi rehti hai.`)}</Good>
      )}
      <See
        en="The formula finds the multiple of fs that is closest to f, and subtracts it. What is left is the fake tone. For f = 5000 and fs = 8000: 5000 − 8000 = −3000, and we ignore the minus sign, so 3000 Hz."
        ur="Formula fs ka wo hissa dhoondti hai jo f ke sab se qareeb ho, aur use ghata deti hai. Jo bachta hai wohi nakli tone hai. f = 5000 aur fs = 8000 ke liye: 5000 − 8000 = −3000, minus ka nishan chhor dein, to 3000 Hz."
      />
    </>
  );
}

function S6() {
  return (
    <>
      <Head
        what={["We put the naive and the filtered result side by side, then play with the alias formula yourself.", "Hum naive aur filter wale result ko saath saath rakhte hain, phir alias formula ke saath khud khelte hain."]}
        why={["Being able to predict an alias with a formula lets you find this bug in a real call without guessing.", "Formula se alias pehle hi bata sakna aap ko asli call mein ye bug bina andaze ke dhoondne deta hai."]}
      />
      <DoIt k="a02s6"><S6Body /></DoIt>
    </>
  );
}

const STEPS: Step[] = [
  { title: ["What is a sample?", "Sample kya hota hai?"], Comp: S1 },
  { title: ["Nyquist: the speed limit", "Nyquist: raftaar ki hadd"], Comp: S2 },
  { title: ["Make and play a 5000 Hz tone", "5000 Hz ki tone banayein aur sunein"], Comp: S3 },
  { title: ["Keep every N-th sample (naive)", "Har N-wa sample rakhein (naive)"], Comp: S4 },
  { title: ["The filtered way (low-pass first)", "Filter wala tareeqa (pehle low-pass)"], Comp: S5 },
  { title: ["Side by side and the alias formula", "Saath saath aur alias formula"], Comp: S6 },
];

const REMEMBER: L[] = [
  ["fs = sample rate = samples per second (phone: 8000 Hz).", "fs = sample rate = har second ke samples (phone: 8000 Hz)."],
  ["f = frequency of a tone, in Hz = waves per second.", "f = tone ki frequency, Hz mein = har second ki waves."],
  ["Nyquist limit = fs / 2. Tones above it cannot be kept.", "Nyquist limit = fs / 2. Us se oonchi tones rakhi nahi ja sakti."],
  ["Without a filter, a tone above the limit becomes a fake tone: alias = |f − k·fs|.", "Filter ke bina limit se oonchi tone nakli tone ban jati hai: alias = |f − k·fs|."],
  ["Always filter BEFORE you drop samples. ffmpeg does this for you.", "Samples kam karne se PEHLE hamesha filter lagayein. ffmpeg ye khud karta hai."],
];

const QUIZ: QuizItem[] = [
  { q: ["A phone uses fs = 8000 Hz. What is the highest tone it can keep?", "Phone fs = 8000 Hz use karta hai. Wo sab se oonchi kaun si tone rakh sakta hai?"], opts: [["4000 Hz", "4000 Hz"], ["8000 Hz", "8000 Hz"], ["16000 Hz", "16000 Hz"]], right: 0, why: ["The limit is fs / 2 = 8000 / 2 = 4000 Hz.", "Limit fs / 2 = 8000 / 2 = 4000 Hz hai."] },
  { q: ["A 5000 Hz tone is sampled at 8000 Hz with no filter. Which tone do we hear?", "5000 Hz ki tone ko bina filter 8000 Hz par sample kiya. Hum kaun si tone sunte hain?"], opts: [["5000 Hz", "5000 Hz"], ["3000 Hz", "3000 Hz"], ["13000 Hz", "13000 Hz"]], right: 1, why: ["alias = |5000 − 1 × 8000| = 3000 Hz.", "alias = |5000 − 1 × 8000| = 3000 Hz."] },
  { q: ["Why does the filtered version have no fake tone?", "Filter wale version mein nakli tone kyun nahi hai?"], opts: [["It removes tones above 4000 Hz first (low-pass filter).", "Wo pehle 4000 Hz se oonchi tones hata deta hai (low-pass filter)."], ["It keeps more samples.", "Wo zyada samples rakhta hai."], ["It makes the sound louder.", "Wo awaaz tez kar deta hai."]], right: 0, why: ["The 5000 Hz tone is removed before samples are dropped, so there is nothing left to fold back.", "5000 Hz ki tone samples girane se pehle hat jati hai, is liye ulta mur kar aane ko kuch bachta hi nahi."] },
];

export default function A02() {
  return <Lesson lab="A02" title={["A02 Sampling and Nyquist", "A02 Sampling aur Nyquist"]} steps={STEPS} remember={REMEMBER} quiz={QUIZ} labTask={{ name: "Nyquist", task: [["naive downsampling aliases a 5 kHz tone to 3 kHz; ffmpeg's filter does not.", "naive downsampling aliases a 5 kHz tone to 3 kHz; ffmpeg's filter does not."]] }} />;
}
