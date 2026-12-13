"use client";
/* eslint-disable @next/next/no-img-element -- generated per-run blob/local artifacts cannot use the image optimizer */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Button, Callout } from "@/components/ds";
import { useSticky, useStore, useT } from "@/lib/state";
import type { RunnerFile } from "./runner-server";

const PythonEditor = dynamic(() => import("./runner-editor"), { ssr: false, loading: () => <p role="status">Loading editor… / Editor load ho raha hai…</p> });
type Script = { filename: string; code: string; browserCompatible?: boolean };
type Event = { type: string; text?: string; success?: boolean; exitCode?: number; artifacts?: (RunnerFile & { bytes?: Uint8Array })[] };
export type WorkbookRunnerProps = {
  code: string; scripts: Script[]; browserCompatible?: boolean; browserOnly?: boolean; reason?: string; inputFiles?: Record<string, string>; onSuccess?: (output: string) => void;
};

export function WorkbookRunner({ code, scripts, browserCompatible = false, browserOnly = false, reason, inputFiles, onSuccess }: WorkbookRunnerProps) {
  const T = useT();
  const { theme, toast } = useStore();
  const originals = Object.fromEntries(scripts.map((script) => [script.filename, script.code]));
  const [saved, save] = useSticky<Record<string, string>>(`workbook_code_${code}`, {});
  const files = { ...originals, ...saved };
  const [filename, setFilename] = useState(scripts[0]?.filename ?? "");
  const [enabled, setEnabled] = useState<boolean | null>(browserOnly ? false : null);
  const [preferBrowser, setPreferBrowser] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState("");
  const [success, setSuccess] = useState<boolean | null>(null);
  const [artifacts, setArtifacts] = useState<RunnerFile[]>([]);
  const active = useRef<{ worker?: Worker; abort?: AbortController; timer?: ReturnType<typeof setTimeout> }>({});
  const blobUrls = useRef<string[]>([]);
  const supportsBrowser = scripts.find((script) => script.filename === filename)?.browserCompatible ?? (browserCompatible || ["buffer_sim.py", "decode.py"].includes(filename));
  const useBrowser = browserOnly || (supportsBrowser && (enabled === false || preferBrowser));
  useEffect(() => {
    let current = true;
    if (!browserOnly) {
      fetch(`/api/labs/${code}/run`).then((response) => response.json()).then((result) => { if (current) setEnabled(result.enabled === true); }).catch(() => { if (current) setEnabled(false); });
    }
    return () => { current = false; active.current.worker?.terminate(); active.current.abort?.abort(); clearTimeout(active.current.timer); for (const url of blobUrls.current) URL.revokeObjectURL(url); };
  }, [code, browserOnly]);

  function stop() {
    active.current.worker?.terminate(); active.current.abort?.abort(); clearTimeout(active.current.timer);
    setRunning(false); setSuccess(false);
    setOutput((previous) => previous + T("\nRun stopped.\n", "\nRun rok diya gaya.\n"));
  }
  async function run() {
    if (running || (!enabled && !useBrowser)) return;
    setRunning(true); setSuccess(null); setOutput(""); setArtifacts([]);
    for (const url of blobUrls.current) URL.revokeObjectURL(url);
    blobUrls.current = [];
    let consoleText = "";
    const consume = (event: Event) => {
      if (event.text) { consoleText += event.text; setOutput(consoleText); }
      if (event.type === "done") {
        setSuccess(event.success === true); setRunning(false); clearTimeout(active.current.timer);
        setArtifacts((event.artifacts ?? []).map((artifact) => {
          if (!artifact.bytes) return artifact;
          const copy = new Uint8Array(artifact.bytes);
          const url = URL.createObjectURL(new Blob([copy], { type: artifact.type }));
          blobUrls.current.push(url);
          return { ...artifact, url };
        }));
        if (event.success) onSuccess?.(consoleText);
        active.current.worker?.terminate();
      }
    };
    try {
      if (useBrowser) {
        const worker = new Worker("/workbook-python-worker.js", { type: "module" });
        active.current = { worker };
        worker.onmessage = ({ data }: MessageEvent<Event>) => consume(data);
        worker.onerror = () => { consume({ type: "stderr", text: T("Python could not load. Check your connection and try again.\n", "Python load nahin hua. Connection check kar ke dobara koshish karein.\n") }); consume({ type: "done", success: false }); worker.terminate(); };
        active.current.timer = setTimeout(() => { worker.terminate(); consume({ type: "stderr", text: T("Execution timed out after 60 seconds.\n", "60 second ke baad run rok diya gaya.\n") }); consume({ type: "done", success: false }); }, 60000);
        worker.postMessage({ code, filename, files: { ...files, ...inputFiles } });
      } else {
        const abort = new AbortController(); active.current = { abort };
        const response = await fetch(`/api/labs/${code}/run`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ filename, files, inputs: inputFiles }), signal: abort.signal });
        if (!response.ok) { const error = await response.json(); throw new Error(error.error || "Run failed"); }
        const reader = response.body?.getReader();
        if (!reader) throw new Error("Output stream unavailable");
        const decoder = new TextDecoder(); let pending = "", receivedDone = false;
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          pending += decoder.decode(value, { stream: true });
          const lines = pending.split("\n"); pending = lines.pop() ?? "";
          for (const line of lines) if (line) { const event = JSON.parse(line) as Event; if (event.type === "done") receivedDone = true; consume(event); }
        }
        if (!receivedDone) throw new Error("Run disconnected before completion");
      }
    } catch (error) { consume({ type: "stderr", text: `${error instanceof Error ? error.message : String(error)}\n` }); consume({ type: "done", success: false }); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(files[filename]); toast(T("Code copied", "Code copy ho gaya")); }
    catch { toast(T("Select the code and copy with Ctrl+C", "Code select karein aur Ctrl+C dabayein")); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([files[filename]], { type: "text/x-python" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (!scripts.length) return null;
  return <section className="workbook-runner" aria-label={T("Code editor and runner", "Code editor aur runner")}>
    <p className="muted">{enabled === null ? T("Checking runner…", "Runner check ho raha hai…") : useBrowser ? T("In-browser runner · Python in a Web Worker", "Browser runner · Web Worker mein Python") : enabled ? T("Local runner · runs on your computer", "Local runner · aap ke computer par chalta hai") : T("Local runner only works on your own computer. Start with npm run dev.", "Local runner sirf aap ke apne computer par chalta hai. npm run dev se shuru karein.")}</p>
    {reason && <p>{useBrowser ? T("Uses Python in your browser; no local tools needed.", "Browser mein Python chalta hai; local tools ki zaroorat nahin.") : T(`Needs ${reason} → runs on your computer.`, `${reason} chahiye → aap ke computer par chalta hai.`)}</p>}
    {enabled && !useBrowser && <Callout>{T("Edited Python runs with your computer's permissions. Run code you trust.", "Badla hua Python aap ke computer ki permissions se chalta hai. Bharose wala code chalayein.")}</Callout>}
    {supportsBrowser && enabled && <label className="workbook-mode"><input type="checkbox" checked={preferBrowser} disabled={running} onChange={(event) => setPreferBrowser(event.target.checked)} />{T("Use in-browser runner", "Browser runner istemal karein")}</label>}
    <div className="workbook-file-tabs" role="group" aria-label={T("Python files", "Python files")}>
      {scripts.map((script) => <Button key={script.filename} aria-pressed={filename === script.filename} onClick={() => setFilename(script.filename)}>{script.filename}</Button>)}
    </div>
    <div className="workbook-editor"><PythonEditor value={files[filename]} filename={filename} theme={theme} onChange={(value) => save({ ...saved, [filename]: value })} /></div>
    <div className="workbook-run-controls">
      <Button kind="primary" disabled={running || enabled === null || (!enabled && !useBrowser)} onClick={run}>{running ? T("Running…", "Chal raha hai…") : T("Run", "Chalayein")}</Button>
      {running && <Button onClick={stop}>{T("Stop", "Rokein")}</Button>}
      <Button onClick={() => save({ ...saved, [filename]: originals[filename] })}>{T("Reset to workbook code", "Workbook code wapas laayein")}</Button>
      <Button onClick={copy}>{T("Copy", "Copy karein")}</Button>
      <Button onClick={download}>{T("Download", "Download karein")}</Button>
    </div>
    <h3>{T("Your run", "Aap ka run")}</h3>
    <p role="status" aria-live="polite">{running ? T("Running…", "Chal raha hai…") : success === true ? T("✓ Run completed", "✓ Run mukammal") : success === false ? T("✗ Run did not complete successfully", "✗ Run kamyab nahin hua") : T("Run the code to see actual output here.", "Asal output dekhne ke liye code chalayein.")}</p>
    <pre className="workbook-console" tabIndex={0} aria-label={T("Live output console", "Live output console")}>{output || T("No output yet.", "Abhi output nahin hai.")}</pre>
    <div className="workbook-artifacts">{artifacts.map((artifact) => <figure key={artifact.url}>
      {artifact.type.startsWith("image/") ? <><a href={artifact.url} target="_blank" rel="noreferrer"><img src={artifact.url} alt={T(`Generated plot: ${artifact.name}`, `Banaya gaya plot: ${artifact.name}`)} /></a><figcaption>{T(`Plot generated by this run: ${artifact.name}`, `Is run ka banaya hua plot: ${artifact.name}`)}</figcaption></> : artifact.type.startsWith("audio/") ? <><audio controls src={artifact.url} aria-label={artifact.name} /><figcaption>{artifact.name}</figcaption></> : null}
      <a className="btn" href={artifact.url} download={artifact.name}>{T("Download", "Download karein")} {artifact.name}</a>
    </figure>)}</div>
  </section>;
}
