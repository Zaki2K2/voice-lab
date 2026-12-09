"use client";
import { useId, useRef, useState } from "react";
import type { Arr } from "@/lib/audio";

export const C = { blue: "var(--c-blue)", red: "var(--c-red)", green: "var(--c-green)", gray: "var(--c-gray)", orange: "var(--c-orange)", light: "var(--c-light)" };

export type Series = {
  kind?: "line" | "dots" | "stem" | "linedots";
  x: Arr;
  y: Arr;
  color?: string;
  label?: string;
  dash?: string;
  width?: number;
  opacity?: number;
};
export type VLine = { x: number; color?: string; label?: string };
export type HLine = { y: number; color?: string; label?: string; dash?: string };
export type Span = { x0: number; x1: number; color: string; opacity?: number };

type Props = {
  series: Series[];
  title?: string;
  xlabel?: string;
  ylabel?: string;
  xlim?: [number, number];
  ylim?: [number, number];
  vlines?: VLine[];
  hlines?: HLine[];
  spans?: Span[];
  legend?: boolean;
  height?: number;
  width?: number;
};

function niceTicks(lo: number, hi: number, count = 6): number[] {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

const tickLabel = (v: number) => {
  const a = Math.abs(v);
  if (a >= 1000) return Number(v.toPrecision(6)).toLocaleString("en-US");
  return String(Number(v.toPrecision(4)));
};

export function Plot({
  series, title, xlabel, ylabel, xlim, ylim, vlines = [], hlines = [], spans = [], legend = true, height = 280, width = 720,
}: Props) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<{ x: number; y: number; label?: string } | null>(null);
  const m = { l: 58, r: 14, t: title ? 30 : 12, b: 44 };
  const pw = width - m.l - m.r;
  const ph = height - m.t - m.b;

  // data limits
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const s of series) {
    const step = Math.max(1, Math.floor(s.x.length / 4000));
    for (let i = 0; i < s.x.length; i += step) {
      if (s.x[i] < x0) x0 = s.x[i];
      if (s.x[i] > x1) x1 = s.x[i];
      if (s.y[i] < y0) y0 = s.y[i];
      if (s.y[i] > y1) y1 = s.y[i];
    }
    if (s.kind === "stem") { y0 = Math.min(y0, 0); y1 = Math.max(y1, 0); }
  }
  if (!isFinite(x0)) { x0 = 0; x1 = 1; y0 = 0; y1 = 1; }
  const [lx0, lx1] = xlim ?? [x0, x1 > x0 ? x1 : x0 + 1];
  const padY = (y1 - y0 || 1) * 0.06;
  const [ly0, ly1] = ylim ?? [y0 - padY, y1 + padY];
  const sx = (v: number) => m.l + ((v - lx0) / (lx1 - lx0 || 1)) * pw;
  const sy = (v: number) => m.t + ph - ((v - ly0) / (ly1 - ly0 || 1)) * ph;
  const xt = niceTicks(lx0, lx1, 7);
  const yt = niceTicks(ly0, ly1, 5);

  const paths = series.map((s, si) => {
    const kind = s.kind ?? "line";
    const color = s.color ?? C.blue;
    const n = s.x.length;
    const els: React.ReactNode[] = [];
    if (kind === "line" || kind === "linedots") {
      let d = "";
      if (n > pw * 2) {
        // min / max per pixel column so long recordings stay fast and keep their peaks
        const cols = Math.floor(pw);
        for (let c = 0; c < cols; c++) {
          const a = Math.floor((c * n) / cols);
          const b = Math.max(a + 1, Math.floor(((c + 1) * n) / cols));
          let lo = Infinity, hi = -Infinity, xi = a;
          for (let i = a; i < b && i < n; i++) {
            if (s.y[i] < lo) lo = s.y[i];
            if (s.y[i] > hi) hi = s.y[i];
          }
          xi = Math.min(a, n - 1);
          d += `${d ? "L" : "M"}${sx(s.x[xi]).toFixed(1)},${sy(lo).toFixed(1)}L${sx(s.x[xi]).toFixed(1)},${sy(hi).toFixed(1)}`;
        }
      } else {
        for (let i = 0; i < n; i++) d += `${i ? "L" : "M"}${sx(s.x[i]).toFixed(1)},${sy(s.y[i]).toFixed(1)}`;
      }
      els.push(
        <path key="l" d={d} fill="none" stroke={color} strokeWidth={s.width ?? 1.5} strokeDasharray={s.dash} opacity={s.opacity ?? 1} />,
      );
    }
    if (kind === "dots" || kind === "linedots") {
      const step = Math.max(1, Math.floor(n / 1500));
      for (let i = 0; i < n; i += step)
        els.push(<circle key={"d" + i} cx={sx(s.x[i])} cy={sy(s.y[i])} r={kind === "dots" ? 3.5 : 2.2} fill={color} opacity={s.opacity ?? 1} />);
    }
    if (kind === "stem") {
      for (let i = 0; i < n; i++) {
        els.push(<line key={"s" + i} x1={sx(s.x[i])} x2={sx(s.x[i])} y1={sy(0)} y2={sy(s.y[i])} stroke={color} strokeWidth={1.3} />);
        els.push(<circle key={"c" + i} cx={sx(s.x[i])} cy={sy(s.y[i])} r={3.2} fill={color} />);
      }
    }
    return <g key={si}>{els}</g>;
  });

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = ref.current?.getBoundingClientRect();
    const s0 = series[0];
    if (!r || !s0 || !s0.x.length) return;
    const vx = lx0 + ((((e.clientX - r.left) / r.width) * width - m.l) / (pw || 1)) * (lx1 - lx0);
    let lo = 0, hi = s0.x.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (s0.x[mid] < vx) lo = mid; else hi = mid; }
    const i = Math.abs(s0.x[lo] - vx) <= Math.abs(s0.x[hi] - vx) ? lo : hi;
    setHover(vx < lx0 || vx > lx1 ? null : { x: s0.x[i], y: s0.y[i], label: s0.label });
  };
  const summary = [
    title, xlabel && `x axis: ${xlabel}, from ${tickLabel(lx0)} to ${tickLabel(lx1)}`, ylabel && `y axis: ${ylabel}, from ${tickLabel(ly0)} to ${tickLabel(ly1)}`,
    ...series.filter((s) => s.label).map((s) => s.label), ...vlines.filter((v) => v.label).map((v) => v.label),
  ].filter(Boolean).join(". ");

  const legendItems = [
    ...series.filter((s) => s.label).map((s) => ({ label: s.label!, color: s.color ?? C.blue, dash: s.dash, dot: s.kind === "dots" })),
    ...hlines.filter((h) => h.label).map((h) => ({ label: h.label!, color: h.color ?? C.red, dash: h.dash ?? "4 3", dot: false })),
  ];

  return (
    <div className="plot" style={{ maxWidth: width }}>
    <svg ref={ref} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary || "plot"} onPointerMove={onMove} onPointerLeave={() => setHover(null)} style={{ touchAction: "pan-y" }}>
      <defs>
        <clipPath id={id}>
          <rect x={m.l} y={m.t} width={pw} height={ph} />
        </clipPath>
      </defs>
      <rect x={m.l} y={m.t} width={pw} height={ph} fill="var(--plot-bg)" stroke="var(--line-strong)" />
      {title && <text x={m.l + pw / 2} y={18} textAnchor="middle" fontSize={13} fontWeight={600}>{title}</text>}
      {xt.map((v) => (
        <g key={"x" + v}>
          <line x1={sx(v)} x2={sx(v)} y1={m.t + ph} y2={m.t + ph + 4} stroke="var(--plot-axis)" />
          <text x={sx(v)} y={m.t + ph + 17} textAnchor="middle" fontSize={11}>{tickLabel(v)}</text>
        </g>
      ))}
      {yt.map((v) => (
        <g key={"y" + v}>
          <line x1={m.l - 4} x2={m.l} y1={sy(v)} y2={sy(v)} stroke="var(--plot-axis)" />
          <line x1={m.l} x2={m.l + pw} y1={sy(v)} y2={sy(v)} stroke="var(--plot-grid)" />
          <text x={m.l - 7} y={sy(v) + 4} textAnchor="end" fontSize={11}>{tickLabel(v)}</text>
        </g>
      ))}
      {xlabel && <text x={m.l + pw / 2} y={height - 6} textAnchor="middle" fontSize={12}>{xlabel}</text>}
      {ylabel && <text transform={`translate(14 ${m.t + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize={12}>{ylabel}</text>}
      <g clipPath={`url(#${id})`}>
        {spans.map((s, i) => (
          <rect key={i} x={sx(s.x0)} width={Math.max(0, sx(s.x1) - sx(s.x0))} y={m.t} height={ph} fill={s.color} opacity={s.opacity ?? 0.2} />
        ))}
        {hlines.map((h, i) => (
          <line key={i} x1={m.l} x2={m.l + pw} y1={sy(h.y)} y2={sy(h.y)} stroke={h.color ?? C.red} strokeDasharray={h.dash ?? "4 3"} strokeWidth={1.3} />
        ))}
        {vlines.map((v, i) => (
          <line key={i} x1={sx(v.x)} x2={sx(v.x)} y1={m.t} y2={m.t + ph} stroke={v.color ?? C.red} strokeDasharray="5 4" strokeWidth={1.3} />
        ))}
        {paths}
      </g>
      {vlines.filter((v) => v.label).map((v, i) => (
        <text key={i} x={Math.min(sx(v.x) + 3, m.l + pw - 4)} y={m.t + 14 + (i % 2) * 14} fontSize={11} fill={v.color ?? C.red}
          textAnchor={sx(v.x) > m.l + pw - 90 ? "end" : "start"} dx={sx(v.x) > m.l + pw - 90 ? -6 : 0}>{v.label}</text>
      ))}
      {hover && (
        <g pointerEvents="none">
          <line x1={sx(hover.x)} x2={sx(hover.x)} y1={m.t} y2={m.t + ph} stroke="var(--plot-axis)" strokeDasharray="2 3" />
          <circle cx={sx(hover.x)} cy={Math.max(m.t, Math.min(m.t + ph, sy(hover.y)))} r={4.5} fill="none" stroke="var(--plot-text)" strokeWidth={2} />
          <text className="readout" x={m.l + 8} y={m.t + ph - 8}>{(hover.label ? hover.label + ": " : "") + "x = " + tickLabel(hover.x) + ", y = " + tickLabel(hover.y)}</text>
        </g>
      )}
      {legend && legendItems.length > 0 && (
        <g transform={`translate(${m.l + pw - 8} ${m.t + 8})`}>
          {legendItems.map((it, i) => (
            <g key={i} transform={`translate(0 ${i * 16})`}>
              <text x={-24} y={9} textAnchor="end" fontSize={11} stroke="var(--plot-bg)" strokeWidth={3} paintOrder="stroke">{it.label}</text>
              {it.dot ? <circle cx={-12} cy={6} r={3.5} fill={it.color} /> : <line x1={-20} x2={-4} y1={6} y2={6} stroke={it.color} strokeWidth={2} strokeDasharray={it.dash} />}
            </g>
          ))}
        </g>
      )}
    </svg>
    </div>
  );
}

export function Bars({ labels, values, highlight, xlabel, ylabel, height = 240, width = 520 }: {
  labels: string[]; values: number[]; highlight: number; xlabel?: string; ylabel?: string; height?: number; width?: number;
}) {
  const m = { l: 52, r: 12, t: 12, b: 44 };
  const pw = width - m.l - m.r, ph = height - m.t - m.b;
  const max = Math.max(...values) * 1.08 || 1;
  const bw = pw / values.length;
  const yt = niceTicks(0, max, 4);
  return (
    <div className="plot" style={{ maxWidth: width }}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={[ylabel && "y axis: " + ylabel, xlabel && "x axis: " + xlabel, labels.map((l, i) => l + " " + tickLabel(values[i]) + (i === highlight ? " (highlighted)" : "")).join(", ")].filter(Boolean).join(". ")}>
      <rect x={m.l} y={m.t} width={pw} height={ph} fill="var(--plot-bg)" stroke="var(--line-strong)" />
      {yt.map((v) => (
        <g key={v}>
          <line x1={m.l} x2={m.l + pw} y1={m.t + ph - (v / max) * ph} y2={m.t + ph - (v / max) * ph} stroke="var(--plot-grid)" />
          <text x={m.l - 6} y={m.t + ph - (v / max) * ph + 4} textAnchor="end" fontSize={11}>{tickLabel(v)}</text>
        </g>
      ))}
      {values.map((v, i) => (
        <g key={i}>
          <rect x={m.l + i * bw + bw * 0.15} width={bw * 0.7} y={m.t + ph - (v / max) * ph} height={(v / max) * ph} fill={i === highlight ? C.red : C.light} />
          <text x={m.l + i * bw + bw / 2} y={m.t + ph + 16} textAnchor="middle" fontSize={11}>{labels[i]}</text>
        </g>
      ))}
      {xlabel && <text x={m.l + pw / 2} y={height - 6} textAnchor="middle" fontSize={12}>{xlabel}</text>}
      {ylabel && <text transform={`translate(14 ${m.t + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize={12}>{ylabel}</text>}
    </svg>
    </div>
  );
}
