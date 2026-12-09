// DSP helpers for Voice Lab (browser port of src/voice_lab/audio_utils.py and lessons/common.py)

export type Arr = ArrayLike<number>;

export function sine(freq: number, rate: number, seconds: number, amp = 0.5): Float64Array {
  const n = Math.floor(rate * seconds);
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = amp * Math.sin((2 * Math.PI * freq * i) / rate);
  return y;
}

/** float (-1..1) -> int16, scaled by 32767 and clipped */
export function toInt16(x: Arr): Int16Array {
  const y = new Int16Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const v = Math.round(x[i] * 32767);
    y[i] = v > 32767 ? 32767 : v < -32768 ? -32768 : v;
  }
  return y;
}

/** int16 -> float, divided by 32768 */
export function toFloat(x: Arr): Float64Array {
  const y = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = x[i] / 32768;
  return y;
}

// ---------- FFT (any length: radix-2, or Bluestein for other lengths) ----------

function fftPow2(re: Float64Array, im: Float64Array, inverse: boolean) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  const cosT = new Float64Array(n / 2);
  const sinT = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) {
    cosT[k] = Math.cos((2 * Math.PI * k) / n);
    sinT[k] = Math.sin((2 * Math.PI * k) / n) * (inverse ? 1 : -1);
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const step = n / len;
    for (let i = 0; i < n; i += len) {
      for (let j = 0; j < half; j++) {
        const wr = cosT[j * step];
        const wi = sinT[j * step];
        const a = i + j;
        const b = a + half;
        const vr = re[b] * wr - im[b] * wi;
        const vi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - vr;
        im[b] = im[a] - vi;
        re[a] += vr;
        im[a] += vi;
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  if (n <= 1) return;
  if ((n & (n - 1)) === 0) return fftPow2(re, im, false);
  let m = 1;
  while (m < 2 * n - 1) m <<= 1;
  const wr = new Float64Array(n);
  const wi = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    const kk = (k * k) % (2 * n);
    wr[k] = Math.cos((Math.PI * kk) / n);
    wi[k] = -Math.sin((Math.PI * kk) / n);
  }
  const ar = new Float64Array(m), ai = new Float64Array(m);
  const br = new Float64Array(m), bi = new Float64Array(m);
  for (let k = 0; k < n; k++) {
    ar[k] = re[k] * wr[k] - im[k] * wi[k];
    ai[k] = re[k] * wi[k] + im[k] * wr[k];
    br[k] = wr[k];
    bi[k] = -wi[k];
    if (k > 0) {
      br[m - k] = wr[k];
      bi[m - k] = -wi[k];
    }
  }
  fftPow2(ar, ai, false);
  fftPow2(br, bi, false);
  for (let k = 0; k < m; k++) {
    const r = ar[k] * br[k] - ai[k] * bi[k];
    const i = ar[k] * bi[k] + ai[k] * br[k];
    ar[k] = r;
    ai[k] = i;
  }
  fftPow2(ar, ai, true);
  for (let k = 0; k < n; k++) {
    re[k] = ar[k] * wr[k] - ai[k] * wi[k];
    im[k] = ar[k] * wi[k] + ai[k] * wr[k];
  }
}

/** Hann-windowed spectrum in dB, where a full-scale sine reads 0 dB. */
export function spectrum(x: Arr, rate: number): { f: Float64Array; db: Float64Array } {
  const n = x.length;
  const scale = x instanceof Int16Array ? 1 / 32768 : 1;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  let ws = 0;
  for (let i = 0; i < n; i++) {
    const w = n > 1 ? 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)) : 1;
    ws += w;
    re[i] = x[i] * scale * w;
  }
  fft(re, im);
  const bins = Math.floor(n / 2) + 1;
  const f = new Float64Array(bins);
  const db = new Float64Array(bins);
  for (let k = 0; k < bins; k++) {
    f[k] = (k * rate) / n;
    db[k] = 20 * Math.log10((Math.hypot(re[k], im[k]) * 2) / ws + 1e-12);
  }
  return { f, db };
}

export function levelAt(x: Arr, rate: number, f0: number, width = 20): number {
  const { f, db } = spectrum(x, rate);
  let best = -Infinity;
  for (let k = 0; k < f.length; k++) if (Math.abs(f[k] - f0) <= width && db[k] > best) best = db[k];
  return best;
}

export function peakFreq(x: Arr, rate: number): number {
  const { f, db } = spectrum(x, rate);
  let bi = 0;
  for (let k = 1; k < db.length; k++) if (db[k] > db[bi]) bi = k;
  return f[bi];
}

// ---------- filters and resampling ----------

/** Blackman-windowed sinc low-pass kernel with DC gain 1. */
export function lowpassKernel(fc: number, rate: number, taps: number): Float64Array {
  const h = new Float64Array(taps);
  const mid = (taps - 1) / 2;
  let sum = 0;
  for (let i = 0; i < taps; i++) {
    const n = i - mid;
    const s = n === 0 ? (2 * fc) / rate : Math.sin((2 * Math.PI * fc * n) / rate) / (Math.PI * n);
    const w = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / (taps - 1)) + 0.08 * Math.cos((4 * Math.PI * i) / (taps - 1));
    h[i] = s * w;
    sum += h[i];
  }
  for (let i = 0; i < taps; i++) h[i] /= sum;
  return h;
}

export function convolveSame(x: Float64Array, h: Float64Array): Float64Array {
  const n = x.length;
  const mid = (h.length - 1) >> 1;
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let acc = 0;
    const kLo = Math.max(0, i + mid - (n - 1));
    const kHi = Math.min(h.length - 1, i + mid);
    for (let k = kLo; k <= kHi; k++) acc += h[k] * x[i + mid - k];
    y[i] = acc;
  }
  return y;
}

/** Proper downsampling: low-pass first, then keep every n-th sample. */
export function filterThenDecimate(x: Int16Array, rate: number, n: number): Int16Array {
  const target = rate / n;
  const f = convolveSame(toFloat(x), lowpassKernel(target * 0.475, rate, 801));
  const out = new Float64Array(Math.ceil(f.length / n));
  for (let i = 0; i < out.length; i++) out[i] = f[i * n];
  return toInt16(out);
}

/** Proper resampling from 8 kHz to 16 kHz (adds the in-between samples). */
export function upsample2x(x: Int16Array): Int16Array {
  const f = toFloat(x);
  const u = new Float64Array(f.length * 2);
  for (let i = 0; i < f.length; i++) u[2 * i] = f[i];
  const y = convolveSame(u, lowpassKernel(3800, 16000, 161));
  for (let i = 0; i < y.length; i++) y[i] *= 2;
  return toInt16(y);
}

// ---------- mu-law (G.711) ----------

export function mulawEncodeOne(v: number): number {
  const sign = v < 0 ? 1 : 0;
  const m = Math.min(Math.abs(v), 32635) + 132;
  const exponent = 31 - Math.clz32(m) - 7;
  const mantissa = (m >> (exponent + 3)) & 0x0f;
  return ~((sign << 7) | (exponent << 4) | mantissa) & 0xff;
}

export function mulawDecodeOne(byte: number): number {
  const b = ~byte & 0xff;
  const exponent = (b >> 4) & 7;
  const mantissa = b & 0x0f;
  const x = (((mantissa << 3) + 132) << exponent) - 132;
  return b & 0x80 ? -x : x;
}

export function mulawEncode(x: Arr): Uint8Array {
  const y = new Uint8Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = mulawEncodeOne(x[i]);
  return y;
}

export function mulawDecode(b: Arr): Int16Array {
  const y = new Int16Array(b.length);
  for (let i = 0; i < b.length; i++) y[i] = mulawDecodeOne(b[i]);
  return y;
}

/** The classic G.711 reference decoder (Sun g711.c style), written independently of ours. */
export function mulawReferenceDecode(u: number): number {
  u = ~u & 0xff;
  let t = ((u & 0x0f) << 3) + 0x84;
  t <<= (u & 0x70) >> 4;
  return u & 0x80 ? 0x84 - t : t - 0x84;
}

// ---------- WAV ----------

/** int16 mono samples + rate -> 44-byte-header WAV file bytes. */
export function wavBytes(x: Int16Array, rate: number): Uint8Array {
  const dataSize = x.length * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, "RIFF");
  v.setUint32(4, 36 + dataSize, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, Math.round(rate), true);
  v.setUint32(28, Math.round(rate) * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, dataSize, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + 2 * i, x[i], true);
  return new Uint8Array(buf);
}

export function wavChunks(bytes: Uint8Array): { chunk: string; size: number; start: number }[] {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const rows: { chunk: string; size: number; start: number }[] = [];
  let pos = 12;
  while (pos + 8 <= bytes.length) {
    const id = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    const size = v.getUint32(pos + 4, true);
    rows.push({ chunk: id, size, start: pos });
    if (id === "data") break;
    pos += 8 + size + (size % 2);
  }
  return rows;
}

// ---------- made-up sounds ----------

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number) {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** A made-up 'speech-like' sound: two loud bursts with quiet noise between them. */
export function demoVoice(rate = 16000, seconds = 4): Int16Array {
  const n = Math.floor(rate * seconds);
  const rand = mulberry32(1);
  const x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = 0.002 * gauss(rand);
  for (const [a, b] of [[0.5, 1.5], [2.2, 3.4]]) {
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      if (t >= a && t < b) {
        const env = Math.sqrt(Math.sin((Math.PI * (t - a)) / (b - a)));
        const wob = 1 + 0.4 * Math.sin(2 * Math.PI * 4 * t);
        x[i] +=
          0.3 * env * wob *
          (Math.sin(2 * Math.PI * 150 * t) + 0.5 * Math.sin(2 * Math.PI * 300 * t) + 0.3 * Math.sin(2 * Math.PI * 450 * t));
      }
    }
  }
  for (let i = 0; i < n; i++) x[i] = Math.max(-1, Math.min(1, x[i]));
  return toInt16(x);
}

export function demo8k(seconds = 2): Int16Array {
  const a = sine(440, 8000, seconds, 0.4);
  const b = sine(880, 8000, seconds, 0.15);
  for (let i = 0; i < a.length; i++) a[i] += b[i];
  return toInt16(a);
}

// ---------- small maths ----------

export function percentile(x: Arr, p: number): number {
  const s = Array.from(x as ArrayLike<number>).sort((a, b) => a - b);
  const idx = ((s.length - 1) * p) / 100;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

export const fmt = (n: number, d = 2) => n.toFixed(d);
export const commas = (n: number) => n.toLocaleString("en-US");
export const bin = (n: number, w: number) => (n >>> 0).toString(2).padStart(w, "0").slice(-w);

// ---------- decoding browser audio (mic recordings and uploads) ----------

async function resampleTo(buf: AudioBuffer, rate: number): Promise<Float32Array> {
  const len = Math.max(1, Math.ceil(buf.duration * rate));
  const ctx = new OfflineAudioContext(1, len, rate);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  const out = await ctx.startRendering();
  return out.getChannelData(0);
}

/** Decode any audio the browser understands into mono 16 kHz and 8 kHz int16 (like the old ffmpeg step). */
export async function convertToSamples(data: ArrayBuffer): Promise<{ test16k: Int16Array; voice8k: Int16Array }> {
  const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  try {
    const decoded = await ctx.decodeAudioData(data.slice(0));
    const f16 = await resampleTo(decoded, 16000);
    const buf16 = new AudioBuffer({ length: f16.length, sampleRate: 16000, numberOfChannels: 1 });
    buf16.copyToChannel(new Float32Array(f16), 0);
    const f8 = await resampleTo(buf16, 8000);
    return { test16k: toInt16(f16), voice8k: toInt16(f8) };
  } finally {
    ctx.close();
  }
}
