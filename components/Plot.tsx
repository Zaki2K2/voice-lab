"use client";
import { useId, useRef, useState } from "react";
import type { Arr } from "@/lib/audio";
import { useT } from "@/lib/state";

/** Colour-blind-safe palette: blue + orange, grey for a third series. Colour is never the only cue: lines also differ in dash, points in shape. */
export const C = { blue: "var(--c-blue)", orange: "var(--c-orange)", gray: "var(--c-gray)", light: "var(--c-light)" };

export type Marker = "circle" | "square" | "triangle";
const MARKERS: Marker[] = ["circle", "square", "triangle"];
const DASHES: (string | undefined)[] = [undefined, "6 4", "2 3"];
/** Reference lines differ by dash pattern, not only by label: vertical = long dashes (then dotted, then dash-dot), horizontal = short dashes. */
const VDASHES = ["10 4", "3 3", "10 3 2 3"];
const HDASH = "4 3";

function Mark({ shape, cx, cy, r, fill, opacity }: { shape: Marker; cx: number; cy: number; r: number; fill: string; opacity?: number }) {
  if (shape === "square") return <rect x={cx - r * 0.9} y={cy - r * 0.9} width={r * 1.8} height={r * 1.8} fill={fill} opacity={opacity} />;
  if (shape === "triangle") return <polygon points={`${cx},${cy - r * 1.15} ${cx + r * 1.1},${cy + r * 0.85} ${cx - r * 1.1},${cy + r * 0.85}`} fill={fill} opacity={opacity} />;
  return <circle cx={cx} cy={cy} r={r} fill={fill} opacity={opacity} />;
}

export type Series = {
  kind?: "line" | "dots" | "stem" | "linedots";
  x: Arr;
  y: Arr;
  color?: string;
  label?: string;
  dash?: string;
  marker?: Marker;
  width?: number;
  opacity?: number;
};
export type VLine = { x: number; color?: string; label?: string; dash?: string };
export type HLine = { y: number; color?: string; label?: string; dash?: string };
export type Span = { x0: number; x1: number; color: string; opacity?: number; /** diagonal hatch on top of the fill, so the area is not colour-only */ hatch?: boolean };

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
  /** One-line plain description of what the plot shows. Shown under the plot and used as its accessible description. */
  desc: string;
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
  series, title, xlabel, ylabel, xlim, ylim, vlines = [], hlines = [], spans = [], legend = true, height = 280, width = 720, desc,
}: Props) {
  const T = useT();
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<{ x: number; y: number; label?: string } | null>(null);
  // legend sits in its own strip above the plot area, so it never covers data
  const legendSrc = [
    ...series.filter((s) => s.label).map((s) => ({ label: s.label!, w: 0 })),
    ...hlines.filter((h) => h.label).map((h) => ({ label: h.label!, w: 0 })),
  ];
  const pw0 = width - 58 - 14;
  const legendPos: { x: number; row: number }[] = [];
  let lx = 0, lrow = 0;
  for (const it of legendSrc) {
    const w = 30 + it.label.length * 6.3 + 14;
    if (lx > 0 && lx + w > pw0) { lx = 0; lrow++; }
    legendPos.push({ x: lx, row: lrow });
    lx += w;
  }
  const legendH = legend && legendSrc.length ? (lrow + 1) * 18 + 6 : 0;
  const baseT = title ? 30 : 12;
  const m = { l: 58, r: 14, t: baseT + legendH, b: 44 };
  const pw = width - m.l - m.r;
  const ph = height - baseT - m.b;
  const totalH = height + legendH;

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

  // default dash (solid / dashed / dotted) and marker (circle / square / triangle) by position, so colour is never the only cue
  let nLine = 0, nMark = 0;
  const styled = series.map((s) => {
    const kind = s.kind ?? "line";
    const isLine = kind === "line" || kind === "linedots";
    const hasMark = kind !== "line";
    return {
      ...s,
      kind,
      color: s.color ?? C.blue,
      dash: s.dash ?? (isLine ? DASHES[nLine++ % DASHES.length] : undefined),
      marker: s.marker ?? (hasMark ? MARKERS[nMark++ % MARKERS.length] : "circle"),
    };
  });

  const paths = styled.map((s, si) => {
    const kind = s.kind;
    const color = s.color;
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
        els.push(<Mark key={"d" + i} shape={s.marker} cx={sx(s.x[i])} cy={sy(s.y[i])} r={kind === "dots" ? 3.5 : 2.4} fill={color} opacity={s.opacity ?? 1} />);
    }
    if (kind === "stem") {
      for (let i = 0; i < n; i++) {
        els.push(<line key={"s" + i} x1={sx(s.x[i])} x2={sx(s.x[i])} y1={sy(0)} y2={sy(s.y[i])} stroke={color} strokeWidth={1.3} />);
        els.push(<Mark key={"c" + i} shape={s.marker} cx={sx(s.x[i])} cy={sy(s.y[i])} r={3.2} fill={color} />);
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
  const range = (a: number, b: number) => T(`, from ${tickLabel(a)} to ${tickLabel(b)}`, `, ${tickLabel(a)} se ${tickLabel(b)} tak`);
  const summary = [
    title, xlabel && `${T("x axis: ", "x axis (ufuqi): ")}${xlabel}${range(lx0, lx1)}`, ylabel && `${T("y axis: ", "y axis (khari): ")}${ylabel}${range(ly0, ly1)}`,
    ...series.filter((s) => s.label).map((s) => s.label), ...vlines.filter((v) => v.label).map((v) => v.label),
  ].filter(Boolean).join(". ");

  const legendItems = [
    ...styled.filter((s) => s.label).map((s) => ({ label: s.label!, color: s.color, dash: s.dash, dot: s.kind === "dots", marker: s.marker })),
    ...hlines.filter((h) => h.label).map((h) => ({ label: h.label!, color: h.color ?? C.orange, dash: h.dash ?? HDASH, dot: false, marker: "circle" as Marker })),
  ];
  const hatchId = id + "h";
  const descId = id + "d";

  return (
    <figure className="plot" style={{ maxWidth: width }}>
    <svg ref={ref} viewBox={`0 0 ${width} ${totalH}`} role="img" aria-label={summary || T("plot", "plot")} aria-describedby={descId} onPointerMove={onMove} onPointerLeave={() => setHover(null)} style={{ touchAction: "pan-y" }}>
      <defs>
        <clipPath id={id}>
          <rect x={m.l} y={m.t} width={pw} height={ph} />
        </clipPath>
        <pattern id={hatchId} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={7} stroke="var(--plot-hatch)" strokeWidth={2} />
        </pattern>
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
      {xlabel && <text x={m.l + pw / 2} y={totalH - 6} textAnchor="middle" fontSize={12}>{xlabel}</text>}
      {ylabel && <text transform={`translate(14 ${m.t + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize={12}>{ylabel}</text>}
      <g clipPath={`url(#${id})`}>
        {spans.map((s, i) => (
          <g key={i}>
            <rect x={sx(s.x0)} width={Math.max(0, sx(s.x1) - sx(s.x0))} y={m.t} height={ph} fill={s.color} opacity={s.opacity ?? 0.2} />
            {s.hatch && <rect x={sx(s.x0)} width={Math.max(0, sx(s.x1) - sx(s.x0))} y={m.t} height={ph} fill={`url(#${hatchId})`} />}
          </g>
        ))}
        {hlines.map((h, i) => (
          <line key={i} x1={m.l} x2={m.l + pw} y1={sy(h.y)} y2={sy(h.y)} stroke={h.color ?? C.orange} strokeDasharray={h.dash ?? HDASH} strokeWidth={1.5} />
        ))}
        {paths}
        {vlines.map((v, i) => (
          <line key={i} x1={sx(v.x)} x2={sx(v.x)} y1={m.t} y2={m.t + ph} stroke={v.color ?? C.orange} strokeDasharray={v.dash ?? VDASHES[i % VDASHES.length]} strokeWidth={2.2} />
        ))}
      </g>
      {vlines.filter((v) => v.label).map((v, i) => {
        const w = v.label!.length * 6.4 + 10;
        const flip = sx(v.x) + 6 + w > m.l + pw;
        const x = flip ? sx(v.x) - 6 - w : sx(v.x) + 6;
        const y = m.t + 6 + (i % 2) * 20;
        return (
          <g key={i} pointerEvents="none">
            <rect x={x} y={y} width={w} height={17} rx={3} fill="var(--plot-bg)" stroke={v.color ?? C.orange} strokeWidth={1.2} />
            <text x={x + 5} y={y + 12.5} fontSize={11} fontWeight={600} style={{ fill: "var(--plot-text)" }}>{v.label}</text>
          </g>
        );
      })}
      {hover && (
        <g pointerEvents="none">
          <line x1={sx(hover.x)} x2={sx(hover.x)} y1={m.t} y2={m.t + ph} stroke="var(--plot-axis)" strokeDasharray="2 3" />
          <circle cx={sx(hover.x)} cy={Math.max(m.t, Math.min(m.t + ph, sy(hover.y)))} r={4.5} fill="none" stroke="var(--plot-text)" strokeWidth={2} />
          <text className="readout" x={m.l + 8} y={m.t + ph - 8}>{(hover.label ? hover.label + ": " : "") + "x = " + tickLabel(hover.x) + ", y = " + tickLabel(hover.y)}</text>
        </g>
      )}
      {legend && legendItems.length > 0 && (
        <g transform={`translate(${m.l} ${m.t - legendH + 2})`}>
          {legendItems.map((it, i) => (
            <g key={i} transform={`translate(${legendPos[i]?.x ?? 0} ${(legendPos[i]?.row ?? 0) * 18})`}>
              {it.dot ? <Mark shape={it.marker} cx={12} cy={9} r={3.5} fill={it.color} /> : <line x1={2} x2={24} y1={9} y2={9} stroke={it.color} strokeWidth={2} strokeDasharray={it.dash} />}
              <text x={30} y={13} fontSize={11}>{it.label}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
    <figcaption id={descId} className="plot-desc">{desc}</figcaption>
    </figure>
  );
}

export function Bars({ labels, values, highlight, xlabel, ylabel, height = 240, width = 520, desc }: {
  labels: string[]; values: number[]; highlight: number; xlabel?: string; ylabel?: string; height?: number; width?: number; desc: string;
}) {
  const T = useT();
  const descId = useId().replace(/:/g, "") + "d";
  const m = { l: 52, r: 12, t: 12, b: 44 };
  const pw = width - m.l - m.r, ph = height - m.t - m.b;
  const max = Math.max(...values) * 1.08 || 1;
  const bw = pw / values.length;
  const yt = niceTicks(0, max, 4);
  return (
    <figure className="plot" style={{ maxWidth: width }}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-describedby={descId} aria-label={[ylabel && T("y axis: ", "y axis (khari): ") + ylabel, xlabel && T("x axis: ", "x axis (ufuqi): ") + xlabel, labels.map((l, i) => l + " " + tickLabel(values[i]) + (i === highlight ? T(" (highlighted)", " (numayan)") : "")).join(", ")].filter(Boolean).join(". ")}>
      <rect x={m.l} y={m.t} width={pw} height={ph} fill="var(--plot-bg)" stroke="var(--line-strong)" />
      {yt.map((v) => (
        <g key={v}>
          <line x1={m.l} x2={m.l + pw} y1={m.t + ph - (v / max) * ph} y2={m.t + ph - (v / max) * ph} stroke="var(--plot-grid)" />
          <text x={m.l - 6} y={m.t + ph - (v / max) * ph + 4} textAnchor="end" fontSize={11}>{tickLabel(v)}</text>
        </g>
      ))}
      {values.map((v, i) => (
        <g key={i}>
          <rect x={m.l + i * bw + bw * 0.15} width={bw * 0.7} y={m.t + ph - (v / max) * ph} height={(v / max) * ph} fill={i === highlight ? C.orange : C.light} stroke={i === highlight ? "var(--plot-text)" : "none"} strokeWidth={2} />
          <text x={m.l + i * bw + bw / 2} y={m.t + ph + 16} textAnchor="middle" fontSize={11}>{labels[i]}</text>
        </g>
      ))}
      {xlabel && <text x={m.l + pw / 2} y={height - 6} textAnchor="middle" fontSize={12}>{xlabel}</text>}
      {ylabel && <text transform={`translate(14 ${m.t + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize={12}>{ylabel}</text>}
    </svg>
    <figcaption id={descId} className="plot-desc">{desc}</figcaption>
    </figure>
  );
}
