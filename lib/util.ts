export function linspace(a: number, b: number, n: number): Float64Array {
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = a + ((b - a) * i) / (n - 1);
  return y;
}

/** [0, step, 2*step, ...] below stop (like numpy arange) */
export function arange(stop: number, step = 1, start = 0): Float64Array {
  const n = Math.max(0, Math.ceil((stop - start) / step - 1e-9));
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = start + i * step;
  return y;
}

export function idx(n: number): Float64Array {
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = i;
  return y;
}

/** Python-style round (half to even) */
export function pyRound(v: number): number {
  const r = Math.round(v);
  return Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

export function every<T extends Int16Array | Float64Array>(x: T, n: number): T {
  const out = new (x.constructor as new (len: number) => T)(Math.ceil(x.length / n));
  for (let i = 0; i < out.length; i++) out[i] = x[i * n];
  return out;
}

export const num = (n: number, d = 2) => n.toFixed(d);
export const nf = (n: number) => n.toLocaleString("en-US");
export const bits = (n: number, w: number) => (n >>> 0).toString(2).padStart(w, "0").slice(-w);
/** Python's {:g} for simple numbers */
export const g = (n: number) => String(Number(n.toPrecision(6)));
