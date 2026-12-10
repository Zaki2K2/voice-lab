"use client";
import Link from "next/link";
import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { wavBytes } from "@/lib/audio";
import { TERMS } from "@/lab/glossary";
import { Boundary, Callout, Icon, Skeleton, Tooltip, type IconName } from "@/components/ds";
import { useRecording, useSticky, useT, type L } from "@/lib/state";

export function H4({ children }: { children: ReactNode }) {
  return <h4>{children}</h4>;
}

/* ---------------------------------------------------------------- glossary terms inside lesson text */
type Entry = { name: string; en: string; ur: string; ex: string };
const SKIP = new Set(["Bit", "Byte"]);
const KEYS: { key: string; entry: Entry; cs: boolean }[] = [];
for (const [name, en, ur, ex] of TERMS) {
  if (SKIP.has(name)) continue;
  const parts = new Set<string>([name]);
  const paren = name.match(/^(.*?) \((.*)\)$/);
  if (paren) { parts.add(paren[1]); parts.add(paren[2]); }
  for (const p of [...parts]) for (const q of p.split(" / ")) parts.add(q);
  for (const k of parts) {
    if (k.includes("/") || k.includes(",") || k.length < 2) continue;
    KEYS.push({ key: k, entry: { name, en, ur, ex }, cs: k.length <= 5 });
  }
}
KEYS.sort((a, b) => b.key.length - a.key.length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TERM_RE = new RegExp(`(?<![\\w-])(${KEYS.map((k) => esc(k.key)).join("|")})(?![\\w-])`, "gi");

/** Text with the first mention of each glossary term underlined; hover, focus or tap shows its definition. */
export function Rich({ text }: { text: string }) {
  const T = useT();
  const nodes = useMemo(() => {
    const seen = new Set<string>();
    const out: ({ s: string } | { s: string; e: Entry })[] = [];
    let last = 0;
    for (const m of text.matchAll(TERM_RE)) {
      const hit = KEYS.find((k) => (k.cs ? k.key === m[1] : k.key.toLowerCase() === m[1].toLowerCase()));
      if (!hit || seen.has(hit.entry.name)) continue;
      seen.add(hit.entry.name);
      if (m.index! > last) out.push({ s: text.slice(last, m.index) });
      out.push({ s: m[1], e: hit.entry });
      last = m.index! + m[1].length;
    }
    out.push({ s: text.slice(last) });
    return out;
  }, [text]);
  return (
    <>
      {nodes.map((n, i) =>
        "e" in n ? (
          <Tooltip key={i} tip={<><b>{n.e.name}</b>{T(n.e.en, n.e.ur)}</>} term>{n.s}</Tooltip>
        ) : (
          <Fragment key={i}>{n.s}</Fragment>
        ),
      )}
    </>
  );
}

/* ---------------------------------------------------------------- step parts */
function Part({ icon, title, children, className = "" }: { icon: IconName; title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`part ${className}`.trim()}>
      <Icon name={icon} />
      <div>
        {title && <h4>{title}</h4>}
        {children}
      </div>
    </div>
  );
}

/** The 'What we are doing' and 'Why' parts of a step. */
export function Head({ what, why, analogy }: { what: L; why: L; analogy?: L }) {
  const T = useT();
  return (
    <div className="textcol">
      <Part icon="target" title={T("What we are doing", "Hum kya kar rahe hain")}><p><Rich text={T(what)} /></p></Part>
      {analogy && <Part icon="bulb" className="analogy"><p className="caption"><Rich text={T(analogy)} /></p></Part>}
      <Part icon="why" title={T("Why", "Kyun zaroori hai")}><p><Rich text={T(why)} /></p></Part>
    </div>
  );
}

export function See({ en, ur }: { en: string; ur: string }) {
  const T = useT();
  return (
    <Callout kind="info" icon="eye">
      <b>{T("What you see:", "Aap ne kya dekha:")}</b> <Rich text={T(en, ur)} />
    </Callout>
  );
}

export function Term({ en, ur }: { en: string; ur: string }) {
  const T = useT();
  return <Callout kind="ok" icon="book">{T(en, ur)}</Callout>;
}

/** Numbers that change (because a slider moved) flash briefly. The text itself is never altered. */
export function Formula({ text }: { text: string }) {
  const prev = useRef<string[] | null>(null);
  const toks = text.split(/(-?\d[\d,.]*)/);
  const before = prev.current;
  useEffect(() => { prev.current = toks; });
  return (
    <pre className="formula" tabIndex={0}>
      {toks.map((t, i) => (before && before.length === toks.length && before[i] !== t && i % 2 === 1 ? <span key={t + i} className="flash">{t}</span> : <Fragment key={i}>{t}</Fragment>))}
    </pre>
  );
}

export function Warn({ children }: { children: ReactNode }) {
  return <Callout kind="warn">{children}</Callout>;
}
export function Good({ children }: { children: ReactNode }) {
  return <Callout kind="ok">{children}</Callout>;
}
export function Bad({ children }: { children: ReactNode }) {
  return <Callout kind="err">{children}</Callout>;
}

export function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="metric">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}

export function Cols({ children, n }: { children: ReactNode; n?: number }) {
  return <div className="cols" style={n ? { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` } : undefined}>{children}</div>;
}

export function Table({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="table">
      <table>
        <thead>
          <tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------------- audio */
const mmss = (s: number) => (isFinite(s) ? s.toFixed(2) : "0.00");

/** Audio player: play/pause, scrubber, time. The caption keeps the rate, length and sample count. */
export function Play({ x, rate, label }: { x: Int16Array; rate: number; label: string }) {
  const T = useT();
  const el = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const audio = el.current;
    if (!audio) return;
    // Create a fresh URL on every setup, including Strict Mode's effect replay.
    const url = URL.createObjectURL(new Blob([wavBytes(x, rate) as BlobPart], { type: "audio/wav" }));
    audio.src = url;
    audio.load();
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(url);
    };
  }, [x, rate]);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const dur = x.length / rate;
  const toggle = () => {
    const a = el.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  };
  return (
    <div className="player">
      <div className="caption mono">
        🔊 {label} — {Math.round(rate)} Hz, {(x.length / rate).toFixed(2)} s, {x.length} samples
      </div>
      <audio
        ref={el} preload="metadata"
        onEmptied={() => { setPlaying(false); setT(0); }}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setT(0); }}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
      />
      <div className="row">
        <button type="button" className="iconbtn" style={{ background: "var(--accent)", color: "var(--accent-fg)", borderRadius: "50%" }} onClick={toggle}
          aria-label={`${playing ? T("Pause", "Rokein") : T("Play", "Chalayein")}: ${label}`}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <input type="range" min={0} max={dur} step={0.01} value={Math.min(t, dur)} aria-label={`${T("Position", "Jagah")}: ${label}`}
          onChange={(e) => { const v = Number(e.target.value); setT(v); if (el.current) el.current.currentTime = v; }} />
        <span className="time" aria-hidden="true">{mmss(t)} / {mmss(dur)} s</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- interactive part of a step */
/** The interactive part of a step (controls, results, plots). It is shown at once with the defaults; `k` is kept so the lab files need no change. Errors inside are caught. */
export function DoIt({ children }: { k: string; label?: string; children: ReactNode }) {
  return (
    <div className="doit-panel">
      <Boundary resetKey={0}>{children}</Boundary>
    </div>
  );
}

/** For genuinely slow work only: a button that runs `work`, shows a running state, the time it took, and a re-run button. Not used by the fast DSP steps. */
export function SlowAction({ label, work, children }: { label: string; work: () => void | Promise<void>; children?: ReactNode }) {
  const T = useT();
  const [running, setRunning] = useState(false);
  const [ms, setMs] = useState<number | null>(null);
  const run = async () => {
    setRunning(true);
    const t0 = performance.now();
    try { await work(); } finally { setMs(Math.round(performance.now() - t0)); setRunning(false); }
  };
  return (
    <div className="slow-action">
      <button type="button" data-doit className="btn primary" aria-disabled={running || undefined} onClick={() => { if (!running) void run(); }}>
        {running ? T("Running…", "Chal raha hai…") : ms === null ? label : T("Run again", "Dobara chalayein")}
      </button>
      {running && <div className="running" role="status" aria-live="polite"><Skeleton h={14} w="70%" /></div>}
      {ms !== null && !running && <span className="caption" role="status">{T("Done in", "Mukammal, waqt")} {ms} ms</span>}
      {ms !== null && !running && children}
    </div>
  );
}

export { Button } from "@/components/ds";

/* ---------------------------------------------------------------- sliders */
const UNIT_RE = /\((Hz|kHz|dBFS|dB|bits?|seconds|%)[^)]*\)/;

function SliderView({ label, v, lo, hi, min, max, step, onChange }: { label: string; v: number; lo: number; hi: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const unit = label.match(UNIT_RE)?.[1];
  const pct = ((v - min) / (max - min || 1)) * 100;
  return (
    <label className="slider">
      <span className="top">
        <span>{label}: <b className="val num">{v}</b></span>
        {unit && <span className="caption" aria-hidden="true">{unit}</span>}
      </span>
      <input type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, v))} aria-valuetext={unit ? `${v} ${unit}` : String(v)}
        style={{ ["--pct" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="range-ends"><span>{lo}</span><span>{hi}</span></span>
    </label>
  );
}

/** A slider that remembers its value when you press Back / Next. Returns [value, element]. */
export function useSlider(key: string, label: string, lo: number, hi: number, def: number, step = 1): [number, ReactNode] {
  const [v, setV] = useSticky<number>("v_" + key, def);
  const deferred = useDeferredValue(v); // the handle stays smooth while heavy plots catch up
  return [deferred, <SliderView key={key} label={label} v={v} lo={lo} hi={hi} min={lo} max={hi} step={step} onChange={setV} />];
}

/** Same idea for a slider with a list of choices. */
export function useOptionSlider<T extends number>(key: string, label: string, options: readonly T[], def: T): [T, ReactNode] {
  const [v, setV] = useSticky<T>("v_" + key, def);
  const deferred = useDeferredValue(v);
  const idx = Math.max(0, options.indexOf(v));
  return [deferred, <SliderOpt key={key} label={label} v={v} idx={idx} options={options} onChange={(n) => setV(options[n])} />];
}

function SliderOpt<T extends number>({ label, v, idx, options, onChange }: { label: string; v: T; idx: number; options: readonly T[]; onChange: (n: number) => void }) {
  const unit = label.match(UNIT_RE)?.[1];
  const pct = (idx / (options.length - 1 || 1)) * 100;
  return (
    <label className="slider">
      <span className="top">
        <span>{label}: <b className="val num">{v}</b></span>
        {unit && <span className="caption" aria-hidden="true">{unit}</span>}
      </span>
      <input type="range" min={0} max={options.length - 1} step={1} value={idx} aria-valuetext={unit ? `${v} ${unit}` : String(v)} style={{ ["--pct" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="range-ends"><span>{options[0]}</span><span>{options[options.length - 1]}</span></span>
    </label>
  );
}

export function GoToSetup({ id }: { id: string }) {
  const T = useT();
  return (
    <Link className="btn" href="/setup" key={id}>
      {T("Go to the recording page", "Recording page par jayein")}
    </Link>
  );
}

/** Your recording, or a generated sound (with a friendly note). */
export function useVoice(which: "test16k" | "voice8k") {
  const { rec } = useRecording();
  return rec[which];
}

/** Compact one-line notice (text + 'go to the recording page' link inline). Place it AFTER the activity of a step. */
export function MissingNote({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="notice" role="note" data-missing-note>
      <Icon name="warn" />
      <span className="notice-text">{children}</span>
      <GoToSetup id={id} />
    </div>
  );
}

export function MissingRecording({ name, needed = false }: { name: string; needed?: boolean }) {
  const T = useT();
  return (
    <MissingNote id={name}>
      {T(
        `I cannot find ${name}. Please record your voice first. ` + (needed ? "" : "Until then this step uses a generated sound, so you can still learn."),
        `Mujhe ${name} nahi mili. Pehle apni awaaz record karein. ` + (needed ? "" : "Tab tak ye step banayi hui awaaz use karta hai, taake aap seekh sakein."),
      )}
    </MissingNote>
  );
}
