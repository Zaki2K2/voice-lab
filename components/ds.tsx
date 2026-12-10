"use client";
import { Component, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useStore, useT } from "@/lib/state";

/* ------------------------------------------------------------- icons (inline SVG, no dependency) */
const PATHS = {
  menu: "M4 6h16M4 12h16M4 18h16", x: "M6 6l12 12M18 6L6 18", sun: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z",
  moon: "M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z", check: "M5 12.5l4.5 4.5L19 7", info: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 100 18 9 9 0 000-18z",
  warn: "M12 4l9 16H3L12 4zM12 10v4M12 17h.01", err: "M12 3a9 9 0 100 18 9 9 0 000-18zM9 9l6 6M15 9l-6 6", bulb: "M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z",
  target: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z", why: "M9.5 9a2.5 2.5 0 115 0c0 1.7-2.5 2-2.5 4M12 17h.01", play: "M7 4l13 8-13 8V4z",
  pause: "M7 4h4v16H7zM13 4h4v16h-4z", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z", book: "M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4V4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8V4z",
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10", mic: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4", back: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7",
  keyboard: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10", reset: "M4 4v6h6M4.5 15a8 8 0 100-6", trophy: "M8 4h8v5a4 4 0 01-8 0V4zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 20h8M10 17h4",
  circle: "M12 3a9 9 0 100 18 9 9 0 000-18z", upload: "M12 16V4M7 9l5-5 5 5M4 20h16", speaker: "M4 9v6h4l5 4V5L8 9H4zM17 8a5 5 0 010 8", spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3", chevron: "M6 9l6 6 6-6", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
} as const;
export type IconName = keyof typeof PATHS;
export function Icon({ name, label }: { name: IconName; label?: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}

/* ------------------------------------------------------------- buttons, badges, kbd */
export function Button({ kind, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "ghost" | "danger" }) {
  return <button type="button" {...p} className={`btn ${kind ?? ""} ${className}`.trim()} />;
}
export function IconButton({ icon, label, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string }) {
  return (
    <button type="button" {...p} className="iconbtn" aria-label={label} title={label}>
      <Icon name={icon} />
    </button>
  );
}
export function Badge({ kind, children, icon }: { kind?: "ok" | "warn" | "err" | "accent"; children: ReactNode; icon?: IconName }) {
  return <span className={`badge ${kind ?? ""}`}>{icon && <Icon name={icon} />}{children}</span>;
}
export function Kbd({ children }: { children: ReactNode }) {
  return <kbd>{children}</kbd>;
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`.trim()}>{children}</div>;
}

/* ------------------------------------------------------------- progress */
export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%` }} />
    </div>
  );
}
export function ProgressRing({ fraction, size = 48, label, done }: { fraction: number; size?: number; label: string; done?: boolean }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (
    <span className={`ring ${done ? "done" : ""}`} style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(fraction * 100)}%`}>
      <svg width={size} height={size} aria-hidden="true">
        <circle className="tr" cx={size / 2} cy={size / 2} r={r} />
        <circle className="fg" cx={size / 2} cy={size / 2} r={r} strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, fraction))} />
      </svg>
      <span className="lbl" aria-hidden="true" style={{ fontSize: Math.max(9, Math.round(size * 0.27)) }}>{done ? "✓" : `${Math.round(fraction * 100)}%`}</span>
    </span>
  );
}
export function Skeleton({ h = 16, w = "100%" }: { h?: number; w?: number | string }) {
  return <div className="skeleton" style={{ height: h, width: w }} aria-hidden="true" />;
}

/* ------------------------------------------------------------- callouts, empty, error */
const CALLOUT_ICON: Record<string, IconName> = { info: "info", ok: "check", warn: "warn", err: "err", remember: "bulb" };
export function Callout({ kind = "info", icon, children, className = "" }: { kind?: "info" | "ok" | "warn" | "err" | "remember"; icon?: IconName; children: ReactNode; className?: string }) {
  return (
    <div className={`callout ${kind} ${className}`.trim()} role={kind === "err" ? "alert" : undefined}>
      <Icon name={icon ?? CALLOUT_ICON[kind]} />
      <div className="body">{children}</div>
    </div>
  );
}
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flat" style={{ textAlign: "center" }}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}
export function ErrorState({ title, details, onRetry }: { title: string; details?: string; onRetry?: () => void }) {
  const T = useT();
  return (
    <Callout kind="err">
      <b>{title}</b>
      {onRetry && <div><Button onClick={onRetry}><Icon name="reset" /> {T("Try again", "Dobara koshish karein")}</Button></div>}
      {details && (
        <details>
          <summary>{T("Technical details", "Technical tafseel")}</summary>
          <pre className="mono" style={{ whiteSpace: "pre-wrap", fontSize: ".85rem" }}>{details}</pre>
        </details>
      )}
    </Callout>
  );
}
/** Catches a crash inside a step and shows ErrorState with the real message. */
export class Boundary extends Component<{ children: ReactNode; resetKey?: unknown }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidUpdate(prev: { resetKey?: unknown }) { if (prev.resetKey !== this.props.resetKey && this.state.err) this.setState({ err: null }); }
  render() {
    if (this.state.err) return <BoundaryView err={this.state.err} retry={() => this.setState({ err: null })} />;
    return this.props.children;
  }
}
function BoundaryView({ err, retry }: { err: Error; retry: () => void }) {
  const T = useT();
  return <ErrorState title={T("Something went wrong in this step.", "Is qadam mein kuch ghalat ho gaya.")} details={err.message} onRetry={retry} />;
}

/* ------------------------------------------------------------- tooltip */
/** Hover, focus or tap shows the text. Esc closes it. */
export function Tooltip({ tip, children, term }: { tip: ReactNode; children: ReactNode; term?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);
  return (
    <span className="tipwrap" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className={term ? "term" : "term"} aria-describedby={open ? id : undefined} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen((o) => !o)}>
        {children}
      </button>
      {open && <span role="tooltip" id={id} className="tip" style={{ left: 0, top: "100%", marginTop: 4 }}>{tip}</span>}
    </span>
  );
}

/* ------------------------------------------------------------- dialog */
export function Dialog({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: string; children: ReactNode; actions?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button, [href], input")?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("button, [href], input, summary");
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("keydown", k); prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="dlg-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dlg" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}>
        <h2 id={id}>{title}</h2>
        {children}
        <div className="actions">{actions}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- tabs (used by the comparison views) */
export function Tabs({ tabs, label }: { tabs: { id: string; label: string; content: ReactNode }[]; label: string }) {
  const [sel, setSel] = useState(tabs[0].id);
  const id = useId();
  const onKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === sel);
    if (e.key === "ArrowRight") setSel(tabs[(i + 1) % tabs.length].id);
    if (e.key === "ArrowLeft") setSel(tabs[(i - 1 + tabs.length) % tabs.length].id);
  };
  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKey} style={{ display: "flex", gap: 8 }}>
        {tabs.map((t) => (
          <button key={t.id} role="tab" id={`${id}-${t.id}`} aria-selected={sel === t.id} aria-controls={`${id}-p-${t.id}`} tabIndex={sel === t.id ? 0 : -1} className={`btn ${sel === t.id ? "primary" : ""}`} onClick={() => setSel(t.id)}>{t.label}</button>
        ))}
      </div>
      {tabs.map((t) => sel === t.id && <div key={t.id} role="tabpanel" id={`${id}-p-${t.id}`} aria-labelledby={`${id}-${t.id}`}>{t.content}</div>)}
    </div>
  );
}

/* ------------------------------------------------------------- toasts */
export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => <div className="toast" key={t.id}>{t.text}</div>)}
    </div>
  );
}
