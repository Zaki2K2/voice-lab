"use client";
import { useMemo } from "react";
import { Lesson, type QuizItem, type Step } from "@/components/Lesson";
import { C, Plot } from "@/components/Plot";
import { Cols, DoIt, Formula, Good, MissingNote, Bad, Head, Metric, Play, See, Term, Warn, useSlider } from "@/components/ui";
import { demo8k, mulawDecode, mulawDecodeOne, mulawEncode, mulawEncodeOne, mulawReferenceDecode } from "@/lib/audio";
import { useRecording, useSticky, useT, type L } from "@/lib/state";
import { bits, idx, linspace, nf } from "@/lib/util";

function S1Body() {
  const T = useT();
  const [sec, el] = useSlider("a04_sec", T("Length of the call (seconds)", "Call ki lambai (seconds)"), 1, 600, 60);
  const b16 = 8000 * sec * 2, b8 = 8000 * sec;
  return (
    <>
      {el}
      <Cols>
        <Metric label="16-bit PCM" value={`${nf(b16)} bytes · ${(8000 * 16) / 1000} kbit/s`} />
        <Metric label="8-bit mu-law" value={`${nf(b8)} bytes · ${(8000 * 8) / 1000} kbit/s`} />
      </Cols>
      <Formula text={`16-bit: 8000 samples/s x ${sec} s x 2 bytes = ${nf(b16)} bytes\n 8-bit: 8000 samples/s x ${sec} s x 1 byte  = ${nf(b8)} bytes\nrulers: 2^16 = ${nf(2 ** 16)} marks    2^8 = ${2 ** 8} marks`} />
      <See
        en={`For a ${sec} second call, 8-bit uses ${nf(b8)} bytes and 16-bit uses ${nf(b16)}: exactly half. But a plain 8-bit ruler would sound very rough. mu-law is a clever 8-bit ruler (next step). kbit/s = thousand bits per second.`}
        ur={`${sec} second ki call ke liye 8-bit ${nf(b8)} bytes leta hai aur 16-bit ${nf(b16)}: bilkul aadha. Lekin seedha 8-bit ruler bohat kharab sunayi dega. mu-law ek hoshiyar 8-bit ruler hai (agla qadam). kbit/s = har second ke hazaar bits.`}
      />
    </>
  );
}

function S1() {
  return (
    <>
      <Head
        what={["We compare 16-bit audio with 8-bit audio. Phones squeeze each sample from 16 bits to 8 bits, so the call is half the size.", "Hum 16-bit audio ko 8-bit audio se milate hain. Phone har sample ko 16 bits se 8 bits mein dabata hai, is liye call aadhe size ki ho jati hai."]}
        why={["Every phone call goes through a network that charges for data. Half the bits means half the load on the line.", "Har phone call ek network se guzarti hai jo data ka kharcha leta hai. Aadhe bits matlab line par aadha bojh."]}
        analogy={["Bit depth is like a ruler. 16 bits = a ruler with 65,536 marks. 8 bits = a ruler with only 256 marks. A byte is 8 bits.", "Bit depth ek ruler ki tarah hai. 16 bits = 65,536 nishan wala ruler. 8 bits = sirf 256 nishan wala ruler. Ek byte 8 bits ka hota hai."]}
      />
      <DoIt k="a04s1"><S1Body /></DoIt>
    </>
  );
}

function S2Body() {
  const T = useT();
  const [mu, el] = useSlider("a04_mu", "µ (mu)", 1, 1000, 255);
  const x = linspace(-1, 1, 1000);
  const y = x.map((v) => Math.sign(v) * Math.log1p(mu * Math.abs(v)) / Math.log1p(mu));
  const fq = Math.log1p(mu * 0.01) / Math.log1p(mu);
  return (
    <>
      {el}
      <Plot
        series={[{ x, y: x, color: C.gray, dash: "6 4", label: "straight line (plain)" }, { x, y, color: C.orange, label: `mu-law, mu = ${mu}` }]}
        xlabel="Input sample (-1 to 1)" ylabel="Code (-1 to 1)" height={300} width={520}
        desc={T(`Plot of "Code (-1 to 1)" against "Input sample (-1 to 1)". Grey dashed line: straight line (plain). Orange solid line: mu-law, mu = ${mu}.`, `Plot: "Code (-1 to 1)" aur "Input sample (-1 to 1)". Grey dashed line: straight line (plain). Narangi solid line: mu-law, mu = ${mu}.`)}
      />
      <Formula text={`F(x) = sign(x) x ln(1 + mu x |x|) / ln(1 + mu)\nF(0.01) = ln(1 + ${mu} x 0.01) / ln(1 + ${mu}) = ${fq.toFixed(3)}`} />
      <See
        en={`Look near 0: the orange curve climbs steeply, much faster than the grey line. A very quiet sound of 0.01 (1% of full) lands at ${fq.toFixed(2)} of the code range, so quiet sounds get many steps. At the far ends the curve is flat, so loud sounds get few steps. Slide µ up: the bend gets stronger. µ = 1 is almost a straight line.`}
        ur={`0 ke paas dekhein: narangi curve seedhi line se bohat tezi se uthta hai. 0.01 (poori awaaz ka 1%) ki bohat halki awaaz code range ka ${fq.toFixed(2)} hissa le leti hai, yani halki awaazon ko bohat nishan milte hain. Dono siron par curve sapaat hai, yani tez awaazon ko kam nishan. µ barhayein: curve zyada jhukta hai. µ = 1 lagbhag seedhi line hai.`}
      />
    </>
  );
}

function S2() {
  return (
    <>
      <Head
        what={["We draw the mu-law curve and compare it with a straight line. The curve shows how a sample value is turned into a code.", "Hum mu-law ka curve banate hain aur seedhi line se milate hain. Curve dikhata hai ke sample ki qeemat ko code mein kaise badla jata hai."]}
        why={["Speech has many quiet parts and few very loud parts. mu-law gives the quiet parts finer steps, so they stay clear even with only 8 bits.", "Bolne mein bohat se halke hisse hote hain aur kam bohat tez hisse. mu-law halke hisson ko chhote nishan deta hai, is liye sirf 8 bits mein bhi wo saaf rehte hain."]}
        analogy={["mu-law is a ruler with small steps for quiet sounds and big steps for loud sounds. Like a ruler that is very fine near 0.", "mu-law aisa ruler hai jis mein halki awaazon ke liye chhote nishan aur tez awaazon ke liye bare nishan hain. Jaise ruler jo 0 ke paas bohat bareek ho."]}
      />
      <Term en="mu (µ) = a number that sets how strongly the curve bends. The telephone standard G.711 uses µ = 255." ur="mu (µ) = ek number jo tay karta hai curve kitna jhukta hai. Telephone standard G.711 µ = 255 use karta hai." />
      <DoIt k="a04s2"><S2Body /></DoIt>
    </>
  );
}

function S3Body() {
  const T = useT();
  const [v, el] = useSlider("a04_sample", T("Sample value (16-bit)", "Sample ki qeemat (16-bit)"), -32768, 32767, 1000, 1);
  const sign = v < 0 ? 1 : 0;
  const mag = Math.min(Math.abs(v), 32635);
  const m = mag + 132;
  const exponent = 31 - Math.clz32(m) - 7;
  const mantissa = (m >> (exponent + 3)) & 0x0f;
  const raw = (sign << 7) | (exponent << 4) | mantissa;
  const byte = ~raw & 0xff;
  return (
    <>
      {el}
      <Formula text={`1. sign      = ${sign}   (${sign ? "negative" : "positive or zero"})
2. magnitude = min(|${v}|, 32635) = ${mag}
3. add bias  = ${mag} + 132 = ${m}
4. exponent  = floor(log2(${m})) - 7 = ${exponent}   -> ${bits(exponent, 3)}
5. mantissa  = (${m} >> ${exponent + 3}) & 15 = ${mantissa}   -> ${bits(mantissa, 4)}
6. join      = sign ${sign} | exponent ${bits(exponent, 3)} | mantissa ${bits(mantissa, 4)} = ${bits(raw, 8)}
7. flip all bits (G.711 rule) = ${bits(byte, 8)} = ${byte}`} />
      <Cols n={3}>
        <Metric label="sign (1 bit)" value={sign} />
        <Metric label="exponent (3 bits)" value={bits(exponent, 3)} />
        <Metric label="mantissa (4 bits)" value={bits(mantissa, 4)} />
      </Cols>
      <See
        en={`Your 16-bit sample ${v} became ONE byte: ${byte} (bits ${bits(byte, 8)}). The exponent ${exponent} says how big the number is, and the mantissa says where inside that size band it sits. Try v = 100, then 10000: the exponent grows with loudness. (132 is a fixed 'bias' number that the standard adds so that small values fit.)`}
        ur={`Aap ka 16-bit sample ${v} EK byte ban gaya: ${byte} (bits ${bits(byte, 8)}). Exponent ${exponent} batata hai number kitna bara hai, aur mantissa batata hai us size band ke andar wo kahan hai. v = 100 phir 10000 try karein: awaaz tez hone par exponent barhta hai. (132 ek tay 'bias' number hai jo standard isliye jodta hai ke chhoti qeematein fit ho jayein.)`}
      />
    </>
  );
}

function S3() {
  return (
    <>
      <Head
        what={["We encode ONE sample with the real G.711 steps. Choose a sample value, and see its sign, exponent and mantissa as bits, then the final byte.", "Hum ek SAMPLE ko asli G.711 qadmon se encode karte hain. Sample ki qeemat chunein, aur us ka sign, exponent aur mantissa bits mein dekhein, phir aakhri byte."]}
        why={["This is exactly what a phone does 8000 times every second. Once you can do one sample by hand, you understand the whole codec.", "Phone ye kaam har second 8000 baar karta hai. Ek sample haath se kar lein to poora codec samajh aa jata hai."]}
      />
      <Term en="Sign = is the value positive or negative (1 bit). Exponent = which 'size band' (3 bits, 0 to 7). Mantissa = the position inside the band (4 bits, 0 to 15)." ur="Sign = qeemat positive hai ya negative (1 bit). Exponent = kaun sa 'size band' (3 bits, 0 se 7). Mantissa = band ke andar jagah (4 bits, 0 se 15)." />
      <DoIt k="a04s3"><S3Body /></DoIt>
    </>
  );
}

function S4Body() {
  const T = useT();
  const [v] = useSticky("v_a04_sample", 1000);
  const byte = mulawEncodeOne(v);
  const b = ~byte & 0xff;
  const exponent = (b >> 4) & 7, mantissa = b & 15, neg = !!(b & 0x80);
  const x = (((mantissa << 3) + 132) << exponent) - 132;
  const out = neg ? -x : x;
  const err = v - out;
  const pct = (100 * Math.abs(err)) / Math.max(Math.abs(v), 1);
  return (
    <>
      <p>{T(`We use the sample from the last step: ${v}. (Go Back to change it.)`, `Hum pichle qadam wala sample use kar rahe hain: ${v}. (Badalne ke liye Back dabayein.)`)}</p>
      <Formula text={`1. flip the bits back: ${bits(byte, 8)} -> ${bits(b, 8)}
2. sign = ${neg ? 1 : 0}, exponent = ${exponent}, mantissa = ${mantissa}
3. value = (((${mantissa} << 3) + 132) << ${exponent}) - 132 = ${x}
4. apply the sign: ${out}
error = original - decoded = ${v} - (${out}) = ${err}`} />
      <See
        en={`We put in ${v} and got back ${out}. The error is ${err}, which is ${pct.toFixed(1)}% of the sample. It is small because the ruler is fine here. Try a big sample such as 20000 in the last step: the error is bigger in number but still small in percent.`}
        ur={`Humne ${v} diya aur ${out} wapas mila. Error ${err} hai, jo sample ka ${pct.toFixed(1)}% hai. Ye chhota is liye hai ke yahan ruler bareek hai. Pichle qadam mein 20000 jaisa bara sample try karein: error number mein bara hota hai lekin fisad mein phir bhi chhota.`}
      />
    </>
  );
}

function S4() {
  return (
    <>
      <Head
        what={["We decode that same byte back to a 16-bit value and look at the small error.", "Hum usi byte ko wapas 16-bit qeemat mein decode karte hain aur chhota sa error dekhte hain."]}
        why={["mu-law throws away some detail. The error is small for quiet sounds and bigger for loud ones, where our ears do not notice it.", "mu-law kuch tafseel phenk deta hai. Halki awaaz mein error chhota hota hai aur tez awaaz mein bara, jahan hamare kaan use nahi pakarte."]}
      />
      <DoIt k="a04s4"><S4Body /></DoIt>
    </>
  );
}

function S5Body() {
  const T = useT();
  const all = useMemo(() => Array.from({ length: 256 }, (_, i) => i), []);
  const ours = useMemo(() => mulawDecode(all), [all]);
  const theirs = useMemo(() => all.map(mulawReferenceDecode), [all]);
  const match = ours.reduce((n, v, i) => n + (v === theirs[i] ? 1 : 0), 0);
  return (
    <>
      <Formula text={`matches = ${match} / 256\nsanity: byte 0 -> ${mulawDecodeOne(0)}, byte 127 -> ${mulawDecodeOne(127)}, byte 128 -> ${mulawDecodeOne(128)}, byte 255 -> ${mulawDecodeOne(255)}`} />
      {match === 256 ? <Good>{T("All 256 bytes match. Our decoder is correct.", "Sab 256 bytes mel khate hain. Hamara decoder durust hai.")}</Good> : <Bad>{T(`Only ${match} match.`, `Sirf ${match} mel khate hain.`)}</Bad>}
      <Plot
        series={[{ x: idx(256), y: theirs, label: "G.711 reference", width: 5, opacity: 0.45 }, { x: idx(256), y: Array.from(ours), color: C.orange, dash: "6 4", label: "ours" }]}
        xlabel="Byte value (0-255)" ylabel="Decoded 16-bit value" height={260}
        desc={T(`Plot of "Decoded 16-bit value" against "Byte value (0-255)". Thick pale blue solid line: G.711 reference. Orange dashed line: ours.`, `Plot: "Decoded 16-bit value" aur "Byte value (0-255)". Moti halki neeli solid line: G.711 reference. Narangi dashed line: ours.`)}
      />
      <See
        en="The two lines lie exactly on top of each other: the reference (thick, pale) is hidden behind ours (dashed). The picture is a jump at byte 128: bytes 0-127 are negative sounds, 128-255 are positive. The line is also steep at the ends: loud values are far apart (big steps)."
        ur="Dono lines bilkul ek doosre par hain: reference (moti, halki) hamari (dashed) ke peechay chhup gayi hai. Byte 128 par chhalang hai: bytes 0-127 manfi awaazen hain, 128-255 musbat. Siron par line seedhi khari hai: tez qeematon ke darmiyan farq bara hota hai (bare nishan)."
      />
    </>
  );
}

function S5() {
  return (
    <>
      <Head
        what={["We decode all 256 possible bytes (0 to 255) with our decoder and with the classic G.711 reference decoder (the same standard ffmpeg follows), and count how many match.", "Hum 256 mumkin bytes (0 se 255) ko apne decoder se bhi aur G.711 ke classic reference decoder se bhi (wohi standard jo ffmpeg follow karta hai) decode karte hain, aur ginte hain kitne mel khate hain."]}
        why={["The reference decoder is the trusted standard used all over the world. If we match it on every byte, our codec is correct and can be trusted in a real agent.", "Reference decoder duniya bhar mein bharosemand standard hai. Agar hum har byte par us se mel khayein to hamara codec durust hai aur asli agent mein istemal ho sakta hai."]}
      />
      <DoIt k="a04s5"><S5Body /></DoIt>
    </>
  );
}

function S6Body() {
  const T = useT();
  const { rec } = useRecording();
  const x = useMemo(() => (rec.voice8k ? rec.voice8k.slice(0, 80000) : demo8k()), [rec.voice8k]);
  const rate = 8000;
  const coded = useMemo(() => mulawEncode(x), [x]);
  const back = useMemo(() => mulawDecode(coded), [coded]);
  let se = 0, ee = 0;
  for (let i = 0; i < x.length; i++) { se += x[i] * x[i]; ee += (x[i] - back[i]) ** 2; }
  const snr = 10 * Math.log10(se / Math.max(ee, 1e-9));
  const n = Math.min(x.length, 400);
  return (
    <>
      <Play x={x} rate={rate} label={T("original (16-bit)", "asli (16-bit)")} />
      <Play x={back} rate={rate} label={T("after mu-law round trip (8-bit)", "mu-law round trip ke baad (8-bit)")} />
      <Formula text={`original size = ${nf(x.length * 2)} bytes\nmu-law size    = ${nf(coded.length)} bytes  (ratio ${(coded.length / (x.length * 2)).toFixed(2)})\nsignal-to-error = 10 x log10(signal energy / error energy) = ${snr.toFixed(1)} dB`} />
      <Plot
        series={[{ x: idx(n), y: Array.from(x.slice(0, n)), label: "original" }, { x: idx(n), y: Array.from(back.slice(0, n)), color: C.orange, dash: "6 4", label: "round trip" }]}
        xlabel="Sample number" height={250}
        desc={T(`Plot against "Sample number". Blue solid line: original. Orange dashed line: round trip.`, `Plot: "Sample number". Neeli solid line: original. Narangi dashed line: round trip.`)}
      />
      <See
        en={`The two sounds should sound almost the same. The file is exactly half the size (ratio 0.50). The signal-to-error number ${snr.toFixed(0)} dB says the leftover error is very small compared with the sound. In the plot the two lines are nearly on top of each other.`}
        ur={`Dono awaazen lagbhag ek jaisi sunayi deni chahiye. File bilkul aadhe size ki hai (ratio 0.50). Signal-to-error number ${snr.toFixed(0)} dB batata hai ke bacha hua error awaaz ke muqable mein bohat chhota hai. Plot mein dono lines lagbhag ek doosre par hain.`}
      />
    </>
  );
}

function S6() {
  const T = useT();
  const { rec } = useRecording();
  return (
    <>
      <Head
        what={["We encode a sound to mu-law bytes and decode it back (a 'round trip'). Then we listen to both, the original and the round trip.", "Hum awaaz ko mu-law bytes mein encode karke wapas decode karte hain (ek 'round trip'). Phir dono ko sunte hain, asli aur round trip."]}
        why={["This is what a caller really hears after the phone network: the sound after 8 bits. If it sounds fine, the codec does its job.", "Phone network ke baad caller asal mein yehi sunta hai: 8 bits ke baad ki awaaz. Agar theek lagti hai to codec apna kaam kar raha hai."]}
      />
      <DoIt k="a04s6"><S6Body /></DoIt>
      {!rec.voice8k && (
        <MissingNote id="a04s6">{T("I cannot find voice_8k, so I use a generated sound. Record your voice to hear yourself.", "Mujhe voice_8k nahi mili, is liye banayi hui awaaz use kar raha hoon. Apni awaaz sunne ke liye record karein.")}</MissingNote>
      )}
    </>
  );
}

const STEPS: Step[] = [
  { title: ["Why only 8 bits?", "Sirf 8 bits kyun?"], Comp: S1 },
  { title: ["The mu-law curve", "mu-law ka curve"], Comp: S2 },
  { title: ["Encode one sample", "Ek sample encode karein"], Comp: S3 },
  { title: ["Decode it back", "Wapas decode karein"], Comp: S4 },
  { title: ["Compare with the G.711 reference on all 256 bytes", "G.711 reference se 256 bytes par muqabla"], Comp: S5 },
  { title: ["Listen: original vs round trip", "Sunein: asli ya round trip"], Comp: S6 },
];

const REMEMBER: L[] = [
  ["mu-law turns a 16-bit sample into ONE byte (8 bits): half the size.", "mu-law 16-bit sample ko EK byte (8 bits) mein badalta hai: aadha size."],
  ["µ (mu) = 255 in telephone G.711. F(x) = sign(x)·ln(1 + µ|x|) / ln(1 + µ).", "µ (mu) = 255 telephone G.711 mein. F(x) = sign(x)·ln(1 + µ|x|) / ln(1 + µ)."],
  ["The byte = sign (1 bit) + exponent (3 bits) + mantissa (4 bits), then all bits flipped.", "Byte = sign (1 bit) + exponent (3 bits) + mantissa (4 bits), phir sab bits ulte."],
  ["Quiet sounds get small steps, loud sounds get big steps.", "Halki awaazon ko chhote nishan, tez awaazon ko bare nishan."],
  ["Our codec matches the G.711 reference on 256 / 256 bytes, so we can trust it.", "Hamara codec G.711 reference se 256 / 256 bytes par mel khata hai, is liye us par bharosa kar sakte hain."],
];

const QUIZ: QuizItem[] = [
  { q: ["How many bits does one mu-law sample use?", "Ek mu-law sample kitne bits leta hai?"], opts: [["16", "16"], ["8", "8"], ["4", "4"]], right: 1, why: ["8 bits = 1 byte, half of the 16 bits of normal PCM.", "8 bits = 1 byte, yani normal PCM ke 16 bits ka aadha."] },
  { q: ["Which sounds get the finest steps in mu-law?", "mu-law mein kin awaazon ko sab se bareek nishan milte hain?"], opts: [["Loud sounds", "Tez awaazen"], ["Quiet sounds", "Halki awaazen"], ["All the same", "Sab ko barabar"]], right: 1, why: ["The curve is steep near 0, so quiet sounds use many steps. Speech is mostly quiet, so this saves quality.", "Curve 0 ke paas khara hai, is liye halki awaazen bohat nishan leti hain. Bolna zyada tar halka hota hai, is liye quality bachti hai."] },
  { q: ["The byte has sign, exponent and mantissa. How many bits is the exponent?", "Byte mein sign, exponent aur mantissa hain. Exponent kitne bits ka hai?"], opts: [["1 bit", "1 bit"], ["3 bits", "3 bits"], ["4 bits", "4 bits"]], right: 1, why: ["1 + 3 + 4 = 8 bits. Exponent is 3 bits (values 0 to 7), mantissa is 4 bits (0 to 15).", "1 + 3 + 4 = 8 bits. Exponent 3 bits (0 se 7), mantissa 4 bits (0 se 15) ka hai."] },
];

export default function A04() {
  return <Lesson lab="A04" title={["A04 mu-law", "A04 mu-law"]} steps={STEPS} remember={REMEMBER} quiz={QUIZ} labTask={{ name: "mu-law", task: [["numpy G.711 mu-law codec, checked against ffmpeg.", "numpy G.711 mu-law codec, checked against ffmpeg."]] }} />;
}
