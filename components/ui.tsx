"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { wavBytes } from "@/lib/audio";
import { useRecording, useSticky, useT, type L } from "@/lib/state";

export function H4({ children }: { children: ReactNode }) {
  return <h4>{children}</h4>;
}

/** The 'What we are doing' and 'Why' parts of a step. */
export function Head({ what, why, analogy }: { what: L; why: L; analogy?: L }) {
  const T = useT();
  return (
    <>
      <h4>{T("What we are doing", "Hum kya kar rahe hain")}</h4>
      <p>{T(what)}</p>
      {analogy && <p className="caption">💡 {T(analogy)}</p>}
      <h4>{T("Why", "Kyun zaroori hai")}</h4>
      <p>{T(why)}</p>
    </>
  );
}

export function See({ en, ur }: { en: string; ur: string }) {
  const T = useT();
  return (
    <div className="box info">
      👀 <b>{T("What you see:", "Aap ne kya dekha:")}</b> {T(en, ur)}
    </div>
  );
}

export function Term({ en, ur }: { en: string; ur: string }) {
  const T = useT();
  return <div className="box success">📖 {T(en, ur)}</div>;
}

export function Formula({ text }: { text: string }) {
  return <pre className="formula">{text}</pre>;
}

export function Warn({ children }: { children: ReactNode }) {
  return <div className="box warn">{children}</div>;
}
export function Good({ children }: { children: ReactNode }) {
  return <div className="box success">{children}</div>;
}
export function Bad({ children }: { children: ReactNode }) {
  return <div className="box error">{children}</div>;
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
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr>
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

/** Audio player with a caption showing rate and duration. */
export function Play({ x, rate, label }: { x: Int16Array; rate: number; label: string }) {
  const url = useMemo(() => URL.createObjectURL(new Blob([wavBytes(x, rate) as BlobPart], { type: "audio/wav" })), [x, rate]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <div className="player">
      <div className="caption">
        🔊 {label} — {Math.round(rate)} Hz, {(x.length / rate).toFixed(2)} s, {x.length} samples
      </div>
      <audio controls src={url} preload="metadata" />
    </div>
  );
}

/** The 'Do it' button. It stays pressed so the controls below keep working. */
export function DoIt({ k, label, children }: { k: string; label?: string; children: ReactNode }) {
  const T = useT();
  const [done, setDone] = useSticky("done_" + k, false);
  return (
    <>
      <h4>{T("Do it", "Karke dekhein")}</h4>
      {!done && (
        <button className="btn primary" onClick={() => setDone(true)}>
          {label ?? T("Do it", "Karo")}
        </button>
      )}
      {done && children}
    </>
  );
}

export function Button({ children, onClick, disabled, kind }: { children: ReactNode; onClick?: () => void; disabled?: boolean; kind?: "primary" }) {
  return (
    <button className={"btn" + (kind ? " " + kind : "")} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

/** A slider that remembers its value when you press Back / Next. Returns [value, element]. */
export function useSlider(key: string, label: string, lo: number, hi: number, def: number, step = 1): [number, ReactNode] {
  const [v, setV] = useSticky<number>("v_" + key, def);
  const el = (
    <label className="slider">
      <span>{label}: <b>{v}</b></span>
      <input type="range" min={lo} max={hi} step={step} value={v} onChange={(e) => setV(Number(e.target.value))} />
      <span className="range-ends"><span>{lo}</span><span>{hi}</span></span>
    </label>
  );
  return [v, el];
}

/** Same idea for a slider with a list of choices. */
export function useOptionSlider<T extends number>(key: string, label: string, options: readonly T[], def: T): [T, ReactNode] {
  const [v, setV] = useSticky<T>("v_" + key, def);
  const idx = Math.max(0, options.indexOf(v));
  const el = (
    <label className="slider">
      <span>{label}: <b>{v}</b></span>
      <input type="range" min={0} max={options.length - 1} step={1} value={idx} onChange={(e) => setV(options[Number(e.target.value)])} />
      <span className="range-ends"><span>{options[0]}</span><span>{options[options.length - 1]}</span></span>
    </label>
  );
  return [v, el];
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

export function MissingRecording({ name, needed = false }: { name: string; needed?: boolean }) {
  const T = useT();
  return (
    <>
      <Warn>
        {T(
          `I cannot find ${name}. Please record your voice first. ` + (needed ? "" : "Until then this step uses a generated sound, so you can still learn."),
          `Mujhe ${name} nahi mili. Pehle apni awaaz record karein. ` + (needed ? "" : "Tab tak ye step banayi hui awaaz use karta hai, taake aap seekh sakein."),
        )}
      </Warn>
      <GoToSetup id={name} />
    </>
  );
}
