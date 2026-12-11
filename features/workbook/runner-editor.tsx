"use client";
import Editor, { loader } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import type { Monaco } from "@monaco-editor/react";
import * as monacoApi from "monaco-editor/esm/vs/editor/editor.api";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution";

// Load only Python through ESM. The AMD distribution eagerly installs unrelated
// language contributions whose minified global helpers collide in this release.
loader.config({ monaco: monacoApi });
const workerGlobal = globalThis as typeof globalThis & { MonacoEnvironment?: { getWorker: () => Worker } };
workerGlobal.MonacoEnvironment = { getWorker: () => new Worker("/vendor/monaco/editor-worker.js", { type: "module" }) };

export default function PythonEditor({ value, filename, theme, onChange }: { value: string; filename: string; theme: "light" | "dark"; onChange: (value: string) => void }) {
  const monaco = useRef<Monaco | null>(null);
  const [loaded, setLoaded] = useState(false);
  function applyTheme(instance: Monaco) {
    const css = getComputedStyle(document.documentElement);
    const color = (key: string) => {
      const value = css.getPropertyValue(key).trim();
      return /^#[a-f\d]{3}$/i.test(value) ? `#${value.slice(1).split("").map((digit) => digit + digit).join("")}` : value;
    };
    const fg = color("--fg"), bg = color("--surface"), muted = color("--muted"), accent = color("--accent-text");
    instance.editor.defineTheme("workbook", { base: theme === "dark" ? "vs-dark" : "vs", inherit: false,
      rules: [{ token: "", foreground: fg.slice(1), background: bg.slice(1) }, { token: "comment", foreground: muted.slice(1) }, { token: "keyword", foreground: accent.slice(1) }, { token: "string", foreground: fg.slice(1) }, { token: "number", foreground: fg.slice(1) }],
      colors: { "editor.background": bg, "editor.foreground": fg, "editorLineNumber.foreground": muted, "editorLineNumber.activeForeground": fg, "editorCursor.foreground": fg, "editor.selectionBackground": color("--accent-soft"), "editor.inactiveSelectionBackground": color("--surface-2") },
    });
    instance.editor.setTheme("workbook");
  }
  useEffect(() => { if (loaded && monaco.current) applyTheme(monaco.current); }, [theme, loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Editor height="360px" language="python" path={filename} value={value} theme="workbook" beforeMount={(instance) => { monaco.current = instance; applyTheme(instance); }} onMount={() => setLoaded(true)} onChange={(value) => onChange(value ?? "")} options={{ ariaLabel: `${filename} Python code editor`, fontSize: 14, lineNumbers: "on", minimap: { enabled: false }, scrollBeyondLastLine: false, automaticLayout: true, wordWrap: "on", accessibilitySupport: "on", tabFocusMode: true }} />;
}
