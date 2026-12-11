"use client";
import { useEffect, useRef, useState } from "react";
import { Badge, Button, Callout, ErrorState, Icon, Skeleton } from "@/components/ds";
import { Good, Play, Warn } from "@/components/ui";
import { convertToSamples } from "@/lib/audio";
import { useRecording, useStore, useT } from "@/lib/state";

export default function Setup() {
  const T = useT();
  const { rec, setRec } = useRecording();
  const [micOk, setMicOk] = useState<boolean | null>(null);
  const [audioOk, setAudioOk] = useState<boolean | null>(null);
  const [recording, setRecording] = useState(false);
  const [pending, setPending] = useState<{ data: ArrayBuffer; url: string; name: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [level, setLevel] = useState(0);
  const [converting, setConverting] = useState(false);
  const { toast } = useStore();
  const stopMeter = useRef<() => void>(() => {});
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
      // live input level (only for the meter; the recording itself is unchanged)
      try {
        const ac = new AudioContext();
        const an = ac.createAnalyser();
        an.fftSize = 512;
        ac.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        let raf = 0;
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let peak = 0;
          for (const b of buf) peak = Math.max(peak, Math.abs(b - 128) / 128);
          setLevel(peak);
          raf = requestAnimationFrame(tick);
        };
        tick();
        stopMeter.current = () => { cancelAnimationFrame(raf); ac.close(); setLevel(0); };
      } catch { /* the meter is optional */ }
      mr.start();
      recorder.current = mr;
      setRecording(true);
    } catch (e) {
      setMsg({ ok: false, text: "Could not open the microphone: " + (e as Error).message });
    }
  }
  function stop() {
    stopMeter.current();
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
    setConverting(true);
    try {
      const r = await convertToSamples(pending.data);
      setRec(r);
      toast(T("Recording saved", "Recording save ho gayi"));
      setMsg({ ok: true, text: T("Saved test_call (16 kHz) and voice_8k (8 kHz) in this browser tab.", "test_call (16 kHz) aur voice_8k (8 kHz) is browser tab mein save ho gayi.") });
      setPending(null);
    } catch (e) {
      setMsg({ ok: false, text: "Could not read that audio: " + (e as Error).message });
    }
    setConverting(false);
  }

  const checks: [string, boolean | null][] = [
    ["Web Audio (decode + resample in the browser)", audioOk],
    ["Microphone recording available", micOk],
    ["test_call (16 kHz) recorded", !!rec.test16k],
    ["voice_8k (8 kHz) recorded", !!rec.voice8k],
  ];

  const FLOW = [T("Record", "Record"), T("Preview", "Preview"), T("Convert", "Convert"), T("Ready", "Tayyar")];
  const flowAt = rec.test16k ? 4 : converting ? 2 : pending ? 1 : 0;

  return (
    <div className="bento-page">
      <header className="hero">
        <h1>Setup / Recording</h1>
        <ol className="flow" aria-label="Steps">
          {FLOW.map((f, i) => (
            <li key={f} className={i < flowAt ? "done" : i === flowAt ? "on" : ""} aria-current={i === flowAt ? "step" : undefined}>
              {i < flowAt ? <Icon name="check" /> : <b>{i + 1}</b>} {f}
            </li>
          ))}
        </ol>
        <p>
          {T(
            "Record a few seconds of your own voice. The lessons use it. (Use only your own voice and no private information.)",
            "Apni awaaz ke chand second record karein. Lessons use istemal karte hain. (Sirf apni awaaz aur koi zaati maloomat nahi.)",
          )}
        </p>
        <Callout kind="info" icon="mic">
          {T(
            "Your recording stays inside this browser tab. It is never uploaded anywhere, and it is gone when you reload the page.",
            "Aap ki recording sirf is browser tab mein rehti hai. Ye kahin upload nahi hoti, aur page reload karne par chali jati hai.",
          )}
        </Callout>

      </header>
      <div className="bento-grid bento-grid-asymmetric">
        <section className="card bento-feature">
          <h2>{T("Checks", "Jaanch")}</h2>
          <ul className="checklist">
            {checks.map(([text, ok]) => (
              <li key={text}>
                {ok === null ? <Badge icon="circle">{T("Checking", "Jaanch jari")}</Badge> : ok ? <Badge kind="ok" icon="check">OK</Badge> : <Badge kind="err" icon="x">No</Badge>}
                <span>{text}</span>
              </li>
            ))}
          </ul>

        </section>
        <section className="card">
          <h2>{T("Record from the microphone", "Microphone se record karein")}</h2>
          {!recording ? (
            <Button kind="primary" onClick={start} disabled={micOk === false}><Icon name="mic" /> {T("Start recording", "Recording shuru karein")}</Button>
          ) : (
            <Button onClick={stop}><Icon name="pause" /> {T("Stop", "Rokein")}</Button>
          )}
          {recording && <span className="caption"> {T("Recording... speak for a few seconds.", "Record ho raha hai... chand second boliye.")}</span>}
          {recording && (
            <div className="meter" role="meter" aria-label="Input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)} style={{ marginTop: 8 }}>
              <div style={{ width: Math.min(100, level * 140) + "%", background: level > 0.95 ? "var(--err)" : "var(--ok)" }} />
            </div>
          )}

        </section>
        <section className="card">
          <h2>{T("Or upload a file", "Ya file upload karein")}</h2>
          <input type="file" aria-label={T("Or upload a file", "Ya file upload karein")} accept="audio/*,.wav,.m4a,.mp3,.ogg,.webm" onChange={(e) => onFile(e.target.files?.[0])} style={{ minHeight: 44 }} />

          {pending && (
            <div className="card stepin">
              <div className="caption">{T("Ready to save:", "Save ke liye tayyar:")} {pending.name}</div>
              <audio controls src={pending.url} style={{ width: "100%", maxWidth: 520 }} />
              <div><Button kind="primary" onClick={save} disabled={converting}>{T("Save recording", "Recording save karein")}</Button></div>
              {converting && <div className="running" role="status"><span className="caption">Converting to 16 kHz and 8 kHz…</span><Skeleton h={12} w="60%" /></div>}
            </div>
          )}
          {msg && (msg.ok ? <Good>{msg.text}</Good> : <ErrorState title={msg.text.split(": ")[0]} details={msg.text} />)}

        </section>
        <section className="card">
          <h2>{T("Current files", "Maujooda files")}</h2>
          {rec.test16k && <Play x={rec.test16k} rate={16000} label="test_call" />}
          {rec.voice8k && <Play x={rec.voice8k} rate={8000} label="voice_8k" />}
          {!rec.test16k && !rec.voice8k && <Warn>{T("No recording yet.", "Abhi tak koi recording nahi.")}</Warn>}
        </section>
      </div>
    </div>
  );
}
