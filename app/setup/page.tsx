"use client";
import { useEffect, useRef, useState } from "react";
import { Bad, Good, Play, Warn } from "@/components/ui";
import { convertToSamples } from "@/lib/audio";
import { useRecording, useT } from "@/lib/state";

export default function Setup() {
  const T = useT();
  const { rec, setRec } = useRecording();
  const [micOk, setMicOk] = useState<boolean | null>(null);
  const [audioOk, setAudioOk] = useState<boolean | null>(null);
  const [recording, setRecording] = useState(false);
  const [pending, setPending] = useState<{ data: ArrayBuffer; url: string; name: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    setMicOk(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined");
    setAudioOk(typeof AudioContext !== "undefined" && typeof OfflineAudioContext !== "undefined");
  }, []);

  async function start() {
    setMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: mr.mimeType });
        setPending({ data: await blob.arrayBuffer(), url: URL.createObjectURL(blob), name: "microphone" });
      };
      mr.start();
      recorder.current = mr;
      setRecording(true);
    } catch (e) {
      setMsg({ ok: false, text: "Could not open the microphone: " + (e as Error).message });
    }
  }
  function stop() {
    recorder.current?.stop();
    setRecording(false);
  }
  async function onFile(f: File | undefined) {
    if (!f) return;
    setMsg(null);
    setPending({ data: await f.arrayBuffer(), url: URL.createObjectURL(f), name: f.name });
  }
  async function save() {
    if (!pending) return;
    try {
      const r = await convertToSamples(pending.data);
      setRec(r);
      setMsg({ ok: true, text: T("Saved test_call (16 kHz) and voice_8k (8 kHz) in this browser tab.", "test_call (16 kHz) aur voice_8k (8 kHz) is browser tab mein save ho gayi.") });
      setPending(null);
    } catch (e) {
      setMsg({ ok: false, text: "Could not read that audio: " + (e as Error).message });
    }
  }

  const checks: [string, boolean | null][] = [
    ["Web Audio (decode + resample in the browser)", audioOk],
    ["Microphone recording available", micOk],
    ["test_call (16 kHz) recorded", !!rec.test16k],
    ["voice_8k (8 kHz) recorded", !!rec.voice8k],
  ];

  return (
    <div>
      <h1>Setup / Recording</h1>
      <p>
        {T(
          "Record a few seconds of your own voice. The lessons use it. (Use only your own voice and no private information.)",
          "Apni awaaz ke chand second record karein. Lessons use istemal karte hain. (Sirf apni awaaz aur koi zaati maloomat nahi.)",
        )}
      </p>
      <div className="box info">
        {T(
          "Your recording stays inside this browser tab. It is never uploaded anywhere, and it is gone when you reload the page.",
          "Aap ki recording sirf is browser tab mein rehti hai. Ye kahin upload nahi hoti, aur page reload karne par chali jati hai.",
        )}
      </div>

      <h2>{T("Checks", "Jaanch")}</h2>
      {checks.map(([text, ok]) => (
        <div key={text}>{ok === null ? "⏳" : ok ? "✅" : "❌"} {text}</div>
      ))}

      <h2>{T("Record from the microphone", "Microphone se record karein")}</h2>
      {!recording ? (
        <button className="btn primary" onClick={start} disabled={micOk === false}>🎙 {T("Start recording", "Recording shuru karein")}</button>
      ) : (
        <button className="btn" onClick={stop}>⏹ {T("Stop", "Rokein")}</button>
      )}
      {recording && <span className="caption"> {T("Recording... speak for a few seconds.", "Record ho raha hai... chand second boliye.")}</span>}

      <h2>{T("Or upload a file", "Ya file upload karein")}</h2>
      <input type="file" accept="audio/*,.wav,.m4a,.mp3,.ogg,.webm" onChange={(e) => onFile(e.target.files?.[0])} />

      {pending && (
        <div className="card">
          <div className="caption">{T("Ready to save:", "Save ke liye tayyar:")} {pending.name}</div>
          <audio controls src={pending.url} style={{ width: "100%", maxWidth: 520 }} />
          <div><button className="btn primary" onClick={save}>{T("Save recording", "Recording save karein")}</button></div>
        </div>
      )}
      {msg && (msg.ok ? <Good>{msg.text}</Good> : <Bad>{msg.text}</Bad>)}

      <h2>{T("Current files", "Maujooda files")}</h2>
      {rec.test16k && <Play x={rec.test16k} rate={16000} label="test_call" />}
      {rec.voice8k && <Play x={rec.voice8k} rate={8000} label="voice_8k" />}
      {!rec.test16k && !rec.voice8k && <Warn>{T("No recording yet.", "Abhi tak koi recording nahi.")}</Warn>}
    </div>
  );
}
