"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Callout, Icon, ProgressRing } from "@/components/ds";
import { COURSE, useCourseProgress, useLabProgress, useRecording, useT } from "@/lib/state";
import { WorkbookHome } from "@/features/workbook/navigation";

function LabCard({ c }: { c: (typeof COURSE)[number] }) {
  const T = useT();
  const p = useLabProgress(c.id);
  return (
    <Link href={`/${c.id}`} className="card lab">
      <span className="head"><span>{c.code}</span> <span>{c.name}</span> <span>{T("Open", "Kholein")} →</span></span>
      <ProgressRing fraction={p.fraction} label={`${c.code}`} done={p.state === "done"} />
      <span>
        {p.state === "done" ? <Badge kind="ok" icon="check">{T("Done", "Mukammal")}</Badge>
          : p.state === "doing" ? <Badge kind="accent" icon="play">{T("In progress", "Jari hai")}</Badge>
          : <Badge icon="circle">{T("Not started", "Shuru nahi hua")}</Badge>}
        {" "}<span className="caption">{T("Step", "Qadam")} {p.done} {T("of", "/")} {p.total}</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const T = useT();
  const course = useCourseProgress();
  const { rec } = useRecording();
  const [micOk, setMicOk] = useState<boolean | null>(null);
  const [audioOk, setAudioOk] = useState<boolean | null>(null);
  useEffect(() => {
    setMicOk(!!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined");
    setAudioOk(typeof AudioContext !== "undefined" && typeof OfflineAudioContext !== "undefined");
  }, []);
  const last = course.last ? COURSE.find((c) => c.id === course.last!.id) : null;
  const checks: [string, boolean | null][] = [
    ["Web Audio (decode + resample in the browser)", audioOk],
    ["Microphone recording available", micOk],
    ["test_call (16 kHz) recorded", !!rec.test16k],
    ["voice_8k (8 kHz) recorded", !!rec.voice8k],
  ];
  return (
    <div>
      <div className="hero">
        <h1>{T("Voice Lab: learn step by step", "Voice Lab: qadamba qadam seekhein")}</h1>
        <p>
          {T(
            "Each lab is a small lesson. You press Next, try things with sliders, hear the sound, and answer a short quiz.",
            "Har lab ek chhota sabaq hai. Aap Next dabate hain, sliders se tajurba karte hain, awaaz sunte hain, aur chhota quiz hal karte hain.",
          )}
        </p>
        {last && (
          <Link className="btn primary" href={`/${last.id}`}>
            <Icon name="play" /> {T("Continue where you left off", "Jahan chhora tha wahin se jari rakhein")}: {last.code} {last.name}
          </Link>
        )}
      </div>
      <Callout kind="info" icon="spark">
        <b>{T("Start here:", "Yahan se shuru karein:")}</b>{" "}
        {T(
          "1) Record your voice on the Setup page (2 minutes). 2) Open A01 System map. 3) Then A02, A03, A04, A05, A06. Use the Glossary in the menu when you meet a new word.",
          "1) Setup page par apni awaaz record karein (2 minute). 2) A01 System map kholein. 3) Phir A02, A03, A04, A05, A06. Koi naya lafz aaye to menu mein Glossary dekhein.",
        )}
      </Callout>
      <h2>{T("Lessons", "Sabaq")}</h2>
      <WorkbookHome />
      <div className="grid">
        {COURSE.map((c) => <LabCard key={c.id} c={c} />)}
      </div>
      <div className="card flat">
        <h3>Setup / Recording</h3>
        <ul className="checklist">
          {checks.map(([text, ok]) => (
            <li key={text}>
              {ok === null ? <Badge icon="circle">…</Badge> : ok ? <Badge kind="ok" icon="check">OK</Badge> : <Badge kind="err" icon="x">No</Badge>}
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <Link className="btn" href="/setup">Setup / Recording →</Link>
      </div>
      <p className="caption">
        {T(
          "No recording yet? Every lesson works with a generated sound, so you can start right away.",
          "Abhi recording nahi hai? Har lesson banayi hui awaaz ke saath bhi chalta hai, is liye aap foran shuru kar sakte hain.",
        )}
      </p>
    </div>
  );
}
