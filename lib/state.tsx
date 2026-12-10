"use client";
import { migrate } from "@/lib/migrate";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type Lang = "en" | "ur";
export type Theme = "light" | "dark";
export type L = readonly [string, string];

type Rec = { test16k: Int16Array | null; voice8k: Int16Array | null };

type Store = {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  vals: Record<string, unknown>;
  setVal: (k: string, v: unknown) => void;
  ready: boolean;
  resetProgress: () => void;
  rec: Rec;
  setRec: (r: Rec) => void;
  toasts: { id: number; text: string }[];
  toast: (text: string) => void;
};

const Ctx = createContext<Store | null>(null);

const PROGRESS_KEY = "voice-lab-progress";

/** localStorage that never throws (private mode, blocked storage, quota). */
export const safeStorage = {
  get(k: string): string | null {
    try { return window.localStorage.getItem(k); } catch { return null; }
  },
  set(k: string, v: string) {
    try { window.localStorage.setItem(k, v); } catch { /* keep going in memory */ }
  },
  remove(k: string) {
    try { window.localStorage.removeItem(k); } catch { /* ignore */ }
  },
};

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<Theme>("light");
  const [vals, setVals] = useState<Record<string, unknown>>({});
  const [ready, setReady] = useState(false);
  const [rec, setRec] = useState<Rec>({ test16k: null, voice8k: null });
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    const saved = safeStorage.get("voice-lab-lang");
    if (saved === "ur" || saved === "en") setLangState(saved);
    setThemeState(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    try {
      const raw = safeStorage.get(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // versioned store: v1 (no marker) had the same shape, so migration only stamps the version
        if (parsed && typeof parsed === "object") setVals(migrate(parsed));
      }
    } catch { /* corrupted value: start fresh */ }
    setReady(true);
  }, []);

  // save (debounced) after the first load
  useEffect(() => {
    if (!ready) return;
    const h = setTimeout(() => safeStorage.set(PROGRESS_KEY, JSON.stringify(vals)), 250);
    const flush = () => safeStorage.set(PROGRESS_KEY, JSON.stringify(vals));
    window.addEventListener("pagehide", flush);
    return () => { clearTimeout(h); window.removeEventListener("pagehide", flush); };
  }, [vals, ready]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    safeStorage.set("voice-lab-lang", l);
  }, []);
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    document.documentElement.dataset.theme = t;
    safeStorage.set("voice-lab-theme", t);
  }, []);
  const setVal = useCallback((k: string, v: unknown) => setVals((o) => ({ ...o, [k]: v })), []);
  const resetProgress = useCallback(() => {
    setVals({});
    safeStorage.remove(PROGRESS_KEY);
  }, []);
  const toast = useCallback((text: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const value = useMemo(
    () => ({ lang, setLang, theme, setTheme, vals, setVal, ready, resetProgress, rec, setRec, toasts, toast }),
    [lang, setLang, theme, setTheme, vals, setVal, ready, resetProgress, rec, toasts, toast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("Providers missing");
  return s;
}

/** T(en, ur) or T([en, ur]) -> text in the chosen language */
export function useT() {
  const { lang } = useStore();
  return useCallback(
    (a: string | L, b?: string) => {
      const [en, ur] = typeof a === "string" ? [a, b ?? a] : a;
      return lang === "ur" ? ur : en;
    },
    [lang],
  );
}

export function useLang() {
  const { lang, setLang } = useStore();
  return { lang, setLang };
}

/** A value that survives Back / Next, page changes and reloads (saved in localStorage). */
export function useSticky<T>(key: string, def: T): [T, (v: T) => void] {
  const { vals, setVal } = useStore();
  const v = (key in vals ? vals[key] : def) as T;
  return [v, (n: T) => setVal(key, n)];
}

export function useRecording() {
  const { rec, setRec } = useStore();
  return { rec, setRec };
}

// ---------------------------------------------------------------- course map
/** The labs and how many steps each has (content steps + Remember + Quiz). */
export const COURSE = [
  { id: "a01", code: "A01", name: "System map", steps: 6 },
  { id: "a02", code: "A02", name: "Sampling and Nyquist", steps: 8 },
  { id: "a03", code: "A03", name: "PCM and frame maths", steps: 7 },
  { id: "a04", code: "A04", name: "mu-law", steps: 8 },
  { id: "a05", code: "A05", name: "Loudness", steps: 7 },
  { id: "a06", code: "A06", name: "Resampling", steps: 7 },
] as const;

export type LabProgress = { visited: number[]; total: number; finished: boolean; at: number };

export function useLabProgress(id: string) {
  const { vals } = useStore();
  const lab = COURSE.find((c) => c.id === id);
  const p = vals["prog_" + id.toUpperCase()] as LabProgress | undefined;
  const total = lab?.steps ?? p?.total ?? 1;
  const done = Math.min(p?.visited.length ?? 0, total);
  const state: "new" | "doing" | "done" = p?.finished || done >= total ? "done" : done > 0 ? "doing" : "new";
  return { state, done, total, fraction: p?.finished || done >= total ? 1 : done / total, step: (vals[id.toUpperCase() + "_step"] as number | undefined) ?? 0 };
}

export function useCourseProgress() {
  const { vals } = useStore();
  let steps = 0, done = 0, last: { id: string; at: number } | null = null;
  for (const c of COURSE) {
    const p = vals["prog_" + c.id.toUpperCase()] as LabProgress | undefined;
    steps += c.steps;
    done += p?.finished ? c.steps : Math.min(p?.visited.length ?? 0, c.steps);
    if (p && p.at && (!last || p.at > last.at) && !p.finished) last = { id: c.id, at: p.at };
  }
  return { fraction: steps ? done / steps : 0, last };
}
