"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ur";
export type L = readonly [string, string];

type Rec = { test16k: Int16Array | null; voice8k: Int16Array | null };

type Store = {
  lang: Lang;
  setLang: (l: Lang) => void;
  vals: Record<string, unknown>;
  setVal: (k: string, v: unknown) => void;
  rec: Rec;
  setRec: (r: Rec) => void;
};

const Ctx = createContext<Store | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [vals, setVals] = useState<Record<string, unknown>>({});
  const [rec, setRec] = useState<Rec>({ test16k: null, voice8k: null });

  useEffect(() => {
    const saved = window.localStorage.getItem("voice-lab-lang");
    if (saved === "ur" || saved === "en") setLangState(saved);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem("voice-lab-lang", l);
  }, []);
  const setVal = useCallback((k: string, v: unknown) => setVals((o) => ({ ...o, [k]: v })), []);

  const value = useMemo(() => ({ lang, setLang, vals, setVal, rec, setRec }), [lang, setLang, vals, setVal, rec]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function useStore(): Store {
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

/** A value that survives Back / Next and page changes (like the old Streamlit session_state). */
export function useSticky<T>(key: string, def: T): [T, (v: T) => void] {
  const { vals, setVal } = useStore();
  const v = (key in vals ? vals[key] : def) as T;
  return [v, (n: T) => setVal(key, n)];
}

export function useRecording() {
  const { rec, setRec } = useStore();
  return { rec, setRec };
}
